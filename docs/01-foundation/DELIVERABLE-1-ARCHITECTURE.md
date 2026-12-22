# Deliverable 1: Foundation Architecture

Consolidated canonical documentation: [ARCHITECTURE.md](../ARCHITECTURE.md), [MODULE_BOUNDARIES.md](../MODULE_BOUNDARIES.md), [LOCAL_EXECUTION_MODEL.md](../LOCAL_EXECUTION_MODEL.md).

> **Historical document.** It describes the first iteration. Commands, routes, paths and type names below may no longer exist; the documents above describe the current state.

This document defined the architecture of the monorepo and the central contracts for a **defensive** educational platform (lab-only), **local-first**, with a **mandatory CLI** and **localhost UI**.

## 1) Monorepo Proposal

Strategy:
- Separate business domains and "interface/infrastructure" into different packages.
- Maintain clear boundaries by layer: **Domain**, **Application**, **Infrastructure**, **Interface**.
- Centralize contracts and schemas in a dedicated package to avoid drift between CLI, UI, and validation/scoring services.

Monorepo (structure of the first iteration):
- `shared/contracts`: shared zod schemas and types.
- `platform/core`: application and domain (challenge catalog, bootstrap, progress, validation/evidence contracts, orchestration).
- `platform/validation-runtime`: runtime/driver to execute challenge validators (lab-only, deterministic).
- `scoring/engine`: scoring engine driven by validation reports.
- `platform/leaderboard-store`: leaderboard persistence and aggregation (local).
- `cli`: local CLI (the operational core).
- `ui`: local web server + localhost UI (local navigation only).

## 2) Technology Decisions (with rationale)

- **TypeScript**: typed contracts and sustainable maintenance.
- **zod** in `shared/contracts`: validation and serialization of payloads (reports, evidence, state).
- **express**: local UI server and internal API.
- **node builtin** for execution/deterministic routines:
  - avoids native dependencies (better for Windows).
- **Atomic JSON persistence** in local state:
  - avoids native SQLite and keeps strong Windows/Linux compatibility.
  - suitable for the foundation (future scale can migrate to a DB without breaking contracts).
- **"Static-first" validation** at the foundation:
  - by default, validators avoid running participant code; they perform static checks on the lab artifacts.
  - reduces risk and keeps the project "safe-by-default".

## 3) Folder Structure (generated)

Root:
- `docs/`
- `projects/catalog` and `projects/challenges` (master matrix and challenge packages)
- `templates/` (challenge package skeleton)
- `shared/`, `platform/`, `scoring/` (libraries)
- `cli/` and `ui/` (interfaces)

Examples of key folders:
- `shared/contracts/src/`
- `platform/core/src/domain/`
- `platform/core/src/application/`
- `platform/core/src/infrastructure/`
- `platform/validation-runtime/src/`
- `cli/src/`
- `ui/src/`

## 4) Domain Boundaries

Main domains:
- **Challenges / Catalog**: reading the master challenge matrix and metadata.
- **Workshop Mode**: per-challenge participant state (steps and local progress).
- **Validation**: execution/retrieval of `ValidationReport`.
- **Evidence**: contract and packaging of an evidence bundle.
- **Scoring**: mapping `ValidationReport` -> `ScoreResult`.
- **Leaderboard**: aggregation and local persistence of best scores.
- **Dashboard**: composition of data for the UI (summary and history).

Separation rules:
- Domain must not import express/FS directly (except for pure types).
- Infrastructure handles IO (files, directories, and state).
- Interface (CLI/UI) calls Application services.

## 5) Core Data Contracts

Contracts (zod):
- `ChallengeId`, `ProjectId` as strings with patterns.
- `ChallengeManifest`: challenge metadata (id, tags, difficulty, severity, paths).
- `ValidationReport`:
  - status (`pass`/`fail`)
  - findings (list of deterministic observations)
  - validatorId, executedAt
  - evidenceHints (which evidence was needed)
- `EvidenceBundle`:
  - submissionId
  - participant profile snapshot (local name, optional)
  - `validationReportHash`
  - evidence files list + `evidenceDigest`
  - `answers` (root-cause/remediation explanation)
- `ProgressState`:
  - current workshop step
  - last `ValidationReport` (or hash)
  - attempts and timestamp

These contracts live in `shared/contracts`.

## 6) Bootstrap Strategy

Bootstrapping (lab-only and local-first):
- The CLI `bootstrap` creates/updates the local state directory:
  - `.appsec-ctf/` (or the `APPSEC_CTF_HOME` variable if defined)
- Seeds the catalog from the master matrix and initializes JSON files:
  - `profiles.json`, `progress.json`, `leaderboard.json`

No external downloads at the foundation.

## 7) CLI Strategy

CLI (`npm run ctf -- ...`):
- `bootstrap`: initialize local state and catalog.
- `list`: list projects/challenges (with tags and levels).
- `start <challengeId>`: create the challenge workspace in local state.
- `validate <challengeId>`: run challenge validators and write the `ValidationReport`.
- `submit <challengeId> --evidence <path>`: register evidence bundle and update scoring/leaderboard.
- `profile set-name <name>`: set the name used in the local leaderboard.

Architecture:
- The CLI is only an "interface"; it uses `platform-core` as the orchestrator.

## 8) Localhost UI Strategy

UI (`npm run ui`):
- Serves the UI and an internal API on `http://localhost:<port>`.
- Endpoints:
  - `GET /api/challenges`
  - `GET /api/leaderboard`
  - `GET /api/workshop/:challengeId`
  - `POST /api/workshop/:challengeId/validate`
  - `POST /api/workshop/:challengeId/submit`
- Frontend:
  - Static HTML + lightweight JS (no build pipeline dependency at the foundation)

## 9) Local Persistence/State Strategy

Local state in JSON with atomic writes:
- Directory: `APPSEC_CTF_HOME/.appsec-ctf/` (or the user's home by default)
- Files:
  - `catalog-cache.json` (master matrix)
  - `profiles.json`
  - `progress.json`
  - `leaderboard.json`
  - `submissions/` (one bundle per file)

Advantages:
- 100% local and deterministic
- no native dependencies

## 10) Validation Architecture

Validation architecture:
- `validation-runtime` defines a common API:
  - `validateWorkspace(workspacePath, challengeManifest, context) -> ValidationReport`
- Challenge validators:
  - by default, they run static checks (file reads, regex, future AST analysis)
  - they do not run participant logic at the foundation

## 11) Scoring Architecture

`scoring-engine`:
- Input: `ValidationReport` + challenge metadata
- Output: `ScoreResult` with:
  - `passed` (boolean)
  - `points` (deterministic integer)
  - `breakdown` (by criteria)

Base rule (foundation):
- `pass` -> points = `severityWeight * difficultyMultiplier`
- `fail` -> points = 0 (with feedback via findings)

## 12) Leaderboard Architecture

`leaderboard-store`:
- Updates the local "best score" per participant (local name).
- Sorts by points and breaks ties by the shortest time to validation.
- Persists in `leaderboard.json`.

## 13) Dashboard Data Architecture

The `dashboard` is a composition (read-model) of:
- progress per challenge
- last `ValidationReport` (or status)
- position in the leaderboard

The UI calls endpoints that return ready-made "view models".

## 14) Workshop Mode Architecture

Workshop Mode is a local "state machine":
- state: `plan -> workspace -> validate -> submit`
- transitions:
  - `start` -> `workspace`
  - `validate` -> `validate` + update report
  - `submit` -> writes the submission and updates the leaderboard

Defensive focus:
- instructions and validation guide fixes/remediation.

## 15) Compatibility Strategy (Linux/Ubuntu/Windows)

Principles:
- No native dependencies (at the foundation).
- Paths handled via `path.join` and normalization.
- Configurable UI port via the `PORT` env (default 3000).
- WSL is recommended only when the user adds challenges that require additional tooling beyond Node.

## 16) Contributor/Maintainer Scalability

Contribution patterns:
- Each challenge is a "package" with:
  - `challenge.json` (manifest)
  - `starter/` (initial workspace)
  - `validator/` (lab-only validators)
  - `docs/` (remediation and evidence guidance)
- The `master matrix` references `challengeId` and `projectId`.
- Integrity validation:
  - The CLI `bootstrap` and/or `validate-matrix` checks the schema + links.

No "hardcoding" of the catalog inside the core:
- the core reads manifests and validates them with typed contracts.

--- 

Evolution (incremental):
- expand `projects/challenges/` and the catalog as in [../ROADMAP.md](../ROADMAP.md)
- strengthen the structural/policy/tests pipeline in `platform/validation-runtime`
- keep the CLI as the operational core and the UI on localhost only
