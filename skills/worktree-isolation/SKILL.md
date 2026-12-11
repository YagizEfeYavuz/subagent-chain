---
name: worktree-isolation
description: Use when running parallel subagents that edit files, build, or run tests concurrently in the same repository so each worker operates in an isolated git worktree without dirtying the main workspace.
---

# Worktree Isolation

**Core rule:** Do not let two concurrent write-capable subagents share one working tree when they run builds, tests, or git commands in parallel. Isolate each worker in its own `git worktree` and branch, verify inside that worktree, and remove worktrees only after merging or discarding changes. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Immediately after `file-ownership-and-conflicts` passes and before `dispatching-parallel-agents` when 2 or more workers will edit code, generate artifacts, or run test suites concurrently.
- When a worker needs a clean baseline branch or an isolated build/test directory (e.g., separate `node_modules`, build cache, or lockfile checks).
- When you want per-agent commits that can be reviewed and merged cleanly via `result-merging`.

## When not to use

- Purely read-only research, search, or audit waves with zero file writes and zero build side effects.
- Score 1 solo execution or single-writer sequential waves.
- Repositories that are not initialized as git repositories (use exclusive directory ownership only).

## Isolation Rules

1. **One Worktree Per Writer:** Each concurrent writer in Wave `N` gets a dedicated directory (e.g., `.worktrees/<wave>-<agent>`) and branch (`agent/<wave>-<agent>`).
2. **Never Share `HEAD`:** Do not check out the same branch in two worktrees; `git worktree add` MUST create a new branch off the verified base commit.
3. **Verify Inside the Worktree:** Every worker MUST run its tests, linters, and `git diff` inside its own worktree path and report that path in its handoff payload.
4. **Ignore Worktree Root:** Ensure `.worktrees/` is listed in `.gitignore` (or `.git/info/exclude`) before creating worktrees so `git status` in the main workspace stays clean.
5. **Cleanup After Merge:** Never delete a worktree while unmerged commits or uncommitted changes exist; merge or cherry-pick via `result-merging` first, then run `git worktree remove` and `git branch -d`.

## Steps

1. **Confirm clean base & ignore rule:** Ensure the base branch has no unexpected dirty state and `.worktrees/` is ignored.
2. **Create one worktree per concurrent writer:**
   ```bash
   git worktree add -b agent/w1-<agent> .worktrees/w1-<agent> HEAD
   ```
3. **Bind worktree path in each brief:** Set each worker's working directory and `Owned Files` root to its `.worktrees/w1-<agent>` path.
4. **Dispatch and collect handoffs:** Workers execute, commit or stage locally, and return their worktree branch + fresh verification output.
5. **Integrate and clean up:** After `result-merging` integrates and verifies all branches on the target branch, remove temporary worktrees:
   ```bash
   git worktree remove .worktrees/w1-<agent>
   git branch -d agent/w1-<agent>
   ```

## Common mistakes

- Spawning parallel coders in the same working directory and getting `index.lock` or mixed `git status` output.
- Deleting `.worktrees/` with `rm -rf` instead of `git worktree remove` (leaves stale worktree metadata in `.git/worktrees/`).
- Forgetting to add `.worktrees/` to `.gitignore`, causing `git status` or linters in the main repo to scan worker copies.
- Merging worktree branches without re-running the full test suite on the integrated result.

## Next skill

- Author isolated worker briefs: [writing-agent-briefs](../writing-agent-briefs/SKILL.md)
- Launch parallel wave workers: [dispatching-parallel-agents](../dispatching-parallel-agents/SKILL.md)
- Integrate worktree branches after completion: [result-merging](../result-merging/SKILL.md)
