#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KEBAB_CASE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_LINES = 300;
const MAX_DESCRIPTION_CHARS = 250;
const HARDCODED_MODEL_REGEX = /\b(?:gpt-4[a-z0-9.-]*|gpt-5[a-z0-9.-]*|claude-(?:3|4|sonnet|opus|haiku)[a-z0-9.-]*|gemini-(?:1\.5|2\.[05]|3\.[0-9])[a-z0-9.-]*|o1-(?:mini|preview)|o3-mini)\b/i;
// Installed skills run inside other projects, where this repo's scripts/ and skills/ folders do not exist.
const UNPORTABLE_REF_REGEX = /node\s+scripts\/[\w-]+\.js|(?<![\w-])skills\/[a-z0-9-]+\/SKILL\.md/g;
const REQUIRED_HEADINGS = [
  { label: '## When to use', regex: /^##\s+When to use\s*$/m },
  { label: '## When not to use', regex: /^##\s+When not to use\s*$/m },
  { label: '## Steps', regex: /^##\s+Steps\s*$/m },
  { label: '## Common mistakes', regex: /^##\s+Common mistakes\s*$/m },
  { label: '## Next skill', regex: /^##\s+Next skill\s*$/m }
];

export function findUnportableRefs(content) {
  return content.match(UNPORTABLE_REF_REGEX) || [];
}

export function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return null;

  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    fields[key] = val;
  }
  return fields;
}

function extractNextSkillSection(content) {
  const startMatch = content.match(/^##\s+Next skill\s*$/m);
  if (!startMatch || startMatch.index === undefined) return '';
  const afterHeading = content.slice(startMatch.index + startMatch[0].length);
  const nextHeading = afterHeading.match(/\r?\n##\s+/);
  return nextHeading && nextHeading.index !== undefined
    ? afterHeading.slice(0, nextHeading.index)
    : afterHeading;
}

function extractReferencedSkills(nextSkillBody) {
  const refs = new Set();

  // Match markdown links like [skill-name](../skill-name/SKILL.md)
  for (const m of nextSkillBody.matchAll(/\(\.\.\/([a-z0-9-]+)\/SKILL\.md\)/gi)) {
    refs.add(m[1]);
  }
  // Match explicit standalone skills/<name> references (avoid matching *-skills/SKILL.md)
  for (const m of nextSkillBody.matchAll(/(?:^|[\s(`"'])skills\/([a-z0-9-]+)\b/gi)) {
    refs.add(m[1]);
  }

  return [...refs];
}

export function validateSkillsDirectory(skillsDir) {
  const resolvedDir = path.resolve(skillsDir);
  if (!fs.existsSync(resolvedDir)) {
    throw new Error(`Skills directory not found: ${resolvedDir}.`);
  }

  const entries = fs.readdirSync(resolvedDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (entries.length === 0) {
    throw new Error(`No skill directories found in ${resolvedDir}.`);
  }

  const knownSkills = new Set(entries);
  const results = [];
  let totalErrors = 0;

  for (const folder of entries) {
    const errors = [];
    const skillPath = path.join(resolvedDir, folder, 'SKILL.md');

    if (!KEBAB_CASE_REGEX.test(folder)) {
      errors.push(`Folder name "${folder}" is not valid ASCII kebab-case.`);
    }

    if (!fs.existsSync(skillPath)) {
      errors.push(`Missing SKILL.md inside skills/${folder}/.`);
      totalErrors += errors.length;
      results.push({ skill: folder, valid: false, lines: 0, nextSkills: [], errors });
      continue;
    }

    const content = fs.readFileSync(skillPath, 'utf8');
    const lineCount = content.split(/\r?\n/).length;

    if (lineCount > MAX_LINES) {
      errors.push(`SKILL.md exceeds ${MAX_LINES} lines (${lineCount} lines). Move heavy references into references/ or templates/.`);
    }

    const fm = parseFrontmatter(content);
    if (!fm) {
      errors.push('Missing or malformed YAML frontmatter (expected leading --- block with name and description).');
    } else {
      if (!fm.name) {
        errors.push('Frontmatter missing required "name" field.');
      } else if (fm.name !== folder) {
        errors.push(`Frontmatter name "${fm.name}" does not match folder name "${folder}".`);
      }

      if (!fm.description) {
        errors.push('Frontmatter missing required "description" field.');
      } else if (fm.description.length > MAX_DESCRIPTION_CHARS) {
        errors.push(`Frontmatter description is ${fm.description.length} chars (max ${MAX_DESCRIPTION_CHARS}); descriptions are loaded into every session's context.`);
      } else if (!fm.description.startsWith('Use when ')) {
        errors.push(`Frontmatter description must start with "Use when " (got: "${fm.description.slice(0, 40)}...").`);
      }
    }

    const modelMatch = content.match(HARDCODED_MODEL_REGEX);
    if (modelMatch) {
      errors.push(`Hardcoded vendor model name "${modelMatch[0]}" found. Use capability tiers ("strong", "medium", "fast") per model-routing-and-cost.`);
    }

    for (const ref of findUnportableRefs(content)) {
      errors.push(`Repo-relative reference "${ref}" breaks in other projects. Use a "subagent-chain <command>" or the skill name.`);
    }

    for (const req of REQUIRED_HEADINGS) {
      if (!req.regex.test(content)) {
        errors.push(`Missing required section "${req.label}".`);
      }
    }

    const nextSection = extractNextSkillSection(content);
    const nextSkills = extractReferencedSkills(nextSection);

    if (nextSkills.length === 0) {
      errors.push('Section "## Next skill" must link to at least one existing skill (e.g., [skill-name](../skill-name/SKILL.md)).');
    } else {
      for (const target of nextSkills) {
        if (!knownSkills.has(target)) {
          errors.push(`Broken "Next skill" reference: "${target}" does not exist in skills/.`);
        }
      }
    }

    totalErrors += errors.length;
    results.push({
      skill: folder,
      valid: errors.length === 0,
      lines: lineCount,
      nextSkills,
      errors
    });
  }

  // Verify skill graph reachability from entry skill when present
  const unreachableSkills = [];
  if (knownSkills.has('using-subagent-chain')) {
    const graph = new Map(results.map((r) => [r.skill, r.nextSkills]));
    const visited = new Set(['using-subagent-chain']);
    const queue = ['using-subagent-chain'];

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const next of graph.get(cur) || []) {
        if (knownSkills.has(next) && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }

    for (const r of results) {
      if (!visited.has(r.skill)) {
        unreachableSkills.push(r.skill);
        r.errors.push(`Skill "${r.skill}" is unreachable from "using-subagent-chain" via Next skill links.`);
        r.valid = false;
        totalErrors++;
      }
    }
  }

  return {
    valid: totalErrors === 0,
    totalSkills: entries.length,
    totalErrors,
    unreachableSkills,
    results
  };
}

function printUsage() {
  console.log(`Usage: node scripts/validate-skills.js [--dir <skills-dir>] [--json]

Validates all skills/*/SKILL.md files:
  - ASCII kebab-case directory names matching frontmatter "name"
  - Valid YAML frontmatter with "description" starting with "Use when "
  - Description length <= 250 characters
  - File length <= 300 lines
  - Required sections: When to use, When not to use, Steps, Common mistakes, Next skill
  - All "Next skill" references resolve to existing skill folders
  - No repo-relative references (node scripts/*.js, skills/<name>/SKILL.md)`);
}

function isDirectRun(metaUrl) {
  if (!process.argv[1]) return false;
  return path.resolve(process.argv[1]) === fileURLToPath(metaUrl);
}

if (isDirectRun(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  const jsonOutput = args.includes('--json');
  const dirIdx = args.indexOf('--dir');
  const defaultSkillsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills');
  const skillsDir = dirIdx !== -1 && args[dirIdx + 1] ? args[dirIdx + 1] : defaultSkillsDir;

  try {
    const report = validateSkillsDirectory(skillsDir);
    if (jsonOutput) {
      console.log(JSON.stringify(report, null, 2));
    } else if (report.valid) {
      console.log(`PASS: All ${report.totalSkills} skills passed validation (0 errors).`);
      for (const r of report.results) {
        console.log(`  [OK] ${r.skill} (${r.lines} lines) -> ${r.nextSkills.join(', ')}`);
      }
    } else {
      console.error(`FAIL: Skill validation failed with ${report.totalErrors} error(s) across ${report.totalSkills} skills:`);
      for (const r of report.results) {
        if (!r.valid) {
          console.error(`  [FAIL] ${r.skill}:`);
          for (const e of r.errors) {
            console.error(`    - ${e}`);
          }
        }
      }
    }
    process.exit(report.valid ? 0 : 1);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
