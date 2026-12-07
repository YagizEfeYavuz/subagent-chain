import { describe, it, expect } from 'vitest';
import { estimateComplexity, estimateComplexityFile, normalizeRawTotal } from '../scripts/estimate-complexity.js';

describe('estimate-complexity', () => {
  it('normalizes raw totals 0-18 across all 5 complexity tiers', () => {
    expect(normalizeRawTotal(0)).toBe(1);
    expect(normalizeRawTotal(3)).toBe(1);
    expect(normalizeRawTotal(4)).toBe(2);
    expect(normalizeRawTotal(7)).toBe(2);
    expect(normalizeRawTotal(8)).toBe(3);
    expect(normalizeRawTotal(11)).toBe(3);
    expect(normalizeRawTotal(12)).toBe(4);
    expect(normalizeRawTotal(15)).toBe(4);
    expect(normalizeRawTotal(16)).toBe(5);
    expect(normalizeRawTotal(18)).toBe(5);
  });

  it('recommends solo verification-before-completion for Score 1 tasks', () => {
    const result = estimateComplexity({
      title: 'Fix typo in CLI help text',
      dimensions: {
        scope: 0,
        ambiguity: 0,
        independent_subtasks: 0,
        dependency_density: 0,
        verification_cost: 1,
        failure_cost: 0
      }
    });
    expect(result.score).toBe(1);
    expect(result.rawTotal).toBe(1);
    expect(result.nextSkill).toBe('verification-before-completion');
  });

  it('scores example files accurately and routes Score 2-5 to adaptive-agent-scaling', () => {
    const research = estimateComplexityFile('examples/01-parallel-research/complexity-input.json');
    expect(research.score).toBe(3);
    expect(research.nextSkill).toBe('adaptive-agent-scaling');

    const api = estimateComplexityFile('examples/03-api-integration/complexity-input.json');
    expect(api.score).toBe(4);
    expect(api.reviewPolicy).toContain('two-stage review');
  });

  it('throws an actionable error for out-of-range dimension values', () => {
    expect(() => estimateComplexity({
      scope: 4,
      ambiguity: 1,
      independent_subtasks: 1,
      dependency_density: 1,
      verification_cost: 1,
      failure_cost: 1
    })).toThrow(/Invalid complexity dimensions/);
  });
});
