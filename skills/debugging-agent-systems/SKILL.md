---
name: debugging-agent-systems
description: Use when a multi-agent workflow produces flaky results, excessive retries, token spikes, stalls, or unexpected failures and you need structured log analysis to find the root cause.
---

# Debugging Agent Systems

**Core rule:** Do not tune prompts or add agents by guesswork. Inspect structured JSON execution logs first, isolate the exact bottleneck or failure mode with evidence, then apply one targeted fix. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- A multi-agent run hits repeated retries, timeouts, high token burn, or merge failures.
- Post-mortem analysis after a Score 3-5 run to improve briefs, scaling caps, or tier routing.
- Invoked directly via `/debug-agents`.

## When not to use

- Single isolated Strike 1 failure where the command error already pinpoints a simple typo in a brief (handle directly via `failure-recovery`).

## Structured JSON Log Schema

Every agent execution MUST emit a JSON record matching this schema (stored as a JSON array, `{ "entries": [...] }`, or `.jsonl`):

```json
[
  {
    "agent": "coder-payments",
    "task": "T2-stripe-webhook",
    "start": "2026-12-07T10:00:00Z",
    "end": "2026-12-07T10:04:12Z",
    "status": "completed",
    "retries": 1,
    "tokens": 14200,
    "error": null
  }
]
```

### Required Fields

| Field | Type | Description |
|---|---|---|
| `agent` | `string` | Unique worker identifier |
| `task` | `string` | Subtask ID from the DAG |
| `start` | `string` (ISO-8601) | Execution start timestamp |
| `end` | `string` (ISO-8601) | Execution end timestamp |
| `status` | `"completed" \| "failed" \| "blocked" \| "cancelled"` | Terminal run state |
| `retries` | `integer >= 0` | Number of retries consumed |
| `tokens` | `integer >= 0` | Total tokens consumed |

## Steps

1. **Collect the run log** in the schema above (do not strip failed or cancelled attempts).
2. **Run the log analyzer CLI:**
   ```bash
   node scripts/analyze-logs.js <agent-logs.json>
   ```
3. **Diagnose by symptom:**
   - **High retry rate (`retries >= 2`):** Under-specified brief or task too big → fix via `writing-agent-briefs` or split via `task-decomposition`.
   - **Token outlier (`> 2x` median tokens):** Context bloat or infinite fix loop → apply `context-management` and verify `failure-recovery` 3-strike cap.
   - **Long wall-clock with low parallelism:** Unnecessary serialization or low `conflict_cap` → audit `file-ownership-and-conflicts`.
   - **Repeated Stage 1 review rejections:** Frozen spec lacked explicit interfaces → return to `agent-brainstorming`.
4. **Apply ONE targeted change** (never change brief, tier, and decomposition simultaneously without knowing which fixed the bug).
5. **Re-run and compare logs** to verify retry count, failure rate, and token burn actually improved.

## Common mistakes

- Deleting failed attempt logs before running `analyze-logs.js`, hiding retry storms.
- Blaming the model tier when the real root cause is a missing file path in the brief.
- Changing 4 orchestration variables at once so you cannot tell what resolved the failure.

## Next skill

- Apply the 3-strike recovery ladder to failing tasks: [failure-recovery](../failure-recovery/SKILL.md)
- Re-evaluate wave size and caps if logs reveal scale mismatch: [adaptive-agent-scaling](../adaptive-agent-scaling/SKILL.md)
- Trim bloated prompts if logs flag token outliers: [context-management](../context-management/SKILL.md)
