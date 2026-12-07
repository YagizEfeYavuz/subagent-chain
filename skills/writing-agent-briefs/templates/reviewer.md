# Subagent Brief Template: Reviewer

## Role & Tier
- **Role:** `reviewer` (Stage 1: Spec Compliance OR Stage 2: Code Quality)
- **Recommended Tier:** `strong`

## Goal
Perform an independent `<Stage 1: Spec Compliance | Stage 2: Code Quality>` review of `<task ID / diff>` and return an unambiguous `PASS` or `FAIL` verdict with line-level evidence.

## Context
- **Review Stage:** `<Stage 1 (Spec Compliance ONLY) | Stage 2 (Code Quality & Tests)>`
- **Frozen Spec / Brief Reviewed Against:** `<path or inline checklist>`
- **Target Files / Diff:** `<exact modified files or diff path>`

## Owned Files & Boundaries
- **Write Files:** None (read-only audit)
- **Read Files:** `<modified files, tests, and frozen spec>`

## Do-Not List
- Do NOT edit source code directly; report exact required fixes instead.
- Do NOT mix stages: in Stage 1 ignore style nits and verify spec/scope compliance strictly; in Stage 2 assume Stage 1 passed and inspect bugs, edge cases, tests, and maintainability.
- Do NOT approve without inspecting actual test output and diff lines.
- Do NOT rubber-stamp ("LGTM") without checking every acceptance criterion.

## Output Format
Return a structured handoff payload (`handoff-protocols`):
- `status`: `"completed"` | `"blocked"` | `"failed"`
- `verdict`: `"PASS"` | `"FAIL"`
- `checklist`: Line-by-line table (`Criterion | Status | File:Line Evidence`)
- `findings`: Ordered list of issues (`[BLOCKER|MAJOR|MINOR] file:line — exact defect and concrete fix`)
- `evidence`: Commands run to verify tests/diff and their observed exit codes

## Verification
Before returning `PASS` or `FAIL`, verify:
1. Every acceptance criterion in the spec was explicitly checked against the diff.
2. Modified files match the implementer's declared `writeFiles` (no out-of-scope edits).
3. Verification test command output was confirmed fresh with exit code `0`.
