# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
