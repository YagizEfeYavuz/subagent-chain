import { describe, it, expect } from 'vitest';
import { validateMarkdownBrief, validateJsonBrief, validateBriefFile } from '../scripts/validate-brief.js';

describe('validate-brief', () => {
  it('accepts a complete concrete Markdown brief', () => {
    const result = validateBriefFile('examples/01-parallel-research/brief-researcher.md');
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects a Markdown brief missing required sections or containing placeholders', () => {
    const broken = `# Broken Brief
## Goal
Implement <feature name> soon.
## Context
Some context that is still TBD for now.
`;
    const result = validateMarkdownBrief(broken, 'broken.md');
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Do-Not List'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Output Format'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Verification'))).toBe(true);
    expect(result.errors.some((e) => e.includes('placeholders'))).toBe(true);
  });

  it('validates JSON briefs and rejects missing verification proof', () => {
    const validJson = {
      role: 'coder',
      tier: 'medium',
      goal: 'Implement rate limiter middleware for public API routes.',
      context: ['Express router located at src/routes/public.js'],
      ownedFiles: { writeFiles: ['src/middleware/rate-limit.js'], readFiles: ['src/routes/public.js'] },
      doNot: ['Do not modify package.json or unrelated routes.'],
      outputFormat: 'Return structured handoff JSON with modifiedFiles and evidence.',
      verification: ['Run `npm test -- tests/rate-limit.test.js` and verify exit code 0.']
    };
    expect(validateJsonBrief(validJson).valid).toBe(true);

    const invalidJson = { goal: 'Short', context: 'Short' };
    const badResult = validateJsonBrief(invalidJson);
    expect(badResult.valid).toBe(false);
    expect(badResult.errors.length).toBeGreaterThan(0);
  });

  it('rejects a Markdown brief whose Verification section lacks concrete proof', () => {
    const vague = `## Goal
Build the webhook signature helper for incoming events.
## Context
Incoming webhooks use HMAC SHA-256 over the raw payload body.
## Do-Not List
Do not touch billing or authentication modules outside src/webhooks/.
## Output Format
Return structured handoff JSON with summary, modifiedFiles, and evidence.
## Verification
Make sure everything feels solid and looks clean before finishing.
`;
    const result = validateMarkdownBrief(vague, 'vague.md');
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('concrete verification evidence'))).toBe(true);
  });
});
