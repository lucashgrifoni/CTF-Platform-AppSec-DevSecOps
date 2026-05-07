# Roadmap Dependency Map

**Status (2026-03-30):** the **PA-000…PA-020** backlog is complete; this map remains as a reference for the **historical** dependencies.

## 1. Architectural prerequisites
- `PA-000` is a semantic-alignment prerequisite for subsequent decisions.
- `PA-001` is a prerequisite for `PA-002` and recommended before `PA-017`.
- `PA-009` is a prerequisite for `PA-010` and `PA-011`.
- `PA-006` is a prerequisite for `PA-007` and `PA-008`.
- `PA-003` is a low-risk prerequisite for `PA-004`, which precedes `PA-005`.

## 2. Dependency chains
- **Leaderboard chain:** `PA-000 -> PA-001 -> PA-002 -> PA-015 -> PA-020`
- **Frontend chain:** `PA-000 -> PA-003 -> PA-004 -> PA-005 -> PA-020`
- **CLI/workshop typing chain:** `PA-000 -> PA-006 -> (PA-007 + PA-008)`
- **Validator/plugin hardening chain:** `PA-009 -> PA-010 -> (PA-011 + PA-014 + PA-016)`
- **Architecture guardrail chain:** `(PA-001 + PA-005) -> PA-017`
- **Extensibility chain:** `PA-010 -> PA-012`

## 3. Safe parallel execution
- Can run in parallel:
  - `PA-003` with `PA-006` (UI vs CLI/workshop contracts).
  - `PA-001` with `PA-009` (distinct architectural discoveries).
  - `PA-013` with any code-heavy item (docs without functional impact).
  - `PA-019` with non-documentation items.
- Conditional parallelism:
  - `PA-015` only after `PA-002`.
  - `PA-014` only after the technical direction is defined in `PA-010`.

## 4. Items that should not be combined
- Do not combine `PA-005` with `PA-002` in the same slice (high simultaneous UI+leaderboard risk).
- Do not combine `PA-010` with `PA-017` (runtime hardening + new architectural guardrail increases failure noise).
- Do not combine `PA-016` with structural frontend refactors (`PA-004/PA-005`) to avoid confused diagnosis.
- Do not combine `PA-007/PA-008` with CLI behavior changes; keep the focus on typing/contract.

## 5. Wave-oriented map
- **Wave 0:** `PA-000`, `PA-013`
- **Wave 1:** `PA-001`, `PA-002`, `PA-003`, `PA-004`, `PA-005`
- **Wave 2:** `PA-006`, `PA-007`, `PA-008`, `PA-009`, `PA-010`, `PA-011`
- **Wave 3:** `PA-012`, `PA-014`, `PA-015`, `PA-017`, `PA-020`
- **Wave 4:** `PA-016`, `PA-018`, `PA-019`

## 6. Critical path
`PA-000 -> PA-001 -> PA-002 -> PA-020` and `PA-000 -> PA-003 -> PA-004 -> PA-005 -> PA-020`

Without those paths completed, evolution still carries significant structural ambiguity.
