# AppSec & DevSecOps CTF Platform (lab-only)

[![CI/CD](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/github-ci-cd.yml/badge.svg?branch=main)](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/github-ci-cd.yml)
[![Security](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/security-ci-cd.yml/badge.svg?branch=main)](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/security-ci-cd.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%E2%89%A522.12-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Challenge packages](https://img.shields.io/badge/challenge%20packages-163-blue)](./projects/catalog/master-challenge-matrix.json)
[![Playable](https://img.shields.io/badge/playable-163%2F163-brightgreen)](./docs/ROADMAP.md#challenge-content)
[![Lab-only](https://img.shields.io/badge/scope-lab--only-orange)](./SECURITY.md)

A **defensive**, **local-first** educational platform with a **mandatory CLI** and a **localhost UI**. It is not an offensive exploitation tool against real systems.

You get vulnerable code or configuration, fix it in your own editor, and a local lab test tells you whether the fix holds. There are 162 missions in 12 domains, from web and API security to CI/CD, cloud and LLM applications, plus one multi-stage Expert operation. Everything runs on your machine: no account, no cloud, no telemetry.

![Home screen with the player level, the last validation and the sectors](docs/images/ui-home.png)

## Quick start

You need Node.js 22.12 or newer and Git.

```bash
git clone https://github.com/lucashgrifoni/CTF-Platform-AppSec-DevSecOps.git
cd CTF-Platform-AppSec-DevSecOps
npm install
npm run ctf -- bootstrap
npm run ctf -- profile set "Your Name"
npm run ui
```

Then open <http://127.0.0.1:3000>. [QUICKSTART.md](./QUICKSTART.md) walks through the first mission, from start to score.

## Screens

| Mission board | Progress |
|---|---|
| ![Mission board with filters by difficulty, severity and status](docs/images/ui-missions.png) | ![Progress page with level, XP and one bar per sector](docs/images/ui-progress.png) |

`ctf report` and the **Open report** button write the progress report as one HTML page, ready to print as PDF:

![Progress report with level, missions cleared and mastery by sector and category](docs/images/progress-report.png)

## Documentation

| Resource | Link |
|--------|------|
| CTF overview | [docs/CTF_OVERVIEW.md](docs/CTF_OVERVIEW.md) |
| Architecture | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Roadmap | [docs/ROADMAP.md](docs/ROADMAP.md) |
| `docs/` index | [docs/README.md](docs/README.md) |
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
projects/       Catalog (`catalog/`), challenge packages (`challenges/`), Expert operation (`expert/`) and lab targets (`lab-targets/`)
platform/       Core, validation-runtime, lab-tests-runtime, policy-runtime, leaderboard-store
scoring/        Scoring engine (consumes ValidationResult)
shared/         TypeScript contracts (schemas/types)
cli/            Command-line interface
ui/             Localhost-only web interface
scripts/        Local automation and validation
policies/       Policy packs (IaC, CI/CD, Kubernetes, config)
local-data/     Optional local state; defaults to ~/.appsec-ctf
.github/        CI/CD workflows
```

## Common commands

```bash
npm run ctf -- catalog list
npm run ctf -- challenge start fix-path-traversal-01
npm run ctf -- challenge validate fix-path-traversal-01
npm run ctf -- report --out report.html
npm run ui
npm run typecheck
npm run test
npm run validate-catalog
```

CLI language: defaults to **English**. For European Portuguese use `CTF_LANG=pt npm run ctf -- catalog list`.
Colors are disabled automatically in pipes/CI or with `NO_COLOR=1`.

## Current implementation status

A working **local-first / lab-only** monorepo: bootstrap, catalog at `projects/catalog/master-challenge-matrix.json` with **13** logical projects (12 domains plus Expert operations) and **163** challenge packages in the **`published`** state (under `projects/challenges/<id>/` and `projects/expert/<id>/`), layered validation, local scoring, leaderboard and dashboard, a printable progress report, **localhost** CLI and UI. It is not an enterprise product or SaaS.

> **Read this before running a session.** Every package in the catalog is playable:
>
> - **162 missions** ship runnable vulnerable code or configuration with lab tests. They fail validation until you fix them, and they award points. 11 of them add a discovery step (find the flag before fixing).
> - **1 Expert operation**, Operation Glass Bank, chains eight stages and unlocks after three advanced missions pass.
>
> The platform still supports concept cards (study material that awards no points), but the catalog has none left. `npm run quality:check` prints the split on every run and checks every mission: the starter must fail, the reference fix must pass, and each package needs hints, a write-up and enough lab cases.

**The answers ship with the repository.** Every mission keeps its reference fix under `solution/` and its write-up in `WRITEUP.md`, and the CLI only gates when the write-up is shown. The platform is built for self-study and workshops on the honor system: if you want a fair run, do not open `solution/` or `WRITEUP.md` until your fix passes. An instructor who needs a competitive event should hand out the challenges without those files.

**Lab targets (optional):** the **120** original packages (`-01` to `-12` in the ten original domains; Cloud and LLM have none) have additional reference code under `projects/lab-targets/` linked via `labTargetProjectId` (list in [projects/lab-targets/README.md](projects/lab-targets/README.md)).

Future items live in [docs/ROADMAP.md](docs/ROADMAP.md) and are not presented as completed.

## Repository wiki

[Source-linked repository guide](openwiki/quickstart.md) · [OpenWiki setup and maintenance](docs/openwiki.md). The wiki was generated on 2026-11-25, before 4.0; when it differs from the guides in `docs/`, the guides are right.
