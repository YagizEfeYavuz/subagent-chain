# /review-agents

Run mandatory two-stage review and merge verification across completed subagent outputs.

## Mandatory Review Order

Load `skills/subagent-driven-development/SKILL.md` and `skills/verification-before-completion/SKILL.md`:

1. **Evidence audit:** Reject any handoff whose `evidence.exitCode` is missing or non-zero, or whose `modifiedFiles` includes paths outside its `writeFiles`.
2. **Stage 1 — Spec Compliance Review (`strong` tier, fresh reviewer):**
   - Check every acceptance criterion and shared contract against the diff.
   - Verify zero out-of-scope edits.
   - If `FAIL`, send concrete items back to the implementer via `skills/failure-recovery/SKILL.md` and re-run Stage 1.
3. **Stage 2 — Code Quality Review (`strong` tier, after Stage 1 passes):**
   - Audit edge cases, error handling, test quality, and security hygiene.
   - Fix all `BLOCKER` and `MAJOR` findings and re-run tests.
4. **Merge & verify (with write-scope enforcement):** Run:
   ```bash
   node scripts/merge-results.js <results-bundle.json> --plan <ownership-plan.json>
   ```
   Then run full integration tests and report fresh verification output.
