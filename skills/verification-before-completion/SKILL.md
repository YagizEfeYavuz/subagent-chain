---
name: verification-before-completion
description: Use when about to claim any task, subagent handoff, merge, fix, or release is complete, passing, or ready so every claim is backed by fresh observable evidence.
---

# Verification Before Completion

**Core rule:** NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE. A subagent reporting "done" is Do not sufficient — require fresh command output, exit code `0`, test counts, or a verified diff. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Before declaring a solo Score 1 task finished.
- Before accepting any subagent handoff (`handoff-protocols`).
- Before completing a wave merge (`result-merging`), opening a PR, or replying to the user that work succeeded.

## When not to use

- Never skip this skill. There are zero valid exceptions before a completion claim.

## Evidence Matrix

| Claim | Mandatory Fresh Evidence | Rejected as Insufficient |
|---|---|---|
| Subagent task done | Command output (`exit 0`), test count, or VCS diff | Subagent prose saying "done" or "fixed" |
| Tests pass | Full test command run *after* the final edit showing `0` failures | Earlier test run before last edit, "should pass" |
| CLI script works | Executed CLI against real fixture/example with observed stdout & exit code | Code review alone, "looks right" |
| Conflicts resolved | `node scripts/check-conflicts.js` exits `0` | Manual eyeballing of file lists |
| Skills valid | `node scripts/validate-skills.js` exits `0` | Reading markdown without running validator |
| Requirements met | Line-by-line check against frozen spec acceptance criteria | "Tests pass so spec must be done" |

## Steps

1. **Identify exact proof.** List every claim you are about to make and the exact command or artifact check that proves each one.
2. **Execute fresh checks.** Run every verification command *after* all edits and merges have completed — never reuse stale output.
3. **Read full output.** Inspect exit codes, failure counts, warnings, and stderr in full.
4. **Inspect diffs against ownership.** Verify modified files match the intended scope with no stray temporary files, debug logs, or secrets.
5. **Report exact facts.** State only what the fresh output proved. If anything failed or could not be run, report the exact failure honestly and do not claim completion.

## Red Flags — STOP Immediately

- Writing "should work", "probably passes", "looks good to go", or "verified earlier".
- Trusting a worker's summary when its `evidence` block is empty or truncated.
- Running only one module's test after merging changes across multiple modules.

## Common mistakes

- Claiming "all tests pass" after editing a file following the last test run.
- Accepting mocked or skipped tests as proof of real behavior.
- Checking only exit code without reading stderr or skipped-test counts.
- Reporting partial success as complete.

## Next skill

- If any verification check fails: [failure-recovery](../failure-recovery/SKILL.md)
- If repeated verification failures indicate systemic orchestration bugs: [debugging-agent-systems](../debugging-agent-systems/SKILL.md)
- Once all fresh checks pass, report verified completion to the user (end of chain). To start a new task, return to [using-subagent-chain](../using-subagent-chain/SKILL.md).
