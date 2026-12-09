# /plan-agents

Plan a multi-subagent workflow from a user request before launching any worker.

## Mandatory Skill Sequence

1. **Clarify & freeze spec:** Load `skills/agent-brainstorming/SKILL.md`. Ensure objective, in/out of scope, shared contracts, constraints, and acceptance criteria are written down.
2. **Score complexity (1-5):** Load `skills/task-complexity-scoring/SKILL.md` and run:
   ```bash
   node scripts/estimate-complexity.js <task-spec.json>
   ```
   If Score == `1`, stop planning subagents and execute directly with `verification-before-completion`.
3. **Determine agent count & waves:** Load `skills/adaptive-agent-scaling/SKILL.md` and run:
   ```bash
   node scripts/recommend-agent-count.js --score <1-5> --subtasks <N> --max-agents <cap> --conflict-cap <cap> --budget-cap <cap> --model-limit <cap>
   ```
4. **Select topology & tiers:** Load `skills/orchestration-patterns/SKILL.md` and `skills/model-routing-and-cost/SKILL.md` (`strong`, `medium`, `fast` tiers only).
5. **Decompose, auto-schedule waves & check ownership:** Load `skills/task-decomposition/SKILL.md` and `skills/file-ownership-and-conflicts/SKILL.md`, then run:
   ```bash
   node scripts/plan-waves.js <tasks-dag.json> --max-agents <cap> --out <ownership-plan.json>
   node scripts/check-conflicts.js <ownership-plan.json>
   ```

## Deliverable

Output the frozen spec, complexity breakdown, single-line scaling announcement, wave DAG, file ownership map, and tier assignments — ready for `/dispatch`.
