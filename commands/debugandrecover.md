# /debugandrecover

One-shot diagnostics and recovery command: analyze JSON execution logs, isolate retry/token anomalies, apply the 3-strike recovery ladder, and re-scale if needed.

## Mandatory Execution Chain

1. **Analyze Run Logs:** Follow `debugging-agent-systems` and run:
   ```bash
   subagent-chain analyze-logs <agent-logs.json>
   ```
2. **Pinpoint Root Cause:** Inspect flagged `task-failure`, `retry-hotspot` (`retries >= 2`), and `token-outlier` (`> 2x` median) entries. Apply ONE targeted fix at a time.
3. **Execute 3-Strike Ladder:** Follow `failure-recovery`:
   - **Failure 1:** Fix/tighten the brief (`writing-agent-briefs`), validate via `subagent-chain validate-brief`, and retry once.
   - **Failure 2:** Split the subtask (`task-decomposition`) and invoke `/scale-agents` (`adaptive-agent-scaling`).
   - **Failure 3:** Orchestrator takes over directly (`strong` tier) OR escalates to the user with exact evidence.
4. **Verify Improvement:** Re-run the recovered unit and confirm fresh verification output (`verification-before-completion`).
