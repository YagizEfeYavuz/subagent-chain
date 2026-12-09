import { describe, it, expect } from 'vitest';
import { planWaves } from '../scripts/plan-waves.js';
import { checkConflicts } from '../scripts/check-conflicts.js';

describe('plan-waves', () => {
  it('schedules DAG dependencies, write-write overlaps, and write-read hazards into conflict-free waves', () => {
    const input = {
      tasks: [
        { id: 'T1', agent: 'coder-types', depends_on: [], writeFiles: ['src/types.ts'], readFiles: [] },
        { id: 'T2', agent: 'coder-auth', depends_on: [], writeFiles: ['src/auth/'], readFiles: ['src/types.ts'] },
        { id: 'T3', agent: 'coder-billing', depends_on: [], writeFiles: ['src/billing/'], readFiles: [] },
        { id: 'T4', agent: 'coder-billing-v2', depends_on: [], writeFiles: ['src/billing/invoice.ts'], readFiles: [] },
        { id: 'T5', agent: 'integrator', depends_on: ['T2', 'T4'], writeFiles: ['src/app.ts'], readFiles: ['src/auth/', 'src/billing/'] }
      ]
    };

    const report = planWaves(input);
    expect(report.conflictFree).toBe(true);

    const waveById = Object.fromEntries(report.tasks.map((t) => [t.id, t.wave]));
    // T1 writes src/types.ts which T2 reads -> T1 runs before T2
    expect(waveById.T1).toBe(1);
    expect(waveById.T2).toBeGreaterThan(waveById.T1);
    // T3 and T4 conflict on src/billing/ -> must be in different waves
    expect(waveById.T3).not.toBe(waveById.T4);
    // T5 depends on both T2 and T4 -> must run strictly after both
    expect(waveById.T5).toBeGreaterThan(Math.max(waveById.T2, waveById.T4));

    const conflictCheck = checkConflicts({ tasks: report.tasks });
    expect(conflictCheck.conflictFree).toBe(true);
  });

  it('respects max_agents cap per wave', () => {
    const input = {
      tasks: [
        { id: 'T1', writeFiles: ['src/a.js'] },
        { id: 'T2', writeFiles: ['src/b.js'] },
        { id: 'T3', writeFiles: ['src/c.js'] },
        { id: 'T4', writeFiles: ['src/d.js'] },
        { id: 'T5', writeFiles: ['src/e.js'] }
      ]
    };

    const report = planWaves(input, { maxAgents: 2 });
    expect(report.effectiveCap).toBe(2);
    expect(report.maxWaveSize).toBeLessThanOrEqual(2);
    expect(report.waveCount).toBe(3);
  });

  it('rejects dependency cycles and missing dependencies', () => {
    expect(() =>
      planWaves({
        tasks: [
          { id: 'A', dependsOn: ['B'], writeFiles: ['a.js'] },
          { id: 'B', dependsOn: ['A'], writeFiles: ['b.js'] }
        ]
      })
    ).toThrow(/Dependency cycle detected/);

    expect(() =>
      planWaves({
        tasks: [{ id: 'A', dependsOn: ['MISSING'], writeFiles: ['a.js'] }]
      })
    ).toThrow(/unknown task "MISSING"/);
  });
});
