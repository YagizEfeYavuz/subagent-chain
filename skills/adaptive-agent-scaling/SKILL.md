---
name: adaptive-agent-scaling
description: Use when determining how many subagents to launch for a scored task or when re-evaluating agent count mid-flight after failures, new subtasks, or early completions.
---

# Adaptive Agent Scaling

**Core rule:** Agent count scales with **independent subtasks**, not with raw task difficulty. A hard, tightly coupled task gets a stronger tier and deeper review, not more conflicting workers. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Immediately after `task-complexity-scoring` returns Score `2-5`.
- Mid-flight via `/scale-agents` whenever 2+ failures occur, new independent subtasks are discovered, or remaining work shrinks.

## When not to use

- Complexity score is `1` (orchestrator executes directly with `0` subagents).
- Task has not been scored yet (run `task-complexity-scoring` first).

## Core Scaling Formula

```text
effective_cap      = min(max_agents, budget_cap, conflict_cap, model_limit)
recommended_agents = min(independent_subtasks, effective_cap)
waves              = ceil(independent_subtasks / recommended_agents)
```

- **Configurable caps:** `max_agents`, `max_depth`, `token_budget`, `max_cost`, `model_limit`.
- **Wave rule:** Whenever `independent_subtasks > effective_cap`, MUST split execution into sequential waves of size `<= effective_cap` and run waves sequentially. Never exceed caps.
- **Conflict cap rule:** Tasks touching the same files MUST be assigned to the same agent or serialized across waves (see `file-ownership-and-conflicts`).
- **Diminishing-returns gate:** Before adding any agent, ask: *"Does this agent have an independent, verifiable unit of work?"* If NO, DO NOT spawn it.

## Default Scaling Tiers (User-Configurable)

| Score | Default Subagent Range | Mandatory Structure & Review Policy |
|---|---|---|
| `1` | `0` (solo orchestrator) | Execute directly; standard verification |
| `2` | `1 - 2` | Flat orchestrator-worker |
| `3` | `3 - 5` | Flat parallel wave(s); conflict check required |
| `4` | `6 - 10` | Mandatory two-stage review (`subagent-driven-development`) |
| `5` | `10+` | Hierarchical sub-orchestrators (respecting `max_depth`); mandatory review at every level |

The ranges describe the expected size, they are not targets. The launched count is always `min(independent_subtasks, effective_cap)`: with the default `max_agents` of 8, a Score 5 task runs at most 8 agents at once and queues the rest in waves.

## Mid-Flight Re-Scaling Rules

Monitor live execution and adjust immediately when triggers fire:

| Observed Signal | Required Action |
|---|---|
| `2+` failures on a subtask or newly discovered independent subtasks | **Scale up:** split work, recalculate caps, launch additional workers or waves |
| Subtasks prove simpler than expected or collapse into fewer units | **Scale down:** reduce next wave size or cancel redundant queued workers |
| File conflict discovered between active workers | **Serialize:** lower `conflict_cap`, reassign overlapping files to one owner |
| Token or cost burn crosses `75%` of ceiling | **Throttle:** tighten `budget_cap` and route routine tasks to `fast`/`medium` tiers |

Every mid-flight change MUST be logged with timestamp, previous count, new count, and rationale.

## Steps

1. **Gather inputs:** complexity score (`1-5`), count of truly independent subtasks, conflict-adjusted cap, budget/cost caps, `max_agents`, `max_depth`, and `model_limit`.
2. **Apply the diminishing-returns gate** to every proposed agent slot. Drop any slot without an independent verifiable deliverable.
3. **Run the recommendation CLI:**
   ```bash
   subagent-chain scale --score 4 --subtasks 7 --max-agents 8 --conflict-cap 8 --budget-cap 10 --model-limit 10
   ```
4. **Announce count and rationale in ONE message:**
   Example: `"Score 4, 7 independent subtasks, cap 8 — launching 7 agents."`
5. **Re-evaluate mid-flight** via `/scale-agents` whenever failure or scope signals trigger, logging every adjustment with rationale.

## Common mistakes

- Launching 6 agents for a Score 4 task that only has 2 independent subtasks (violates the core formula).
- Ignoring file overlaps when counting independent subtasks.
- Exceeding `token_budget` or `max_agents` instead of splitting into sequential waves.
- Failing to cancel queued agents when an earlier discovery invalidates their work.
- Scaling silently without logging the rationale.

## Next skill

- Choose topology if Score >= 3: [orchestration-patterns](../orchestration-patterns/SKILL.md)
- Assign model tiers and budgets: [model-routing-and-cost](../model-routing-and-cost/SKILL.md)
- Break spec into a concrete DAG: [task-decomposition](../task-decomposition/SKILL.md)
