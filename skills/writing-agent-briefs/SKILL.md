---
name: writing-agent-briefs
description: Use when authoring self-contained task briefs for subagents so each worker can execute, verify, and return structured output without guessing or asking clarifying questions.
---

# Writing Agent Briefs

**Core rule:** A subagent starts with zero hidden knowledge of the orchestrator's conversation. Do not dispatch a brief that omits Goal, Context, Owned Files, Do-Not List, Output Format, or Verification — and Always validate briefs before dispatch. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Immediately after `file-ownership-and-conflicts` confirms clean write boundaries for a wave.
- On Strike 1 of `failure-recovery` when tightening an under-specified brief before retrying.

## When not to use

- Solo Score 1 work with no subagents.
- Before file ownership and shared contracts are locked.

## Required Brief Sections

Every subagent brief MUST contain these exact sections:

1. **Goal:** One measurable objective and the exact deliverable expected.
2. **Context:** Only the minimal facts, file paths, interfaces, and constraints needed (follow `context-management`; never dump raw chat history).
3. **Owned Files & Boundaries:** Explicit `writeFiles` allowed and `readFiles` permitted.
4. **Do-Not List:** Explicit prohibitions (untouched modules, no dependency upgrades, no unrequested refactors, no fabricating verification outputs).
5. **Output Format:** Exact handoff structure expected (per `handoff-protocols`).
6. **Verification:** Exact command(s) or checks the subagent MUST run and paste raw output from before reporting completion.

## Role Templates

Use the matching template in `templates/` instead of writing briefs from scratch:

- [researcher.md](templates/researcher.md) — Read-only investigation, evidence citations, trade-off tables.
- [coder.md](templates/coder.md) — Scoped implementation with exclusive write files and test commands.
- [reviewer.md](templates/reviewer.md) — Independent spec-compliance or code-quality audit with severity ratings.
- [test-writer.md](templates/test-writer.md) — Unit/integration tests targeting edge cases and failure modes.
- [summarizer.md](templates/summarizer.md) — Distilling verified artifacts into concise decision-ready summaries.

## Steps

1. **Select the role template** matching the subtask (`researcher`, `coder`, `reviewer`, `test-writer`, or `summarizer`).
2. **Fill every required section concretely.** Replace every placeholder with exact file paths, interface signatures, and verification commands.
3. **Audit for hidden assumptions.** Ask: *"Could a fresh agent with no prior chat history complete this without guessing?"* If not, add the missing contract or path.
4. **Validate via CLI before dispatch:**
   ```bash
   node scripts/validate-brief.js <brief-file.md>
   ```
   Fix every reported error until exit code is `0`.
5. **Attach tier recommendation** from `model-routing-and-cost` (`strong`, `medium`, or `fast`).

## Common mistakes

- Writing vague goals like "improve auth" instead of exact file paths and acceptance checks.
- Pasting entire transcripts into `Context`, wasting tokens and diluting focus.
- Omitting the `Do-Not List`, causing workers to edit shared files outside their ownership.
- Accepting "run tests" instead of specifying the exact command (e.g., `npm test -- tests/auth.test.js`).

## Next skill

- For parallel independent waves: [dispatching-parallel-agents](../dispatching-parallel-agents/SKILL.md)
- For code implementation requiring two-stage review: [subagent-driven-development](../subagent-driven-development/SKILL.md)
- To trim bloated context before dispatching: [context-management](../context-management/SKILL.md)
