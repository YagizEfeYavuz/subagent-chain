# /plan-agents

Plan a multi-subagent workflow from a user request before launching any worker.

## Mandatory Skill Sequence

1. **Clarify & freeze spec:** Load `agent-brainstorming`. Ensure objective, in/out of scope, shared contracts, constraints, and acceptance criteria are written down.
2. **Score complexity (1-5):** Load `task-complexity-scoring` and run:
   ```bash
   subagent-chain estimate <task-spec.json>
   ```
   If Score == `1`, stop planning subagents and execute directly with `verification-before-completion`.
3. **Determine agent count & waves:** Load `adaptive-agent-scaling` and run:
   ```bash
   subagent-chain scale --score <1-5> --subtasks <N> --max-agents <cap> --conflict-cap <cap> --budget-cap <cap> --model-limit <cap>
   ```
4. **Select topology & tiers:** Load `orchestration-patterns` and `model-routing-and-cost` (`strong`, `medium`, `fast` tiers only).
5. **Decompose, auto-schedule waves & check ownership:** Load `task-decomposition` and `file-ownership-and-conflicts`, then run:
   ```bash
   subagent-chain plan-waves <tasks-dag.json> --max-agents <cap> --out <ownership-plan.json>
   subagent-chain check-conflicts <ownership-plan.json>
   ```

## Deliverable

Output the frozen spec, complexity breakdown, single-line scaling announcement, wave DAG, file ownership map, and tier assignments — ready for `/dispatch`.
