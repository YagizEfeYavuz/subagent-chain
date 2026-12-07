# Subagent Brief Template: Test Writer

## Role & Tier
- **Role:** `test-writer`
- **Recommended Tier:** `medium`

## Goal
Write automated `<unit | integration>` tests for `<target module/script>` covering happy paths, invalid inputs, and boundary edge cases (`<minimum count>` tests).

## Context
- **Target Implementation:** `<path to module under test>`
- **Test Framework & Style:** `<e.g., vitest in tests/*.test.js following existing conventions>`
- **Required Scenarios:**
  1. `<happy path scenario>`
  2. `<edge case 1>`
  3. `<error / invalid input scenario>`

## Owned Files & Boundaries
- **Write Files (Exclusive):**
  - `<tests/target-name.test.js>`
- **Read Files (Read-Only):**
  - `<src/target-module.js>`
  - `<existing reference test file>`

## Do-Not List
- Do NOT modify production source code unless explicitly authorized in **Write Files**; if you uncover a real bug, report it under `openRisks` with a failing test.
- Do NOT write tautological tests or mock away the behavior under test.
- Do NOT make live network calls or depend on wall-clock flakiness.
- Do NOT leave skipped (`.skip`) or commented-out tests.

## Output Format
Return a structured handoff payload (`handoff-protocols`):
- `status`: `"completed"` | `"blocked"` | `"failed"`
- `summary`: Number of test cases added and behaviors covered
- `modifiedFiles`: Test files created/updated
- `evidence`: `{ "command": "<test cmd>", "exitCode": 0, "summary": "<X passed, 0 failed>" }`
- `openRisks`: Uncovered edge cases or bugs discovered in implementation

## Verification
Run ALL commands below and include raw output:
1. `<targeted test command>` (must exit `0` with all new tests passing, `0` skipped)
2. `git diff --name-only` (must list ONLY your assigned test file(s))
