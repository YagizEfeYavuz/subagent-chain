# Agent Orchestra Slash Commands

When the user explicitly invokes any of the following slash commands in chat, immediately read and follow the corresponding playbook from the `agent-orchestra` plugin (`commands/<command>.md`) and its linked skills under `skills/`:

- `/scoreandopensubagents` -> `commands/scoreandopensubagents.md`
- `/checkandmerge` -> `commands/checkandmerge.md`
- `/debugandrecover` -> `commands/debugandrecover.md`
- `/plan-agents` -> `commands/plan-agents.md`
- `/dispatch` -> `commands/dispatch.md`
- `/review-agents` -> `commands/review-agents.md`
- `/debug-agents` -> `commands/debug-agents.md`
- `/scale-agents` -> `commands/scale-agents.md`

For any multi-subagent orchestration request, start from `skills/using-agent-orchestra/SKILL.md`.
