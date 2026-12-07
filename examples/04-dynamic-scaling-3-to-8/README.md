# Example 04: Dynamic Mid-Flight Scaling (3 Agents -> 8 Agents)

## Scenario

A migration from a legacy REST v1 API to v2 initially looked like **3 independent endpoint groups** (`users`, `projects`, `invoices`) at **Score 3**. During Wave 1 execution:

1. `coder-projects` hit **2 consecutive test failures** (`retries: 2`) because `projects` actually contained 5 tightly separated legacy sub-services (`boards`, `tasks`, `comments`, `attachments`, `permissions`) with separate schemas and test suites.
2. `analyze-logs.js` flagged the retry hotspot (`retries >= 2`) and a `> 2x` token outlier on `coder-projects`.
3. Per `failure-recovery` Strike 2 and `adaptive-agent-scaling`, the orchestrator invoked `/scale-agents`:
   - Re-scored complexity from **Score 3 → Score 4** (enabling mandatory two-stage review).
   - Split the oversized subtask, raising independent subtasks from **3 → 8** (`3` original + `5` newly discovered).
   - Re-ran `recommend-agent-count.js` with `max_agents=8`, `conflict_cap=8`, `budget_cap=10`, `model_limit=10`.
   - Logged the scaling transition in ONE concise announcement:
     > `"Score 4, 8 independent subtasks, cap 8 — launching 8 agents."`

## Run the CLI Steps

```bash
# 1. Initial plan (Score 3, 3 independent subtasks -> 3 agents)
node scripts/recommend-agent-count.js examples/04-dynamic-scaling-3-to-8/scale-initial.json

# 2. Mid-flight telemetry reveals retry hotspot + token outlier
node scripts/analyze-logs.js examples/04-dynamic-scaling-3-to-8/agent-logs.json

# 3. Mid-flight /scale-agents re-evaluation (Score 4, 3 + 5 discovered = 8 subtasks -> 8 agents)
node scripts/recommend-agent-count.js examples/04-dynamic-scaling-3-to-8/scale-expanded.json
```
