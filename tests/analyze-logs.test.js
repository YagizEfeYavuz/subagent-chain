import { describe, it, expect } from 'vitest';
import { analyzeLogs, analyzeLogsFile } from '../scripts/analyze-logs.js';

describe('analyze-logs', () => {
  it('analyzes a healthy run with zero anomalies', () => {
    const report = analyzeLogsFile('examples/03-api-integration/agent-logs.json');
    expect(report.summary.totalEntries).toBe(5);
    expect(report.summary.statusCounts.completed).toBe(5);
    expect(report.summary.failureRate).toBe(0);
    expect(report.anomalies).toEqual([]);
  });

  it('flags retry hotspots, failures, and token outliers (> 2x median)', () => {
    const report = analyzeLogsFile('examples/04-dynamic-scaling-3-to-8/agent-logs.json');
    expect(report.summary.statusCounts.failed).toBe(1);
    expect(report.summary.totalRetries).toBe(2);
    expect(report.anomalies.some((a) => a.type === 'task-failure')).toBe(true);
    expect(report.anomalies.some((a) => a.type === 'retry-hotspot')).toBe(true);
    expect(report.anomalies.some((a) => a.type === 'token-outlier')).toBe(true);
    expect(report.recommendations.some((r) => r.includes('/scale-agents'))).toBe(true);
  });

  it('throws an actionable error when end timestamp precedes start timestamp', () => {
    const badLogs = [
      {
        agent: 'coder-1',
        task: 'T1',
        start: '2026-12-07T10:05:00Z',
        end: '2026-12-07T10:00:00Z',
        status: 'completed',
        retries: 0,
        tokens: 1000
      }
    ];
    expect(() => analyzeLogs(badLogs)).toThrow(/earlier than start timestamp/i);
  });
});
