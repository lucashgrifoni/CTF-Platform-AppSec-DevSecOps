# Roadmap (incremental)

Items are **not claimed** as completed until they exist in code and are tested.

**V6 boundaries vs medium/long-term themes:** [`ROADMAP_THEME_BOUNDARIES.md`](./ROADMAP_THEME_BOUNDARIES.md) — lab-target slices **do not** replace manifest policies, OS sandbox, advanced workshop, or CY3-003 without criteria.

**Current release:** **v3.1.2** — validator starter-path fix across the 120 challenges, CLI score breakdown on `submit`, `workshop next` without arguments, enriched `catalog show`, structured `/api/*` 404. See [`CHANGELOG.md`](../CHANGELOG.md) for the full entry and for unreleased work.

**Next planning:** backlog below + ongoing stabilization.

## Largest open item — challenge content

115 of the 120 published packages are scaffolding: the `starter/` holds only a `README.md`, so `challenge start` followed by `challenge validate` passes with full points and there is nothing to solve. Only `fix-path-traversal-01`, `api-security-01`, `cicd-security-02`, `iac-security-02` and `k8s-container-01` ship a populated starter with executable `lab-tests/`.

Each remaining package needs the same three pieces the five complete ones have:

1. a `starter/` containing the deliberately flawed code, config or manifest the participant must change;
2. a `validator/validator.js` that fails on that starter and passes only on a correct fix;
3. `lab-tests/run.js` returning a `LabTestRunResult`, which the runtime executes in an isolated child process.

Until then the catalog is accurate as *reading material* — metadata, learning objectives and the linked lab-target are real — but should not be described as 120 solvable exercises. `npm run quality:check` prints the split on every run so the number stays visible.

## Improvement backlog

Identified items without a committed release date. Resume when capacity or need arises.

- [ ] **New challenge categories** — expand beyond the current 10 projects with emerging themes: cloud-native security (AWS/GCP/Azure misconfigs), LLM/AI red-team (prompt injection, model abuse, data exfiltration via LLM), secure-by-default frameworks. Consider a new lab targets cycle (CY7+).
- [ ] **Multi-player mode / shared leaderboard** — support for team sessions with a real-time leaderboard (WebSocket or SSE on the localhost UI) and rankings export. Requires identity design and state synchronization.
- [ ] **Progress report export (PDF/HTML)** — generate a personalized per-user report with completed challenges, score, mastered categories, and frequent failures. Useful for workshops and internal certifications.
- [ ] **Localhost UI improvements** — visual dashboard evolution: progress charts by category (radar/bar chart), activity timeline, filters by difficulty and severity, consistent dark mode.
- [ ] **Formal OSS publication** — prepare the repository for public release: contributor-oriented README, CONTRIBUTING.md, CODE_OF_CONDUCT.md, issue templates, explicit license, removal of internal references. Use `/oss-publication-readiness` + `/repository-governance-enforcer`.

## Short term

- [x] E2E coverage of `published` items in the `start -> validate -> validate-full -> score -> submit` loop with projections (`leaderboard`/`dashboard`).
- [x] Validation pipeline **documented in a unified way**: real submission order (structural → challenge → policies → executable tests) + order of `ci:check` gates — see `docs/ARCHITECTURE.md` § Validation (Cycle 4 / CY4-005).
- [x] Assisted `EvidenceBundle` generation in the CLI aligned with `shared/contracts` — `ctf submission init` + `generateEvidenceBundleTemplate` (`EvidenceBundleSchema.parse`); documented in `docs/CLI_GUIDE.md` and [QUICKSTART.md](../QUICKSTART.md) (Cycle 4 / CY4-006).
- [x] `npm run validate-catalog`: existence of `projects/challenges/<id>` folders by id in the matrix (Cycle 4 / CY4-003; `scripts/challengePackageDirs.ts` + tests).
- [x] `npm run validate-catalog`: Zod validation of `projects/challenges/<id>/challenge.json` with `ChallengeManifestInputSchema` + `id` vs folder check (`scripts/challengeManifestGate.ts`; Cycle 4 / CY4-008). `quality-check` keeps additional checks (matrix vs file, starter, validator).
- [x] Dashboard read-model (aggregating `progress.json` + `lastValidation` + submissions) — implemented in `dashboardApplication` / `dashboardBuilders`; documented in `docs/DASHBOARD_GUIDE.md` and `docs/ARCHITECTURE.md` (Cycle 4 / CY4-007).

## Medium term

- [x] First wave: **lab targets** under `projects/lab-targets/` with explicit linkage (`labTargetProjectId`) — 100% coverage linked in v3.0.0 (listing in [`../projects/lab-targets/README.md`](../projects/lab-targets/README.md)).
- [x] Expand lab targets to more challenges / categories (incremental) — 120/120 completed in v3.0.0 (CY6-004 → CY6-118).
- [x] Executable policies referenced in the manifest — `policyPackIds[]` field in `challenge.json` + verification in `validate-catalog`; 36 challenges (iac-security, cicd-security, k8s-container) referenced (v3.0.1).
- [x] Support for isolated executable tests (sandbox documented per OS) — `isolated: true` in `runChallengeLabTests`; child process with timeout, clean env, and closed stdin; documented in `docs/LAB_TESTS.md` (v3.0.1).

## Long term (product vision)

- [x] Full scale: 10 projects, 120 challenges, difficulty and severity distributions per [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json).
- [x] Advanced workshop mode (checkpoints) without forking core logic — `WorkshopProjectSession`, commands `ctf workshop start/next/project-status`, API `/api/workshop/project/*`; documented in `docs/WORKSHOP_GUIDE.md` (v3.0.1).

## Incremental content execution

- [x] Wave-based content evolution documented in this roadmap (legacy tracker removed during v1.0.0 hygiene).
- [x] Wave 1 of content (`web-monolith-02`, `api-security-02`, `identity-session-02`, `business-logic-02`, `cicd-security-03`) completed with controlled promotion to `published`.
- [x] Wave 2 of content (`web-monolith-03`, `api-security-03`, `identity-session-03`, `business-logic-03`, `cicd-security-04`) completed with controlled promotion to `published`.

## Stable today

- Bootstrap, 10x12 catalog (120/120 published), layered validation, scoring, JSON leaderboard, CLI, localhost UI, test suite, and `ci:check`.
- `policyPackIds[]` in manifests of 36 challenges (iac-security, cicd-security, k8s-container) with automatic verification in `validate-catalog`.
- Isolated lab-tests sandbox (`isolated: true` in the runner), with child process, timeout, and clean environment.
- Sequential workshop per project: `ctf workshop start/next/project-status` + API `/api/workshop/project/*`.
