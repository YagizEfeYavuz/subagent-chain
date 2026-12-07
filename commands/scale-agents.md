# /scale-agents

Re-evaluate the active subagent count, wave plan, and caps mid-flight for an in-progress task.

## When to Invoke

- A subtask hits `2+` failures and must be split into smaller units.
- Execution uncovers new independent subtasks not in the original estimate.
- Remaining subtasks turn out simpler than expected or collapse into fewer units.
- File conflicts or token/cost ceilings (`> 75%` consumed) tighten your effective cap.

## Execution Protocol

Load `skills/adaptive-agent-scaling/SKILL.md` and run:

```bash
node scripts/recommend-agent-count.js \
  --score <1-5> \
  --subtasks <current_independent_subtasks> \
  --max-agents <cap> \
  --conflict-cap <cap> \
  --budget-cap <cap> \
  --model-limit <cap> \
  --failures <observed_failures> \
  --discovered <new_subtasks>
```

1. **Apply the diminishing-returns gate:** Confirm every added agent owns an independent, verifiable unit of work.
2. **Compute new waves:** If `independent_subtasks > effective_cap`, split into sequential waves instead of exceeding caps.
3. **Act on the decision:**
   - **Scale up:** Launch additional workers or queue extra waves (re-checking `check-conflicts.js` first).
   - **Scale down:** Reduce upcoming wave size or cancel redundant queued workers.
4. **Log the adjustment in ONE concise announcement** including timestamp, previous count, new count, and concrete rationale.
