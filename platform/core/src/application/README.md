# Application (`platform/core/src/application`)

Use case orchestration: bootstrap, catalog, workspaces, validation, evidence, leaderboard.

- **`index.ts`**: re-exports the implementation in `services/` until per-file refactors (e.g. `bootstrapLab.ts`, `validateChallenge.ts`).

Interfaces (`cli/`, `ui/`) should depend only on this API (or on the barrel `platform/core/src/index.ts`), not on infrastructure details.
