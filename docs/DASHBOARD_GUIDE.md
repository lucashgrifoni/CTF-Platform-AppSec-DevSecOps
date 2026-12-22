# Dashboard

## Current state

The local UI (`ui/localhost-ui`) exposes dashboards derived from local state and catalog, with no invented "analytics".

## Read-model (implemented)

The dashboard consumes only **derived models** (`DashboardAggregate`, `DashboardCohortView` in `@appsec/contracts`), computed in the core from:

| Source | Content used |
|-------|------------------|
| Local state (`APPSEC_CTF_HOME`, typically `~/.appsec-ctf`) | `progress.json` — array of `ProgressState` (`lastValidation` = last `ValidationResult` per challenge; `workshopStep`, `attempts`, …) |
| Same state | `submissions/` — already-validated evidence bundles (for *best score* per challenge and the list of completed items) |
| Catalog | Master matrix of the installed version (projects, challenge manifests) |

**No** duplication of validation or scoring rules in the UI: the CLI and the server call `buildDashboardAggregateForProfile` / `buildDashboardCohortView` in `platform/core/src/services/dashboardApplication.ts`; the deterministic aggregation lives in `platform/core/src/domain/dashboardBuilders.ts` (`buildDashboardAggregateFromData`, `buildDashboardCohortViewFromData`).

### Exposed metrics (v1)

- Overall progress
- By project / severity / difficulty / technical tag
- Cumulative score (best per challenge from local submissions)
- *Validation success rate* (from `progress.lastValidation`)
- Coverage of completed items (IDs + count)
- Cohort view (workshop) across all local profiles

## CLI and UI

- CLI: `ctf dashboard build` and `ctf dashboard cohort`
- UI: the **Progress dashboard** page (`#/dashboard`, the *detailed stats* link in the **Progress** tab; includes a cohort table when profiles are present)

## Roadmap (optional improvements)

Additional improvements (e.g., temporal validation history, new cuts) can be prioritized in [ROADMAP.md](./ROADMAP.md); the v1 read-model (aggregations by project, severity, difficulty, technical tag, cohort) is implemented and tested (`dashboardBuilders.test.ts`, published E2E).
