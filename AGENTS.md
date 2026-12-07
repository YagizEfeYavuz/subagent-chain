# Agent Orchestra — Bootstrap Instructions

Before planning, delegating, or executing any non-trivial task in this repository or in any project where `agent-orchestra` is installed, you MUST consult the skill chain.

## Mandatory Entry Point

1. Read `skills/using-agent-orchestra/SKILL.md` first.
2. Follow the decision tree to select the exact starting skill:
   - Unclear goal or missing spec → `skills/agent-brainstorming/SKILL.md`
   - Clear spec needing sizing → `skills/task-complexity-scoring/SKILL.md`
   - Sized task needing agent count → `skills/adaptive-agent-scaling/SKILL.md`
   - Failing or stalled subagents → `skills/failure-recovery/SKILL.md` or `skills/debugging-agent-systems/SKILL.md`
   - Authoring or editing a skill → `skills/writing-skills/SKILL.md`
3. Follow each skill's `Next skill` link strictly. Do not skip scoring, scaling, ownership checks, or verification.

## Non-Negotiable Rules

- **Evidence before claims:** Never accept a subagent's "done" status without fresh verification evidence (command exit code, test output, or diff). See `skills/verification-before-completion/SKILL.md`.
- **Scale by independence, not difficulty:** Never spawn extra agents unless each agent owns an independent, verifiable unit of work. See `skills/adaptive-agent-scaling/SKILL.md`.
- **Exclusive write ownership:** Never assign two concurrent agents write access to the same file in the same wave. See `skills/file-ownership-and-conflicts/SKILL.md`.
- **Tiered model routing:** Refer to model tiers (`strong`, `medium`, `fast`), never hardcoded vendor model names. See `skills/model-routing-and-cost/SKILL.md`.
- **CLI verification:** Use the bundled Node.js scripts in `scripts/` to validate briefs, detect ownership conflicts, estimate complexity, recommend agent counts, analyze logs, merge results, and validate skills.
