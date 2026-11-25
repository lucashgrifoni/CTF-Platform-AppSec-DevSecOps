# Maintainability notes

This document records decisions and patterns that make the project easier to maintain in the long term.

## Contracts and compatibility

- All public contracts live in `shared/contracts/src/` as Zod schemas.
- New fields are added as optional (`z.optional()`) so they do not break existing readers.
- The `contractVersion` field in all schemas allows future read versioning.
- `policyPackIds` in `ChallengeManifestSchema` is optional and has `default([])` — backward compatible.

## Adding policy packs

1. Create `policies/packs/<name>/pack.json` with a unique, stable `packId`.
2. Add `*.policy.json` with rules.
3. Reference the `packId` from `challenge.json` of the relevant challenges.
4. Verify with `npm run validate-catalog`.

## Lab-tests: contract and isolation

- New `run.js` files should return `LabTestRunResult` (the new contract).
- For isolated execution, use `isolated: true` in `runChallengeLabTests`.
- `legacyLabTestsAllowList` in `quality-check.ts` lists the 5 challenges still on the legacy format.

## Per-project workshop

- `WorkshopProjectSession` is persisted to `APPSEC_CTF_HOME/workshop-project-sessions.json`.
- Do not fork the core; use only `queryCatalogShow` + `jsonFileStore`.
- Checkpoints are derived from the catalog at runtime (not stored separately).

## Architecture boundary

Verified by `npm run quality:check`:

- `platform/core` cannot import `cli/` or `ui/`
- `shared/contracts` cannot import platform packages
- `platform/core/src/domain` cannot import upper layers

## Maintenance scripts

| Script                     | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| `npm run validate-catalog` | Catalog integrity + policyPackIds          |
| `npm run quality:check`    | Structure, architecture, docs, lab-targets |
| `npm run typecheck`        | TypeScript without emit                    |
| `npm run test`             | Vitest unit and integration suite          |
| `npm run ci:check`         | Full gate (all of the above)               |
