# /debug-agents

Diagnose failing, stalled, slow, or token-heavy multi-agent runs using structured JSON execution logs.

## Execution Protocol

Load `debugging-agent-systems` and `failure-recovery`:

1. **Run the log analyzer:**
   ```bash
   subagent-chain analyze-logs <agent-logs.json>
   ```
2. **Inspect flagged hotspots:**
   - Tasks with `retries >= 2` or `status: "failed"` / `"blocked"`
   - Agents with token burn `> 2x` the run median
   - Sequential bottlenecks or low utilization waves
3. **Apply the 3-Strike Escalation Ladder:**
   - Strike 1 → tighten brief (`writing-agent-briefs`) and retry
   - Strike 2 → split subtask (`task-decomposition`) and run `/scale-agents`
   - Strike 3 → orchestrator takes over directly or escalates to the user
4. **Apply ONE change at a time**, re-run, and compare fresh logs to verify improvement.
