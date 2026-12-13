# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.1] - 2026-12-13

### Fixed
- Installed skills, commands and `AGENTS.md` no longer point at `node scripts/*.js` or `skills/<name>/SKILL.md`, which do not exist outside this repository. They now call the `subagent-chain` CLI and name skills.
- Garbled sentences left by the 1.1.0 tone change in `adaptive-agent-scaling` and `verification-before-completion`.

### Changed
- `using-subagent-chain` triggers on delegation and multi-agent coordination, not on every multi-step task.
- `adaptive-agent-scaling` states that the per-score ranges are not targets and that `max_agents` still applies.
- `validate-skills` rejects repo-relative script and skill paths.

## [1.1.0] - 2026-12-11

### Added
- `worktree-isolation` skill (19th skill) and `/isolate-worktrees` command (9th command); `plan-waves` CLI with automatic wave planning and write-scope enforcement.
- "Fast path" and "Using this chain in Claude Code" sections in `using-subagent-chain` so small tasks avoid the full chain.
- `doctor` drift checks (`drift-claude`, `drift-agents`) that flag installed skills differing from the package.
- `validate-skills` now enforces a 250-character description limit.
- `.claude-plugin/` manifests for installing via Claude Code plugin marketplaces.
- `evals/` baseline-vs-with-skill scenario set and a schema test.
- Node 24 in the CI matrix.

### Changed
- Skills open with a reasoned `Core rule` instead of all-caps `IRON LAW` / `NEVER` wording.
- `install --target agents` now refreshes existing skills instead of skipping them, and `--target claude` replaces each skill directory so removed files do not linger.
- `promo/` is git-ignored.

### Changed
- Renamed project, CLI binary, and documentation from `agent-orchestra` to `subagent-chain`, and published the bilingual GitHub Pages site (`docs/`).
- Documented `npm 12+` (`allow-remote=none`) `git clone` installation fallback and Google Gemini / Antigravity attribution.

## [1.0.0] - 2026-12-07

### Added
- 18 interconnected multi-subagent orchestration skills in `skills/`, including `task-complexity-scoring` and `adaptive-agent-scaling`.
- 5 brief templates (`researcher`, `coder`, `reviewer`, `test-writer`, `summarizer`) in `skills/writing-agent-briefs/templates/`.
- 5 operational slash-command playbooks in `commands/` (`plan-agents`, `dispatch`, `review-agents`, `debug-agents`, `scale-agents`).
- 7 zero-network ESM CLI scripts in `scripts/` (`validate-brief`, `check-conflicts`, `analyze-logs`, `merge-results`, `estimate-complexity`, `recommend-agent-count`, `validate-skills`).
- 4 end-to-end orchestration examples in `examples/`, including dynamic scaling from 3 to 8 agents.
- Comprehensive `vitest` test suite in `tests/` and GitHub Actions CI workflow.
- English (`README.md`) and Turkish (`README.tr.md`) documentation plus `AGENTS.md` bootstrap instructions.
