# /checkandmerge

One-shot integration command: verify subagent handoff evidence, run mandatory two-stage review (spec compliance, then code quality), merge results, and verify fresh end-to-end checks.

## Mandatory Execution Chain

1. **Audit Handoffs:** Follow `skills/handoff-protocols/SKILL.md`. Reject any `completed` handoff missing `evidence.command`, `evidence.exitCode === 0`, or out-of-scope `modifiedFiles`.
2. **Run Two-Stage Review (for code changes):** Follow `skills/subagent-driven-development/SKILL.md`:
   - **Stage 1 (Spec Compliance):** Fresh `strong`-tier reviewer checks every spec requirement and owned-file boundary. Fix gaps before Stage 2.
   - **Stage 2 (Code Quality):** Fresh `strong`-tier reviewer audits bugs, edge cases, error handling, and tests.
3. **Merge Verified Outputs (with write-scope enforcement):** Follow `skills/result-merging/SKILL.md` and run:
   ```bash
   node scripts/merge-results.js <results-bundle.json> --plan <ownership-plan.json>
   ```
   Require `exit 0` (zero missing evidence, zero out-of-scope writes, zero file conflicts, zero failed tasks).
4. **Final Proof:** Follow `skills/verification-before-completion/SKILL.md`. Run the full post-merge test/build command fresh and report exact observed output before declaring completion.
