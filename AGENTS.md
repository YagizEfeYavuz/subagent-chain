# Subagent Chain — Bootstrap Instructions

Before planning, delegating, or executing any non-trivial task in this repository or in any project where `subagent-chain` is installed, you MUST consult the skill chain.

## Mandatory Entry Point

1. Load the `using-subagent-chain` skill first.
2. Follow the decision tree to select the exact starting skill:
   - Unclear goal or missing spec → `agent-brainstorming`
   - Clear spec needing sizing → `task-complexity-scoring`
   - Sized task needing agent count → `adaptive-agent-scaling`
   - Failing or stalled subagents → `failure-recovery` or `debugging-agent-systems`
   - Authoring or editing a skill → `writing-skills`
3. Follow each skill's `Next skill` link strictly. Do not skip scoring, scaling, ownership checks, or verification.

## Non-Negotiable Rules

- **Evidence before claims:** Never accept a subagent's "done" status without fresh verification evidence (command exit code, test output, or diff). See `verification-before-completion`.
- **Scale by independence, not difficulty:** Never spawn extra agents unless each agent owns an independent, verifiable unit of work. See `adaptive-agent-scaling`.
- **Exclusive write ownership:** Never assign two concurrent agents write access to the same file in the same wave. See `file-ownership-and-conflicts`.
- **Tiered model routing:** Refer to model tiers (`strong`, `medium`, `fast`), never hardcoded vendor model names. See `model-routing-and-cost`.
- **CLI verification:** Use the `subagent-chain` CLI (`npm install -g subagent-chain`) to validate briefs, detect ownership conflicts, estimate complexity, recommend agent counts, analyze logs, merge results, and validate skills.
