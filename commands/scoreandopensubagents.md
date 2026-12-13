# /scoreandopensubagents

One-shot orchestration command: score the current task (1-5), calculate the safe subagent count and waves, check file ownership conflicts, validate briefs, and launch subagents immediately.

## Mandatory Execution Chain

1. **Freeze Spec (if unclear):** If requirements or acceptance criteria are ambiguous, run `agent-brainstorming` first (ask at most 3 blocking questions or state explicit assumptions).
2. **Score Complexity (1-5):** Follow `task-complexity-scoring` across all 6 dimensions (`scope`, `ambiguity`, `independent_subtasks`, `dependency_density`, `verification_cost`, `failure_cost`) and run:
   ```bash
   subagent-chain estimate <task-spec.json>
   ```
3. **Calculate Agent Count & Waves:** Follow `adaptive-agent-scaling` using `min(independent_subtasks, budget_cap, conflict_cap, model_limit)` and run:
   ```bash
   subagent-chain scale --score <1-5> --subtasks <N> --max-agents <cap> --conflict-cap <cap> --budget-cap <cap> --model-limit <cap>
   ```
   - **Score 1 or 0 independent subtasks:** Launch `0` subagents; execute directly as the orchestrator and verify via `verification-before-completion`.
   - **Score 2-5:** Announce count and rationale in ONE message (e.g., `"Score 4, 7 independent subtasks, cap 8 — launching 7 agents."`).
4. **Decompose, auto-schedule waves & enforce ownership:** Follow `task-decomposition` and `file-ownership-and-conflicts`, then verify `exit 0`:
   ```bash
   subagent-chain plan-waves <tasks-dag.json> --max-agents <cap> --out <ownership-plan.json>
   subagent-chain check-conflicts <ownership-plan.json>
   ```
5. **Write & Validate Briefs:** Follow `writing-agent-briefs` (with `strong`/`medium`/`fast` tiers from `model-routing-and-cost`) and verify `exit 0` for every worker brief:
   ```bash
   subagent-chain validate-brief <brief.md>
   ```
6. **Open / Dispatch Subagents:** Launch Wave 1 via `dispatching-parallel-agents` (and enforce two-stage review via `subagent-driven-development` for code changes / Score 4-5).
7. **Mid-Flight Adjustment & Final Verification:** Re-evaluate via `/scale-agents` if `2+` failures or new subtasks appear, merge via `result-merging`, and verify fresh evidence via `verification-before-completion` before reporting completion.
