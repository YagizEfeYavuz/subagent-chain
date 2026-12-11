---
name: task-decomposition
description: Use when breaking a scored specification into atomic subtasks, classifying independent versus dependent steps, and constructing an executable dependency graph (DAG).
---

# Task Decomposition

**Core rule:** Every subtask in the plan must have a single clear deliverable, explicit upstream dependencies, declared file scope, and a concrete verification check. No vague "help with X" tasks. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- After `adaptive-agent-scaling` determines your agent budget, wave size, and tier posture.
- When `failure-recovery` triggers Strike 2 (splitting a failing subtask into smaller verifiable units).

## When not to use

- Score 1 tasks executed directly by the orchestrator.
- Requirements are still undecided (return to `agent-brainstorming`).

## Steps

1. **Decompose into atomic units.** Split the spec along natural module, file, or research boundaries so each unit can be completed and verified independently.
2. **Classify every step:**
   - **Independent:** Shares no mutable files and does not require another step's output before starting.
   - **Dependent:** Requires an artifact, schema, or code change produced by an upstream task.
3. **Build the Dependency Graph (DAG).** Assign each task an ID (`T1`, `T2`, ...), list `depends_on`, and verify there are zero cycles.
   ```text
   Wave 1: [T1: auth module]   [T2: billing module]   [T3: webhook parser]
                  \                     |                     /
   Wave 2:                      [T4: integration wiring & E2E tests]
   ```
4. **Assign waves respecting caps.** Run the wave planner CLI to automatically schedule `depends_on` edges, file ownership, and `max_agents` into conflict-free waves:
   ```bash
   node scripts/plan-waves.js <tasks-dag.json> --max-agents <cap> --out <ownership-plan.json>
   ```
   Overflow tasks and dependent nodes roll into Wave 2+ automatically after their upstream dependencies verify.
5. **Attach a verification criterion to every node.** Each node MUST specify the exact command, test file, or output schema that proves it succeeded.
6. **Re-check independent count.** If decomposition reveals more or fewer independent subtasks than initially estimated, immediately loop back to `adaptive-agent-scaling` to update agent count and waves.

## Subtask Node Contract

| Field | Required Content |
|---|---|
| `id` | Unique identifier (`T1`, `T2`, ...) |
| `title` | Concise imperative summary |
| `depends_on` | Array of upstream task IDs (`[]` if independent) |
| `wave` | Execution wave number (`1`, `2`, ...) |
| `writeFiles` | Exact files/globs this task may modify |
| `readFiles` | Shared read-only files needed for context |
| `verification` | Concrete command or assertion proving completion |

## Common mistakes

- Creating tasks too large to verify cleanly (e.g., "implement entire backend").
- Creating micro-tasks so tiny that brief/merge overhead exceeds execution work.
- Hiding implicit dependencies (like shared config files or barrel exports) inside "parallel" tasks.
- Omitting a verification step on research or documentation nodes.

## Next skill

- Verify zero write-write overlaps before briefing: [file-ownership-and-conflicts](../file-ownership-and-conflicts/SKILL.md)
- If independent subtask count changed significantly: [adaptive-agent-scaling](../adaptive-agent-scaling/SKILL.md)
