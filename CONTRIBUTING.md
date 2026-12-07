# Contributing to Agent Orchestra

Thank you for contributing to **agent-orchestra**! We welcome new skills, refinements to existing orchestration protocols, CLI improvements, and real-world examples.

## Language and Naming Conventions

- All repository files (`SKILL.md`, `references/`, `templates/`, `commands/`, `scripts/`, `tests/`, `examples/`, and `README.md`) must be written in **English**.
- `README.tr.md` is the Turkish translation of `README.md`; keep both in sync when updating top-level documentation.
- Use ASCII `kebab-case` for all skill folders, template files, commands, and script names.
- Every `skills/<skill-name>/SKILL.md` must have YAML frontmatter where `name` matches `<skill-name>` exactly and `description` starts with `Use when `.

## Skill Authoring Rules

Before adding or editing a skill:

1. Read `skills/writing-skills/SKILL.md`.
2. Keep every `SKILL.md` at **300 lines or fewer**. Move long reference material into `references/` and reusable scaffolds into `templates/`.
3. Include all five required sections:
   - `## When to use`
   - `## When not to use`
   - `## Steps`
   - `## Common mistakes`
   - `## Next skill`
4. Write mandatory workflows as enforceable rules, not soft suggestions.
5. Do not duplicate content across skills; link to the owning skill instead.
6. Test the skill by running a baseline task without it, then re-running the same task with it and verifying behavioral improvement.

## Local Development Workflow

```bash
npm install
npm test
npm run validate-skills
```

## Pull Request Checklist

- [ ] `npm test` passes with zero failures.
- [ ] `npm run validate-skills` passes with zero errors.
- [ ] New CLI behavior includes at least 3 unit tests in `tests/`.
- [ ] No network calls, hardcoded secrets, or vendor-specific model names were added.
- [ ] `CHANGELOG.md` updated under `[Unreleased]` when appropriate.
