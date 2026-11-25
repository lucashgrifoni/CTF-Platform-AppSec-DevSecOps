# Current state — AppSec & DevSecOps CTF Platform

> Informal project snapshot for external collaborators. For formal detail see [`CHANGELOG.md`](./CHANGELOG.md), [`docs/ROADMAP.md`](./docs/ROADMAP.md), and [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

**Repo:** https://github.com/lucashgrifoni/CTF-Platform-AppSec-DevSecOps
**Main branch:** `main`
**Latest release:** **v3.1.2** (2026-05-05)
**License:** MIT
**Scope:** **defensive**, **lab-only**, **local-first** educational platform. Not a SaaS or an offensive tool.

## Stack

- Node **≥ 22**, strict TypeScript, monorepo via npm workspaces (`shared/`, `platform/`, `scoring/`, `cli/`, `ui/`)
- Express + Zod, Vitest, Playwright (E2E), Prettier
- Additional frontend in `gitpage/` (Vite + React, Three.js)

## What is implemented and stable

- **Catalog:** 10 projects × 12 = **120 `published` challenge packages** ([`projects/catalog/master-challenge-matrix.json`](./projects/catalog/master-challenge-matrix.json)). **5 of them ship code to fix** (`fix-path-traversal-01`, `api-security-01`, `cicd-security-02`, `iac-security-02`, `k8s-container-01`); the other **115 are scaffolding** — the `starter/` holds only a `README.md`, so they validate and award full points on an untouched workspace. `quality:check` reports the split on every run. Authoring the missing exercises is the largest open item.
- **Lab targets:** **100%** coverage (120/120 linked via `labTargetProjectId`)
- **CLI (`ctf-cli`):** bootstrap, doctor, profile, catalog, challenge start/validate/submit/reset, submission init/validate/validate-full, workshop, leaderboard, completions (bash/zsh/fish), i18n EN/PT (default EN), `--verbose`, `chalk` honoring `NO_COLOR`
- **Localhost UI:** dashboard, catalog, leaderboard, workshop at `http://127.0.0.1:3000`. POST endpoints protected by token (`APPSEC_CTF_UI_TOKEN`)
- **Layered validation:** structural → challenge → policies (`policyPackIds[]` in 36 challenges) → executable lab tests in an isolated child process (hard SIGKILL timeout, reduced environment, capped output)
- **Scoring + leaderboard:** local, JSON, with breakdown (base + bonuses + deductions) visible on `submit`
- **Workshop mode:** tracks per project, sequential, with checkpoints

## Quality & CI

- **Gates:** `validate-catalog → quality:check → typecheck → vitest → format:check → playwright e2e` (`npm run ci:full`)
- **Tests:** 104 root + 43 gitpage + 11 E2E Playwright. The root and E2E suites are hermetic: they pin `APPSEC_CTF_HOME` to a disposable directory instead of reading the developer's `~/.appsec-ctf`
- **Security in CI** ([`.github/workflows/security-ci-cd.yml`](./.github/workflows/security-ci-cd.yml)): Semgrep, Snyk Code, CodeQL, Snyk Open Source, Trivy (vuln/misconfig/secret), Gitleaks, Dependency Review, actionlint, `npm audit --audit-level=low`
- **CTF-aware:** scanners exclude by design `projects/challenges/**`, `projects/lab-targets/**`, `templates/**` (intentional vulnerabilities). Real platform code remains under strict analysis
- `npm audit --audit-level=low` at **0 vulnerabilities** in both root and `gitpage/`

## Recent work (summary)

- **v3.1.2** — fixed the `starter/` path in the validators of all 120 challenges + CLI UX/i18n (score breakdown on `submit`, `workshop next` without arguments, enriched `catalog show`, structured `/api/*` 404 fallback)
- **v3.1.1** — restored CTF-aware security gates, bumped `postcss`, code-splitting of the 3D hero scene
- **v3.1.0** — OSS scaffolding, CLI error boundaries, i18n EN/PT, completions, `submit --dry-run`, deprecation with removal version (v4.0.0)

## Next steps (undated backlog — `docs/ROADMAP.md`)

- New challenge categories: cloud-native (AWS/GCP/Azure misconfigs), LLM/AI red-team (prompt injection, model abuse), secure-by-default frameworks
- Multi-player mode / shared real-time leaderboard (WebSocket/SSE)
- Progress report export (PDF/HTML)
- Visual evolution of the dashboard (radar/bar charts, timeline, consistent dark mode)
- Formalization of the OSS publication

## Quickstart

```bash
git clone https://github.com/lucashgrifoni/CTF-Platform-AppSec-DevSecOps.git
cd CTF-Platform-AppSec-DevSecOps
npm install
npm run ctf -- bootstrap
npm run ctf -- profile set "Name"
npm run ctf -- doctor          # every check should report [OK]
npm run ctf -- catalog list
npm run ui                      # http://127.0.0.1:3000
```

Full detail in [`QUICKSTART.md`](./QUICKSTART.md) and [`docs/`](./docs/) (`ARCHITECTURE.md`, `CLI_GUIDE.md`, `UI_GUIDE.md`, `ROADMAP.md`).

## Operational notes

- Language: docs/CHANGELOG in **English**, CLI default **EN** (switch with `CTF_LANG=pt`)
- Optional state goes to `~/.appsec-ctf` (override via `APPSEC_CTF_HOME`)
- Colors auto-disabled in pipes/CI or with `NO_COLOR=1`
- CLI exit codes are a public contract: `0` success, `2` precondition rejected, `1` operation failed at runtime — see [`docs/CLI_GUIDE.md`](./docs/CLI_GUIDE.md)

## Where to collaborate

- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — contribution flow
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — prioritized backlog
- [`SECURITY.md`](./SECURITY.md) — disclosure policy and CTF-aware scope
- [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)
