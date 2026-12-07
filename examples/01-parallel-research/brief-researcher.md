# Brief: Researcher — NATS JetStream Evaluation

## Role & Tier
- **Role:** `researcher` (read-only)
- **Recommended Tier:** `medium`

## Goal
Evaluate NATS JetStream for our Node.js event pipeline against the 5 frozen criteria (throughput, durability, operational complexity, Node.js client maturity, failure recovery) and return an evidence-backed report.

## Context
- **Workload Profile:** 2,000 events/sec peak, at-least-once delivery required, 7-day retention window, 3-node cluster budget.
- **Shared Rubric File:** `docs/rfc/queue-rubric.md` (read-only).
- **Existing Stack:** Node.js 20 LTS, PostgreSQL 16, Docker Compose / Kubernetes.

## Owned Files & Boundaries
- **Write Files:** `reports/research-nats-jetstream.md`
- **Read Files:** `docs/rfc/queue-rubric.md`, `package.json`

## Do-Not List
- Do NOT modify `docs/rfc/queue-rubric.md`, `package.json`, or any source code file.
- Do NOT speculate on benchmark numbers without citing official documentation or reproducible measurements.
- Do NOT recommend a final global winner across all 4 queues (only evaluate NATS JetStream).

## Output Format
Return a JSON handoff payload with:
- `agent`: `"researcher-nats"`
- `task`: `"R4-nats-jetstream"`
- `status`: `"completed"` | `"blocked"` | `"failed"`
- `summary`: 4-sentence executive summary
- `findings`: Array of concrete evidence-backed findings
- `openRisks`: Operational or licensing caveats
- `evidence`: `{ "command": "...", "exitCode": 0, "summary": "..." }`

## Verification
Run all checks before returning `completed`:
1. Confirm `reports/research-nats-jetstream.md` answers all 5 criteria in `docs/rfc/queue-rubric.md`.
2. Run `wc -l reports/research-nats-jetstream.md` and `git status --short` confirming only `reports/research-nats-jetstream.md` was created and exit code is `0`.
