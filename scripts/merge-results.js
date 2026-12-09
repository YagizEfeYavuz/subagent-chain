#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import { isPathAllowed } from './check-conflicts.js';

const ajv = new Ajv({ allErrors: true });

const handoffSchema = {
  type: 'object',
  required: ['agent', 'task', 'status', 'summary'],
  additionalProperties: true,
  properties: {
    agent: { type: 'string', minLength: 1 },
    task: { type: 'string', minLength: 1 },
    status: { type: 'string', enum: ['completed', 'blocked', 'failed'] },
    summary: { type: 'string', minLength: 5 },
    modifiedFiles: { type: 'array', items: { type: 'string', minLength: 1 } },
    artifacts: { type: 'array', items: { type: 'string', minLength: 1 } },
    findings: { type: 'array', items: { type: 'string', minLength: 1 } },
    openRisks: { type: 'array', items: { type: 'string', minLength: 1 } },
    evidence: {
      type: ['object', 'null'],
      properties: {
        command: { type: 'string', minLength: 1 },
        exitCode: { type: 'integer' },
        summary: { type: 'string', minLength: 1 }
      }
    }
  }
};

const validateHandoff = ajv.compile(handoffSchema);

function buildOwnershipLookup(ownershipPlan) {
  if (!ownershipPlan || typeof ownershipPlan !== 'object' || !Array.isArray(ownershipPlan.tasks)) {
    throw new Error('Invalid ownership plan: expected { "tasks": [{ "id", "agent", "writeFiles" }] }.');
  }
  const byTaskId = new Map();
  for (const t of ownershipPlan.tasks) {
    if (!t || typeof t.id !== 'string' || !t.id.trim()) {
      throw new Error('Invalid ownership plan task: each task requires a non-empty string "id".');
    }
    byTaskId.set(t.id, t);
  }
  return byTaskId;
}

export function mergeResults(handoffs, options = {}) {
  if (!Array.isArray(handoffs) || handoffs.length === 0) {
    throw new Error('Results input must be a non-empty array of subagent handoff objects.');
  }

  const ownershipLookup = options.ownershipPlan ? buildOwnershipLookup(options.ownershipPlan) : null;
  const errors = [];
  const outOfScopeWrites = [];
  const fileOwners = new Map();
  const artifacts = new Set();
  const findings = [];
  const findingsSeen = new Set();
  const openRisks = [];
  const tasks = [];

  for (let i = 0; i < handoffs.length; i++) {
    const h = handoffs[i];
    if (!validateHandoff(h)) {
      const details = (validateHandoff.errors || [])
        .map((e) => `${e.instancePath || '(root)'} ${e.message}`)
        .join('; ');
      throw new Error(`Invalid handoff payload at index ${i}: ${details}.`);
    }

    if (h.status !== 'completed') {
      errors.push(`Task "${h.task}" (${h.agent}) has status "${h.status}". Resolve via failure-recovery before merging.`);
    }

    if (h.status === 'completed') {
      const ev = h.evidence;
      if (!ev || typeof ev.command !== 'string' || !ev.command.trim() || ev.exitCode !== 0) {
        errors.push(`Task "${h.task}" (${h.agent}) claims "completed" without valid verification evidence (requires evidence.command and evidence.exitCode === 0).`);
      }
    }

    let declaredTask = null;
    if (ownershipLookup) {
      declaredTask = ownershipLookup.get(h.task) || null;
      if (!declaredTask) {
        errors.push(`Task "${h.task}" (${h.agent}) is not declared in ownership plan; cannot verify write scope.`);
      } else if (declaredTask.agent && declaredTask.agent !== h.agent) {
        errors.push(`Ownership agent mismatch for "${h.task}": expected "${declaredTask.agent}", got "${h.agent}".`);
      }
    }

    for (const file of h.modifiedFiles || []) {
      if (declaredTask) {
        const allowedWriteFiles = declaredTask.writeFiles || [];
        if (!isPathAllowed(file, allowedWriteFiles)) {
          const detail = { task: h.task, agent: h.agent, file, allowedWriteFiles };
          outOfScopeWrites.push(detail);
          errors.push(`Out-of-scope write by ${h.agent} (${h.task}): "${file}" is not allowed by writeFiles [${allowedWriteFiles.join(', ')}].`);
        }
      }

      const prev = fileOwners.get(file);
      if (prev && prev.agent !== h.agent) {
        errors.push(`File modification conflict on "${file}" between ${prev.agent} (${prev.task}) and ${h.agent} (${h.task}).`);
      } else {
        fileOwners.set(file, { agent: h.agent, task: h.task });
      }
    }

    for (const art of h.artifacts || []) artifacts.add(art);

    for (const finding of h.findings || []) {
      const norm = finding.trim().toLowerCase();
      if (!findingsSeen.has(norm)) {
        findingsSeen.add(norm);
        findings.push({ source: `${h.agent}/${h.task}`, text: finding.trim() });
      }
    }

    for (const risk of h.openRisks || []) {
      openRisks.push({ source: `${h.agent}/${h.task}`, risk });
    }

    tasks.push({
      task: h.task,
      agent: h.agent,
      status: h.status,
      summary: h.summary,
      evidence: h.evidence || null
    });
  }

  return {
    merged: errors.length === 0,
    totalHandoffs: handoffs.length,
    modifiedFiles: [...fileOwners.keys()].sort(),
    artifacts: [...artifacts].sort(),
    findings,
    openRisks,
    outOfScopeWrites,
    tasks,
    errors
  };
}

export function mergeResultsFile(inputPath, options = {}) {
  const resolved = path.resolve(inputPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Results file or directory not found: ${resolved}.`);
  }

  const stat = fs.statSync(resolved);
  let handoffs = [];

  if (stat.isDirectory()) {
    const files = fs.readdirSync(resolved).filter((f) => f.endsWith('.json')).sort();
    for (const file of files) {
      const content = JSON.parse(fs.readFileSync(path.join(resolved, file), 'utf8'));
      if (Array.isArray(content)) handoffs.push(...content);
      else handoffs.push(content);
    }
  } else {
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    } catch (err) {
      throw new Error(`Invalid JSON in ${resolved}: ${err.message}`);
    }
    handoffs = Array.isArray(parsed) ? parsed : parsed.results;
  }

  let ownershipPlan = options.ownershipPlan || null;
  if (!ownershipPlan && options.planPath) {
    const planResolved = path.resolve(options.planPath);
    if (!fs.existsSync(planResolved)) {
      throw new Error(`Ownership plan file not found: ${planResolved}.`);
    }
    try {
      ownershipPlan = JSON.parse(fs.readFileSync(planResolved, 'utf8'));
    } catch (err) {
      throw new Error(`Invalid JSON in ownership plan ${planResolved}: ${err.message}`);
    }
  }

  return mergeResults(handoffs, { ...options, ownershipPlan });
}

function printUsage() {
  console.log(`Usage: node scripts/merge-results.js <results.json|results-dir/> [--plan <ownership-plan.json>] [--out <merged.json>] [--json]

Merges verified subagent handoffs, enforces fresh verification evidence on every completed task,
rejects out-of-scope writes when --plan is provided, detects conflicting file modifications, and deduplicates findings.`);
}

function isDirectRun(metaUrl) {
  if (!process.argv[1]) return false;
  return path.resolve(process.argv[1]) === fileURLToPath(metaUrl);
}

if (isDirectRun(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(args.length === 0 ? 1 : 0);
  }

  const jsonOutput = args.includes('--json');
  const outIdx = args.indexOf('--out');
  const outPath = outIdx !== -1 ? args[outIdx + 1] : null;
  const planIdx = args.indexOf('--plan') !== -1 ? args.indexOf('--plan') : args.indexOf('--ownership');
  const planPath = planIdx !== -1 ? args[planIdx + 1] : null;
  if (outIdx !== -1 && !outPath) {
    console.error('Error: Missing value for --out.');
    process.exit(1);
  }
  if (planIdx !== -1 && !planPath) {
    console.error('Error: Missing value for --plan.');
    process.exit(1);
  }
  const skipIndices = new Set([outIdx + 1, planIdx + 1].filter((idx) => idx > 0));
  const inputArg = args.find((a, i) => !a.startsWith('-') && !skipIndices.has(i));

  if (!inputArg) {
    console.error('Error: Missing results JSON path or directory. Run with --help for usage.');
    process.exit(1);
  }

  try {
    const report = mergeResultsFile(inputArg, { planPath });
    if (outPath && report.merged) {
      fs.writeFileSync(path.resolve(outPath), JSON.stringify(report, null, 2) + '\n', 'utf8');
    }

    if (jsonOutput) {
      console.log(JSON.stringify(report, null, 2));
    } else if (report.merged) {
      console.log(`PASS: Merged ${report.totalHandoffs} verified handoff(s).`);
      console.log(`  Modified files: ${report.modifiedFiles.length} | Artifacts: ${report.artifacts.length} | Unique findings: ${report.findings.length} | Open risks: ${report.openRisks.length}`);
      if (outPath) console.log(`  Written to: ${outPath}`);
    } else {
      console.error(`FAIL: Merge blocked by ${report.errors.length} error(s):`);
      for (const e of report.errors) {
        console.error(`  - ${e}`);
      }
    }
    process.exit(report.merged ? 0 : 1);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
