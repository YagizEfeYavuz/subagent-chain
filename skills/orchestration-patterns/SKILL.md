---
name: orchestration-patterns
description: Use when choosing a multi-agent coordination topology (orchestrator-worker, pipeline, debate/ensemble, or map-reduce) for a scored task before decomposing work.
---

# Orchestration Patterns

**Core rule:** Pick the simplest topology that matches the task's dependency graph. Do not use a complex debate or hierarchical topology when a flat orchestrator-worker or linear pipeline solves the problem cleanly. _(Why: skipping this step is the most common cause of costly multi-agent rework.)_

## When to use

- After `adaptive-agent-scaling` determines you need 2+ subagents and you must select how agents coordinate.
- When designing a Score 4 or Score 5 multi-wave architecture.

## When not to use

- Score 1 solo execution (`0` subagents).

## Pattern Catalog

### 1. Orchestrator-Worker (Hub-and-Spoke)

```text
                [Orchestrator]
               /      |       \
         [Worker A] [Worker B] [Worker C]
               \      |       /
                [Merge & Verify]
```

- **Pros:** Simple control flow, clear file ownership, easy dynamic scaling via waves.
- **Cons:** Orchestrator can become a bottleneck above 10 workers (switch to hierarchical sub-orchestrators at Score 5).
- **Best fit:** Multi-module feature implementation, parallel bug fixes, independent research tracks.

### 2. Pipeline (Staged Assembly Line)

```text
[Spec/Research] -> [Implementer] -> [Stage 1 Spec Review] -> [Stage 2 Quality Review] -> [Verify]
```

- **Pros:** Strict quality gates between stages; each agent focuses on one specialized role and tier.
- **Cons:** Higher end-to-end latency; cannot parallelize dependent stages for a single unit.
- **Best fit:** `subagent-driven-development`, API integrations, compliance/security workflows, content production.

### 3. Debate / Ensemble (Adversarial or Multi-Perspective)

```text
              [Problem Brief]
              /      |      \
        [Agent 1] [Agent 2] [Agent 3]   (independent proposals / critiques)
              \      |      /
             [Judge / Synthesizer]
```

- **Pros:** Surfaces blind spots, architectural edge cases, and security risks single agents miss.
- **Cons:** 2-3x token cost; diminishing returns on straightforward deterministic tasks.
- **Best fit:** High-stakes architecture decisions (`failure_cost == 3`), security audits, ambiguous root-cause hypotheses.

### 4. Map-Reduce (Partition & Aggregate)

```text
[Input Corpus: N items]
   |-- Map --> [Worker 1: chunk 1] --\
   |-- Map --> [Worker 2: chunk 2] ---+--> [Reducer / Summarizer] --> [Final Output]
   |-- Map --> [Worker K: chunk K] --/
```

- **Pros:** Scales predictably across large homogeneous inputs using `fast`/`medium` mappers and a `strong` reducer.
- **Cons:** Requires strict output schema from every mapper or the reduce phase breaks.
- **Best fit:** Codebase-wide audits, analyzing dozens of logs/files, parallel test-suite generation, multi-source literature synthesis.

## Steps

1. **Inspect dependency shape** from your frozen spec:
   - Independent heterogeneous tasks → **Orchestrator-Worker**.
   - Sequential quality-gated stages → **Pipeline**.
   - High-risk decision needing adversarial critique → **Debate / Ensemble**.
   - Homogeneous large input split into uniform chunks → **Map-Reduce**.
2. **Compose patterns only when justified** (e.g., Orchestrator-Worker across modules where each module runs a short Implement → Review Pipeline).
3. **Respect `max_depth`** from `adaptive-agent-scaling` (Score 5 allows sub-orchestrators; Scores 2-4 stay flat).
4. **Document the chosen pattern** in your decomposition plan so every worker knows its exact role.

## Common mistakes

- Using Debate/Ensemble for routine CRUD coding (wastes 3x tokens with zero benefit).
- Running Map-Reduce without locking a strict JSON schema for mapper outputs.
- Nesting sub-orchestrators at Score 2-3, adding latency and handoff loss.

## Next skill

- Turn the chosen topology into an atomic DAG: [task-decomposition](../task-decomposition/SKILL.md)
- Assign `strong` / `medium` / `fast` tiers to each node: [model-routing-and-cost](../model-routing-and-cost/SKILL.md)
