import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, it, expect, afterEach } from 'vitest';
import {
  PACKAGE_ROOT,
  initProject,
  installOrchestra,
  listAssets,
  runCli,
  runDoctor,
  uninstallOrchestra
} from '../bin/subagent-chain.js';

const tempDirs = [];

function makeTempDir(prefix = 'ao-cli-test-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('subagent-chain CLI', () => {
  it('supports dry-run install without writing files to disk', () => {
    const fakeHome = makeTempDir();
    const res = installOrchestra({ target: 'all', homeDir: fakeHome, dryRun: true });
    expect(res.dryRun).toBe(true);
    expect(res.actions.length).toBeGreaterThanOrEqual(4);
    expect(fs.existsSync(path.join(fakeHome, '.claude'))).toBe(false);
    expect(fs.existsSync(path.join(fakeHome, '.gemini'))).toBe(false);
  });

  it('installs and cleanly uninstalls Antigravity, Claude, and Agents assets in an isolated home', () => {
    const fakeHome = makeTempDir();
    const res = installOrchestra({ target: 'all', homeDir: fakeHome, dryRun: false });
    expect(res.installed).toBe(true);

    const agyPlugin = path.join(fakeHome, '.gemini', 'config', 'plugins', 'subagent-chain');
    expect(fs.lstatSync(agyPlugin).isSymbolicLink()).toBe(true);
    expect(fs.existsSync(path.join(agyPlugin, 'plugin.json'))).toBe(true);

    const claudeCmd = path.join(fakeHome, '.claude', 'commands', 'scoreandopensubagents.md');
    expect(fs.existsSync(claudeCmd)).toBe(true);

    const doctor = runDoctor({ homeDir: fakeHome });
    expect(doctor.healthy).toBe(true);
    expect(doctor.checks.every((c) => c.ok)).toBe(true);

    const un = uninstallOrchestra({ target: 'all', homeDir: fakeHome, dryRun: false });
    expect(un.uninstalled).toBe(true);
    expect(fs.existsSync(claudeCmd)).toBe(false);
    expect(fs.lstatSync(agyPlugin, { throwIfNoEntry: false })).toBeUndefined();
  });

  it('bootstraps a project directory with AGENTS.md and .subagent-chain.json without overwriting unless --force', () => {
    const projectDir = makeTempDir('ao-init-');
    const first = initProject({ targetDir: projectDir });
    expect(first.created).toHaveLength(2);
    expect(first.skipped).toHaveLength(0);
    expect(fs.existsSync(path.join(projectDir, 'AGENTS.md'))).toBe(true);
    expect(fs.existsSync(path.join(projectDir, '.subagent-chain.json'))).toBe(true);

    const second = initProject({ targetDir: projectDir, force: false });
    expect(second.created).toHaveLength(0);
    expect(second.skipped).toHaveLength(2);
  });

  it('lists all 19 skills and 9 slash commands', () => {
    const assets = listAssets();
    expect(assets.skills).toHaveLength(19);
    expect(assets.commands).toHaveLength(9);
    expect(assets.commands.some((c) => c.command === '/scoreandopensubagents')).toBe(true);
  });

  it('executes real CLI subprocesses with --json and loads .subagent-chain.json caps automatically', () => {
    const projectDir = makeTempDir('ao-cfg-');
    fs.writeFileSync(
      path.join(projectDir, '.subagent-chain.json'),
      JSON.stringify({ max_agents: 4, conflict_cap: 4, budget_cap: 6, model_limit: 8 }),
      'utf8'
    );

    const cliBin = path.join(PACKAGE_ROOT, 'bin', 'subagent-chain.js');
    const rawScale = execFileSync(
      process.execPath,
      [cliBin, 'scale', '--score', '4', '--subtasks', '9', '--json'],
      { cwd: projectDir, encoding: 'utf8' }
    );
    const parsed = JSON.parse(rawScale);
    expect(parsed.effectiveCap).toBe(4);
    expect(parsed.recommendedAgents).toBe(4);
    expect(parsed.waves).toBe(3);

    const versionOut = execFileSync(process.execPath, [cliBin, '--version'], { encoding: 'utf8' });
    expect(versionOut.trim()).toMatch(/^subagent-chain v\d+\.\d+\.\d+$/);

    const dagPath = path.join(projectDir, 'dag.json');
    const planOutPath = path.join(projectDir, 'ownership-plan.json');
    const resultsPath = path.join(projectDir, 'results.json');

    fs.writeFileSync(
      dagPath,
      JSON.stringify({
        tasks: [
          { id: 'T1', agent: 'coder-a', writeFiles: ['src/a.js'], readFiles: [] },
          { id: 'T2', agent: 'coder-b', dependsOn: ['T1'], writeFiles: ['src/b.js'], readFiles: ['src/a.js'] }
        ]
      }),
      'utf8'
    );

    const rawPlan = execFileSync(
      process.execPath,
      [cliBin, 'plan-waves', dagPath, '--no-config', '--out', planOutPath, '--json'],
      { cwd: projectDir, encoding: 'utf8' }
    );
    const planReport = JSON.parse(rawPlan);
    expect(planReport.conflictFree).toBe(true);
    expect(planReport.waveCount).toBe(2);
    expect(fs.existsSync(planOutPath)).toBe(true);

    fs.writeFileSync(
      resultsPath,
      JSON.stringify([
        {
          agent: 'coder-a',
          task: 'T1',
          status: 'completed',
          summary: 'Modified allowed file.',
          modifiedFiles: ['src/a.js'],
          evidence: { command: 'npm test', exitCode: 0, summary: '1 passed' }
        },
        {
          agent: 'coder-b',
          task: 'T2',
          status: 'completed',
          summary: 'Sneakily edited README.md outside scope.',
          modifiedFiles: ['src/b.js', 'README.md'],
          evidence: { command: 'npm test', exitCode: 0, summary: '1 passed' }
        }
      ]),
      'utf8'
    );

    let mergeFailed = false;
    try {
      execFileSync(
        process.execPath,
        [cliBin, 'merge-results', resultsPath, '--plan', planOutPath, '--json'],
        { cwd: projectDir, encoding: 'utf8' }
      );
    } catch (err) {
      mergeFailed = true;
      const out = JSON.parse(err.stdout.toString());
      expect(out.merged).toBe(false);
      expect(out.outOfScopeWrites).toHaveLength(1);
      expect(out.outOfScopeWrites[0].file).toBe('README.md');
    }
    expect(mergeFailed).toBe(true);
  });

  it('rejects invalid targets and unknown CLI subcommands', () => {
    expect(() => installOrchestra({ target: 'invalid-target' })).toThrow(/Invalid install target/);
    expect(() => uninstallOrchestra({ target: 'invalid-target' })).toThrow(/Invalid uninstall target/);
    expect(runCli(['does-not-exist'])).toBe(1);
    expect(runCli(['--help'])).toBe(0);
  });
});

import { findSkillDrift, installOrchestra } from '../bin/subagent-chain.js';
import osMod from 'node:os';
import fsMod from 'node:fs';
import pathMod from 'node:path';

describe('install drift detection', () => {
  it('refreshes stale agents skills and reports drift before install', () => {
    const home = fsMod.mkdtempSync(pathMod.join(osMod.tmpdir(), 'sc-home-'));
    const dir = pathMod.join(home, '.agents', 'skills', 'using-subagent-chain');
    fsMod.mkdirSync(dir, { recursive: true });
    fsMod.writeFileSync(pathMod.join(dir, 'SKILL.md'), 'stale');
    const skillsDir = pathMod.join(home, '.agents', 'skills');
    expect(findSkillDrift(skillsDir)).toContain('using-subagent-chain');
    installOrchestra({ target: 'agents', homeDir: home });
    expect(findSkillDrift(skillsDir)).toEqual([]);
    fsMod.rmSync(home, { recursive: true, force: true });
  });
});
