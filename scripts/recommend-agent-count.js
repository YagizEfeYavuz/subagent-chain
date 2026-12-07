#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_TIER_POLICY = {
  1: { min: 0, max: 0, structure: 'solo', review: 'Standard orchestrator verification' },
  2: { min: 1, max: 2, structure: 'flat', review: 'Standard handoff verification' },
  3: { min: 3, max: 5, structure: 'flat', review: 'Conflict check + handoff verification' },
  4: { min: 6, max: 10, structure: 'flat-or-waves', review: 'Mandatory two-stage review (spec compliance, then code quality)' },
  5: { min: 10, max: Infinity, structure: 'hierarchical', review: 'Hierarchical sub-orchestrators with mandatory two-stage review at every level' }
};

function toPositiveIntOrInfinity(val, name) {
  if (val === undefined || val === null || val === Infinity) return Infinity;
  const n = Number(val);
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`Parameter "${name}" must be a non-negative integer, got: ${val}.`);
  }
  return n;
}

export function recommendAgentCount(options = {}) {
  const score = Number(options.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    throw new Error(`Parameter "score" must be an integer between 1 and 5, got: ${options.score}.`);
  }

  const baseSubtasks = toPositiveIntOrInfinity(options.subtasks ?? options.independentSubtasks ?? 0, 'subtasks');
  if (baseSubtasks === Infinity) {
    throw new Error('Parameter "subtasks" must be a finite non-negative integer.');
  }

  const discovered = toPositiveIntOrInfinity(options.discovered ?? 0, 'discovered');
  const failures = toPositiveIntOrInfinity(options.failures ?? 0, 'failures');
  const independentSubtasks = baseSubtasks + (discovered === Infinity ? 0 : discovered);

  const maxAgents = toPositiveIntOrInfinity(options.maxAgents ?? options.max_agents ?? Infinity, 'max_agents');
  const conflictCap = toPositiveIntOrInfinity(options.conflictCap ?? options.conflict_cap ?? Infinity, 'conflict_cap');
  const modelLimit = toPositiveIntOrInfinity(options.modelLimit ?? options.model_limit ?? Infinity, 'model_limit');
  const maxDepth = toPositiveIntOrInfinity(options.maxDepth ?? options.max_depth ?? (score === 5 ? 2 : 1), 'max_depth');

  let computedBudgetCap = toPositiveIntOrInfinity(options.budgetCap ?? options.budget_cap ?? Infinity, 'budget_cap');
  if (options.tokenBudget !== undefined || options.token_budget !== undefined) {
    const tokenBudget = Number(options.tokenBudget ?? options.token_budget);
    const tokensPerAgent = Number(options.tokensPerAgent ?? options.tokens_per_agent ?? 15000);
    if (!Number.isFinite(tokenBudget) || tokenBudget < 0 || !Number.isFinite(tokensPerAgent) || tokensPerAgent <= 0) {
      throw new Error('Invalid token_budget or tokens_per_agent; token_budget must be >= 0 and tokens_per_agent > 0.');
    }
    computedBudgetCap = Math.min(computedBudgetCap, Math.floor(tokenBudget / tokensPerAgent));
  }
  if (options.maxCost !== undefined || options.max_cost !== undefined) {
    const maxCost = Number(options.maxCost ?? options.max_cost);
    const costPerAgent = Number(options.costPerAgent ?? options.cost_per_agent ?? 1);
    if (!Number.isFinite(maxCost) || maxCost < 0 || !Number.isFinite(costPerAgent) || costPerAgent <= 0) {
      throw new Error('Invalid max_cost or cost_per_agent; max_cost must be >= 0 and cost_per_agent > 0.');
    }
    computedBudgetCap = Math.min(computedBudgetCap, Math.floor(maxCost / costPerAgent));
  }

  const tier = DEFAULT_TIER_POLICY[score];
  const caps = {
    max_agents: maxAgents,
    budget_cap: computedBudgetCap,
    conflict_cap: conflictCap,
    model_limit: modelLimit
  };

  const finiteCaps = Object.entries(caps).filter(([, v]) => Number.isFinite(v));
  const effectiveCap = finiteCaps.length > 0
    ? Math.min(...finiteCaps.map(([, v]) => v))
    : independentSubtasks;

  const bindingCaps = finiteCaps
    .filter(([, v]) => v === effectiveCap)
    .map(([k]) => k);

  let recommendedAgents = 0;
  let waves = 0;
  let mode = 'solo';
  const notes = [];

  if (score === 1) {
    recommendedAgents = 0;
    waves = 0;
    mode = 'solo';
    notes.push('Complexity Score 1 defaults to 0 subagents; orchestrator executes directly.');
  } else if (independentSubtasks === 0) {
    recommendedAgents = 0;
    waves = 0;
    mode = 'solo';
    notes.push('Zero independent subtasks available; diminishing-returns gate blocks spawning subagents.');
  } else if (effectiveCap === 0) {
    recommendedAgents = 0;
    waves = 0;
    mode = 'blocked-by-cap';
    notes.push(`Effective cap is 0 due to ${bindingCaps.join(', ')}; increase budget/limits or execute sequentially as orchestrator.`);
  } else {
    recommendedAgents = Math.min(independentSubtasks, effectiveCap);
    waves = Math.ceil(independentSubtasks / recommendedAgents);
    mode = score === 5 && independentSubtasks >= 10 && maxDepth >= 2 ? 'hierarchical' : (waves > 1 ? 'sequential-waves' : 'parallel');
  }

  if (waves > 1) {
    notes.push(`Independent subtasks (${independentSubtasks}) exceed effective cap (${effectiveCap}); split into ${waves} sequential waves of up to ${recommendedAgents} agents.`);
  }
  if (conflictCap < independentSubtasks) {
    notes.push(`File conflict cap (${conflictCap}) restricts concurrency; merge conflicting tasks onto one owner or serialize across waves.`);
  }
  if (score === 4) {
    notes.push('Score 4 requires mandatory two-stage review (spec compliance, then code quality) via subagent-driven-development.');
  }
  if (score === 5) {
    if (maxDepth < 2) {
      notes.push('Score 5 normally uses hierarchical sub-orchestrators, but max_depth < 2 forces flat sequential waves with mandatory review.');
    } else {
      notes.push(`Score 5 uses hierarchical sub-orchestrators (max_depth=${maxDepth}) with mandatory review at every level.`);
    }
  }

  let midFlightAction = 'hold';
  if (failures >= 2 || discovered > 0) {
    midFlightAction = 'scale-up-or-split';
    notes.push(`Mid-flight signal detected (failures=${failures}, discovered=${discovered}): split failing subtasks and scale up within caps.`);
  } else if (options.previousAgents !== undefined && recommendedAgents < Number(options.previousAgents)) {
    midFlightAction = 'scale-down';
    notes.push(`Scale down from ${options.previousAgents} to ${recommendedAgents} agents; cancel redundant queued workers.`);
  }

  let announcement;
  if (recommendedAgents === 0) {
    announcement = `Score ${score}, ${independentSubtasks} independent subtask(s), cap ${Number.isFinite(effectiveCap) ? effectiveCap : 'unbounded'} — launching 0 subagents (orchestrator handles directly).`;
  } else if (waves > 1) {
    announcement = `Score ${score}, ${independentSubtasks} independent subtasks, cap ${effectiveCap} — launching ${recommendedAgents} agents across ${waves} sequential waves.`;
  } else {
    announcement = `Score ${score}, ${independentSubtasks} independent subtask(s), cap ${Number.isFinite(effectiveCap) ? effectiveCap : 'unbounded'} — launching ${recommendedAgents} agent(s).`;
  }

  return {
    score,
    independentSubtasks,
    recommendedAgents,
    effectiveCap: Number.isFinite(effectiveCap) ? effectiveCap : null,
    bindingCaps,
    waves,
    mode,
    maxDepth: Number.isFinite(maxDepth) ? maxDepth : 1,
    reviewPolicy: tier.review,
    midFlightAction,
    announcement,
    caps: Object.fromEntries(Object.entries(caps).map(([k, v]) => [k, Number.isFinite(v) ? v : null])),
    notes
  };
}

function loadProjectConfig(configPath, cwd = process.cwd()) {
  if (configPath) {
    const resolved = path.resolve(configPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Config file not found: ${resolved}.`);
    }
    try {
      return JSON.parse(fs.readFileSync(resolved, 'utf8'));
    } catch (err) {
      throw new Error(`Invalid JSON in config file ${resolved}: ${err.message}`);
    }
  }

  const defaultPath = path.join(cwd, '.agent-orchestra.json');
  if (fs.existsSync(defaultPath)) {
    try {
      return JSON.parse(fs.readFileSync(defaultPath, 'utf8'));
    } catch (err) {
      throw new Error(`Invalid JSON in ${defaultPath}: ${err.message}`);
    }
  }
  return {};
}

function parseCliArgs(argv) {
  const opts = {};
  let jsonOutput = false;
  let filePath = null;
  let configPath = null;
  let ignoreProjectConfig = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') {
      jsonOutput = true;
    } else if (arg === '--no-config') {
      ignoreProjectConfig = true;
    } else if (arg === '--config' || arg === '-c') {
      configPath = argv[++i];
      if (!configPath) throw new Error(`Missing value for flag "${arg}".`);
    } else if (arg === '--file' || arg === '-f') {
      filePath = argv[++i];
      if (!filePath) throw new Error(`Missing value for flag "${arg}".`);
    } else if (arg.startsWith('--')) {
      const key = arg.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const value = argv[++i];
      if (value === undefined) {
        throw new Error(`Missing value for flag "${arg}".`);
      }
      opts[key] = Number(value);
    } else if (!filePath && arg.endsWith('.json')) {
      filePath = arg;
    }
  }

  const projectDefaults = ignoreProjectConfig ? {} : loadProjectConfig(configPath);

  if (filePath) {
    const resolved = path.resolve(filePath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Scaling config file not found: ${resolved}.`);
    }
    let fileOpts;
    try {
      fileOpts = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    } catch (err) {
      throw new Error(`Invalid JSON in ${resolved}: ${err.message}`);
    }
    return { options: { ...projectDefaults, ...fileOpts, ...opts }, jsonOutput };
  }

  return { options: { ...projectDefaults, ...opts }, jsonOutput };
}

function printUsage() {
  console.log(`Usage: node scripts/recommend-agent-count.js [config.json] [flags]

Flags:
  --file <path.json>        Load scaling parameters from a JSON file
  --config <path.json>      Load default caps from a project config (auto-loads .agent-orchestra.json)
  --no-config               Ignore .agent-orchestra.json in the current directory
  --score <1-5>             Complexity score (required)
  --subtasks <N>            Count of independent subtasks (required)
  --max-agents <N>          Hard cap on concurrent agents
  --budget-cap <N>          Explicit budget-based agent cap
  --conflict-cap <N>        Conflict-free parallel cluster cap
  --model-limit <N>         Provider/runtime concurrency cap
  --token-budget <N>        Total token budget (paired with --tokens-per-agent)
  --tokens-per-agent <N>    Estimated tokens per agent (default: 15000)
  --max-cost <N>            Maximum monetary budget (paired with --cost-per-agent)
  --cost-per-agent <N>      Estimated cost per agent (default: 1)
  --max-depth <N>           Maximum orchestrator nesting depth
  --failures <N>            Mid-flight observed failure count
  --discovered <N>          Newly discovered independent subtasks mid-flight
  --previous-agents <N>     Previous active agent count for scale-down checks
  --json                    Output structured JSON`);
}

function isDirectRun(metaUrl) {
  if (!process.argv[1]) return false;
  return path.resolve(process.argv[1]) === fileURLToPath(metaUrl);
}

if (isDirectRun(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(args.length === 0 ? 1 : 0);
  }

  try {
    const { options, jsonOutput } = parseCliArgs(args);
    const result = recommendAgentCount(options);
    if (jsonOutput) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(result.announcement);
      console.log(`  Mode: ${result.mode} | Waves: ${result.waves} | Max depth: ${result.maxDepth}`);
      console.log(`  Review policy: ${result.reviewPolicy}`);
      if (result.bindingCaps.length > 0) {
        console.log(`  Binding cap(s): ${result.bindingCaps.join(', ')} (${result.effectiveCap})`);
      }
      for (const note of result.notes) {
        console.log(`  Note: ${note}`);
      }
    }
    process.exit(0);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
