#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true });

const logEntrySchema = {
  type: 'object',
  required: ['agent', 'task', 'start', 'end', 'status', 'retries', 'tokens'],
  additionalProperties: true,
  properties: {
    agent: { type: 'string', minLength: 1 },
    task: { type: 'string', minLength: 1 },
    start: { type: 'string', minLength: 1 },
    end: { type: 'string', minLength: 1 },
    status: { type: 'string', enum: ['completed', 'failed', 'blocked', 'cancelled'] },
    retries: { type: 'integer', minimum: 0 },
    tokens: { type: 'integer', minimum: 0 },
    error: { type: ['string', 'null'] }
  }
};

const validateEntry = ajv.compile(logEntrySchema);

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function analyzeLogs(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('Log input must be a non-empty array of entries matching { agent, task, start, end, status, retries, tokens }.');
  }

  const parsed = entries.map((entry, index) => {
    if (!validateEntry(entry)) {
      const details = (validateEntry.errors || [])
        .map((e) => `${e.instancePath || '(root)'} ${e.message}`)
        .join('; ');
      throw new Error(`Invalid log entry at index ${index}: ${details}.`);
    }
    const startMs = Date.parse(entry.start);
    const endMs = Date.parse(entry.end);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
      throw new Error(`Invalid ISO timestamp in log entry at index ${index} (agent=${entry.agent}, task=${entry.task}).`);
    }
    if (endMs < startMs) {
      throw new Error(`Log entry at index ${index} has end timestamp earlier than start timestamp (agent=${entry.agent}, task=${entry.task}).`);
    }
    return {
      ...entry,
      startMs,
      endMs,
      durationSec: Math.round(((endMs - startMs) / 1000) * 100) / 100
    };
  });

  const statusCounts = { completed: 0, failed: 0, blocked: 0, cancelled: 0 };
  let totalTokens = 0;
  let totalRetries = 0;
  let minStart = Infinity;
  let maxEnd = -Infinity;

  for (const e of parsed) {
    statusCounts[e.status]++;
    totalTokens += e.tokens;
    totalRetries += e.retries;
    if (e.startMs < minStart) minStart = e.startMs;
    if (e.endMs > maxEnd) maxEnd = e.endMs;
  }

  const medianTokens = median(parsed.map((e) => e.tokens));
  const anomalies = [];

  for (const e of parsed) {
    if (e.status === 'failed' || e.status === 'blocked') {
      anomalies.push({
        severity: 'high',
        type: 'task-failure',
        agent: e.agent,
        task: e.task,
        detail: `Status is "${e.status}" after ${e.retries} retry/retries.${e.error ? ` Error: ${e.error}` : ''}`,
        action: e.retries >= 2
          ? 'Apply failure-recovery Strike 2/3: split task or orchestrator takeover.'
          : 'Apply failure-recovery Strike 1: tighten brief and retry once.'
      });
    }
    if (e.retries >= 2) {
      anomalies.push({
        severity: 'medium',
        type: 'retry-hotspot',
        agent: e.agent,
        task: e.task,
        detail: `Consumed ${e.retries} retries.`,
        action: 'Run /scale-agents and split task via task-decomposition.'
      });
    }
    if (medianTokens > 0 && e.tokens > medianTokens * 2) {
      anomalies.push({
        severity: 'medium',
        type: 'token-outlier',
        agent: e.agent,
        task: e.task,
        detail: `Used ${e.tokens} tokens (> 2x median of ${medianTokens}).`,
        action: 'Apply context-management to trim brief context and cap retry loops.'
      });
    }
  }

  const recommendations = [];
  if (totalRetries >= 2 || statusCounts.failed > 0) {
    recommendations.push('Trigger /scale-agents (adaptive-agent-scaling) and follow failure-recovery ladder for failing/retrying tasks.');
  }
  if (anomalies.some((a) => a.type === 'token-outlier')) {
    recommendations.push('Audit bloated worker briefs using context-management and route routine steps to medium/fast tiers.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Execution looks healthy. Proceed to result-merging and verification-before-completion.');
  }

  const wallClockSec = Math.round(((maxEnd - minStart) / 1000) * 100) / 100;
  const totalAgentSec = Math.round(parsed.reduce((acc, e) => acc + e.durationSec, 0) * 100) / 100;

  return {
    summary: {
      totalEntries: parsed.length,
      statusCounts,
      failureRate: Math.round(((statusCounts.failed + statusCounts.blocked) / parsed.length) * 1000) / 10,
      totalRetries,
      totalTokens,
      medianTokens,
      wallClockSec,
      totalAgentSec,
      effectiveParallelism: wallClockSec > 0 ? Math.round((totalAgentSec / wallClockSec) * 100) / 100 : 1
    },
    anomalies,
    recommendations
  };
}

export function analyzeLogsFile(filePath) {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Log file not found: ${resolved}. Pass a JSON or JSONL execution log path.`);
  }
  const raw = fs.readFileSync(resolved, 'utf8').trim();
  if (!raw) {
    throw new Error(`Log file is empty: ${resolved}.`);
  }

  let entries;
  if (resolved.endsWith('.jsonl')) {
    entries = raw.split(/\r?\n/).filter(Boolean).map((line, i) => {
      try {
        return JSON.parse(line);
      } catch (err) {
        throw new Error(`Invalid JSONL at line ${i + 1} in ${resolved}: ${err.message}`);
      }
    });
  } else {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      throw new Error(`Invalid JSON in ${resolved}: ${err.message}`);
    }
    entries = Array.isArray(parsed) ? parsed : parsed.entries;
  }

  return analyzeLogs(entries);
}

function printUsage() {
  console.log(`Usage: node scripts/analyze-logs.js <agent-logs.json|agent-logs.jsonl> [--json]

Analyzes multi-agent execution logs ({ agent, task, start, end, status, retries, tokens })
to report duration, parallelism, token outliers, retry hotspots, and recovery actions.`);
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
    console.error('Error: Missing log file path. Run with --help for usage.');
    process.exit(1);
  }

  try {
    const report = analyzeLogsFile(fileArg);
    if (jsonOutput) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      const s = report.summary;
      console.log(`Log Analysis Summary (${s.totalEntries} entries)`);
      console.log(`  Statuses: completed=${s.statusCounts.completed}, failed=${s.statusCounts.failed}, blocked=${s.statusCounts.blocked}, cancelled=${s.statusCounts.cancelled} (failure rate: ${s.failureRate}%)`);
      console.log(`  Retries: ${s.totalRetries} | Tokens: ${s.totalTokens} (median: ${s.medianTokens})`);
      console.log(`  Wall clock: ${s.wallClockSec}s | Agent work: ${s.totalAgentSec}s | Parallelism: ${s.effectiveParallelism}x`);
      if (report.anomalies.length > 0) {
        console.log(`  Anomalies (${report.anomalies.length}):`);
        for (const a of report.anomalies) {
          console.log(`    - [${a.severity.toUpperCase()} ${a.type}] ${a.agent}/${a.task}: ${a.detail} -> ${a.action}`);
        }
      } else {
        console.log('  Anomalies: none');
      }
      console.log('  Recommendations:');
      for (const r of report.recommendations) {
        console.log(`    - ${r}`);
      }
    }
    process.exit(0);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
