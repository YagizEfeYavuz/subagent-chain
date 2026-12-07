# /debugandrecover

One-shot diagnostics and recovery command: analyze JSON execution logs, isolate retry/token anomalies, apply the 3-strike recovery ladder, and re-scale if needed.

## Mandatory Execution Chain

1. **Analyze Run Logs:** Follow `skills/debugging-agent-systems/SKILL.md` and run:
   ```bash
   node scripts/analyze-logs.js <agent-logs.json>
   ```
2. **Pinpoint Root Cause:** Inspect flagged `task-failure`, `retry-hotspot` (`retries >= 2`), and `token-outlier` (`> 2x` median) entries. Apply ONE targeted fix at a time.
3. **Execute 3-Strike Ladder:** Follow `skills/failure-recovery/SKILL.md`:
   - **Failure 1:** Fix/tighten the brief (`skills/writing-agent-briefs/SKILL.md`), validate via `validate-brief.js`, and retry once.
   - **Failure 2:** Split the subtask (`skills/task-decomposition/SKILL.md`) and invoke `/scale-agents` (`skills/adaptive-agent-scaling/SKILL.md`).
   - **Failure 3:** Orchestrator takes over directly (`strong` tier) OR escalates to the user with exact evidence.
4. **Verify Improvement:** Re-run the recovered unit and confirm fresh verification output (`skills/verification-before-completion/SKILL.md`).
