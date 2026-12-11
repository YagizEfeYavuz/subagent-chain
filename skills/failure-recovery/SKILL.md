---
name: failure-recovery
description: Use when a subagent fails verification, times out, hits a blocker, edits out-of-scope files, or produces unusable output so recovery follows a disciplined escalation ladder.
---

# Failure Recovery

**Core rule:** Do not blindly re-run the exact same brief expecting a different result. Follow the strict **3-Strike Escalation Ladder** and log every retry in the execution telemetry. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- A subagent returns `status: "failed"` or `status: "blocked"`.
- Verification output fails, tests stay red, or a reviewer rejects an implementation.
- A worker stalls, exceeds its token budget, or violates its `Do-Not List`.

## When not to use

- Before diagnosing whether a failure is an environmental/tooling issue versus a task issue (inspect error output first).
- When all tasks succeeded with verified evidence.

## Mandatory 3-Strike Escalation Ladder

| Strike | Trigger | Mandatory Action |
|---|---|---|
| **Failure 1** | First failure on a subtask | **Fix the brief and retry.** Diagnose the exact error (missing path, ambiguous contract, weak verification command, wrong tier). Tighten the brief via `writing-agent-briefs`, validate it, and retry once. |
| **Failure 2** | Second failure on the same subtask | **Split the task.** The unit is too large, tangled, or ambiguous for one worker. Return to `task-decomposition` to break it into smaller verifiable subtasks, and invoke `/scale-agents` (`adaptive-agent-scaling`) to adjust concurrency/waves. |
| **Failure 3** | Third failure (or failure after splitting) | **Orchestrator takes over OR escalates to the user.** Stop burning subagent retries. Either execute the narrow failing piece directly as the orchestrator (using `strong` tier), or pause and ask the user with exact failure evidence and options. |

## Steps

1. **Preserve the failure artifact.** Record `{ agent, task, start, end, status: "failed", retries, tokens, error }` in the run log (`debugging-agent-systems`). Do not overwrite evidence.
2. **Classify the root cause:**
   - **Brief defect:** Missing file path, unclear interface, or vague acceptance criterion → Strike 1 fix.
   - **Scope overload:** Too many files or hidden coupling → Strike 2 split.
   - **Capability/tier mismatch:** Routine tier struggling with complex logic → upgrade tier (`model-routing-and-cost`) on retry.
   - **External/spec blocker:** Missing credentials, broken upstream dependency, or contradictory spec → escalate to user immediately (do not waste strikes).
3. **Execute the exact ladder action** for the current strike count (`1`, `2`, or `3`).
4. **Revert dirty out-of-scope edits.** If a failed worker modified files outside its `writeFiles`, revert those unintended edits before retrying.
5. **Re-check scaling on repeated failures.** Once total retries across the run reach `2+`, trigger `/scale-agents` (`adaptive-agent-scaling`) to verify whether the run needs more decomposition or tighter caps.

## Common mistakes

- Retrying 4-5 times with the identical prompt and burning the entire token budget.
- Ignoring dirty partial edits left behind by a failed worker before dispatching the retry.
- Swallowing failure details instead of pasting the failing error message into the tightened brief.
- Escalating to the user without first reading the failing command output.

## Next skill

- On Strike 1 (tightening brief): [writing-agent-briefs](../writing-agent-briefs/SKILL.md)
- On Strike 2 (splitting task & adjusting scale): [task-decomposition](../task-decomposition/SKILL.md) and [adaptive-agent-scaling](../adaptive-agent-scaling/SKILL.md)
- If failures recur across multiple agents or root cause is unclear: [debugging-agent-systems](../debugging-agent-systems/SKILL.md)
