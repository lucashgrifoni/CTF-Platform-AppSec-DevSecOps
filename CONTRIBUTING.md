# Contributing

Thanks for considering a contribution. This project is **lab-only** and **defensive**; contributions must follow [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md) and [SECURITY.md](./SECURITY.md).

## Before you start

1. Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/MODULE_BOUNDARIES.md](docs/MODULE_BOUNDARIES.md).
2. Use [docs/MAINTAINER_GUIDE.md](docs/MAINTAINER_GUIDE.md) when adding challenges or changing the catalog.
3. Check [docs/CROSS_PLATFORM_CONTRIBUTOR_CHECKLIST.md](docs/CROSS_PLATFORM_CONTRIBUTOR_CHECKLIST.md) for the operational flow on Windows/Linux/macOS.
4. Run `npm run ci:check` before opening a PR.

## Suggested flow

1. Fork / branch from the current state of the repository.
2. Small and focused changes (one capability or one challenge per PR when possible).
3. Update [CHANGELOG.md](./CHANGELOG.md) for changes visible to users or maintainers.
4. Documentation: if you change the CLI/UI/catalog flow, update the corresponding guides under `docs/`.

## Automated guardrails (mandatory in PRs)

- `npm run validate-catalog` — matrix integrity (`checkMasterMatrixIntegrity`), `projects/challenges/<id>` and `projects/expert/<id>` folders and `challenge.json` per package (Zod `ChallengeManifestInputSchema`)
- `npm run quality:check` — validates project structure, basic architectural boundaries, matrix/packages/docs consistency
- `npm run typecheck` — type contract
- `npm run test` — functional regression
- `npm run format:check` — formatting consistency
- `npm run test:e2e` — E2E for the localhost UI (Playwright; requires `npm run test:e2e:install` the first time). CI runs these tests in the `quality-and-tests` job, through `npm run ci:full` (not part of the local `ci:check` to keep the loop fast).

Recommended shortcut: `npm run ci:check`

## Rules for safe evolution

- Source of truth for the catalog: `projects/catalog/master-challenge-matrix.json`
- Each package's `challenge.json` must reflect the corresponding manifest in the matrix.
- Avoid coupling `platform/core` with `ui`/`cli`.
- Behavior changes in CLI/UI require a docs update in the same PR.

## Code style

- Strict TypeScript where applicable.
- No secrets, production URLs, or offensive instructions in examples.
- Comments only when they clarify a non-obvious decision.

## Conduct

See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
