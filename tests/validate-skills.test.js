import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import { validateSkillsDirectory, parseFrontmatter, findUnportableRefs } from '../scripts/validate-skills.js';

const tempDirs = [];

function createTempSkillsDir(skillMap) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ao-skills-test-'));
  tempDirs.push(root);
  for (const [folder, content] of Object.entries(skillMap)) {
    const dir = path.join(root, folder);
    fs.mkdirSync(dir, { recursive: true });
    if (content !== null) {
      fs.writeFileSync(path.join(dir, 'SKILL.md'), content, 'utf8');
    }
  }
  return root;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('validate-skills', () => {
  it('validates all 19 repository skills with zero errors', () => {
    const report = validateSkillsDirectory('skills');
    expect(report.valid).toBe(true);
    expect(report.totalSkills).toBe(19);
    expect(report.totalErrors).toBe(0);
  });

  it('fails when description does not start with "Use when " or name mismatches folder', () => {
    const dir = createTempSkillsDir({
      'alpha-skill': `---
name: wrong-name
description: Runs alpha workflow steps.
---
# Alpha
## When to use
Use alpha.
## When not to use
Skip when trivial.
## Steps
1. Do step.
## Common mistakes
- Bad mistake.
## Next skill
- [beta-skill](../beta-skill/SKILL.md)
`,
      'beta-skill': `---
name: beta-skill
description: Use when testing valid target links.
---
# Beta
## When to use
Use beta.
## When not to use
Never skip.
## Steps
1. Run check.
## Common mistakes
- None.
## Next skill
- [alpha-skill](../alpha-skill/SKILL.md)
`
    });
    const report = validateSkillsDirectory(dir);
    expect(report.valid).toBe(false);
    const alpha = report.results.find((r) => r.skill === 'alpha-skill');
    expect(alpha.errors.some((e) => e.includes('does not match folder name'))).toBe(true);
    expect(alpha.errors.some((e) => e.includes('must start with "Use when "'))).toBe(true);
  });

  it('fails when Next skill references a non-existent skill directory', () => {
    const dir = createTempSkillsDir({
      'dangling-skill': `---
name: dangling-skill
description: Use when checking broken next-skill links.
---
# Dangling
## When to use
Always.
## When not to use
Never.
## Steps
1. Run.
## Common mistakes
- Broken link.
## Next skill
- [ghost-skill](../ghost-skill/SKILL.md)
`
    });
    const report = validateSkillsDirectory(dir);
    expect(report.valid).toBe(false);
    expect(report.results[0].errors.some((e) => e.includes('Broken "Next skill" reference: "ghost-skill"'))).toBe(true);
  });

  it('parses frontmatter cleanly including quoted values', () => {
    const fm = parseFrontmatter('---\nname: sample\ndescription: "Use when testing quotes."\n---\n# Body\n');
    expect(fm).toEqual({ name: 'sample', description: 'Use when testing quotes.' });
  });

  it('rejects hardcoded vendor model names and unreachable orphan skills', () => {
    const dir = createTempSkillsDir({
      'using-subagent-chain': `---
name: using-subagent-chain
description: Use when starting orchestration tasks.
---
# Entry
## When to use
Always.
## When not to use
Never.
## Steps
1. Route with gpt-4o directly.
## Common mistakes
- Hardcoding models.
## Next skill
- [using-subagent-chain](../using-subagent-chain/SKILL.md)
`,
      'orphan-skill': `---
name: orphan-skill
description: Use when verifying reachability checks.
---
# Orphan
## When to use
Always.
## When not to use
Never.
## Steps
1. Run.
## Common mistakes
- None.
## Next skill
- [using-subagent-chain](../using-subagent-chain/SKILL.md)
`
    });
    const report = validateSkillsDirectory(dir);
    expect(report.valid).toBe(false);
    expect(report.unreachableSkills).toEqual(['orphan-skill']);
    const entry = report.results.find((r) => r.skill === 'using-subagent-chain');
    expect(entry.errors.some((e) => e.includes('Hardcoded vendor model name'))).toBe(true);
  });
});

describe('portable references', () => {
  it('flags repo-relative script and skill paths', () => {
    expect(findUnportableRefs('Run `node scripts/check-conflicts.js x.json` per `skills/result-merging/SKILL.md`.'))
      .toEqual(['node scripts/check-conflicts.js', 'skills/result-merging/SKILL.md']);
  });

  it('accepts CLI commands, sibling links and skill names', () => {
    expect(findUnportableRefs('`subagent-chain check-conflicts`, [writing-skills](../writing-skills/SKILL.md), `result-merging`')).toEqual([]);
  });

  it('keeps every shipped skill, command and AGENTS.md runnable from another project', () => {
    const files = ['AGENTS.md', 'rules/AGENTS.md']
      .concat(fs.readdirSync('commands').map((f) => path.join('commands', f)))
      .concat(fs.readdirSync('skills', { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => path.join('skills', f)));
    const offenders = files.flatMap((f) => findUnportableRefs(fs.readFileSync(f, 'utf8')).map((ref) => `${f}: ${ref}`));
    expect(offenders).toEqual([]);
  });
});
