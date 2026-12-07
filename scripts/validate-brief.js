#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true });

const briefJsonSchema = {
  type: 'object',
  required: ['goal', 'context', 'doNot', 'outputFormat', 'verification'],
  additionalProperties: true,
  properties: {
    role: { type: 'string', minLength: 1 },
    tier: { type: 'string', enum: ['strong', 'medium', 'fast'] },
    goal: { type: 'string', minLength: 10 },
    context: {
      oneOf: [
        { type: 'string', minLength: 10 },
        { type: 'array', minItems: 1, items: { type: 'string', minLength: 3 } }
      ]
    },
    ownedFiles: {
      type: 'object',
      properties: {
        writeFiles: { type: 'array', items: { type: 'string', minLength: 1 } },
        readFiles: { type: 'array', items: { type: 'string', minLength: 1 } }
      }
    },
    doNot: {
      oneOf: [
        { type: 'string', minLength: 10 },
        { type: 'array', minItems: 1, items: { type: 'string', minLength: 5 } }
      ]
    },
    outputFormat: { type: 'string', minLength: 10 },
    verification: {
      oneOf: [
        { type: 'string', minLength: 10 },
        { type: 'array', minItems: 1, items: { type: 'string', minLength: 5 } }
      ]
    }
  }
};

const validateBriefJson = ajv.compile(briefJsonSchema);

const REQUIRED_MD_SECTIONS = [
  { key: 'goal', label: 'Goal', pattern: /^##\s+goal\b/im },
  { key: 'context', label: 'Context', pattern: /^##\s+context\b/im },
  { key: 'doNot', label: 'Do-Not List', pattern: /^##\s+do[- ]?not(\s+list)?\b/im },
  { key: 'outputFormat', label: 'Output Format', pattern: /^##\s+output\s+format\b/im },
  { key: 'verification', label: 'Verification', pattern: /^##\s+verification\b/im }
];

const PLACEHOLDER_REGEX = /<[a-z][^>]{2,}>|\bTBD\b|\bTODO\b/i;

function extractMarkdownSections(markdown) {
  const lines = markdown.split(/\r?\n/);
  const sections = [];
  let current = null;

  for (const line of lines) {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) {
      if (current) sections.push(current);
      current = { heading: match[1], rawHeading: line, bodyLines: [] };
    } else if (current) {
      current.bodyLines.push(line);
    }
  }
  if (current) sections.push(current);
  return sections;
}

export function validateMarkdownBrief(markdown, sourceName = 'brief.md') {
  const errors = [];
  const warnings = [];

  if (!markdown || !markdown.trim()) {
    return {
      valid: false,
      source: sourceName,
      errors: ['Brief file is empty. Provide Goal, Context, Do-Not List, Output Format, and Verification sections.'],
      warnings
    };
  }

  const sections = extractMarkdownSections(markdown);

  for (const req of REQUIRED_MD_SECTIONS) {
    const found = sections.find((s) => req.pattern.test(s.rawHeading));
    if (!found) {
      errors.push(`Missing required section "## ${req.label}". Add a concrete ${req.label} section so the subagent does not guess.`);
      continue;
    }

    const body = found.bodyLines.join('\n').trim();
    if (body.length < 15) {
      errors.push(`Section "## ${found.heading}" is too short (${body.length} chars). Add concrete, actionable details.`);
    }
    if (PLACEHOLDER_REGEX.test(body)) {
      errors.push(`Section "## ${found.heading}" still contains unresolved placeholders (<...>, TODO, or TBD). Replace all placeholders before dispatching.`);
    }
  }

  const verificationSection = sections.find((s) => /^##\s+verification\b/im.test(s.rawHeading));
  if (verificationSection) {
    const body = verificationSection.bodyLines.join('\n');
    const hasConcreteProof = /`[^`]+`|exit\s*(code\s*)?0|diff|test|output|command|verify/i.test(body);
    if (!hasConcreteProof) {
      errors.push('Verification section must specify concrete verification evidence (a command in backticks, exit code 0, test output, or diff check).');
    }
  }

  const hasOwnership = sections.some((s) => /^##\s+(owned\s+files|file\s+ownership|scope)/im.test(s.rawHeading));
  if (!hasOwnership) {
    warnings.push('No "## Owned Files & Boundaries" section found. Add explicit writeFiles/readFiles if this agent modifies files.');
  }

  return {
    valid: errors.length === 0,
    source: sourceName,
    sectionsFound: sections.map((s) => s.heading),
    errors,
    warnings
  };
}

export function validateJsonBrief(data, sourceName = 'brief.json') {
  const errors = [];
  const warnings = [];

  const ok = validateBriefJson(data);
  if (!ok) {
    for (const err of validateBriefJson.errors || []) {
      const loc = err.instancePath || '(root)';
      errors.push(`Schema error at ${loc}: ${err.message}.`);
    }
  }

  const serialized = JSON.stringify(data);
  if (PLACEHOLDER_REGEX.test(serialized)) {
    errors.push('Brief JSON contains unresolved placeholders (<...>, TODO, or TBD). Replace all placeholders before dispatch.');
  }

  if (data && !data.ownedFiles) {
    warnings.push('Brief JSON omits "ownedFiles". Declare writeFiles/readFiles when mutating repository files.');
  }

  return {
    valid: errors.length === 0,
    source: sourceName,
    errors,
    warnings
  };
}

export function validateBriefFile(filePath) {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Brief file not found: ${resolved}. Pass a valid path to a Markdown (.md) or JSON (.json) brief.`);
  }

  const raw = fs.readFileSync(resolved, 'utf8');
  if (resolved.endsWith('.json')) {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      throw new Error(`Invalid JSON in ${resolved}: ${err.message}`);
    }
    return validateJsonBrief(parsed, filePath);
  }
  return validateMarkdownBrief(raw, filePath);
}

function printUsage() {
  console.log(`Usage: node scripts/validate-brief.js <brief.md|brief.json> [--json]

Validates a subagent brief for required sections (Goal, Context, Do-Not List,
Output Format, Verification), unresolved placeholders, and concrete verification proof.`);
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
    console.error('Error: Missing brief file path. Run with --help for usage.');
    process.exit(1);
  }

  try {
    const result = validateBriefFile(fileArg);
    if (jsonOutput) {
      console.log(JSON.stringify(result, null, 2));
    } else if (result.valid) {
      console.log(`PASS: Brief "${result.source}" is valid and ready for dispatch.`);
      for (const w of result.warnings) {
        console.log(`  WARN: ${w}`);
      }
    } else {
      console.error(`FAIL: Brief "${result.source}" has ${result.errors.length} error(s):`);
      for (const e of result.errors) {
        console.error(`  - ${e}`);
      }
      for (const w of result.warnings) {
        console.error(`  WARN: ${w}`);
      }
    }
    process.exit(result.valid ? 0 : 1);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
