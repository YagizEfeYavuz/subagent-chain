---
name: using-subagent-chain
description: Use when delegating work to subagents or coordinating several agents, to pick which subagent-chain skill applies before planning or dispatching.
---

# Using Subagent Chain

**Core rule:** Do not spawn a subagent without routing through this map first. Every skill owns one responsibility; follow the chain strictly and cross-reference instead of improvising. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- The user asks for subagents, or a task has independent parts worth running in parallel.
- Unsure which skill governs your current orchestration phase.
- Mid-flight when a task stalls, scales, conflicts, or needs verification.

## When not to use

- Trivial single-command lookups or one-line edits where solo execution takes less than one minute (still obey `verification-before-completion` before claiming success).
- Multi-step work you will do yourself, with nothing to delegate.

## Fast path (small tasks)

Reading all 19 skills is itself a cost. For tasks that touch 1-3 files with one obvious approach, skip the full chain:

1. Score informally (see `task-complexity-scoring` rubric); if the score is `1` or `2`, work solo or with at most one subagent.
2. Write a short brief (Goal, Owned Files, Verification) using `writing-agent-briefs`.
3. Finish with `verification-before-completion`.

Load the remaining skills only when the task grows, fails, or needs parallel writers.

## The CLI

Commands written as `subagent-chain <name>` need the CLI on PATH (`npm install -g subagent-chain`). If it is missing, apply the same check by hand and say that it was not machine-checked.

## Using this chain in Claude Code

| Chain concept | Claude Code mechanism |
|---|---|
| Spawn a worker | `Agent` tool; `subagent_type: "fork"` inherits context, a fresh agent needs a self-contained brief |
| Capability tiers (`strong`/`medium`/`fast`) | The `model` override on the `Agent` tool |
| Parallel wave | Several `Agent` calls in one message |
| Write isolation | `isolation: "worktree"` on the `Agent` tool (see `worktree-isolation`) |
| Handoff | The subagent's final report; require the evidence fields from `handoff-protocols` in the brief |

Only spawn subagents when the user asked for delegation or the task clearly has independent parts.

## Skill Map & Decision Tree

```text
                        [New Task / Request]
                                 |
                    Is goal & spec crystal clear?
                      /                      \
                    NO                       YES
                    /                          \
       [agent-brainstorming]          [task-complexity-scoring]
                    \                          /
                     +---------->--------------+
                                 |
                     Score == 1? --YES--> Execute solo -> [verification-before-completion]
                         |
                        NO (Score 2-5)
                         |
               [adaptive-agent-scaling] <----(mid-flight change: /scale-agents)
                         |
          +--------------+--------------+
          |                             |
   Need pattern/tier/context?      Ready to split
   - [orchestration-patterns]           |
   - [model-routing-and-cost]    [task-decomposition]
   - [context-management]               |
          |                    [file-ownership-and-conflicts]
          +------------->---------------+
                                        |
                               [worktree-isolation] (if parallel writes/builds)
                                        |
                               [writing-agent-briefs]
                                        |
                +-----------------------+-----------------------+
                |                                               |
         Parallel wave                                   Code / spec build
   [dispatching-parallel-agents]                  [subagent-driven-development]
                |                                               |
                +-----------------------+-----------------------+
                                        |
                               [handoff-protocols]
                                   /         \
                            Failed?           Succeeded
                              /                   \
                    [failure-recovery]      [result-merging]
                    [debugging-agent-systems]       |
                                         [verification-before-completion]

   Authoring or editing skills? ----------> [writing-skills]
```

## Complete Skill Directory

| Phase | Skill | Core Responsibility |
|---|---|---|
| Entry | `using-subagent-chain` | Single-page map and routing gate |
| Spec | `agent-brainstorming` | Clarify requirements and produce a written spec |
| Sizing | `task-complexity-scoring` | Score task 1-5 across 6 dimensions |
| Scaling | `adaptive-agent-scaling` | Set and dynamically adjust subagent count and waves |
| Architecture | `orchestration-patterns` | Select worker, pipeline, debate, or map-reduce topology |
| Economics | `model-routing-and-cost` | Route work across strong, medium, and fast tiers |
| Context | `context-management` | Prevent context bloat and token waste |
| Planning | `task-decomposition` | Build an atomic dependency graph (DAG) |
| Safety | `file-ownership-and-conflicts` | Enforce exclusive write ownership per wave |
| Isolation | `worktree-isolation` | Isolate concurrent writers in dedicated git worktrees |
| Briefing | `writing-agent-briefs` | Write self-contained briefs with verification gates |
| Execution | `dispatching-parallel-agents` | Launch and monitor concurrent wave workers |
| Code Build | `subagent-driven-development` | Implement plus mandatory two-stage review |
| Transport | `handoff-protocols` | Standardize structured evidence-backed handoffs |
| Integration | `result-merging` | Merge outputs cleanly and detect regressions |
| Resilience | `failure-recovery` | Apply the 3-strike recovery ladder |
| Diagnostics | `debugging-agent-systems` | Analyze JSON execution logs and root-cause bottlenecks |
| Gate | `verification-before-completion` | Require fresh command/test/diff evidence before "done" |
| Meta | `writing-skills` | Author and test new skills with baseline comparisons |

## Steps

1. Classify your current state using the ASCII decision tree above.
2. Load the exact target `SKILL.md` before taking action.
3. Follow the loaded skill's mandatory `Steps` in order; do not skip gates.
4. When a skill finishes, immediately transition to the skill named in its `## Next skill` section.
5. Before declaring any task complete, MUST execute `verification-before-completion`.

## Common mistakes

- Spawning subagents immediately from a vague prompt without scoring or scoping.
- Treating agent count as a proxy for task difficulty instead of independent subtask count.
- Accepting a subagent's "done" message without fresh command output, test results, or diff.
- Reading only this overview instead of loading the specific phase skill.

## Next skill

- If requirements or acceptance criteria are unclear: [agent-brainstorming](../agent-brainstorming/SKILL.md)
- If a clear written spec already exists: [task-complexity-scoring](../task-complexity-scoring/SKILL.md)
- If a running agent system is failing: [failure-recovery](../failure-recovery/SKILL.md) or [debugging-agent-systems](../debugging-agent-systems/SKILL.md)
- If creating or modifying skills: [writing-skills](../writing-skills/SKILL.md)
