---
name: model-routing-and-cost
description: Use when assigning capability tiers (strong, medium, fast) to orchestrators, workers, and reviewers or enforcing token and cost ceilings across multi-agent runs.
---

# Model Routing and Cost

**Core rule:** Always route by capability tier (`strong`, `medium`, `fast`) — Do not hardcode vendor or model names in skills, briefs, or scripts. Spend `strong` capacity on decisions and verification, not bulk boilerplate. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- After `adaptive-agent-scaling` sets the agent count and wave plan.
- When token burn approaches `75%` of `token_budget` or `max_cost`.
- When Strike 1 of `failure-recovery` shows a worker failed due to insufficient reasoning capability.

## When not to use

- Score 1 trivial tasks where the orchestrator executes directly in a single turn.

## Capability Tier Matrix

| Tier | Role Profile | Appropriate Tasks | Avoid Using For |
|---|---|---|---|
| `strong` | High reasoning & judgment | Top-level orchestrator, architecture/spec design, Stage 1 & Stage 2 code review, Strike 2+ failure triage, security-critical logic | Bulk formatting, repetitive file scans, simple log summarization |
| `medium` | Balanced implementation | Scoped feature implementation (`coder`), unit/integration `test-writer`, structured multi-source `researcher` | High-ambiguity system architecture or trivial grep summaries |
| `fast` | Low-latency, low-cost | File discovery, log filtering, deterministic `summarizer`, schema extraction, quick sanity checks | Complex refactoring, subtle concurrency bugs, final approval reviews |

## Cost & Token Budget Rules

1. **Compute `budget_cap` before dispatch:**
   ```text
   token_cap  = floor(token_budget / estimated_tokens_per_agent)
   cost_cap   = floor(max_cost / estimated_cost_per_agent)
   budget_cap = min(token_cap, cost_cap)
   ```
   Feed `budget_cap` directly into `adaptive-agent-scaling`.
2. **Reserve 25-35% of budget for review & recovery.** Never allocate 100% of `token_budget` to Wave 1 implementers; leave headroom for two-stage reviews (`subagent-driven-development`) and retries.
3. **Escalate tier selectively.** Upgrade an individual subtask from `medium` to `strong` only after confirming the brief itself is clear (do not mask a bad brief with an expensive tier).
4. **Track actual token burn.** Require every log entry (`debugging-agent-systems`) to record `tokens`, and audit hotspots with `node scripts/analyze-logs.js`.

## Steps

1. **Assign a tier to each role** in the current wave using the Capability Tier Matrix.
2. **Calculate `budget_cap`** from `token_budget`, `max_cost`, and reserve margin (25-35% for review/merging).
3. **Pass `budget_cap` and `model_limit`** to `node scripts/recommend-agent-count.js`.
4. **Monitor spend per wave.** If cumulative spend crosses 75% of budget, downgrade non-critical summarization/discovery roles to `fast` and tighten wave size.

## Common mistakes

- Hardcoding specific provider/model IDs into skills or briefs (breaks portability and ages rapidly).
- Assigning `strong` tier to 10 parallel boilerplate workers and exhausting budget before code review.
- Assigning `fast` tier to Stage 1/Stage 2 reviewers, letting subtle spec violations slip through.
- Forgetting to reserve budget for retries and final integration verification.

## Next skill

- Trim prompt payloads to stretch your token budget: [context-management](../context-management/SKILL.md)
- Decompose tasks and assign wave budgets: [task-decomposition](../task-decomposition/SKILL.md)
- Recalculate caps when budget tightens: [adaptive-agent-scaling](../adaptive-agent-scaling/SKILL.md)
