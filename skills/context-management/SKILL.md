---
name: context-management
description: Use when subagent briefs grow bloated, orchestrator context nears saturation, or multi-wave runs accumulate redundant transcripts and file dumps.
---

# Context Management

**Core rule:** Give every subagent the **minimum complete context** needed for its exact deliverable — never forward raw conversation histories or unrelated files. Pass artifact paths and distilled summaries across waves. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- Before authoring briefs for Score 3-5 tasks with large codebases or multi-wave pipelines.
- When running `summarizer` agents to compress Wave `N` outputs before starting Wave `N+1`.
- When `analyze-logs.js` flags abnormally high token consumption per agent.

## When not to use

- Tiny single-file tasks where the entire context is already under a few dozen lines.

## Context Hygiene Rules

1. **Reference paths, don't paste repos.** Give subagents exact file paths and line ranges (e.g., `src/auth/types.js#L1-L40`) instead of pasting whole directories into the brief.
2. **Isolate wave state via artifacts.** Write specs, ownership maps, and handoff payloads to explicit files so downstream waves read clean artifacts rather than long chat threads.
3. **Summarize between waves.** When Wave `N` produces 4+ lengthy research reports, run a single `fast`-tier `summarizer` to emit a structured decision brief before dispatching Wave `N+1`.
4. **Never strip contracts or verification rules.** Trimming context means removing narrative noise and irrelevant files — NEVER remove acceptance criteria, `Do-Not List`, or `Verification` commands.
5. **Prevent orchestrator context rot.** The orchestrator stores structured handoff summaries (`handoff-protocols`) and evidence exit codes, not raw 2,000-line logs.

## Steps

1. **Audit each brief's `Context` section.** Remove any file, background paragraph, or history item that the worker does not directly need to fulfill its `Goal`.
2. **Externalize large fixtures or specs.** Save shared schemas or long checklists to a single file and point workers to that path as a read-only reference.
3. **Compress completed waves.** After verifying Wave `N`, retain only:
   - Modified file list
   - Frozen interface changes
   - Open risks
   - Verification evidence summary
4. **Enforce token ceilings per role.** Flag any single worker exceeding `2x` the median wave token usage during `debugging-agent-systems` analysis.

## Common mistakes

- Copy-pasting the full orchestrator conversation into every worker brief ("just in case").
- Removing critical interface contracts while trying to shorten a prompt, causing Strike 1 failures.
- Letting raw test dumps accumulate in the orchestrator loop instead of storing only failing assertions and pass/fail counts.
- Re-sending unchanged large reference documents on every retry.

## Next skill

- Write lean, validated briefs: [writing-agent-briefs](../writing-agent-briefs/SKILL.md)
- Pair lean context with right-sized tiers: [model-routing-and-cost](../model-routing-and-cost/SKILL.md)
- Diagnose token spikes from logs: [debugging-agent-systems](../debugging-agent-systems/SKILL.md)
