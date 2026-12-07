# Brief: Coder — Migrate Auth Module to AppError

## Role & Tier
- **Role:** `coder`
- **Recommended Tier:** `medium`

## Goal
Replace all raw `Error` throws in `src/auth/` with typed `AppError` instances (`AUTH_INVALID_TOKEN`, `AUTH_EXPIRED_SESSION`, `AUTH_FORBIDDEN`) and update `tests/auth/` to assert exact error codes and HTTP status mappings.

## Context
- **Frozen Contract (`src/errors/app-error.js`):** `new AppError({ code, statusCode, message, cause })`.
- **Target Files:** `src/auth/jwt.js`, `src/auth/session.js`, `src/auth/middleware.js`.
- **Test Runner:** Vitest (`npm test -- tests/auth/`).

## Owned Files & Boundaries
- **Write Files (Exclusive):** `src/auth/`, `tests/auth/`
- **Read Files (Shared Read-Only):** `src/errors/app-error.js`

## Do-Not List
- Do NOT edit `src/errors/app-error.js`, `src/app.js`, `src/billing/`, or `package.json`.
- Do NOT swallow underlying `cause` objects when wrapping errors.
- Do NOT alter JWT verification semantics or token TTL defaults.

## Output Format
Return a structured JSON handoff matching `handoff-protocols`:
- `agent`: `"coder-auth"`, `task`: `"T1-auth-errors"`, `status`, `summary`, `modifiedFiles`, `evidence` (`command`, `exitCode`, `summary`), and `openRisks`.

## Verification
Run after your final edit and include raw stdout:
1. `npm test -- tests/auth/` (must exit `0` with 0 failures)
2. `git diff --name-only` (must list ONLY paths under `src/auth/` and `tests/auth/`)
