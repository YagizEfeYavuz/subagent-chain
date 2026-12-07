#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true });

export const DIMENSIONS = [
  'scope',
  'ambiguity',
  'independent_subtasks',
  'dependency_density',
  'verification_cost',
  'failure_cost'
];

const dimensionSchema = {
  type: 'object',
  required: DIMENSIONS,
  additionalProperties: false,
  properties: {
    scope: { type: 'integer', minimum: 0, maximum: 3 },
    ambiguity: { type: 'integer', minimum: 0, maximum: 3 },
    independent_subtasks: { type: 'integer', minimum: 0, maximum: 3 },
    dependency_density: { type: 'integer', minimum: 0, maximum: 3 },
    verification_cost: { type: 'integer', minimum: 0, maximum: 3 },
    failure_cost: { type: 'integer', minimum: 0, maximum: 3 }
  }
};

const validateDimensions = ajv.compile(dimensionSchema);

const DIMENSION_LABELS = {
  scope: ['Single file or source', '2-3 files / 1 module', '4-10 files / 2-3 modules', '10+ files or cross-system'],
  ambiguity: ['Exact spec, zero research', 'Minor lookup needed', 'Open design choices', 'Deep investigation needed'],
  independent_subtasks: ['0-1 atomic task', '2 independent units', '3-5 independent units', '6+ independent units'],
  dependency_density: ['Completely independent', 'Linear 2-step chain', 'Branched DAG', 'Tightly coupled shared state'],
  verification_cost: ['Single fast check', 'Unit tests in 1 module', 'Integration + code review', 'Multi-layer E2E + security review'],
  failure_cost: ['Trivially reversible', 'Local rollback easy', 'User-visible regression', 'Data loss, security, or breaking API']
};

const SCORE_METADATA = {
  1: {
    label: 'Trivial / Solo',
    defaultSubagentRange: '0 (orchestrator executes directly)',
    nextSkill: 'verification-before-completion',
    reviewPolicy: 'Standard self-verification with fresh command output'
  },
  2: {
    label: 'Low',
    defaultSubagentRange: '1-2 subagents',
    nextSkill: 'adaptive-agent-scaling',
    reviewPolicy: 'Standard handoff verification'
  },
  3: {
    label: 'Moderate',
    defaultSubagentRange: '3-5 subagents',
    nextSkill: 'adaptive-agent-scaling',
    reviewPolicy: 'Conflict check + handoff verification'
  },
  4: {
    label: 'High',
    defaultSubagentRange: '6-10 subagents',
    nextSkill: 'adaptive-agent-scaling',
    reviewPolicy: 'Mandatory two-stage review (spec compliance, then code quality)'
  },
  5: {
    label: 'Extreme / Hierarchical',
    defaultSubagentRange: '10+ subagents (hierarchical sub-orchestrators)',
    nextSkill: 'adaptive-agent-scaling',
    reviewPolicy: 'Hierarchical sub-orchestrators with mandatory two-stage review at every level'
  }
};

export function normalizeRawTotal(rawTotal) {
  if (rawTotal <= 3) return 1;
  if (rawTotal <= 7) return 2;
  if (rawTotal <= 11) return 3;
  if (rawTotal <= 15) return 4;
  return 5;
}

export function estimateComplexity(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Complexity input must be a JSON object with the 6 required dimensions (0-3 each).');
  }

  const dims = input.dimensions && typeof input.dimensions === 'object'
    ? input.dimensions
    : Object.fromEntries(DIMENSIONS.filter((k) => k in input).map((k) => [k, input[k]]));

  if (!validateDimensions(dims)) {
    const details = (validateDimensions.errors || [])
      .map((e) => `${e.instancePath || '(root)'} ${e.message}`)
      .join('; ');
    throw new Error(`Invalid complexity dimensions: ${details}. Required integers (0-3): ${DIMENSIONS.join(', ')}.`);
  }

  const rawTotal = DIMENSIONS.reduce((sum, key) => sum + dims[key], 0);
  const score = normalizeRawTotal(rawTotal);
  const meta = SCORE_METADATA[score];

  const breakdown = DIMENSIONS.map((key) => ({
    dimension: key,
    value: dims[key],
    max: 3,
    meaning: DIMENSION_LABELS[key][dims[key]],
    note: input.notes && input.notes[key] ? input.notes[key] : null
  }));

  const highDrivers = breakdown.filter((b) => b.value >= 2).map((b) => `${b.dimension}=${b.value}`);
  const rationale = highDrivers.length > 0
    ? `Normalized score ${score}/5 (raw ${rawTotal}/18), driven by ${highDrivers.join(', ')}.`
    : `Normalized score ${score}/5 (raw ${rawTotal}/18); all dimensions are minimal or low.`;

  return {
    title: input.title || 'Untitled Task',
    score,
    rawTotal,
    maxRawTotal: 18,
    label: meta.label,
    defaultSubagentRange: meta.defaultSubagentRange,
    reviewPolicy: meta.reviewPolicy,
    nextSkill: meta.nextSkill,
    rationale,
    breakdown
  };
}

export function estimateComplexityFile(filePath) {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Task specification file not found: ${resolved}. Pass a valid JSON file path.`);
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (err) {
    throw new Error(`Invalid JSON in ${resolved}: ${err.message}`);
  }
  return estimateComplexity(parsed);
}

function printUsage() {
  console.log(`Usage: node scripts/estimate-complexity.js <task-spec.json> [--json]

Scores a task from 1 to 5 using 6 dimensions (each 0-3):
  scope, ambiguity, independent_subtasks, dependency_density, verification_cost, failure_cost`);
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
    console.error('Error: Missing task spec JSON path. Run with --help for usage.');
    process.exit(1);
  }

  try {
    const result = estimateComplexityFile(fileArg);
    if (jsonOutput) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`Task Complexity: ${result.title}`);
      console.log(`  Score: ${result.score}/5 (${result.label}) | Raw total: ${result.rawTotal}/${result.maxRawTotal}`);
      console.log(`  Rationale: ${result.rationale}`);
      console.log('  Dimension Breakdown:');
      for (const b of result.breakdown) {
        console.log(`    - ${b.dimension}: ${b.value}/3 (${b.meaning})${b.note ? ` — ${b.note}` : ''}`);
      }
      console.log(`  Default scaling tier: ${result.defaultSubagentRange}`);
      console.log(`  Review policy: ${result.reviewPolicy}`);
      console.log(`  Recommended next skill: ${result.nextSkill}`);
    }
    process.exit(0);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
