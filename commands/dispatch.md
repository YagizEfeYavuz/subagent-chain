# /dispatch

Validate briefs, enforce ownership and caps, and dispatch the next ready wave of subagents.

## Mandatory Pre-Flight Gate

Before dispatching ANY worker in Wave `N`, run and verify `exit 0` for all checks:

1. **Ownership check:**
   ```bash
   node scripts/check-conflicts.js <ownership-plan.json>
   ```
2. **Brief validation (for every worker in the wave):**
   ```bash
   node scripts/validate-brief.js <brief-file.md>
   ```
3. **Cap verification:** Confirm Wave `N` worker count `<= effective_cap` from `skills/adaptive-agent-scaling/SKILL.md`.

## Execution Protocol

1. Load `skills/dispatching-parallel-agents/SKILL.md` (and `skills/subagent-driven-development/SKILL.md` for code changes).
2. Announce the wave launch in one concise message (score, independent subtasks, cap, agent count, roles, and tiers).
3. Launch all Wave `N` subagents concurrently using their self-contained briefs.
4. Record structured execution telemetry (`agent`, `task`, `start`, `end`, `status`, `retries`, `tokens`).
5. Require every worker to return a compliant `skills/handoff-protocols/SKILL.md` payload with raw verification evidence before advancing to Wave `N+1`.
