# AppSec & DevSecOps CTF Platform (lab-only)

[![CI/CD](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/github-ci-cd.yml/badge.svg?branch=main)](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/github-ci-cd.yml)
[![Security](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/security-ci-cd.yml/badge.svg?branch=main)](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/security-ci-cd.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%E2%89%A522-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Challenges](https://img.shields.io/badge/challenges-120-blue)](./projects/catalog/master-challenge-matrix.json)
[![Lab-only](https://img.shields.io/badge/scope-lab--only-orange)](./SECURITY.md)

A **defensive**, **local-first** educational platform with a **mandatory CLI** and a **localhost UI**. It is not an offensive exploitation tool against real systems.

## Quick start

See [QUICKSTART.md](./QUICKSTART.md).

## Documentation

| Resource | Link |
|--------|------|
| CTF overview | [docs/CTF_OVERVIEW.md](docs/CTF_OVERVIEW.md) |
| Architecture | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Roadmap | [docs/ROADMAP.md](docs/ROADMAP.md) |
| `docs/` index | [docs/README.md](docs/README.md) |
| Azure DevOps pipeline | [pipelines/README.md](pipelines/README.md) |
| Contributing | [CONTRIBUTING.md](./CONTRIBUTING.md) |
| Security | [SECURITY.md](./SECURITY.md) |
| Code of conduct | [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) |
| Changelog | [CHANGELOG.md](./CHANGELOG.md) |
| License | [LICENSE](./LICENSE) (MIT) |
| Release / versioning | [docs/RELEASE_VERSIONING.md](docs/RELEASE_VERSIONING.md) |

## Repository structure

```
docs/           Product and governance documentation
templates/      Templates for challenges, findings, policies, and tests
projects/       Catalog (`catalog/`) and challenge packages (`challenges/`)
platform/      Core, validation-runtime, leaderboard-store
scoring/        Scoring engine (consumes ValidationReport)
shared/         TypeScript contracts (schemas/types)
cli/            Command-line interface
ui/             Localhost-only web interface
scripts/        Local automation and validation
policies/       Policy packs (IaC, CI/CD, Kubernetes, config)
local-data/     Optional local state; defaults to ~/.appsec-ctf
.github/        CI/CD workflows
pipelines/      Azure DevOps pipeline definitions
```

## Common commands

```bash
npm install
npm run ctf -- bootstrap
npm run ctf -- profile set "Your Name"
npm run ctf -- catalog list
npm run ui
npm run typecheck
npm run test
npm run validate-catalog
```

CLI language: defaults to **English**. For European Portuguese use `CTF_LANG=pt npm run ctf -- catalog list`.
Colors are disabled automatically in pipes/CI or with `NO_COLOR=1`.

## Current implementation status

A working **local-first / lab-only** monorepo: bootstrap, catalog at `projects/catalog/master-challenge-matrix.json` with **10** logical projects and **120** challenges in the **`published`** state (packages under `projects/challenges/<id>/`), layered validation, local scoring, leaderboard and dashboard, **localhost** CLI and UI. It is not an enterprise product or SaaS.

**Lab targets (optional):** **one hundred and twenty** challenges have additional reference code under `projects/lab-targets/` linked via `labTargetProjectId` — coverage is **100%** (list in [projects/lab-targets/README.md](projects/lab-targets/README.md)).

Future items live in [docs/ROADMAP.md](docs/ROADMAP.md) and are not presented as completed.
