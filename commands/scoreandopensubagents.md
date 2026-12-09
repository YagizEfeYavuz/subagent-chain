# /scoreandopensubagents

One-shot orchestration command: score the current task (1-5), calculate the safe subagent count and waves, check file ownership conflicts, validate briefs, and launch subagents immediately.

## Mandatory Execution Chain

1. **Freeze Spec (if unclear):** If requirements or acceptance criteria are ambiguous, run `skills/agent-brainstorming/SKILL.md` first (ask at most 3 blocking questions or state explicit assumptions).
2. **Score Complexity (1-5):** Follow `skills/task-complexity-scoring/SKILL.md` across all 6 dimensions (`scope`, `ambiguity`, `independent_subtasks`, `dependency_density`, `verification_cost`, `failure_cost`) and run:
   ```bash
   node scripts/estimate-complexity.js <task-spec.json>
   ```
3. **Calculate Agent Count & Waves:** Follow `skills/adaptive-agent-scaling/SKILL.md` using `min(independent_subtasks, budget_cap, conflict_cap, model_limit)` and run:
   ```bash
   node scripts/recommend-agent-count.js --score <1-5> --subtasks <N> --max-agents <cap> --conflict-cap <cap> --budget-cap <cap> --model-limit <cap>
   ```
   - **Score 1 or 0 independent subtasks:** Launch `0` subagents; execute directly as the orchestrator and verify via `skills/verification-before-completion/SKILL.md`.
   - **Score 2-5:** Announce count and rationale in ONE message (e.g., `"Score 4, 7 independent subtasks, cap 8 — launching 7 agents."`).
4. **Decompose, auto-schedule waves & enforce ownership:** Follow `skills/task-decomposition/SKILL.md` and `skills/file-ownership-and-conflicts/SKILL.md`, then verify `exit 0`:
   ```bash
   node scripts/plan-waves.js <tasks-dag.json> --max-agents <cap> --out <ownership-plan.json>
   node scripts/check-conflicts.js <ownership-plan.json>
   ```
5. **Write & Validate Briefs:** Follow `skills/writing-agent-briefs/SKILL.md` (with `strong`/`medium`/`fast` tiers from `skills/model-routing-and-cost/SKILL.md`) and verify `exit 0` for every worker brief:
   ```bash
   node scripts/validate-brief.js <brief.md>
   ```
6. **Open / Dispatch Subagents:** Launch Wave 1 via `skills/dispatching-parallel-agents/SKILL.md` (and enforce two-stage review via `skills/subagent-driven-development/SKILL.md` for code changes / Score 4-5).
7. **Mid-Flight Adjustment & Final Verification:** Re-evaluate via `/scale-agents` if `2+` failures or new subtasks appear, merge via `skills/result-merging/SKILL.md`, and verify fresh evidence via `skills/verification-before-completion/SKILL.md` before reporting completion.
