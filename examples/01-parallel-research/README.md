# Example 01: Parallel Research (Map-Reduce)

## Scenario

An engineering team must compare **4 independent message queue technologies** (PostgreSQL LISTEN/NOTIFY, Redis Streams, RabbitMQ, and NATS JetStream) against identical evaluation criteria before choosing one for a new event pipeline.

## Skill Chain Used

1. `agent-brainstorming` — Froze 5 identical evaluation criteria (throughput, durability, operational complexity, Node.js ecosystem, failure recovery).
2. `task-complexity-scoring` — Scored `9/18` → **Score 3** (`node scripts/estimate-complexity.js examples/01-parallel-research/complexity-input.json`).
3. `adaptive-agent-scaling` — `"Score 3, 4 independent subtasks, cap 5 — launching 4 agents."`
4. `orchestration-patterns` — Selected **Map-Reduce**: 4 parallel `researcher` workers (`medium` tier) + 1 `summarizer` reducer (`fast` tier) in Wave 2.
5. `writing-agent-briefs` — Validated each brief (`node scripts/validate-brief.js examples/01-parallel-research/brief-researcher.md`).
6. `dispatching-parallel-agents` → `handoff-protocols` → `result-merging` (`node scripts/merge-results.js examples/01-parallel-research/results.json`) → `verification-before-completion`.

## Run the CLI Steps

```bash
node scripts/estimate-complexity.js examples/01-parallel-research/complexity-input.json
node scripts/recommend-agent-count.js --score 3 --subtasks 4 --max-agents 5 --conflict-cap 4 --budget-cap 6 --model-limit 8
node scripts/validate-brief.js examples/01-parallel-research/brief-researcher.md
node scripts/merge-results.js examples/01-parallel-research/results.json
```
