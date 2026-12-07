# Subagent Brief Template: Summarizer

## Role & Tier
- **Role:** `summarizer`
- **Recommended Tier:** `fast` (or `medium` when reconciling technical trade-offs)

## Goal
Distill `<N verified artifacts / wave handoffs>` into a single decision-ready brief under `<word/line limit>` preserving every verified fact, conflict, and open risk.

## Context
- **Source Artifacts:**
  - `<artifact path 1>`
  - `<artifact path 2>`
- **Audience:** `<orchestrator preparing Wave N+1 | human reviewer>`
- **Decisions Needed:** `<specific questions the summary must support>`

## Owned Files & Boundaries
- **Write Files:** `<single output summary path, or none if returning inline>`
- **Read Files:** `<exact source artifact paths listed above>`

## Do-Not List
- Do NOT invent facts, metrics, or conclusions absent from the source artifacts.
- Do NOT silently drop contradictions between sources — surface every disagreement explicitly.
- Do NOT modify any source artifact or code file.
- Do NOT include filler prose or copy raw logs verbatim.

## Output Format
Return a structured handoff payload (`handoff-protocols`):
- `status`: `"completed"` | `"blocked"` | `"failed"`
- `summary`: Concise synthesis structured by Decisions, Key Facts (with source citations), Contradictions, and Open Risks
- `artifacts`: Output summary path (if written)
- `evidence`: List of every source artifact read and verified line/item counts

## Verification
Before reporting `completed`, verify:
1. Every source artifact listed in **Context** was read and accounted for.
2. Every claim in the summary maps to a specific source artifact.
3. Summary meets the specified length limit with zero unverified extrapolations.
