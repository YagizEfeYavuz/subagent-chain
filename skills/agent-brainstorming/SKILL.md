---
name: agent-brainstorming
description: Use when a user request is ambiguous, underspecified, or spans multiple architectural choices before scoring complexity or dispatching subagents.
---

# Agent Brainstorming

**Core rule:** Do not decompose or dispatch subagents against an ambiguous goal. Ambiguity multiplies across every spawned agent and produces conflicting work that costs more to reconcile than to specify upfront. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Requirements have unstated constraints, unclear acceptance criteria, or multiple valid architectures.
- You are starting a new feature, multi-module refactor, or research initiative without a written specification.
- Different stakeholders or subsystems could interpret the prompt differently.

## When not to use

- A concrete specification with explicit acceptance criteria, target files, and constraints already exists.
- The task is a well-defined bug fix with an exact reproduction command (go straight to `task-complexity-scoring`).

## Steps

1. **Audit current knowledge.** Inspect relevant repository files, existing interfaces, and constraints before asking the user anything. Do not ask questions the codebase already answers.
2. **Surface unknowns concisely.** List at most 3 high-impact clarifying questions (scope boundaries, non-goals, quality/budget constraints). If reasonable defaults exist and risk is low, state explicit assumptions instead of blocking.
3. **Define the written Spec.** Produce a compact specification containing:
   - **Objective:** One-sentence measurable outcome.
   - **In Scope / Out of Scope:** Explicit boundaries preventing scope creep.
   - **Constraints:** Performance, compatibility, security, token/cost caps, or forbidden files.
   - **Interfaces & Contracts:** Data shapes, file paths, or API boundaries that independent workers must share.
   - **Acceptance Criteria:** Verifiable commands, tests, or observable checks that prove completion.
4. **Lock interfaces early.** If multiple subagents will work in parallel, freeze shared schemas and file paths in the spec now so downstream workers do not invent incompatible contracts.
5. **Confirm and freeze.** Obtain user approval on major tradeoffs or record assumptions clearly, then hand the frozen spec to complexity scoring.

## Spec Template (Compact)

```markdown
## Spec: <Task Title>
- Objective: <measurable outcome>
- In scope: <bullets>
- Out of scope: <bullets>
- Shared contracts: <types, paths, schemas>
- Constraints: <caps, forbidden edits, runtime limits>
- Acceptance criteria:
  1. `<verification command>` exits 0
  2. <observable behavior verified by diff or test>
```

## Common mistakes

- Dispatching parallel workers while shared data structures or file names are still undecided.
- Asking 10 unfocused questions instead of checking the workspace and asking only the 1-3 blocking ones.
- Writing narrative prose instead of verifiable acceptance criteria.
- Skipping `Out of scope`, causing subagents to refactor unrelated modules.

## Next skill

- Proceed directly to [task-complexity-scoring](../task-complexity-scoring/SKILL.md) to score the frozen spec.
- If the spec reveals heavy architectural tradeoffs across orchestration topologies, also review [orchestration-patterns](../orchestration-patterns/SKILL.md).
