> **Language:** **English** | [Türkçe](README.tr.md)

# Subagent Chain

[![CI](https://github.com/YagizEfeYavuz/subagent-chain/actions/workflows/ci.yml/badge.svg)](https://github.com/YagizEfeYavuz/subagent-chain/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/subagent-chain.svg)](https://www.npmjs.com/package/subagent-chain)
[![Pages](https://img.shields.io/badge/Docs-GitHub%20Pages-2563eb.svg)](https://yagizefeyavuz.github.io/subagent-chain/)
[![Skills](https://img.shields.io/badge/Skills-19%20Linked-7c3aed.svg)](#skill-directory-19-interconnected-skills)
[![Commands](https://img.shields.io/badge/Commands-9%20Slash-0f766e.svg)](#operational-commands)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](package.json)

**An interconnected skill chain and offline CLI toolkit for planning, dynamically scaling, executing, and verifying multi-subagent systems.**

<p align="center">
  <a href="https://yagizefeyavuz.github.io/subagent-chain/">
    <img src="docs/share.png" alt="Subagent Chain Documentation Site" width="840" />
  </a>
</p>

Inspired by modular agent skill systems, `subagent-chain` gives AI coding and research agents a disciplined, composable playbook: **19 single-purpose skills** that link directly to the next step, **9 operational commands**, **5 role brief templates**, and **8 zero-network Node.js CLI tools**.

---

## Live Previews

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Offline CLI Validators &amp; Tests</strong><br/>
      <img src="assets/demo.gif" alt="Subagent Chain CLI Demo" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Parallel Worktree Wave Execution</strong><br/>
      <img src="assets/worktree-flow.gif" alt="Subagent Chain Worktree Flow" width="100%" />
    </td>
  </tr>
</table>

---

## Why Subagent Chain?

Multi-agent workflows usually fail in predictable ways: spawning too many conflicting agents on coupled tasks, writing vague briefs, skipping code review, retrying broken prompts endlessly, or trusting an agent's "done" message without proof.

`subagent-chain` enforces four core rules:

1. **Scale by independence, not difficulty.** Agent count follows `min(independent_subtasks, budget_cap, conflict_cap, model_limit)` — splitting overflow into sequential waves instead of exceeding caps.
2. **Dynamic mid-flight scaling.** When work proves harder (`2+` failures or newly discovered subtasks) or easier, `/scale-agents` recalculates concurrency and logs every change with rationale.
3. **Exclusive write ownership & two-stage review.** Concurrent agents never mutate the same file in the same wave; Score 4-5 code changes pass Stage 1 (Spec Compliance) before Stage 2 (Code Quality).
4. **Evidence before completion.** A subagent saying "done" is never enough — every handoff requires fresh command output, exit code `0`, test counts, or verified diffs.

---

## Workflow Diagram

```mermaid
flowchart TD
    A["using-subagent-chain"] --> B["agent-brainstorming"]
    B --> C["task-complexity-scoring (1-5)"]
    C -->|"Score 1"| D["Solo execution -> verification-before-completion"]
    C -->|"Score 2-5"| E["adaptive-agent-scaling"]
    S["/scale-agents (mid-flight)"] -.-> E
    E --> F["orchestration-patterns / model-routing-and-cost / context-management"]
    E --> G["task-decomposition -> file-ownership-and-conflicts -> worktree-isolation"]
    F --> H["writing-agent-briefs"]
    G --> H
    H --> I["dispatching-parallel-agents"]
    H --> J["subagent-driven-development"]
    I --> K["handoff-protocols"]
    J --> K
    K -->|"Failed"| L["failure-recovery + debugging-agent-systems"]
    L -.-> E
    K -->|"Passed"| M["result-merging"]
    M --> N["verification-before-completion"]
```

---

## Installation

### Prerequisites
- Node.js `>= 18.0.0` (ESM, offline CLI toolkit — zero network calls or API keys required).

### Clone & Install CLI Dependencies

```bash
git clone https://github.com/YagizEfeYavuz/subagent-chain.git
cd subagent-chain
npm install
npm test
npm run validate-skills
```

### Claude Code plugin marketplace

```text
/plugin install subagent-chain --marketplace YagizEfeYavuz/subagent-chain
```

### Installing Skills & Slash Commands (Any Machine, Worldwide)

Install globally on any computer from npm (or GitHub) and link into your AI runtimes in two commands:

```bash
# Option A: Install from npm (add --allow-remote=all on npm 12+ with strict remote defaults)
npm install -g subagent-chain
subagent-chain install --target all
subagent-chain doctor

# Option B: Install directly from GitHub (add --allow-git=all --allow-remote=all on npm 12+)
# npm install -g YagizEfeYavuz/subagent-chain

# Option C: From a local clone
node bin/subagent-chain.js install --target antigravity   # Antigravity plugin (~/.gemini/config/plugins/subagent-chain)
node bin/subagent-chain.js install --target claude        # Claude Code (~/.claude/commands & ~/.claude/skills)
node bin/subagent-chain.js install --target agents        # Cross-runtime (~/.agents/skills)
```

### Bootstrapping Any Project Repository

Create `AGENTS.md` and a customizable `.subagent-chain.json` scaling-caps config inside any repository:

```bash
subagent-chain init /path/to/your-project
```

`recommend-agent-count.js` (`subagent-chain scale`) automatically reads `.subagent-chain.json` in the current directory for default caps (`max_agents`, `max_depth`, `token_budget`, `max_cost`, `model_limit`), while explicit CLI flags always override project defaults.

Other useful CLI helpers:
- `subagent-chain list` — Print all 19 skills and 9 slash commands
- `subagent-chain doctor` — Verify Node.js version, skill graph integrity, and local runtime installs
- `subagent-chain uninstall --target all` — Cleanly remove installed plugin/commands/skills

---

## Quick Start

1. **Score a task (1-5 across 6 dimensions):**
   ```bash
   npm run estimate -- examples/01-parallel-research/complexity-input.json
   ```

2. **Compute recommended agent count and waves:**
   ```bash
   npm run scale -- --score 4 --subtasks 7 --max-agents 8 --conflict-cap 8 --budget-cap 10 --model-limit 10
   # Output: Score 4, 7 independent subtask(s), cap 8 — launching 7 agent(s).
   ```

3. **Auto-schedule conflict-free waves and check ownership before dispatching:**
   ```bash
   npm run plan-waves -- examples/02-multi-module-refactor/ownership-plan.json
   npm run check-conflicts -- examples/02-multi-module-refactor/ownership-plan.json
   ```

4. **Validate a subagent brief:**
   ```bash
   npm run validate -- examples/02-multi-module-refactor/brief-coder.md
   ```

5. **Analyze JSON execution logs or merge verified handoffs (with write-scope enforcement):**
   ```bash
   npm run analyze -- examples/04-dynamic-scaling-3-to-8/agent-logs.json
   npm run merge -- examples/01-parallel-research/results.json
   # With ownership plan scope check:
   # node scripts/merge-results.js <results.json> --plan <ownership-plan.json>
   ```

---

## Skill Directory (19 Interconnected Skills)

| # | Skill | Purpose |
|---|---|---|
| 1 | [using-subagent-chain](skills/using-subagent-chain/SKILL.md) | Single-page skill map and routing decision tree |
| 2 | [agent-brainstorming](skills/agent-brainstorming/SKILL.md) | Clarify ambiguous goals and freeze a written spec before dispatch |
| 3 | [task-complexity-scoring](skills/task-complexity-scoring/SKILL.md) | Score tasks 1-5 across 6 normalized dimensions (0-3 each) |
| 4 | [adaptive-agent-scaling](skills/adaptive-agent-scaling/SKILL.md) | Size agent count by independent subtasks, caps, waves, and mid-flight triggers |
| 5 | [task-decomposition](skills/task-decomposition/SKILL.md) | Split specs into atomic independent/dependent nodes (DAG) |
| 6 | [writing-agent-briefs](skills/writing-agent-briefs/SKILL.md) | Author self-contained briefs with 5 role templates (`researcher`, `coder`, `reviewer`, `test-writer`, `summarizer`) |
| 7 | [dispatching-parallel-agents](skills/dispatching-parallel-agents/SKILL.md) | Launch conflict-free parallel waves within caps |
| 8 | [subagent-driven-development](skills/subagent-driven-development/SKILL.md) | Implement code with mandatory two-stage review (spec compliance, then code quality) |
| 9 | [file-ownership-and-conflicts](skills/file-ownership-and-conflicts/SKILL.md) | Enforce exclusive write ownership and compute `conflict_cap` |
| 10 | [handoff-protocols](skills/handoff-protocols/SKILL.md) | Standardize evidence-backed handoff payloads between agents |
| 11 | [result-merging](skills/result-merging/SKILL.md) | Aggregate verified outputs and detect file or semantic conflicts |
| 12 | [failure-recovery](skills/failure-recovery/SKILL.md) | Enforce the 3-strike ladder (fix brief -> split task -> takeover/escalate) |
| 13 | [verification-before-completion](skills/verification-before-completion/SKILL.md) | Require fresh command output, tests, or diffs before any completion claim |
| 14 | [model-routing-and-cost](skills/model-routing-and-cost/SKILL.md) | Route tasks across `strong`, `medium`, and `fast` capability tiers (vendor-agnostic) |
| 15 | [context-management](skills/context-management/SKILL.md) | Keep briefs lean, externalize artifacts, and avoid context rot |
| 16 | [orchestration-patterns](skills/orchestration-patterns/SKILL.md) | Choose between orchestrator-worker, pipeline, debate/ensemble, and map-reduce |
| 17 | [debugging-agent-systems](skills/debugging-agent-systems/SKILL.md) | Inspect structured JSON run logs to diagnose retries, stalls, and token spikes |
| 18 | [writing-skills](skills/writing-skills/SKILL.md) | Author new skills using baseline vs. with-skill comparative testing |
| 19 | [worktree-isolation](skills/worktree-isolation/SKILL.md) | Isolate concurrent writers in dedicated `git worktree` workspaces and branches |

---

## Operational Commands

| Command | File | Purpose |
|---|---|---|
| `/plan-agents` | [commands/plan-agents.md](commands/plan-agents.md) | Brainstorm, score, size, decompose, and check file ownership |
| `/dispatch` | [commands/dispatch.md](commands/dispatch.md) | Run pre-flight checks and dispatch the next ready wave |
| `/review-agents` | [commands/review-agents.md](commands/review-agents.md) | Execute Stage 1 (spec) + Stage 2 (quality) review and merge |
| `/debug-agents` | [commands/debug-agents.md](commands/debug-agents.md) | Analyze JSON execution logs and apply failure recovery |
| `/scale-agents` | [commands/scale-agents.md](commands/scale-agents.md) | Re-evaluate agent count, waves, and caps mid-flight |
| `/scoreandopensubagents` | [commands/scoreandopensubagents.md](commands/scoreandopensubagents.md) | One-shot flow: score task (1-5), calculate safe agent count, check conflicts, and open subagents |
| `/checkandmerge` | [commands/checkandmerge.md](commands/checkandmerge.md) | One-shot integration: verify handoff evidence, run two-stage review, merge results, and verify fresh checks |
| `/debugandrecover` | [commands/debugandrecover.md](commands/debugandrecover.md) | One-shot recovery: analyze JSON logs, isolate anomalies, and execute the 3-strike ladder |
| `/isolate-worktrees` | [commands/isolate-worktrees.md](commands/isolate-worktrees.md) | Provision and clean up isolated `git worktree` workspaces for parallel writers |

---

## End-to-End Examples

1. **[01 — Parallel Research (Map-Reduce)](examples/01-parallel-research/README.md):** Evaluate 4 message queue technologies in parallel (`4 researchers -> 1 summarizer`) with validated briefs and verified merge output.
2. **[02 — Multi-Module Code Refactor](examples/02-multi-module-refactor/README.md):** Refactor `auth`, `billing`, and `notifications` in Wave 1 with zero file conflicts, then wire `src/app.js` in Wave 2 after two-stage review.
3. **[03 — External API Integration](examples/03-api-integration/README.md):** High-risk Score 4 payment webhook/refund integration demonstrating why 3 independent modules launch 3 agents (not 8) with mandatory two-stage review.
4. **[04 — Dynamic Mid-Flight Scaling (3 -> 8 Agents)](examples/04-dynamic-scaling-3-to-8/README.md):** Starts at Score 3 with 3 agents, hits 2 retries and uncovers 5 legacy sub-services mid-flight, analyzes logs, and scales dynamically via `/scale-agents` to 8 agents at Score 4.

---

## Contributing

Contributions are welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and `skills/writing-skills/SKILL.md` before opening a pull request. Always run:

```bash
npm test
npm run validate-skills
```

## License

MIT — see [LICENSE](LICENSE).

Built with assistance from **Google Gemini** in **Antigravity**.
