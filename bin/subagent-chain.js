#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateSkillsDirectory, parseFrontmatter } from '../scripts/validate-skills.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PACKAGE_ROOT = path.resolve(__dirname, '..');

const pkgJson = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));

export const SCRIPT_COMMANDS = {
  estimate: 'scripts/estimate-complexity.js',
  scale: 'scripts/recommend-agent-count.js',
  'plan-waves': 'scripts/plan-waves.js',
  'validate-brief': 'scripts/validate-brief.js',
  'check-conflicts': 'scripts/check-conflicts.js',
  'analyze-logs': 'scripts/analyze-logs.js',
  'merge-results': 'scripts/merge-results.js',
  'validate-skills': 'scripts/validate-skills.js'
};

const DEFAULT_PROJECT_CONFIG = {
  max_agents: 8,
  max_depth: 2,
  token_budget: 150000,
  tokens_per_agent: 15000,
  max_cost: 20,
  cost_per_agent: 2,
  model_limit: 10
};

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function listAssets() {
  const skillsDir = path.join(PACKAGE_ROOT, 'skills');
  const commandsDir = path.join(PACKAGE_ROOT, 'commands');

  const skills = fs.readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const content = fs.readFileSync(path.join(skillsDir, d.name, 'SKILL.md'), 'utf8');
      const fm = parseFrontmatter(content) || {};
      return { name: d.name, description: fm.description || '' };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const commands = fs.readdirSync(commandsDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const lines = fs.readFileSync(path.join(commandsDir, f), 'utf8').split(/\r?\n/);
      const summary = lines.find((l) => l.trim() && !l.startsWith('#')) || '';
      return { command: `/${f.replace(/\.md$/, '')}`, file: `commands/${f}`, summary: summary.trim() };
    })
    .sort((a, b) => a.command.localeCompare(b.command));

  return { version: pkgJson.version, skills, commands };
}

export function initProject({ targetDir = process.cwd(), force = false } = {}) {
  const resolved = path.resolve(targetDir);
  fs.mkdirSync(resolved, { recursive: true });

  const created = [];
  const skipped = [];

  const agentsDest = path.join(resolved, 'AGENTS.md');
  if (!fs.existsSync(agentsDest) || force) {
    fs.copyFileSync(path.join(PACKAGE_ROOT, 'AGENTS.md'), agentsDest);
    created.push(agentsDest);
  } else {
    skipped.push(agentsDest);
  }

  const configDest = path.join(resolved, '.subagent-chain.json');
  if (!fs.existsSync(configDest) || force) {
    fs.writeFileSync(configDest, JSON.stringify(DEFAULT_PROJECT_CONFIG, null, 2) + '\n', 'utf8');
    created.push(configDest);
  } else {
    skipped.push(configDest);
  }

  return { targetDir: resolved, created, skipped };
}

export function installOrchestra({ target = 'all', homeDir = os.homedir(), dryRun = false } = {}) {
  const validTargets = ['antigravity', 'claude', 'agents', 'all'];
  if (!validTargets.includes(target)) {
    throw new Error(`Invalid install target "${target}". Valid targets: ${validTargets.join(', ')}.`);
  }

  const targets = target === 'all' ? ['antigravity', 'claude', 'agents'] : [target];
  const actions = [];
  const skillsSrc = path.join(PACKAGE_ROOT, 'skills');
  const commandsSrc = path.join(PACKAGE_ROOT, 'commands');

  for (const t of targets) {
    if (t === 'antigravity') {
      const pluginsRoot = path.join(homeDir, '.gemini', 'config', 'plugins');
      const pluginDest = path.join(pluginsRoot, 'subagent-chain');
      actions.push({ target: 'antigravity', action: 'link-plugin', destination: pluginDest });
      if (!dryRun) {
        fs.mkdirSync(pluginsRoot, { recursive: true });
        if (fs.lstatSync(pluginDest, { throwIfNoEntry: false })) {
          const stat = fs.lstatSync(pluginDest);
          if (stat.isSymbolicLink()) fs.unlinkSync(pluginDest);
          else fs.rmSync(pluginDest, { recursive: true, force: true });
        }
        fs.symlinkSync(PACKAGE_ROOT, pluginDest, 'dir');
      }
    }

    if (t === 'claude') {
      const claudeCmdDest = path.join(homeDir, '.claude', 'commands');
      const claudeSkillsDest = path.join(homeDir, '.claude', 'skills');
      const commandFiles = fs.readdirSync(commandsSrc).filter((f) => f.endsWith('.md'));
      const skillDirs = fs.readdirSync(skillsSrc, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

      actions.push({ target: 'claude', action: 'copy-commands', count: commandFiles.length, destination: claudeCmdDest });
      actions.push({ target: 'claude', action: 'copy-skills', count: skillDirs.length, destination: claudeSkillsDest });

      if (!dryRun) {
        fs.mkdirSync(claudeCmdDest, { recursive: true });
        for (const f of commandFiles) {
          fs.copyFileSync(path.join(commandsSrc, f), path.join(claudeCmdDest, f));
        }
        fs.mkdirSync(claudeSkillsDest, { recursive: true });
        for (const skill of skillDirs) {
          const dest = path.join(claudeSkillsDest, skill);
          fs.rmSync(dest, { recursive: true, force: true });
          copyDirRecursive(path.join(skillsSrc, skill), dest);
        }
      }
    }

    if (t === 'agents') {
      const agentsSkillsDest = path.join(homeDir, '.agents', 'skills');
      const skillDirs = fs.readdirSync(skillsSrc, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
      actions.push({ target: 'agents', action: 'copy-skills', count: skillDirs.length, destination: agentsSkillsDest });

      if (!dryRun) {
        fs.mkdirSync(agentsSkillsDest, { recursive: true });
        for (const skill of skillDirs) {
          const dest = path.join(agentsSkillsDest, skill);
          fs.rmSync(dest, { recursive: true, force: true });
          copyDirRecursive(path.join(skillsSrc, skill), dest);
        }
      }
    }
  }

  return { installed: !dryRun, dryRun, target, actions };
}

export function uninstallOrchestra({ target = 'all', homeDir = os.homedir(), dryRun = false } = {}) {
  const validTargets = ['antigravity', 'claude', 'agents', 'all'];
  if (!validTargets.includes(target)) {
    throw new Error(`Invalid uninstall target "${target}". Valid targets: ${validTargets.join(', ')}.`);
  }

  const targets = target === 'all' ? ['antigravity', 'claude', 'agents'] : [target];
  const removed = [];
  const skillsSrc = path.join(PACKAGE_ROOT, 'skills');
  const commandsSrc = path.join(PACKAGE_ROOT, 'commands');
  const skillNames = fs.readdirSync(skillsSrc, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const commandFiles = fs.readdirSync(commandsSrc).filter((f) => f.endsWith('.md'));

  for (const t of targets) {
    if (t === 'antigravity') {
      const pluginDest = path.join(homeDir, '.gemini', 'config', 'plugins', 'subagent-chain');
      if (fs.lstatSync(pluginDest, { throwIfNoEntry: false })) {
        removed.push({ target: 'antigravity', path: pluginDest });
        if (!dryRun) {
          const stat = fs.lstatSync(pluginDest);
          if (stat.isSymbolicLink()) fs.unlinkSync(pluginDest);
          else fs.rmSync(pluginDest, { recursive: true, force: true });
        }
      }
    }

    if (t === 'claude') {
      for (const f of commandFiles) {
        const dest = path.join(homeDir, '.claude', 'commands', f);
        if (fs.existsSync(dest)) {
          removed.push({ target: 'claude', path: dest });
          if (!dryRun) fs.unlinkSync(dest);
        }
      }
      for (const s of skillNames) {
        const dest = path.join(homeDir, '.claude', 'skills', s);
        if (fs.existsSync(dest)) {
          removed.push({ target: 'claude', path: dest });
          if (!dryRun) fs.rmSync(dest, { recursive: true, force: true });
        }
      }
    }

    if (t === 'agents') {
      for (const s of skillNames) {
        const dest = path.join(homeDir, '.agents', 'skills', s);
        if (fs.existsSync(dest)) {
          removed.push({ target: 'agents', path: dest });
          if (!dryRun) fs.rmSync(dest, { recursive: true, force: true });
        }
      }
    }
  }

  return { uninstalled: !dryRun, dryRun, target, removed };
}

function hashFile(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** Returns skill names whose installed SKILL.md is missing or differs from the packaged copy. */
export function findSkillDrift(installedSkillsDir) {
  const skillsSrc = path.join(PACKAGE_ROOT, 'skills');
  const drift = [];
  for (const d of fs.readdirSync(skillsSrc, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const src = path.join(skillsSrc, d.name, 'SKILL.md');
    const dest = path.join(installedSkillsDir, d.name, 'SKILL.md');
    if (!fs.existsSync(dest) || hashFile(src) !== hashFile(dest)) drift.push(d.name);
  }
  return drift;
}

export function runDoctor({ homeDir = os.homedir() } = {}) {
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  const skillReport = validateSkillsDirectory(path.join(PACKAGE_ROOT, 'skills'));
  const agyPlugin = path.join(homeDir, '.gemini', 'config', 'plugins', 'subagent-chain');
  const claudeCmd = path.join(homeDir, '.claude', 'commands', 'scoreandopensubagents.md');
  const agentsSkill = path.join(homeDir, '.agents', 'skills', 'using-subagent-chain', 'SKILL.md');

  const checks = [
    { name: 'node-version', ok: nodeMajor >= 18, detail: `Node.js v${process.versions.node} (requires >=18)` },
    { name: 'skills-valid', ok: skillReport.valid, detail: `${skillReport.totalSkills} skills validated, ${skillReport.totalErrors} error(s)` },
    { name: 'install-antigravity', ok: Boolean(fs.lstatSync(agyPlugin, { throwIfNoEntry: false })), optional: true, detail: agyPlugin },
    { name: 'install-claude', ok: fs.existsSync(claudeCmd), optional: true, detail: claudeCmd },
    { name: 'install-agents', ok: fs.existsSync(agentsSkill), optional: true, detail: agentsSkill }
  ];

  for (const [name, dir, present] of [
    ['drift-claude', path.join(homeDir, '.claude', 'skills'), fs.existsSync(claudeCmd)],
    ['drift-agents', path.join(homeDir, '.agents', 'skills'), fs.existsSync(agentsSkill)]
  ]) {
    if (!present) continue;
    const drift = findSkillDrift(dir);
    checks.push({
      name,
      ok: drift.length === 0,
      optional: true,
      detail: drift.length === 0 ? 'installed skills match package' : `stale or missing: ${drift.join(', ')} (run: subagent-chain install)`
    });
  }

  const healthy = checks.filter((c) => !c.optional).every((c) => c.ok);
  return { version: pkgJson.version, healthy, checks };
}

export function runCli(argv) {
  const [command, ...rest] = argv;

  if (command === '--version' || command === '-v') {
    console.log(`subagent-chain v${pkgJson.version}`);
    return 0;
  }

  if (!command || command === '--help' || command === '-h') {
    console.log(`subagent-chain v${pkgJson.version} — Multi-subagent skill chain & offline CLI toolkit

Usage:
  subagent-chain <command> [args...]

Orchestration Commands:
  estimate <task-spec.json>       Score task complexity (1-5 across 6 dimensions)
  scale [config.json | flags]     Recommend subagent count, caps, and wave plan
  plan-waves <tasks-dag.json>     Auto-schedule conflict-free waves from a task DAG
  validate-brief <brief.md|json>  Validate a subagent brief before dispatch
  check-conflicts <plan.json>     Detect write-write overlaps and write-read hazards
  analyze-logs <logs.json|jsonl>  Analyze structured JSON agent execution logs
  merge-results <results.json>    Merge verified handoffs and enforce evidence
  validate-skills                 Validate all skills/*/SKILL.md files & reachability

Setup & Diagnostics:
  init [dir] [--force]            Bootstrap a project with AGENTS.md & .subagent-chain.json
  install [--target antigravity|claude|agents|all] [--dry-run]
                                  Install skills and slash commands for your local AI runtime
  uninstall [--target antigravity|claude|agents|all] [--dry-run]
                                  Remove installed subagent-chain skills and commands
  list [--json]                   List all 19 skills and 9 slash commands
  doctor [--json]                 Verify Node version, skills integrity, and local installs
  --version                       Print CLI version`);
    return 0;
  }

  const jsonOutput = rest.includes('--json');

  if (command === 'list') {
    const assets = listAssets();
    if (jsonOutput) {
      console.log(JSON.stringify(assets, null, 2));
    } else {
      console.log(`subagent-chain v${assets.version} — ${assets.skills.length} Skills & ${assets.commands.length} Commands\n`);
      console.log('Slash Commands:');
      for (const c of assets.commands) {
        console.log(`  ${c.command.padEnd(24)} ${c.summary}`);
      }
      console.log('\nSkills:');
      for (const s of assets.skills) {
        console.log(`  ${s.name.padEnd(32)} ${s.description}`);
      }
    }
    return 0;
  }

  if (command === 'init') {
    const force = rest.includes('--force');
    const dirArg = rest.find((a) => !a.startsWith('-')) || process.cwd();
    const res = initProject({ targetDir: dirArg, force });
    for (const f of res.created) console.log(`[CREATED] ${f}`);
    for (const f of res.skipped) console.log(`[SKIPPED] ${f} (already exists; pass --force to overwrite)`);
    return 0;
  }

  if (command === 'doctor') {
    const report = runDoctor();
    if (jsonOutput) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`subagent-chain doctor (v${report.version})`);
      for (const c of report.checks) {
        const badge = c.ok ? '[OK]  ' : (c.optional ? '[INFO]' : '[FAIL]');
        console.log(`  ${badge} ${c.name.padEnd(20)} ${c.detail}`);
      }
    }
    return report.healthy ? 0 : 1;
  }

  if (command === 'install') {
    const targetIdx = rest.indexOf('--target');
    const target = targetIdx !== -1 && rest[targetIdx + 1] ? rest[targetIdx + 1] : 'all';
    const dryRun = rest.includes('--dry-run');
    const result = installOrchestra({ target, dryRun });
    for (const a of result.actions) {
      const prefix = dryRun ? '[DRY-RUN]' : '[INSTALLED]';
      console.log(`${prefix} (${a.target}) ${a.action} -> ${a.destination}${a.count ? ` (${a.count} items)` : ''}`);
    }
    return 0;
  }

  if (command === 'uninstall') {
    const targetIdx = rest.indexOf('--target');
    const target = targetIdx !== -1 && rest[targetIdx + 1] ? rest[targetIdx + 1] : 'all';
    const dryRun = rest.includes('--dry-run');
    const result = uninstallOrchestra({ target, dryRun });
    if (result.removed.length === 0) {
      console.log('Nothing to uninstall for target:', target);
    } else {
      const prefix = dryRun ? '[DRY-RUN REMOVE]' : '[REMOVED]';
      for (const item of result.removed) {
        console.log(`${prefix} (${item.target}) ${item.path}`);
      }
    }
    return 0;
  }

  const scriptRel = SCRIPT_COMMANDS[command];
  if (!scriptRel) {
    console.error(`Error: Unknown command "${command}". Run "subagent-chain --help" for available commands.`);
    return 1;
  }

  const scriptPath = path.join(PACKAGE_ROOT, scriptRel);
  const res = spawnSync(process.execPath, [scriptPath, ...rest], { stdio: 'inherit' });
  return res.status ?? 1;
}

function isDirectRun(metaUrl) {
  if (!process.argv[1]) return false;
  return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(metaUrl));
}

if (isDirectRun(import.meta.url)) {
  try {
    process.exit(runCli(process.argv.slice(2)));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
