import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('evals/cases.json', () => {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'evals', 'cases.json'), 'utf8'));

  it('has unique ids and complete cases', () => {
    const ids = data.cases.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of data.cases) {
      expect(c.prompt.length).toBeGreaterThan(10);
      expect(c.expect.length).toBeGreaterThan(0);
    }
  });
});
