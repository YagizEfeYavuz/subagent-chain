# /debug-agents

Diagnose failing, stalled, slow, or token-heavy multi-agent runs using structured JSON execution logs.

## Execution Protocol

Load `skills/debugging-agent-systems/SKILL.md` and `skills/failure-recovery/SKILL.md`:

1. **Run the log analyzer:**
   ```bash
   node scripts/analyze-logs.js <agent-logs.json>
   ```
2. **Inspect flagged hotspots:**
   - Tasks with `retries >= 2` or `status: "failed"` / `"blocked"`
   - Agents with token burn `> 2x` the run median
   - Sequential bottlenecks or low utilization waves
3. **Apply the 3-Strike Escalation Ladder:**
   - Strike 1 → tighten brief (`skills/writing-agent-briefs/SKILL.md`) and retry
   - Strike 2 → split subtask (`skills/task-decomposition/SKILL.md`) and run `/scale-agents`
   - Strike 3 → orchestrator takes over directly or escalates to the user
4. **Apply ONE change at a time**, re-run, and compare fresh logs to verify improvement.
