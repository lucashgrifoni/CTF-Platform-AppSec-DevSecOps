# Architecture (monorepo)

A **lab-only**, **local-first** platform with a **mandatory CLI** and a **complementary localhost UI**. This document aligns with the **actual structure** of the repository.

## Repository topology

| Area | Content |
|------|-----------|
| `docs/` | Product documentation, models, guides. |
| `templates/` | Skeletons for new artifacts (challenge, policy, test, …). |
| `projects/catalog/` | Validated `master-challenge-matrix.json`. |
| `projects/challenges/` | Packages versioned by `challengeId`. |
| `projects/expert/` | Expert operation packages. |
| `projects/lab-targets/` | Lab target manifests and code. |
| `shared/contracts/` | Zod schemas and shared types (`@appsec/contracts`). |
| `platform/core/` | Orchestration: bootstrap, profile, workspaces, validation ↔ state integration (`@appsec/platform-core`). |
| `platform/validation-runtime/` | Execution of validators declared by the package (`@appsec/validation-runtime`). |
| `platform/leaderboard-store/` | Local leaderboard persistence (`@appsec/leaderboard-store`). |
| `platform/policy-runtime/` | Policy pack runner (`@appsec/policy-runtime`). |
| `platform/lab-tests-runtime/` | Lab-test runner (`@appsec/lab-tests-runtime`). |
| `policies/packs/` | Executable policy packs. |
| `design-system/` | Design tokens and their generators. |
| `scoring/engine/` | Scoring from `ValidationResult` (`@appsec/scoring-engine`). |
| `cli/` | Command-line interface. |
| `ui/` | HTTP server on **127.0.0.1** + assets. |
| `scripts/` | Local tooling (e.g. `validate-catalog.ts`, `quality-check.ts`, `challengePackageDirs.ts`). |
| `e2e/` | Playwright specs and the global setup that seeds a disposable state directory. |
| `local-data/` | Documentation for optional state in the repo; default participant state lives **outside** git. |

## Clean Architecture (layers)

- **Domain (pure):** `platform/core/src/domain` — invariants without IO (the legacy `domain/policyPack.ts` was removed during remediation).
- **Application:** `platform/core/src/application` + `services/` — use cases; the CLI and UI call this API.
- **Infrastructure:** `platform/core/src/infrastructure`, runners and stores under `platform/*`.
- **Interfaces:** `cli/`, `ui/` — no duplicated business rules.

**Dependencies:** `cli` / `ui` → `platform/core` → `shared/contracts`, `platform/validation-runtime`, `platform/policy-runtime`, `platform/lab-tests-runtime`, `scoring/engine`, `platform/leaderboard-store`. See [MODULE_BOUNDARIES.md](./MODULE_BOUNDARIES.md).

## Validation (two distinct "pipelines")

### A) Runtime submission (`validateSubmissionAllLayers`)

**Fixed** order implemented in `platform/validation-runtime/src/submissionValidation.ts` (fail-fast after the structural phase):

1. **Structural** — `EvidenceBundle` + deterministic hash (`structuralValidateEvidenceBundle`).
2. **Challenge-specific** — generic checks always decide; `validator/submissionValidator.js` from the package adds low-severity advice (`runChallengeSpecificSubmissionValidation`).
3. **Policies** — executable JSON packs when `workspacePath` / `policyPackDir` exist (`runPolicyValidation`).
4. **Executable tests (lab-only)** — `lab-tests/run.js` via `platform/lab-tests-runtime` (`runExecutableLabTests`), in an isolated child process by default.

Per-phase detail, contracts, and guardrails: [VALIDATION_ARCHITECTURE.md](./VALIDATION_ARCHITECTURE.md).

### B) Repository gates (`npm run ci:check`)

Order in `package.json` (local barrier before contributing / CI):

1. `validate-catalog` — matrix + `projects/challenges/<id>` and `projects/expert/<id>` folders + `challenge.json` per package (Zod `ChallengeManifestInputSchema`).
2. `quality:check` — structure, challenge packages, import guardrails.
3. `typecheck` — TypeScript (`tsconfig.json`).
4. `design:check` — generated `tokens.css`, contrast and structural checks of the design system.
5. `test` — Vitest (includes tests in `scripts/*.test.ts` and packages).
6. `format:check` — Prettier (limited file set in the script).

The **scoring** at play time consumes only the normalized **ValidationResult**, the challenge manifest and, when present, the evidence bundle; it does not re-implement validators.

## Localhost-only

The UI listens on **127.0.0.1**. There is no requirement for public exposure. See [LOCAL_EXECUTION_MODEL.md](./LOCAL_EXECUTION_MODEL.md) and [UI_GUIDE.md](./UI_GUIDE.md).

## Leaderboard (consumption contract)

- For external reads (CLI/UI/API), the canonical source is the **derived read-model** (`LeaderboardView`).
- The `leaderboard-store` remains as internal incremental persistence of the submission flow.
- Decision recorded in [DECISIONS.md](./DECISIONS.md) (ADR-010).

## Dashboard (read-model)

- `DashboardAggregate` and `DashboardCohortView` are **derived** (not persisted as source of truth): catalog + `progress.json` rows (`lastValidation` per challenge) + bundles in `submissions/`.
- Implementation: `platform/core/src/services/dashboardApplication.ts` (state + catalog reading) and `platform/core/src/domain/dashboardBuilders.ts` (pure aggregation).
- Functional detail: [DASHBOARD_GUIDE.md](./DASHBOARD_GUIDE.md).

## Historical documentation

[01-foundation/DELIVERABLE-1-ARCHITECTURE.md](./01-foundation/DELIVERABLE-1-ARCHITECTURE.md) describes the first iteration; this file replaces the `packages/` / `apps/` / `data/` paths.

## Known architectural debt

- **Status Note (Historical vs Current):**
  - The R-005 hotspot (`appsecCtfPlatform.ts` as a god service) was **closed** (composition + internal services; the R-005 report was archived during v1.0.0 doc hygiene).
  - This document reflects current state; analyses citing the hotspot as open should be read as a historical audit snapshot.
- Remaining debt / evolution (honest):
  - Local UI: `app.js` still concentrates orchestration and wiring; `apiClient.js`, `router.js`, and `views.js` modules already isolate responsibilities (optional evolution: less wiring in the main file).
  - Leaderboard: **external consumption** contract closed (`LeaderboardView` read-model, ADR-010); `leaderboard-store` remains the internal submission mechanism — not a pending ambiguity, just a separation of roles.
  - Typing: main passes in CLI/workshop/submission (PA-007/PA-008); some `any` remains in the CLI and workshop layers.
  - Dynamic execution: challenge `lab-tests/run.js` runs in an isolated child process with a hard SIGKILL timeout, a reduced environment and capped output (`platform/lab-tests-runtime/src/runner.ts`). The challenge-specific `validator/submissionValidator.js` is still `require()`d in-process by `platform/validation-runtime`, guarded only by a `Promise.race` timeout that cannot interrupt synchronous code — acceptable while every challenge package ships with the repository, but it is the constraint to revisit before accepting third-party challenge content.
- The base remains functional and tested; strict Clean Architecture is still in **controlled evolution**, not "final" state.
