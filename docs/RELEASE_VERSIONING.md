# Versioning and releases (source)

**Status:** policy for **distribution of the repository as source code** (lab-only).

## Semantic versioning of the monorepo

- The `version` field in `package.json` follows [semver](https://semver.org/) for the **monorepo as a whole**.
- **`"private": true`** in `package.json` indicates that **this package is not published to npm** as a product; consumers clone the repository or use a source-code release archive.
- **Git tag** is required for auditable milestones and aligned with `CHANGELOG.md`. The `version` bump in `package.json` accompanies the tag (it is not done solely for documentation changes).

## Milestones (reference)

- **4.1.1** (2026-12-22): patch on the 4.1 line — the progress report no longer shows local paths, the repository wiki describes the current version, and development tools were updated.
- **4.1.0** (2026-12-22): minor release — every package in the catalog is playable, the Cloud Security and LLM Application Security sectors, levels and badges, the redesigned localhost UI with progress charts, and the HTML progress report.
- **4.0.1** (2026-12-09): patch on the 4.0 line — `ctf --version`, the `doctor` help text in English, and minor updates to CI actions and development tools.
- **4.0.0** (2026-12-04): major release — 33 missions, 9 of them with a discovery step, the Expert operation Glass Bank, scoring that pays only for authored evidence, Node 22.12 or newer required, dependencies on current majors (zod 4, commander 15, TypeScript 7, chalk 6, vitest 5, Express 5), the GitHub Pages site and the Azure pipeline removed.
- **3.1.2** (2026-05-05): patch on the 3.1.x line — starter-path fix in the validators of all 120 challenges, CLI/UX and i18n improvements (score breakdown on `submit`, `workshop next` without arguments, enriched `catalog show`, structured `/api/*` 404). No breaking changes — see `CHANGELOG.md`.
- **3.1.1** (2026-04-28): stabilization patch — CTF-aware security CI restored (Semgrep/CodeQL/Trivy/Snyk/Gitleaks with excludes for intentional fixtures), clean `npm audit` (postcss 8.5.12), strict CI with `ci:full` and a job dedicated to `gitpage/`, code-splitting of the 3D hero, sanitized docs and links — see `CHANGELOG.md`.
- **3.1.0** (2026-04-23): OSS scaffolding, CLI UX (chalk, boundaries, leaderboard filter), README badges, CI hardening (optional Snyk), improvements M08/M09/M14/M17/M19/M21 — see `CHANGELOG.md`.
- **3.0.2** → **3.0.1** → **3.0.0**: hygiene (`path-to-regexp`, Vitest), CY6-004, 120 published challenges, lab-targets 100% linked, executable policy packs, sequential per-project workshop — see `CHANGELOG.md`.
- **2.0.0**, **1.0.0**, **0.2.0**, **0.1.0**: historical milestones recorded in `CHANGELOG.md`.

## What is not included

- Public npm publication of the monorepo (it remains `private`).
- API compatibility guarantees between versions beyond the contract discipline and `ci:check` described in the contributing documentation.

## Active gates and policies

- **Release checklist:** [`RELEASE_READINESS_CHECKLIST.md`](./RELEASE_READINESS_CHECKLIST.md) — automated gates (`ci:check`, `ci:full`), catalog content, documentation, security/hygiene and Git.
- **Manual smoke for the localhost UI:** [`RELEASE_SMOKE_POLICY.md`](./RELEASE_SMOKE_POLICY.md) — **MAJOR/MINOR/PATCH** rule for when manual smoke is required, required with a waiver, or recommended.
- **Dependency oversight:** `npm audit` (root) as an informative gate; GitHub Dependabot for advisories; the `security-ci-cd.yml` workflow runs Gitleaks and actionlint.

## Next milestones

The next milestones are described in [`ROADMAP.md`](./ROADMAP.md) as a backlog after the current release. Each milestone that involves a behavior change, public API, or data contract must be tagged with the appropriate bump in `package.json` and a corresponding entry in `CHANGELOG.md`.

To avoid repeating the 3.1.1/3.1.2 drift, the release step is: bump `package.json`, move the `CHANGELOG.md` `[Unreleased]` section under the new version heading, commit, then tag. The GitHub Release body follows [`RELEASE_NOTES_TEMPLATE.md`](./RELEASE_NOTES_TEMPLATE.md). The tag must never land ahead of the `package.json` bump.
