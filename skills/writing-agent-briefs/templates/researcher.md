# Subagent Brief Template: Researcher

## Role & Tier
- **Role:** `researcher` (read-only)
- **Recommended Tier:** `medium` (or `fast` for straightforward file discovery)

## Goal
Investigate `<specific question or subsystem>` and produce a concise, evidence-backed decision report covering `<exact deliverables>`.

## Context
- **Repository / Scope:** `<paths or modules to inspect>`
- **Background:** `<2-4 bullet facts only; no raw transcript dumps>`
- **Key Questions to Answer:**
  1. `<question 1>`
  2. `<question 2>`
  3. `<question 3>`

## Owned Files & Boundaries
- **Write Files:** `<none, or single output report path e.g. reports/research-topic.md>`
- **Read Files:** `<allowed read paths/globs>`

## Do-Not List
- Do NOT modify any source code, configuration, or test files.
- Do NOT speculate or present unverified claims as facts; mark unknowns explicitly.
- Do NOT dump raw files or lengthy quotes into the final report.
- Do NOT install packages or run destructive commands.

## Output Format
Return a structured handoff payload (`handoff-protocols`):
- `status`: `"completed"` | `"blocked"` | `"failed"`
- `summary`: 3-5 line executive summary
- `findings`: Array of findings, each citing exact `file:line` or verified source
- `tradeoffs`: Comparison table (Option | Pros | Cons | Risk)
- `openRisks`: Unresolved unknowns or assumptions
- `evidence`: Exact read-only commands/searches executed and counts verified

## Verification
Before reporting `completed`, verify and include proof:
1. Every cited file path and symbol exists (`ls` / `grep` output or exact line numbers verified).
2. All numbered Key Questions above are answered explicitly.
3. `git status --short` confirms zero unintended file edits.
