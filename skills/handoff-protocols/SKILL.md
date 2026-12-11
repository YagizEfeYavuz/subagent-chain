---
name: handoff-protocols
description: Use when a subagent completes, blocks, or transfers work to another agent or the orchestrator so outputs arrive structured, verifiable, and ready for merging.
---

# Handoff Protocols

**Core rule:** Do not accept free-form "I finished it" prose as a handoff. Every subagent transfer must follow the structured handoff contract and include raw verification evidence. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Defining the `Output Format` section of any subagent brief.
- Receiving completed or blocked reports from workers before `result-merging`, review, or `failure-recovery`.
- Passing artifacts across stages in a pipeline or hierarchical sub-orchestrator tree.

## When not to use

- Solo Score 1 work with zero agent-to-agent transfers.

## Standard Handoff Payload (JSON or Markdown)

Every worker MUST return these exact fields:

```json
{
  "agent": "coder-auth",
  "task": "T1-jwt-middleware",
  "status": "completed",
  "summary": "Implemented JWT validation middleware with expiry and signature checks.",
  "modifiedFiles": ["src/auth/jwt.js", "tests/auth/jwt.test.js"],
  "artifacts": ["docs/auth-contract.md"],
  "findings": [],
  "evidence": {
    "command": "npm test -- tests/auth/jwt.test.js",
    "exitCode": 0,
    "summary": "6 passed, 0 failed"
  },
  "openRisks": ["Clock skew tolerance defaults to 5s; confirm with security spec."],
  "nextOwner": "reviewer-spec"
}
```

### Valid `status` Values

| Status | Meaning | Orchestrator Action |
|---|---|---|
| `completed` | Deliverable finished AND verification command exited `0` | Verify evidence, then route to review or `result-merging` |
| `blocked` | Missing contract, external error, or ownership conflict | Do not guess; resolve blocker or route to `failure-recovery` |
| `failed` | Attempt exhausted verification or hit error | Log retry count and immediately invoke `failure-recovery` |

## Steps

1. **Require the contract upfront.** Embed the required handoff schema in every brief's `Output Format` section.
2. **Audit completeness on receipt.** Reject and return any `completed` handoff that is missing `evidence.command`, `evidence.exitCode`, or an exact list of `modifiedFiles`.
3. **Check scope compliance.** Confirm every path in `modifiedFiles` matches the worker's `writeFiles` (enforced automatically via `node scripts/merge-results.js <results.json> --plan <ownership-plan.json>`).
4. **Store handoffs as discrete artifacts.** Save structured handoffs to disk or a dedicated bundle so `merge-results.js` can aggregate them without bloating orchestrator context (see `context-management`).
5. **Route by status.** Send `completed` handoffs to review or merging; send `failed` / `blocked` handoffs directly to `failure-recovery`.

## Common mistakes

- Allowing workers to return 500-line raw transcripts instead of concise structured handoffs.
- Accepting `status: "completed"` when `evidence.exitCode` is missing or non-zero.
- Dropping `openRisks`, causing silent assumptions to break downstream waves.
- Omitting `modifiedFiles`, hiding unauthorized edits to shared files.

## Next skill

- If status is `completed` and ready to integrate: [result-merging](../result-merging/SKILL.md)
- If status is `completed` code needing two-stage review: [subagent-driven-development](../subagent-driven-development/SKILL.md)
- If status is `failed` or `blocked`: [failure-recovery](../failure-recovery/SKILL.md)
