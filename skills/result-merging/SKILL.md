---
name: result-merging
description: Use when combining verified outputs, diffs, or research findings from multiple subagents into a single coherent deliverable without regressions or contradictions.
---

# Result Merging

**Core rule:** Do not concatenate subagent outputs blindly. Every merged bundle must be validated for missing evidence, conflicting file writes, contradictory findings, and post-merge integration tests. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- After a parallel wave completes and all worker handoffs pass `handoff-protocols` checks.
- Combining map-reduce, debate/ensemble, or multi-module implementation artifacts.

## When not to use

- Single-agent work where no parallel outputs need reconciliation.
- Before individual workers pass their own verification gates (do not merge broken outputs).

## Steps

1. **Collect all verified handoffs** from the completed wave into a single JSON array (or directory of JSON handoff files).
2. **Run the merge CLI (with ownership enforcement):**
   ```bash
   node scripts/merge-results.js <results-bundle.json> --plan <ownership-plan.json>
   ```
   The script MUST exit `0`. It fails automatically if:
   - Any `completed` task lacks verification evidence (`exitCode === 0`).
   - Any `modifiedFiles` entry falls outside the task's declared `writeFiles` in `<ownership-plan.json>`.
   - Two different agents modified the exact same file.
   - Any task in the bundle has `status: "failed"`.
3. **Reconcile semantic contradictions.** Even when file paths do not collide, inspect merged `findings`, shared interfaces, and `openRisks` for logical disagreements (e.g., Worker A assumes UTC timestamps while Worker B assumes epoch seconds).
4. **Perform single-owner shared wiring.** Update shared entry points, routers, barrel exports, or summary docs in a single orchestrator pass after parallel outputs land.
5. **Run full integration verification.** Execute the combined test suite, build, or cross-check command on the merged workspace — per-module unit tests alone do NOT prove integration works.

## Merge Conflict Resolution Priority

1. **Frozen Spec wins** over worker assumptions.
2. **Evidence-backed output wins** over unverified claims.
3. **Escalate to user** if two valid interpretations conflict on product behavior.

## Common mistakes

- Merging outputs while one worker's status is `blocked` or `failed`, hiding partial delivery.
- Skipping post-merge integration tests because every individual subagent passed its unit test.
- Keeping duplicate or contradictory research bullets in a merged report instead of deduplicating and resolving them.
- Letting parallel agents edit shared integration files instead of handling integration here.

## Next skill

- Run final end-to-end proof before reporting done: [verification-before-completion](../verification-before-completion/SKILL.md)
- If merging uncovers broken interfaces or integration failures: [failure-recovery](../failure-recovery/SKILL.md)
- If merging a Wave `N` before launching Wave `N+1`: [dispatching-parallel-agents](../dispatching-parallel-agents/SKILL.md)
