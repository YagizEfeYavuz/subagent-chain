# /isolate-worktrees

Create, verify, and clean up isolated `git worktree` workspaces for concurrent Wave `N` subagents.

## Mandatory Pre-Flight Gate

Before creating worktrees for Wave `N`, verify:

1. **Ownership check:**
   ```bash
   node scripts/check-conflicts.js <ownership-plan.json>
   ```
2. **Clean base & ignore rule:** Confirm `git status --short` has no conflicting uncommitted changes on the target base branch and `.worktrees/` is ignored in `.gitignore`.

## Execution Protocol

1. Load `skills/worktree-isolation/SKILL.md`.
2. For each concurrent write-capable worker in Wave `N`, create a dedicated worktree and branch:
   ```bash
   git worktree add -b agent/w<N>-<agent> .worktrees/w<N>-<agent> HEAD
   ```
3. Bind each worker's brief to its `.worktrees/w<N>-<agent>` path and require verification commands to run inside that directory.
4. After `skills/result-merging/SKILL.md` integrates and verifies all branches on the target branch, remove the temporary worktrees and branches:
   ```bash
   git worktree remove .worktrees/w<N>-<agent>
   git branch -d agent/w<N>-<agent>
   ```
