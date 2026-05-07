# Release readiness checklist

Checklist to verify before each release (tag + GitHub Release).

## Automated gates (required)

- [ ] `npm run validate-catalog` passes without errors
- [ ] `npm run quality:check` passes without errors
- [ ] `npm run typecheck` passes without errors
- [ ] `npm run test` — 97 tests across 27 files pass (0 failures)
- [ ] `npm run format:check` passes without errors
- [ ] Full `npm run ci:check` passes (equivalent to all of the above run in sequence)
- [ ] `npm run test:e2e` — 9 Playwright tests pass (or `npm run ci:full` for ci:check + e2e)
- [ ] `gitpage/`: `npm run test` (43 tests) + `npm run build:gh` pass without errors

## Content and catalog

- [ ] 120 challenges in `published` state in the catalog
- [ ] `master-challenge-matrix.json` updated (`generatedAt`, `version`)
- [ ] Correct `policyPackIds` on the 36 affected challenges (iac-security, cicd-security, k8s-container)
- [ ] Lab targets 100% linked (`labTargetProjectId` in every challenge.json)

## Documentation

- [ ] `CHANGELOG.md` updated with the new version and relevant items
- [ ] `README.md` reflects the current state
- [ ] `docs/ROADMAP.md` with completed items marked `[x]`
- [ ] `docs/OFFICIAL_CATALOG_DISTRIBUTION.md` lists all 10 projects
- [ ] Docs affected by behavior changes are updated

## Security and hygiene

- [ ] No secrets or credentials in code or history
- [ ] No `.cursor`, `.env`, log, or local artifact files committed
- [ ] Critical vulnerable dependencies resolved (check `npm audit` at root and `gitpage/`)
- [ ] Correct CI/CD workflows (github-ci-cd, security-ci-cd, deploy-github-pages — the latter
      builds `gitpage/` with `build:gh` and publishes `gitpage/dist`)
- [ ] Consistent Node contract: `engines.node >= 22` in root `package.json` and `gitpage/`,
      README badge, `NODE_VERSION: "22"` in workflows, and `doctor` with minimum 22

## Git

- [ ] `main` branch updated and clean
- [ ] Semantic tag created (e.g., `v3.1.1`)
- [ ] GitHub Release created with release notes
- [ ] `CHANGELOG.md` has an entry for the tagged version

## After release

- [ ] CI/CD green on GitHub Actions
- [ ] GitHub Pages published (if applicable)
- [ ] Version in root `package.json` updated
