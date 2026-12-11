---
name: task-complexity-scoring
description: Use when a clear specification exists and you must quantify task complexity on a 1-5 scale before deciding whether to execute solo or spawn subagents.
---

# Task Complexity Scoring

**Core rule:** Do not guess agent counts by intuition. Score every non-trivial task across all six dimensions first, compute the normalized 1-5 complexity score, and document the rationale. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Immediately after `agent-brainstorming` produces a clear spec, or whenever receiving a well-defined multi-step task.
- Before running `adaptive-agent-scaling` or `/scale-agents` mid-flight when task scope changes materially.

## When not to use

- Requirements are still ambiguous (run `agent-brainstorming` first).
- Single-line trivial fixes where overhead exceeds the task itself.

## Scoring Rubric (6 Dimensions, 0-3 Each)

Rate each dimension strictly from `0` to `3`:

| Dimension | 0 (Minimal) | 1 (Low) | 2 (Moderate) | 3 (High) |
|---|---|---|---|---|
| `scope` | 1 file or 1 source | 2-3 files / 1 module | 4-10 files / 2-3 modules | 10+ files or cross-system |
| `ambiguity` | Exact spec, zero research | Minor lookup needed | Open design choices | Deep investigation needed |
| `independent_subtasks` | 0-1 atomic task | 2 independent units | 3-5 independent units | 6+ independent units |
| `dependency_density` | Completely independent | Linear 2-step chain | Branched DAG | Tightly coupled shared state |
| `verification_cost` | Single fast check | Unit tests in 1 module | Integration + code review | Multi-layer E2E + security review |
| `failure_cost` | Trivially reversible | Local rollback easy | User-visible regression | Data loss, security, or breaking API |

## Normalization Formula

Sum all six dimensions (`raw_total` from `0` to `18`) and normalize to a `1-5` score:

| Raw Total | Complexity Score | Default Orchestration Posture |
|---|---|---|
| `0 - 3` | **1** | Solo orchestrator execution (`0` subagents) |
| `4 - 7` | **2** | Small delegation (`1-2` subagents) |
| `8 - 11` | **3** | Standard parallel wave (`3-5` subagents) |
| `12 - 15` | **4** | Large parallel wave (`6-10` subagents) + mandatory two-stage review |
| `16 - 18` | **5** | Hierarchical orchestration (`10+` subagents via sub-orchestrators) + review at every level |

## Steps

1. **Prepare dimension inputs.** Gather the frozen spec and assign an integer `0-3` for each of the six dimensions, writing a one-line justification for every score.
2. **Run the estimator CLI.** Execute:
   ```bash
   node scripts/estimate-complexity.js <task-spec.json>
   ```
   Verify exit code `0` and inspect the dimension breakdown and normalized `1-5` score.
3. **Record the scoring summary.** Emit:
   - Normalized score (`1-5`) and raw total (`X/18`).
   - Per-dimension scores and one-line rationale.
   - Recommended next skill.
4. **Enforce the Score-1 shortcut.** If Score == `1`, DO NOT spawn subagents. Execute directly as the orchestrator and verify with `verification-before-completion`.
5. **Escalate Scores 2-5.** Pass the score and independent subtask count to `adaptive-agent-scaling`.

## Common mistakes

- Inflating `independent_subtasks` when subtasks actually mutate the same file (those are sequential, not independent).
- Scoring `failure_cost` low on irreversible migrations or public API changes.
- Skipping re-scoring after discovering major hidden modules mid-execution.
- Treating a high complexity score as automatic permission to spawn many agents even when `independent_subtasks` is `1`.

## Next skill

- If Score is `2`, `3`, `4`, or `5`: [adaptive-agent-scaling](../adaptive-agent-scaling/SKILL.md)
- If Score is `1` (solo execution): [verification-before-completion](../verification-before-completion/SKILL.md)
