# Subagent Brief Template: Coder

## Role & Tier
- **Role:** `coder`
- **Recommended Tier:** `medium` (upgrade to `strong` only for high-risk core architecture)

## Goal
Implement `<specific feature, fix, or module>` satisfying `<exact acceptance criteria>` within your owned files.

## Context
- **Frozen Spec Reference:** `<path to spec or inline 3-5 bullet contract>`
- **Interfaces / Contracts to Honor:**
  - `<function signature, JSON schema, or API route>`
- **Conventions:** Follow existing code style, ESM/module rules, and error handling in `<reference file>`.

## Owned Files & Boundaries
- **Write Files (Exclusive):**
  - `<exact file or directory 1>`
  - `<exact file or directory 2>`
- **Read Files (Shared Read-Only):**
  - `<exact read-only contract/config files>`

## Do-Not List
- Do NOT edit any file outside **Write Files** (especially shared manifests like `package.json` or barrel exports).
- Do NOT refactor unrelated code or add unrequested features/options.
- Do NOT upgrade dependency versions or add network calls / hardcoded secrets.
- Do NOT report `completed` if any test or linter check fails.

## Output Format
Return a structured handoff payload (`handoff-protocols`):
- `status`: `"completed"` | `"blocked"` | `"failed"`
- `summary`: Concise summary of changes made
- `modifiedFiles`: Exact list of created/edited files
- `evidence`: `{ "command": "<test cmd>", "exitCode": 0, "summary": "<pass/fail counts>" }`
- `openRisks`: Any edge cases or integration notes for downstream waves

## Verification
Run ALL commands below after your final edit and paste raw output:
1. `<unit test command for this module>` (must exit `0`, 0 failures)
2. `<lint or typecheck command if applicable>` (must exit `0`)
3. `git diff --name-only` (must contain ONLY files listed in **Write Files**)
