import { describe, it, expect } from 'vitest';
import { checkConflicts, checkConflictsFile, isPathAllowed, pathsOverlap } from '../scripts/check-conflicts.js';

describe('check-conflicts', () => {
  it('passes cleanly on conflict-free multi-wave ownership plan', () => {
    const report = checkConflictsFile('examples/02-multi-module-refactor/ownership-plan.json');
    expect(report.conflictFree).toBe(true);
    expect(report.writeWriteConflicts).toEqual([]);
    expect(report.writeReadHazards).toEqual([]);
    expect(report.recommendedConflictCap).toBe(3);
  });

  it('detects direct and directory-prefix write-write conflicts and lowers conflict_cap', () => {
    const plan = {
      tasks: [
        { id: 'T1', agent: 'coder-a', wave: 1, writeFiles: ['src/auth/'], readFiles: [] },
        { id: 'T2', agent: 'coder-b', wave: 1, writeFiles: ['src/auth/jwt.js'], readFiles: [] },
        { id: 'T3', agent: 'coder-c', wave: 1, writeFiles: ['src/billing/'], readFiles: [] }
      ]
    };
    const report = checkConflicts(plan);
    expect(report.conflictFree).toBe(false);
    expect(report.writeWriteConflicts).toHaveLength(1);
    expect(report.writeWriteConflicts[0].tasks).toEqual(['T1', 'T2']);
    expect(report.recommendedConflictCap).toBe(2);
  });

  it('detects write-read hazards within the same wave', () => {
    const plan = {
      tasks: [
        { id: 'T1', agent: 'coder-schema', wave: 1, writeFiles: ['src/types.js'], readFiles: [] },
        { id: 'T2', agent: 'coder-api', wave: 1, writeFiles: ['src/api.js'], readFiles: ['src/types.js'] }
      ]
    };
    const report = checkConflicts(plan);
    expect(report.conflictFree).toBe(false);
    expect(report.writeReadHazards).toHaveLength(1);
    expect(report.writeReadHazards[0].reader.task).toBe('T2');
  });

  it('correctly evaluates directory and wildcard glob overlaps and containment', () => {
    expect(pathsOverlap('src/auth/**', 'src/auth/login.js')).toBe(true);
    expect(pathsOverlap('src/auth/', 'src/auth-admin/index.js')).toBe(false);
    expect(pathsOverlap('src/**/*.ts', 'src/auth/jwt.ts')).toBe(true);
    expect(pathsOverlap('src/auth/*.js', 'src/auth/jwt.ts')).toBe(false);
    expect(isPathAllowed('src/auth/jwt.ts', ['src/**/*.ts'])).toBe(true);
    expect(isPathAllowed('src/billing/invoice.ts', ['src/auth/'])).toBe(false);
  });
});
