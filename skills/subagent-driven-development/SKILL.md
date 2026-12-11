---
name: subagent-driven-development
description: Use when delegating code implementation to subagents and enforcing mandatory two-stage review (spec compliance first, then code quality) before accepting any change.
---

# Subagent-Driven Development

**Core rule:** Do not merge or accept subagent-written code after a single self-check. Every implementation subtask must pass **Stage 1 (Spec Compliance Review)** and **Stage 2 (Code Quality Review)** in that exact order, backed by fresh test output. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Implementing code features, refactors, or integrations via subagents (especially mandatory for Complexity Score 4 and Score 5 tasks).
- Whenever correctness against a specification AND maintainability both matter.

## When not to use

- Read-only research or summarization tasks with no code mutations.
- Trivial Score 1 edits executed directly by the orchestrator.

## Two-Stage Review Gate

```text
[Implementer Subagent] --(code + fresh test output)--> [Stage 1: Spec Compliance Reviewer]
          ^                                                        |
          |                    FAIL (missing/extra reqs)           | PASS
          +--------------------------<-----------------------------+
                                                                   v
          +--------------------------<---------------- [Stage 2: Code Quality Reviewer]
          |                    FAIL (bugs/tests/style)             |
          ^                                                        | PASS
          |                                                        v
   (Fix loop via                                        [Accept into Merge Queue]
    failure-recovery)
```

- **Stage 1 — Spec Compliance (First):** Checks *only* whether the diff implements every requirement in the spec/brief and introduces nothing outside `In Scope` or `Owned Files`. Ignores cosmetic style until spec compliance passes.
- **Stage 2 — Code Quality (Second):** Checks correctness edge cases, error handling, test coverage, security hygiene, and adherence to repository conventions.

## Steps

1. **Dispatch Implementer.** Send a validated `coder` brief (and `test-writer` brief if separated) with exclusive `writeFiles` and exact verification commands.
2. **Verify implementer evidence.** Reject any handoff lacking fresh command output, exit code `0`, and a clean diff within owned files.
3. **Run Stage 1: Spec Compliance Review.** Dispatch a fresh `reviewer` subagent (never the same implementer) with the spec, brief, and diff. Require a line-by-line pass/fail verdict against every acceptance criterion.
4. **Fix Stage 1 gaps.** If Stage 1 fails, send exact failure items back to the implementer (tracking retries under `failure-recovery`) and re-run Stage 1 until PASS.
5. **Run Stage 2: Code Quality Review.** Once Stage 1 passes, dispatch a `reviewer` focusing on edge cases, failure handling, readability, and test rigor.
6. **Fix Stage 2 issues and re-verify.** Apply required fixes, re-run full test suite, and confirm zero regressions before passing the handoff to `result-merging`.
7. **Hierarchical enforcement (Score 5).** At Score 5, each sub-orchestrator MUST run this two-stage gate for its domain before handing up to the top-level orchestrator, which runs an integration-level review.

## Common mistakes

- Running code-quality review before confirming the code actually satisfies the spec (polishing the wrong feature).
- Letting the implementer review its own work (confirmation bias).
- Skipping Stage 2 when Stage 1 passes because tests are green.
- Merging diffs that quietly modified files outside the brief's `Owned Files`.

## Next skill

- Package verified outputs cleanly: [handoff-protocols](../handoff-protocols/SKILL.md)
- Integrate across parallel modules: [result-merging](../result-merging/SKILL.md)
- If a fix loop exceeds 1 retry: [failure-recovery](../failure-recovery/SKILL.md)
