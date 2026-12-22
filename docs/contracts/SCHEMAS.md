# Contracts and schemas (`@appsec/contracts`)

Source of truth in TypeScript + [Zod](https://zod.dev) under `shared/contracts/src/`. The inferred types (`z.infer`) are the **domain contract**; JSON serialization follows the same fields (no separate "Wire DTO" names), for direct reuse by the CLI, UI, validator, scoring, leaderboard, and workshop mode.

## Versioning

- **`CONTRACT_SCHEMA_VERSION`** (`shared/contracts/src/constants.ts`): a literal present in each versioned artifact (`contractVersion`). Bump when there is a structural breaking change.
- **Master matrix**: in addition to `schemaVersion`, the file includes **`version`** (an integer catalog number) for editorial evolution without confusing it with the contract.

Validation with Zod is **deterministic** for the same input (no I/O or randomness in the parsers).

## IDs

- **`ChallengeId`**: identifiers structured in kebab-case segments (`^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$`), unique within the matrix scope. See `ChallengeIdSchema` in `ids.ts`.
- **`ProjectId`**: kebab-case too, but a single segment is allowed (`^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$`); each challenge references a project from the matrix.

## Master challenge matrix

- **Schema**: `MasterChallengeMatrixSchema`, parser `parseMasterChallengeMatrix` in `matrix.ts`.
- **Content**: a list of `projects` (each with its `challengeIds`) and a separate flat list of `challenges` (the **manifests**); `schemaVersion` + `version` at the document level.
- **Integrity**: `checkMasterMatrixIntegrity` (`matrix-integrity.ts`) — Zod, uniqueness of `challengeId`, project ↔ challenges coherence.

Initial file: `projects/catalog/master-challenge-matrix.json`.

## Challenge metadata (manifest)

- **Schema**: `ChallengeManifestSchema` (+ input with defaults in `ChallengeManifestInputSchema`) in `challenge-metadata.ts`.
- **Required / derived fields**: `id`, `projectId`, `title`, `validator`, `format`, `category`, `severity`, `difficulty`, `status`, `technicalTags`, `learningObjectives`, `validationType` (input alias `tags` → `technicalTags` when applicable).
- **Optional**: `policyPackIds` (see [POLICIES.md](../POLICIES.md)), `hunt` and `operation` (see [LAB_TESTS.md](../LAB_TESTS.md)), and `labTargetProjectId` — reference to a target project under `projects/lab-targets/<id>/` (see `lab-target.ts` and [`projects/lab-targets/README.md`](../../projects/lab-targets/README.md) for the index of linked targets).

## Lab target (local target project)

- **Schema**: `LabTargetManifestSchema` in `lab-target.ts`; file `projects/lab-targets/<id>/manifest.json`.
- **Linking**: bidirectional with challenges (`linkedChallengeIds` in the manifest ↔ `labTargetProjectId` in the challenge manifest); checked by `scripts/labTargetIntegrity.ts` + `npm run quality:check`.

## Evidence bundle (submission)

- **Schema**: `EvidenceBundleSchema`; function **`validateEvidenceBundle(input: unknown)`** in `evidence-bundle.ts`.
- **Includes**: `challengeId`, participant (`profileId`, optional `localAlias` / `displayName`), narrative `evidence`, `rootCauseExplanation`, `remediationProposal`, `hardeningProposal`, `validationResult`, `validationResultHash` (must match the canonical hash of `validationResult`), optional `attachments` and `references`.
- **CLI (valid template)**: `ctf submission init --challenge <id> --out <path>` after `challenge validate` — see [CLI_GUIDE.md](../CLI_GUIDE.md).

## Validation result

- **Schema**: `ValidationResultSchema` in `validation-result.ts`.
- **Phases** (each one with `PhaseValidationBlockSchema` in `phase-validation.ts`): `structural`, `challengeSpecific`, `policy`, `executableTest` — each one with `phaseStatus`, `findings`, etc.
- **Aggregate**: `finalDecision` (`pass` | `fail`), `feedback` (items with `phase`), `aggregateValidatorId`, `executedAt`.
- **Helpers**: `isValidationSuccess`, `buildValidationResultFromChallengePhase` (runtime helper that fills the challenge-specific phase and, when given, the executable-test phase; a failed lab test fails the result).

## Score result

- **Schema**: `ScoreResultSchema` in `score-result.ts`.
- **Fields**: totals, `pointsByCategory`, `deductions`, `completeness`, `ok`, etc. (deduction validation with points ≤ 0).

## Leaderboard

- **Schema**: `LeaderboardSchema` in `leaderboard.ts` (entries with `totalPoints`, `pointsByCategory`; legacy reads can map `score` → `totalPoints` via preprocess).

## Dashboard aggregate

- **Schema**: `DashboardAggregateSchema` in `dashboard.ts`.
- **Progress**: `byProject`, `bySeverity`, `byDifficulty`, `byTechnicalTag` (each one a map to `attempted` / `passed` / `totalInScope` counts), plus `validationSuccessRate` and `accumulatedScore`.

## Workshop session

- **Schema**: `WorkshopSessionSchema`, `WorkshopStepSchema` in `workshop.ts`.

## Progress and participant state

- **Progress**: `ProgressStateSchema` in `progress.ts` (incl. optional `lastValidation` as `ValidationResult`).
- **Profile**: `ProfileSchema` in `participant.ts`.

## Local state (snapshot)

- **Schema**: `LocalStateSchema` in `local-state.ts` — optional aggregation of profiles, progress, workshop sessions, settings, and a leaderboard snapshot for export/import or debugging.

## Tests

- `shared/contracts/src/contracts.test.ts` — validation of IDs, matrix, evidence bundle.
- Scripts: `npm run validate-catalog` — matrix, referential integrity (`checkMasterMatrixIntegrity`), `projects/challenges/<id>` and `projects/expert/<id>` folders, `challenge.json` per package (`ChallengeManifestInputSchema`), `policyPackIds` references and kebab-case tags.

## Contract / infra separation

Modules in `shared/contracts` do not read files or the network. The platform (`platform/core`, stores, CLI) imports `@appsec/contracts` and applies persistence; the contract remains stable and testable in isolation.
