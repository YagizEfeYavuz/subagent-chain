---
name: writing-skills
description: Use when creating a new subagent-chain skill, editing an existing SKILL.md, refining trigger descriptions, or verifying that a skill measurably improves agent behavior.
---

# Writing Skills

**Core rule:** Do not ship an untested skill. Every skill must solve a concrete baseline failure observed without the skill, stay at `<= 300` lines, and pass `npm run validate-skills`. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Adding a new reusable orchestration skill to `skills/<skill-name>/`.
- Tightening an existing skill after observing agent misbehavior or rationalizations.
- Refactoring oversized skills by moving heavy reference tables into `references/` or scaffolds into `templates/`.

## When not to use

- Project-specific one-off conventions (put those in the project's `AGENTS.md`).
- Purely mechanical checks better enforced by a CLI script in `scripts/`.

## Good vs. Bad `description` Examples

The `description` field determines skill discovery. It MUST start with `Use when ` and name concrete triggers/symptoms — NEVER summarize the skill's internal workflow (agents that read a workflow summary follow the summary instead of opening the skill).

- **Good:** `Use when determining how many subagents to launch for a scored task or when re-evaluating agent count mid-flight after failures, new subtasks, or early completions.`
- **Bad:** `Helps you calculate min(subtasks, caps) and split work into waves of agents.` *(Summarizes steps instead of triggers; does not start with "Use when ".)*
- **Good:** `Use when a subagent fails verification, times out, hits a blocker, or edits out-of-scope files so recovery follows a disciplined escalation ladder.`
- **Bad:** `Handles errors and retries.` *(Too vague; fails discovery.)*

## Baseline vs. With-Skill Comparative Testing

Treat skill authoring like Test-Driven Development:

1. **Baseline Run (WITHOUT skill):** Give a fresh subagent a realistic pressure task (tight scope, ambiguity, or partial failure) without loading the new skill. Record exact failures and rationalizations verbatim.
2. **Author Minimal Skill:** Write `skills/<name>/SKILL.md` targeting those exact failure modes with enforceable rules (a one-line `Core rule` with its reason, plus clear `must` / `do not` steps), required sections (`When to use`, `When not to use`, `Steps`, `Common mistakes`, `Next skill`), and valid `Next skill` links.
3. **Verification Run (WITH skill):** Give a fresh subagent the **exact same** task with the new skill loaded. Compare outputs side by side:
   - Did the agent follow the mandatory gate?
   - Did it avoid the baseline rationalizations?
   - Did output structure and verification quality improve?
4. **Refactor:** If new loopholes appear, tighten the rule or add a counter-example to `Common mistakes` and re-test.

## Steps

1. **Pick an ASCII `kebab-case` folder name** (`skills/<skill-name>/SKILL.md`) and set YAML frontmatter `name` to match it verbatim.
2. **Run the baseline task without the skill** and record observed failures.
3. **Write `SKILL.md` (`<= 300` lines)** with `description` starting with `Use when `, all five required sections, zero duplication of other skills, and valid `Next skill` links.
4. **Run the comparative test WITH the skill** and confirm measurable compliance improvement.
5. **Run the automated skill validator:**
   ```bash
   npm run validate-skills
   ```
   Fix any reported frontmatter, length, section, or broken-link errors until exit code is `0`.

## Common mistakes

- Summarizing steps inside `description` instead of stating triggering conditions.
- Letting `SKILL.md` bloat past 300 lines instead of moving templates/references to subdirectories.
- Duplicating verification or ownership rules instead of linking to the owning skill.
- Shipping a skill without comparing baseline-without-skill versus with-skill behavior.

## Next skill

- Register the new skill in the decision map: [using-subagent-chain](../using-subagent-chain/SKILL.md)
- Confirm all checks pass before committing: [verification-before-completion](../verification-before-completion/SKILL.md)
