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
} from '../bin/agent-orchestra.js';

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

describe('agent-orchestra CLI', () => {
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

    const agyPlugin = path.join(fakeHome, '.gemini', 'config', 'plugins', 'agent-orchestra');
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

  it('bootstraps a project directory with AGENTS.md and .agent-orchestra.json without overwriting unless --force', () => {
    const projectDir = makeTempDir('ao-init-');
    const first = initProject({ targetDir: projectDir });
    expect(first.created).toHaveLength(2);
    expect(first.skipped).toHaveLength(0);
    expect(fs.existsSync(path.join(projectDir, 'AGENTS.md'))).toBe(true);
    expect(fs.existsSync(path.join(projectDir, '.agent-orchestra.json'))).toBe(true);

    const second = initProject({ targetDir: projectDir, force: false });
    expect(second.created).toHaveLength(0);
    expect(second.skipped).toHaveLength(2);
  });

  it('lists all 18 skills and 8 slash commands', () => {
    const assets = listAssets();
    expect(assets.skills).toHaveLength(18);
    expect(assets.commands).toHaveLength(8);
    expect(assets.commands.some((c) => c.command === '/scoreandopensubagents')).toBe(true);
  });

  it('executes real CLI subprocesses with --json and loads .agent-orchestra.json caps automatically', () => {
    const projectDir = makeTempDir('ao-cfg-');
    fs.writeFileSync(
      path.join(projectDir, '.agent-orchestra.json'),
      JSON.stringify({ max_agents: 4, conflict_cap: 4, budget_cap: 6, model_limit: 8 }),
      'utf8'
    );

    const cliBin = path.join(PACKAGE_ROOT, 'bin', 'agent-orchestra.js');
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
    expect(versionOut.trim()).toMatch(/^agent-orchestra v\d+\.\d+\.\d+$/);
  });

  it('rejects invalid targets and unknown CLI subcommands', () => {
    expect(() => installOrchestra({ target: 'invalid-target' })).toThrow(/Invalid install target/);
    expect(() => uninstallOrchestra({ target: 'invalid-target' })).toThrow(/Invalid uninstall target/);
    expect(runCli(['does-not-exist'])).toBe(1);
    expect(runCli(['--help'])).toBe(0);
  });
});
