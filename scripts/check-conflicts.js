#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true });

const ownershipSchema = {
  type: 'object',
  required: ['tasks'],
  properties: {
    tasks: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        required: ['id', 'agent', 'writeFiles'],
        properties: {
          id: { type: 'string', minLength: 1 },
          agent: { type: 'string', minLength: 1 },
          wave: { type: 'integer', minimum: 1 },
          writeFiles: { type: 'array', items: { type: 'string', minLength: 1 } },
          readFiles: { type: 'array', items: { type: 'string', minLength: 1 } }
        }
      }
    }
  }
};

const validateOwnership = ajv.compile(ownershipSchema);

function normalizePath(p) {
  return p
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/\/+/g, '/');
}

function normalizePattern(p) {
  const norm = normalizePath(p);
  if (norm === '/') return '/';
  if (norm.endsWith('/')) return `${norm}**`;
  return norm;
}

function globToRegex(pattern) {
  const norm = normalizePattern(pattern);
  let regexStr = '^';
  let i = 0;
  while (i < norm.length) {
    const ch = norm[i];
    if (ch === '*' && norm[i + 1] === '*') {
      if (norm[i + 2] === '/') {
        regexStr += '(?:.*/)?';
        i += 3;
      } else {
        regexStr += '.*';
        i += 2;
      }
    } else if (ch === '*') {
      regexStr += '[^/]*';
      i += 1;
    } else if (ch === '?') {
      regexStr += '[^/]';
      i += 1;
    } else {
      regexStr += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
      i += 1;
    }
  }
  regexStr += '$';
  return new RegExp(regexStr);
}

/**
 * Checks whether a concrete file path falls within any allowed writeFiles pattern.
 */
export function isPathAllowed(filePath, allowedPatterns = []) {
  const target = normalizePath(filePath).replace(/\/+$/, '');
  for (const rawPattern of allowedPatterns || []) {
    const normPattern = normalizePattern(rawPattern);
    if (normPattern.endsWith('/**')) {
      const prefix = normPattern.slice(0, -3);
      if (target === prefix || target.startsWith(`${prefix}/`)) return true;
    }
    if (globToRegex(normPattern).test(target)) return true;
  }
  return false;
}

function hasWildcard(pattern) {
  return /[*?]/.test(pattern);
}

function staticPrefix(pattern) {
  const norm = normalizePattern(pattern);
  const idx = norm.search(/[*?]/);
  return idx === -1 ? norm : norm.slice(0, idx);
}

export function pathsOverlap(rawA, rawB) {
  const a = normalizePattern(rawA);
  const b = normalizePattern(rawB);
  if (a === b) return true;

  if (!hasWildcard(a) && isPathAllowed(a, [b])) return true;
  if (!hasWildcard(b) && isPathAllowed(b, [a])) return true;

  if (hasWildcard(a) && hasWildcard(b)) {
    const prefA = staticPrefix(a);
    const prefB = staticPrefix(b);
    if (prefA === '' || prefB === '') return true;
    if (prefA.startsWith(prefB) || prefB.startsWith(prefA)) return true;
  }

  return false;
}

export function checkConflicts(plan) {
  if (!validateOwnership(plan)) {
    const details = (validateOwnership.errors || [])
      .map((e) => `${e.instancePath || '(root)'} ${e.message}`)
      .join('; ');
    throw new Error(`Invalid ownership plan JSON: ${details}. Expected { "tasks": [{ "id", "agent", "wave", "writeFiles", "readFiles" }] }.`);
  }

  const writeWriteConflicts = [];
  const writeReadHazards = [];
  const waves = new Map();

  for (const task of plan.tasks) {
    const wave = task.wave ?? 1;
    if (!waves.has(wave)) waves.set(wave, []);
    waves.get(wave).push(task);
  }

  let maxWaveParallelCapacity = 0;

  for (const [wave, tasks] of [...waves.entries()].sort((a, b) => a[0] - b[0])) {
    const adj = new Map(tasks.map((t) => [t.id, new Set()]));

    for (let i = 0; i < tasks.length; i++) {
      for (let j = i + 1; j < tasks.length; j++) {
        const t1 = tasks[i];
        const t2 = tasks[j];
        if (t1.agent === t2.agent) continue;

        for (const f1 of t1.writeFiles || []) {
          for (const f2 of t2.writeFiles || []) {
            if (pathsOverlap(f1, f2)) {
              adj.get(t1.id).add(t2.id);
              adj.get(t2.id).add(t1.id);
              writeWriteConflicts.push({
                wave,
                type: 'write-write',
                tasks: [t1.id, t2.id],
                agents: [t1.agent, t2.agent],
                paths: [f1, f2],
                remediation: `Assign ${t1.id} and ${t2.id} to the same agent OR move ${t2.id} to Wave ${wave + 1}.`
              });
            }
          }
        }
      }
    }

    for (const writer of tasks) {
      for (const reader of tasks) {
        if (writer.id === reader.id || writer.agent === reader.agent) continue;
        for (const wf of writer.writeFiles || []) {
          for (const rf of reader.readFiles || []) {
            if (pathsOverlap(wf, rf)) {
              writeReadHazards.push({
                wave,
                type: 'write-read',
                writer: { task: writer.id, agent: writer.agent, path: wf },
                reader: { task: reader.id, agent: reader.agent, path: rf },
                remediation: `Move reader ${reader.id} (${reader.agent}) to Wave ${wave + 1} so it reads verified output from ${writer.id}.`
              });
            }
          }
        }
      }
    }

    // Estimate conflict_cap for this wave via connected components of write-conflicting tasks
    const visited = new Set();
    let independentClusters = 0;
    for (const t of tasks) {
      if (visited.has(t.id)) continue;
      independentClusters++;
      const stack = [t.id];
      while (stack.length > 0) {
        const cur = stack.pop();
        if (visited.has(cur)) continue;
        visited.add(cur);
        for (const next of adj.get(cur) || []) {
          if (!visited.has(next)) stack.push(next);
        }
      }
    }
    if (independentClusters > maxWaveParallelCapacity) {
      maxWaveParallelCapacity = independentClusters;
    }
  }

  return {
    conflictFree: writeWriteConflicts.length === 0 && writeReadHazards.length === 0,
    totalTasks: plan.tasks.length,
    waveCount: waves.size,
    recommendedConflictCap: maxWaveParallelCapacity,
    writeWriteConflicts,
    writeReadHazards
  };
}

export function checkConflictsFile(filePath) {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Ownership plan file not found: ${resolved}. Pass a valid JSON file path.`);
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (err) {
    throw new Error(`Failed to parse JSON in ${resolved}: ${err.message}`);
  }
  return checkConflicts(parsed);
}

function printUsage() {
  console.log(`Usage: node scripts/check-conflicts.js <ownership-plan.json> [--json]

Detects write-write overlaps and write-read hazards across subagents in the same wave,
and computes recommendedConflictCap for adaptive-agent-scaling.`);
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
  const fileArg = args.find((a) => !a.startsWith('-'));

  if (!fileArg) {
    console.error('Error: Missing ownership plan JSON path. Run with --help for usage.');
    process.exit(1);
  }

  try {
    const report = checkConflictsFile(fileArg);
    if (jsonOutput) {
      console.log(JSON.stringify(report, null, 2));
    } else if (report.conflictFree) {
      console.log(`PASS: Zero conflicts across ${report.totalTasks} task(s) in ${report.waveCount} wave(s). Recommended conflict_cap: ${report.recommendedConflictCap}.`);
    } else {
      console.error(`FAIL: Found ${report.writeWriteConflicts.length} write-write conflict(s) and ${report.writeReadHazards.length} write-read hazard(s).`);
      for (const c of report.writeWriteConflicts) {
        console.error(`  [WRITE-WRITE Wave ${c.wave}] ${c.tasks.join(' vs ')} (${c.paths.join(' <-> ')}) -> ${c.remediation}`);
      }
      for (const h of report.writeReadHazards) {
        console.error(`  [WRITE-READ Wave ${h.wave}] writer ${h.writer.task} (${h.writer.path}) vs reader ${h.reader.task} (${h.reader.path}) -> ${h.remediation}`);
      }
      console.error(`Recommended conflict_cap: ${report.recommendedConflictCap}`);
    }
    process.exit(report.conflictFree ? 0 : 1);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
