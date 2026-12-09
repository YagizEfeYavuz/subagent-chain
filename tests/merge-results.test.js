import { describe, it, expect } from 'vitest';
import { mergeResults, mergeResultsFile } from '../scripts/merge-results.js';

describe('merge-results', () => {
  it('merges verified handoffs cleanly and deduplicates findings', () => {
    const report = mergeResultsFile('examples/01-parallel-research/results.json');
    expect(report.merged).toBe(true);
    expect(report.totalHandoffs).toBe(4);
    expect(report.artifacts).toHaveLength(4);
    expect(report.errors).toEqual([]);
  });

  it('blocks merge when a completed task lacks verification evidence', () => {
    const handoffs = [
      {
        agent: 'coder-1',
        task: 'T1',
        status: 'completed',
        summary: 'Implemented auth middleware.',
        modifiedFiles: ['src/auth.js']
      }
    ];
    const report = mergeResults(handoffs);
    expect(report.merged).toBe(false);
    expect(report.errors.some((e) => e.includes('without valid verification evidence'))).toBe(true);
  });

  it('blocks merge on conflicting file edits across agents and deduplicates identical findings', () => {
    const handoffs = [
      {
        agent: 'coder-a',
        task: 'T1',
        status: 'completed',
        summary: 'Updated shared router.',
        modifiedFiles: ['src/router.js'],
        findings: ['Duplicate finding'],
        evidence: { command: 'npm test', exitCode: 0, summary: '4 passed' }
      },
      {
        agent: 'coder-b',
        task: 'T2',
        status: 'completed',
        summary: 'Also updated shared router.',
        modifiedFiles: ['src/router.js'],
        findings: ['duplicate finding'],
        evidence: { command: 'npm test', exitCode: 0, summary: '4 passed' }
      }
    ];
    const report = mergeResults(handoffs);
    expect(report.merged).toBe(false);
    expect(report.errors.some((e) => e.includes('File modification conflict on "src/router.js"'))).toBe(true);
    expect(report.findings).toHaveLength(1);
  });

  it('blocks merge when modifiedFiles exceed declared writeFiles in ownershipPlan', () => {
    const ownershipPlan = {
      tasks: [
        { id: 'T1', agent: 'coder-auth', wave: 1, writeFiles: ['src/auth/'], readFiles: [] },
        { id: 'T2', agent: 'coder-billing', wave: 1, writeFiles: ['src/billing/*.ts'], readFiles: [] }
      ]
    };

    const passing = mergeResults(
      [
        {
          agent: 'coder-auth',
          task: 'T1',
          status: 'completed',
          summary: 'Updated auth module.',
          modifiedFiles: ['src/auth/jwt.js'],
          evidence: { command: 'npm test', exitCode: 0, summary: '2 passed' }
        },
        {
          agent: 'coder-billing',
          task: 'T2',
          status: 'completed',
          summary: 'Updated billing service.',
          modifiedFiles: ['src/billing/charge.ts'],
          evidence: { command: 'npm test', exitCode: 0, summary: '2 passed' }
        }
      ],
      { ownershipPlan }
    );
    expect(passing.merged).toBe(true);
    expect(passing.outOfScopeWrites).toEqual([]);

    const failing = mergeResults(
      [
        {
          agent: 'coder-auth',
          task: 'T1',
          status: 'completed',
          summary: 'Also touched shared package.json.',
          modifiedFiles: ['src/auth/jwt.js', 'package.json'],
          evidence: { command: 'npm test', exitCode: 0, summary: '2 passed' }
        }
      ],
      { ownershipPlan }
    );
    expect(failing.merged).toBe(false);
    expect(failing.outOfScopeWrites).toHaveLength(1);
    expect(failing.outOfScopeWrites[0].file).toBe('package.json');
    expect(failing.errors.some((e) => e.includes('Out-of-scope write'))).toBe(true);
  });
});
