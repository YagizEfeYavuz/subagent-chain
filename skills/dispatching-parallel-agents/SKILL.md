---
name: dispatching-parallel-agents
description: Use when launching multiple independent subagents simultaneously in controlled waves after file ownership is conflict-free and briefs are validated.
---

# Dispatching Parallel Agents

**Core rule:** Do not launch parallel agents whose write scopes overlap or whose briefs have not passed validation. Dispatch in strictly capped waves and wait for verifiable handoffs before starting dependent waves. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Two or more independent subtasks are ready in the current wave with validated briefs and zero write-write conflicts.
- Parallel research, parallel test authoring, or multi-module implementation across isolated directories.

## When not to use

- Subtasks are tightly coupled or mutate the same files (run sequentially or reassign to one agent).
- Only one independent subtask exists (no parallel wave needed).
- Briefs or conflict checks have not passed yet.

## Steps

1. **Run pre-flight gate.** Confirm all three checks passed for the current wave:
   - Wave size `<= effective_cap` from `adaptive-agent-scaling`.
   - `node scripts/check-conflicts.js <ownership.json>` exited `0`.
   - Every brief passed `node scripts/validate-brief.js <brief>`.
2. **Announce wave launch concisely.** State wave number, agent count, roles, and tier per agent (`strong` / `medium` / `fast`).
3. **Dispatch the entire wave concurrently.** Send each worker only its self-contained brief — never cross-pollute briefs with unrelated tasks.
4. **Log execution telemetry.** Record `{ agent, task, start, end, status, retries, tokens }` for every worker (schema defined in `debugging-agent-systems`).
5. **Monitor completion and failures:**
   - Do not interrupt healthy workers prematurely.
   - If a worker fails, route immediately to `failure-recovery` (do not silently re-dispatch the same broken brief).
   - If `2+` failures occur or new independent subtasks surface, invoke `/scale-agents` (`adaptive-agent-scaling`).
6. **Collect structured handoffs.** Require every completed worker to deliver a compliant payload per `handoff-protocols` with raw verification output.
7. **Gate the next wave.** Verify Wave `N` outputs and run integration checks before dispatching Wave `N+1`.

## Wave Dispatch Checklist

- [ ] All Wave `N` tasks have `depends_on` satisfied.
- [ ] Zero overlapping `writeFiles` inside Wave `N`.
- [ ] Every brief validated (`exit 0`).
- [ ] Agent count `<= effective_cap`.
- [ ] Telemetry log entries initialized.

## Common mistakes

- Dispatching Wave 2 tasks before Wave 1 interfaces or artifacts are verified.
- Spawning all 12 tasks at once instead of respecting `max_agents` / `budget_cap` via sequential waves.
- Letting parallel agents modify shared barrel files (`index.js`, `package.json`) concurrently instead of assigning a single integration wave.
- Trusting a worker's "completed" flag without reading its verification output.

## Next skill

- For code changes requiring two-stage review: [subagent-driven-development](../subagent-driven-development/SKILL.md)
- For collecting structured worker outputs: [handoff-protocols](../handoff-protocols/SKILL.md)
- If any dispatched agent fails or stalls: [failure-recovery](../failure-recovery/SKILL.md)
