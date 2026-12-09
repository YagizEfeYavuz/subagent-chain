#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import { checkConflicts, pathsOverlap } from './check-conflicts.js';

const ajv = new Ajv({ allErrors: true });

const waveInputSchema = {
  type: 'object',
  required: ['tasks'],
  additionalProperties: true,
  properties: {
    maxAgents: { type: 'integer', minimum: 1 },
    max_agents: { type: 'integer', minimum: 1 },
    tasks: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        required: ['id'],
        additionalProperties: true,
        properties: {
          id: { type: 'string', minLength: 1 },
          agent: { type: 'string', minLength: 1 },
          title: { type: 'string' },
          verification: { type: 'string' },
          dependsOn: { type: 'array', items: { type: 'string', minLength: 1 } },
          depends_on: { type: 'array', items: { type: 'string', minLength: 1 } },
          writeFiles: { type: 'array', items: { type: 'string', minLength: 1 } },
          readFiles: { type: 'array', items: { type: 'string', minLength: 1 } }
        }
      }
    }
  }
};

const validateWaveInput = ajv.compile(waveInputSchema);

function tasksConflictInWave(a, b) {
  if (a.agent === b.agent) return false;

  for (const wfA of a.writeFiles) {
    for (const wfB of b.writeFiles) {
      if (pathsOverlap(wfA, wfB)) return true;
    }
    for (const rfB of b.readFiles) {
      if (pathsOverlap(wfA, rfB)) return true;
    }
  }

  for (const wfB of b.writeFiles) {
    for (const rfA of a.readFiles) {
      if (pathsOverlap(wfB, rfA)) return true;
    }
  }

  return false;
}

function taskWritesToOtherRead(writer, reader) {
  if (writer.agent === reader.agent) return false;
  for (const wf of writer.writeFiles) {
    for (const rf of reader.readFiles) {
      if (pathsOverlap(wf, rf)) return true;
    }
  }
  return false;
}

function validateDagAndDetectCycles(normalizedTasks) {
  const byId = new Map();
  for (const t of normalizedTasks) {
    if (byId.has(t.id)) {
      throw new Error(`Duplicate task id "${t.id}" in wave planner input.`);
    }
    byId.set(t.id, t);
  }

  for (const t of normalizedTasks) {
    for (const dep of t.dependsOn) {
      if (dep === t.id) {
        throw new Error(`Task "${t.id}" cannot depend on itself.`);
      }
      if (!byId.has(dep)) {
        throw new Error(`Task "${t.id}" depends on unknown task "${dep}".`);
      }
    }
  }

  // 0 = unvisited, 1 = visiting, 2 = visited
  const state = new Map();
  const stack = [];

  function dfs(id) {
    state.set(id, 1);
    stack.push(id);
    for (const dep of byId.get(id).dependsOn) {
      const depState = state.get(dep) || 0;
      if (depState === 1) {
        const cycleStart = stack.indexOf(dep);
        const cyclePath = [...stack.slice(cycleStart), dep].join(' -> ');
        throw new Error(`Dependency cycle detected: ${cyclePath}. Break the cycle before planning waves.`);
      }
      if (depState === 0) {
        dfs(dep);
      }
    }
    stack.pop();
    state.set(id, 2);
  }

  for (const t of normalizedTasks) {
    if ((state.get(t.id) || 0) === 0) {
      dfs(t.id);
    }
  }

  return byId;
}

function computeDownstreamCounts(normalizedTasks, byId) {
  const dependents = new Map(normalizedTasks.map((t) => [t.id, []]));
  for (const t of normalizedTasks) {
    for (const dep of t.dependsOn) {
      dependents.get(dep).push(t.id);
    }
  }

  const memo = new Map();
  function countReachable(id) {
    if (memo.has(id)) return memo.get(id);
    const seen = new Set();
    const queue = [...dependents.get(id)];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (!seen.has(cur)) {
        seen.add(cur);
        for (const nxt of dependents.get(cur)) {
          if (!seen.has(nxt)) queue.push(nxt);
        }
      }
    }
    memo.set(id, seen.size);
    return seen.size;
  }

  for (const t of normalizedTasks) {
    if (byId.has(t.id)) countReachable(t.id);
  }
  return memo;
}

/**
 * Automatically assigns conflict-free execution waves from a task DAG, file ownership, and agent cap.
 */
export function planWaves(input, options = {}) {
  if (!validateWaveInput(input)) {
    const details = (validateWaveInput.errors || [])
      .map((e) => `${e.instancePath || '(root)'} ${e.message}`)
      .join('; ');
    throw new Error(`Invalid wave planning input: ${details}.`);
  }

  const rawCap = options.maxAgents ?? options.max_agents ?? input.maxAgents ?? input.max_agents ?? Infinity;
  const effectiveCap = rawCap === Infinity ? Infinity : Number(rawCap);
  if (effectiveCap !== Infinity && (!Number.isInteger(effectiveCap) || effectiveCap < 1)) {
    throw new Error(`Parameter "max_agents" must be a positive integer (>= 1), got: ${rawCap}.`);
  }

  const normalizedTasks = input.tasks.map((t, index) => ({
    ...t,
    _index: index,
    agent: t.agent || `worker-${t.id}`,
    dependsOn: [...new Set(t.dependsOn || t.depends_on || [])],
    writeFiles: [...(t.writeFiles || [])],
    readFiles: [...(t.readFiles || [])]
  }));

  const byId = validateDagAndDetectCycles(normalizedTasks);
  const downstreamCounts = computeDownstreamCounts(normalizedTasks, byId);

  const scheduledWave = new Map();
  const remaining = new Set(normalizedTasks.map((t) => t.id));
  const waveSummaries = [];
  let waveNum = 1;

  while (remaining.size > 0) {
    const ready = normalizedTasks.filter(
      (t) => remaining.has(t.id) && t.dependsOn.every((dep) => scheduledWave.has(dep) && scheduledWave.get(dep) < waveNum)
    );

    // Prioritize tasks with zero peer write-read waits, then those unblocking more peers/downstream work.
    const readsFromPeers = new Map();
    const writesToPeers = new Map();
    for (const t of ready) {
      let rCount = 0;
      let wCount = 0;
      for (const other of ready) {
        if (other.id === t.id) continue;
        if (taskWritesToOtherRead(other, t)) rCount++;
        if (taskWritesToOtherRead(t, other)) wCount++;
      }
      readsFromPeers.set(t.id, rCount);
      writesToPeers.set(t.id, wCount);
    }

    ready.sort((a, b) => {
      const readDiff = (readsFromPeers.get(a.id) || 0) - (readsFromPeers.get(b.id) || 0);
      if (readDiff !== 0) return readDiff;

      const writeDiff = (writesToPeers.get(b.id) || 0) - (writesToPeers.get(a.id) || 0);
      if (writeDiff !== 0) return writeDiff;

      const diffDownstream = (downstreamCounts.get(b.id) || 0) - (downstreamCounts.get(a.id) || 0);
      if (diffDownstream !== 0) return diffDownstream;

      return a._index - b._index;
    });

    const currentWave = [];
    const waveAgents = new Set();

    for (const candidate of ready) {
      if (!waveAgents.has(candidate.agent) && waveAgents.size >= effectiveCap) {
        continue;
      }
      const conflictsWithPlaced = currentWave.some((placed) => tasksConflictInWave(candidate, placed));
      if (conflictsWithPlaced) {
        continue;
      }
      currentWave.push(candidate);
      waveAgents.add(candidate.agent);
    }

    if (currentWave.length === 0) {
      throw new Error(`Unable to schedule remaining tasks at Wave ${waveNum} (check max_agents=${effectiveCap} and dependencies).`);
    }

    for (const t of currentWave) {
      scheduledWave.set(t.id, waveNum);
      remaining.delete(t.id);
    }

    waveSummaries.push({
      wave: waveNum,
      taskCount: currentWave.length,
      agentCount: waveAgents.size,
      tasks: currentWave.map((t) => t.id),
      agents: [...waveAgents]
    });

    waveNum++;
  }

  const scheduledTasks = normalizedTasks
    .map(({ _index, depends_on, ...rest }) => ({
      ...rest,
      wave: scheduledWave.get(rest.id)
    }))
    .sort((a, b) => a.wave - b.wave);

  const conflictReport = checkConflicts({ tasks: scheduledTasks });
  if (!conflictReport.conflictFree) {
    throw new Error('Internal wave planning invariant violated: generated waves still contain conflicts.');
  }

  const maxWaveSize = waveSummaries.reduce((max, w) => Math.max(max, w.agentCount), 0);

  return {
    totalTasks: scheduledTasks.length,
    waveCount: waveSummaries.length,
    maxWaveSize,
    effectiveCap: Number.isFinite(effectiveCap) ? effectiveCap : null,
    conflictFree: true,
    waves: waveSummaries,
    tasks: scheduledTasks
  };
}

function loadProjectMaxAgents(configPath, cwd = process.cwd()) {
  const resolved = configPath ? path.resolve(configPath) : path.join(cwd, '.subagent-chain.json');
  if (!fs.existsSync(resolved)) {
    if (configPath) throw new Error(`Config file not found: ${resolved}.`);
    return undefined;
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (err) {
    throw new Error(`Invalid JSON in config file ${resolved}: ${err.message}`);
  }
  return parsed.max_agents ?? parsed.maxAgents;
}

export function planWavesFile(filePath, options = {}) {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Task DAG file not found: ${resolved}. Pass a valid JSON file path.`);
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (err) {
    throw new Error(`Invalid JSON in ${resolved}: ${err.message}`);
  }
  return planWaves(parsed, options);
}

function printUsage() {
  console.log(`Usage: node scripts/plan-waves.js <tasks-dag.json> [--max-agents <N>] [--config <path>] [--no-config] [--out <ownership-plan.json>] [--json]

Automatically schedules tasks from a dependency DAG (dependsOn/depends_on) and file ownership
(writeFiles/readFiles) into conflict-free sequential waves within max_agents.`);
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

  const jsonOutput = args.includes('--json');
  const ignoreProjectConfig = args.includes('--no-config');
  const outIdx = args.indexOf('--out');
  const outPath = outIdx !== -1 ? args[outIdx + 1] : null;
  const configIdx = args.indexOf('--config') !== -1 ? args.indexOf('--config') : args.indexOf('-c');
  const configPath = configIdx !== -1 ? args[configIdx + 1] : null;
  const maxIdx = args.indexOf('--max-agents') !== -1 ? args.indexOf('--max-agents') : args.indexOf('--cap');
  const maxArg = maxIdx !== -1 ? args[maxIdx + 1] : null;

  if ((outIdx !== -1 && !outPath) || (configIdx !== -1 && !configPath) || (maxIdx !== -1 && !maxArg)) {
    console.error('Error: Missing value for CLI flag. Run with --help for usage.');
    process.exit(1);
  }

  const skipIndices = new Set([outIdx + 1, configIdx + 1, maxIdx + 1].filter((idx) => idx > 0));
  const fileArg = args.find((a, i) => !a.startsWith('-') && !skipIndices.has(i));

  if (!fileArg) {
    console.error('Error: Missing task DAG JSON path. Run with --help for usage.');
    process.exit(1);
  }

  try {
    const projectCap = ignoreProjectConfig ? undefined : loadProjectMaxAgents(configPath);
    const maxAgents = maxArg !== null ? Number(maxArg) : projectCap;
    const report = planWavesFile(fileArg, { maxAgents });

    if (outPath) {
      fs.writeFileSync(path.resolve(outPath), JSON.stringify({ tasks: report.tasks }, null, 2) + '\n', 'utf8');
    }

    if (jsonOutput) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`PASS: Scheduled ${report.totalTasks} task(s) across ${report.waveCount} conflict-free wave(s) (max wave agents: ${report.maxWaveSize}${report.effectiveCap ? `, cap: ${report.effectiveCap}` : ''}).`);
      for (const w of report.waves) {
        console.log(`  Wave ${w.wave} (${w.agentCount} agent(s)): ${w.tasks.join(', ')}`);
      }
      if (outPath) {
        console.log(`  Ownership plan written to: ${outPath}`);
      }
    }
    process.exit(0);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
