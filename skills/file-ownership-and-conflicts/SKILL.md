---
name: file-ownership-and-conflicts
description: Use when assigning files to concurrent subagents, detecting write-write or write-read overlaps, and computing the conflict cap before dispatching parallel waves.
---

# File Ownership and Conflicts

**Core rule:** In any concurrent wave, every mutable file must have at most **one** writer. Never rely on git merge luck to resolve two subagents editing the same file simultaneously. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Immediately after `task-decomposition` produces a DAG and before writing or dispatching parallel briefs.
- Whenever two subtasks touch shared configuration files, barrel exports, schemas, or database migrations.

## When not to use

- Purely read-only research waves where zero files are written (except separate output files per agent).
- Score 1 solo execution.

## Ownership Rules

1. **Exclusive Write Ownership:** Each path in `writeFiles` belongs to exactly one agent within a wave. Directory globs (e.g., `src/auth/**`) conflict with any specific file inside that directory (`src/auth/login.js`).
2. **Shared Read-Only Files:** Multiple agents may list the same file in `readFiles` ONLY if zero agents list that file in `writeFiles` during the same wave.
3. **Write-Read Hazard:** If Agent A writes `src/types.js` and Agent B reads `src/types.js`, Agent B MUST move to a later wave after Agent A finishes and verifies.
4. **Shared Manifest Serialization:** Files like `package.json`, lockfiles, router registries, and `index.js` barrel exports MUST be owned either by the orchestrator in a final integration step or by a dedicated single-owner wave.
5. **Conflict Cap Calculation:** If `N` subtasks collapse into `K` non-overlapping write clusters, then `conflict_cap = K`. Feed `conflict_cap` back into `adaptive-agent-scaling`.

## Steps

1. **List ownership per task (or generate waves automatically).** Create the wave ownership JSON manually, or generate it directly from your task DAG via:
   ```bash
   node scripts/plan-waves.js <tasks-dag.json> --max-agents <cap> --out <ownership-plan.json>
   ```
   ```json
   {
     "tasks": [
       { "id": "T1", "agent": "coder-auth", "wave": 1, "writeFiles": ["src/auth/"], "readFiles": ["src/config.js"] },
       { "id": "T2", "agent": "coder-billing", "wave": 1, "writeFiles": ["src/billing/"], "readFiles": ["src/config.js"] }
     ]
   }
   ```
2. **Run the conflict checker CLI:**
   ```bash
   node scripts/check-conflicts.js <ownership-plan.json>
   ```
3. **Resolve every conflict before proceeding:**
   - **Option A (Merge ownership):** Assign tasks touching the same file to the same agent.
   - **Option B (Serialize via waves):** Keep one task in Wave 1 and move the conflicting task to Wave 2.
   - **Option C (Extract shared contract):** Freeze shared interfaces in Wave 1 (single writer), then parallelize consumers in Wave 2.
4. **Re-run `check-conflicts.js`** until exit code is `0`.
5. **Embed exact `writeFiles` and `readFiles`** into each subagent brief's `Owned Files` and `Do-Not List`.

## Common mistakes

- Allowing two coders to edit `package.json` or `README.md` in parallel.
- Forgetting that `src/utils/` overlaps with `src/utils/date.js`.
- Treating a write-read pair in the same wave as safe, causing Agent B to code against stale types.
- Updating wave assignments without re-running `adaptive-agent-scaling` when `conflict_cap` drops.

## Next skill

- Isolate concurrent writers in git worktrees: [worktree-isolation](../worktree-isolation/SKILL.md)
- Author conflict-free briefs: [writing-agent-briefs](../writing-agent-briefs/SKILL.md)
- If `conflict_cap` reduced your concurrency below plan: [adaptive-agent-scaling](../adaptive-agent-scaling/SKILL.md)
