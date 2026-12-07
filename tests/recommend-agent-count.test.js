import { describe, it, expect } from 'vitest';
import { recommendAgentCount } from '../scripts/recommend-agent-count.js';

describe('recommend-agent-count', () => {
  it('handles edge case: 0 independent subtasks returns 0 subagents regardless of high score', () => {
    const result = recommendAgentCount({
      score: 4,
      subtasks: 0,
      max_agents: 8,
      budget_cap: 10,
      conflict_cap: 8,
      model_limit: 10
    });
    expect(result.recommendedAgents).toBe(0);
    expect(result.waves).toBe(0);
    expect(result.mode).toBe('solo');
    expect(result.notes.some((n) => n.includes('diminishing-returns'))).toBe(true);
  });

  it('handles edge case: subtasks exceeding caps splits work into sequential waves', () => {
    const result = recommendAgentCount({
      score: 4,
      subtasks: 12,
      max_agents: 5,
      budget_cap: 6,
      conflict_cap: 10,
      model_limit: 8
    });
    expect(result.effectiveCap).toBe(5);
    expect(result.recommendedAgents).toBe(5);
    expect(result.waves).toBe(3);
    expect(result.mode).toBe('sequential-waves');
    expect(result.bindingCaps).toContain('max_agents');
    expect(result.announcement).toContain('3 sequential waves');
  });

  it('handles edge case: high file conflict (conflict_cap=2) caps concurrency despite 7 subtasks', () => {
    const result = recommendAgentCount({
      score: 4,
      subtasks: 7,
      max_agents: 8,
      budget_cap: 10,
      conflict_cap: 2,
      model_limit: 10
    });
    expect(result.recommendedAgents).toBe(2);
    expect(result.waves).toBe(4);
    expect(result.bindingCaps).toEqual(['conflict_cap']);
    expect(result.notes.some((n) => n.includes('File conflict cap'))).toBe(true);
  });

  it('enforces Score 1 solo execution and Score 5 hierarchical orchestration with review policy', () => {
    const solo = recommendAgentCount({ score: 1, subtasks: 3, max_agents: 5 });
    expect(solo.recommendedAgents).toBe(0);
    expect(solo.mode).toBe('solo');

    const hierarchical = recommendAgentCount({
      score: 5,
      subtasks: 12,
      max_agents: 12,
      conflict_cap: 12,
      budget_cap: 12,
      model_limit: 12,
      max_depth: 2
    });
    expect(hierarchical.recommendedAgents).toBe(12);
    expect(hierarchical.mode).toBe('hierarchical');
    expect(hierarchical.reviewPolicy).toContain('every level');
  });

  it('scales mid-flight from 3 agents to 8 agents when failures and discovered subtasks arrive', () => {
    const expanded = recommendAgentCount({
      score: 4,
      subtasks: 3,
      discovered: 5,
      failures: 2,
      max_agents: 8,
      conflict_cap: 8,
      token_budget: 150000,
      tokens_per_agent: 15000,
      model_limit: 10
    });
    expect(expanded.independentSubtasks).toBe(8);
    expect(expanded.recommendedAgents).toBe(8);
    expect(expanded.waves).toBe(1);
    expect(expanded.midFlightAction).toBe('scale-up-or-split');
  });
});
