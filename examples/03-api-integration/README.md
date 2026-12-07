# Example 03: External API Integration (Pipeline + Verification)

## Scenario

Integrate a third-party payment webhook and refund API into an existing order service with strict signature validation, idempotency keys, retry backoff, and audit logging.

## Skill Chain Used

1. `agent-brainstorming` — Locked webhook signature header, idempotency store schema, and timeout limits.
2. `task-complexity-scoring` — Scored `12/18` → **Score 4** (`node scripts/estimate-complexity.js examples/03-api-integration/complexity-input.json`).
3. `adaptive-agent-scaling` — Despite Score 4 difficulty, only 3 independent modules existed (`webhook-verifier`, `refund-client`, `idempotency-store`), so the core formula launched **3 implementers** (not 8!) + mandatory two-stage `reviewer` (`strong` tier).
4. `orchestration-patterns` — **Orchestrator-Worker + Pipeline**: parallel Wave 1 module build → Stage 1 Spec Review → Stage 2 Quality Review → Wave 2 order controller wiring.
5. `debugging-agent-systems` — Inspected `agent-logs.json` (`node scripts/analyze-logs.js examples/03-api-integration/agent-logs.json`) after `coder-webhook` hit a Strike 1 retry on HMAC timing-safe comparison.
6. `verification-before-completion` — Ran full unit + contract tests before merging.

## Run the CLI Steps

```bash
node scripts/estimate-complexity.js examples/03-api-integration/complexity-input.json
node scripts/recommend-agent-count.js --score 4 --subtasks 3 --max-agents 8 --conflict-cap 3 --budget-cap 6 --model-limit 8
node scripts/analyze-logs.js examples/03-api-integration/agent-logs.json
```
