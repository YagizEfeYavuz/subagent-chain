# Example 02: Multi-Module Code Refactor (Exclusive Ownership + Two-Stage Review)

## Scenario

Refactor three independent backend modules (`src/auth/`, `src/billing/`, `src/notifications/`) to adopt a new structured error hierarchy (`src/errors/app-error.js`), followed by Wave 2 integration wiring in `src/app.js`.

## Skill Chain Used

1. `agent-brainstorming` — Froze the `AppError` interface contract in `src/errors/app-error.js` before parallel work.
2. `task-complexity-scoring` → **Score 3** (`10/18`).
3. `adaptive-agent-scaling` — `"Score 3, 3 independent subtasks, cap 4 — launching 3 agents."`
4. `task-decomposition` & `file-ownership-and-conflicts` — Isolated each module into exclusive `writeFiles` for Wave 1; moved shared `src/app.js` wiring into Wave 2 (`node scripts/check-conflicts.js examples/02-multi-module-refactor/ownership-plan.json`).
5. `writing-agent-briefs` — Validated coder briefs (`node scripts/validate-brief.js examples/02-multi-module-refactor/brief-coder.md`).
6. `subagent-driven-development` — Enforced Stage 1 (Spec Compliance) and Stage 2 (Code Quality) reviews before Wave 2 wiring and `verification-before-completion`.

## Run the CLI Steps

```bash
node scripts/check-conflicts.js examples/02-multi-module-refactor/ownership-plan.json
node scripts/validate-brief.js examples/02-multi-module-refactor/brief-coder.md
```
