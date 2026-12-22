# Roadmap (incremental)

Items are **not claimed** as completed until they exist in code and are tested.

**V6 boundaries vs medium/long-term themes:** [`ROADMAP_THEME_BOUNDARIES.md`](./ROADMAP_THEME_BOUNDARIES.md) — lab-target slices **do not** replace manifest policies, OS sandbox, advanced workshop, or CY3-003 without criteria.

**Current release:** **v4.1.1**, a patch on 4.1 that keeps local paths out of the progress report. In 4.1.0 every package in the catalog became playable, with two new sectors (Cloud Security and LLM Application Security), levels and badges, a redesigned localhost UI with progress charts and an activity timeline, and a progress report in HTML. See [`CHANGELOG.md`](../CHANGELOG.md).

**Next planning:** backlog below + ongoing stabilization.

## Challenge content

All 163 published packages are playable: 162 missions and 1 Expert operation. The 105 concept cards that remained after 4.0 were promoted to missions in December 2026, sector by sector, and the Cloud Security and LLM Application Security sectors followed with 12 new missions each. Concept cards are still supported for new topics: they award no points until they become missions.

Promoting a concept card to a mission starts with these three pieces, plus three hints and a write-up (see the [mission template](../templates/challenge-fix-it/README.md)):

1. a `starter/` containing the deliberately flawed code, config or manifest the participant must change;
2. a `validator/validator.js` that fails on that starter and passes only on a correct fix;
3. `lab-tests/run.js` returning a `LabTestRunResult`, which the runtime executes in an isolated child process.

`npm run quality:check` prints the split between missions, concept cards and operations on every run, and checks every mission: the starter must fail, the reference fix must pass, and each package needs hints, a write-up and enough lab cases.

## Improvement backlog

Identified items without a committed release date. Resume when capacity or need arises.

- [x] **New challenge categories** — Cloud Security (cloud misconfigurations in a local AWS-style simulator) and LLM Application Security (prompt leakage, RAG access control, output handling, excessive agency, unbounded consumption), 12 missions each, shipped in December 2026. Secure-by-default frameworks and a new lab targets cycle (CY7+) remain ideas.
- [x] **Progress report export** — `ctf report --out <file>` and the **Open report** button write one self-contained HTML page with cleared missions, score, mastery by sector and category, and frequent failures; print it to save as PDF (v4.1.0).
- [x] **Localhost UI improvements** — progress bars by sector, difficulty or severity, an activity timeline, mission filters by difficulty, severity and status, and one visual identity in light and dark themes (v4.1.0).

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
- [x] Lab tests in a separate child process — `isolated: true` in `runChallengeLabTests`: timeout, clean env and closed stdin. It is not a sandbox: the child can still reach the filesystem and network (see `docs/LAB_TESTS.md`, v3.0.1).

## Long term (product vision)

- [x] Full scale: 10 projects and 120 challenges in v3.0.0, 13 projects and 163 packages today; difficulty and severity distributions per [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json).
- [x] Advanced workshop mode (checkpoints) without forking core logic — `WorkshopProjectSession`, commands `ctf workshop start/next/project-status`, API `/api/workshop/project/*`; documented in `docs/WORKSHOP_GUIDE.md` (v3.0.1).

## Incremental content execution

- [x] Wave-based content evolution documented in this roadmap (legacy tracker removed during v1.0.0 hygiene).
- [x] Wave 1 of content (`web-monolith-02`, `api-security-02`, `identity-session-02`, `business-logic-02`, `cicd-security-03`) completed with controlled promotion to `published`.
- [x] Wave 2 of content (`web-monolith-03`, `api-security-03`, `identity-session-03`, `business-logic-03`, `cicd-security-04`) completed with controlled promotion to `published`.

## Stable today

- Bootstrap, a catalog of 163 playable packages in 13 projects (12 domains with 12 base missions each, 18 extra missions and the Expert operation), layered validation, scoring, levels and badges, JSON leaderboard, HTML progress report, CLI, localhost UI, test suite, and `ci:check`.
- `policyPackIds[]` in manifests of 36 challenges (iac-security, cicd-security, k8s-container) with automatic verification in `validate-catalog`.
- Lab tests in a separate child process by default, with timeout and clean environment. It is not a sandbox: filesystem and network stay reachable.
- Sequential workshop per project: `ctf workshop start/next/project-status` + API `/api/workshop/project/*`.
