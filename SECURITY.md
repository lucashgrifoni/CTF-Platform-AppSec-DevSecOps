# Security policy

## Scope

This repository describes an **educational** and **local** platform. The code and challenges are for the **lab**, with **intentional** flaws in a controlled context.

## How to report vulnerabilities in the project

If you find an **accidental** vulnerability in the platform code (for example, undue exposure outside the lab-only model):

1. **Report it privately:** use [**Report a vulnerability**](https://github.com/lucashgrifoni/CTF-Platform-AppSec-DevSecOps/security/advisories/new) (GitHub private vulnerability reporting). Do not open a public issue for a vulnerability, and do not include a full exploit against third parties; describe the impact in the *localhost / lab-only* model.
2. **Contributors:** do not use the repository to coordinate attacks against systems without authorization; see [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md).

Include:

- A short reproducible description
- Impact limited to the threat model (local / participant on the same machine)

## What this policy is **not** about

- We do not provide support for using the materials against systems without authorization.
- We do not accept "how to exploit" reports targeting real infrastructure using this repo.

## Dependencies and alerts (Dependabot / npm audit)

The repository may show **alerts** on GitHub (**Dependabot**) or via `npm audit`. **Do not** assume "zero vulnerabilities" just because the product is lab-only. The evaluation and remediation policy is documented in [**docs/RELEASE_VERSIONING.md**](docs/RELEASE_VERSIONING.md) (section *Active gates and policies*). Dependency alerts are tracked by GitHub Dependabot. The [`.github/workflows/security-ci-cd.yml`](.github/workflows/security-ci-cd.yml) workflow checks the git history for real secrets (Gitleaks) and lints the workflows (actionlint).

> **Note — CTF intentional fixtures.** Code and dependency scanners (SAST, SCA, IaC) are not run in CI, because this repository ships deliberately vulnerable code and their findings are mostly by design (maintainer decision, 2026-11-25). Gitleaks excludes by design the paths `projects/challenges/**`, `projects/lab-targets/**`, `templates/**`, and `docs/05-challenges/**`, which contain **intentional** vulnerabilities for didactic purposes (see [`.gitleaks.toml`](.gitleaks.toml)). It also skips `projects/catalog/**` and generated folders (`node_modules/`, `dist/`, `build/`, `coverage/`); everywhere else, a real secret fails the workflow.

## Relationship with [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md)

The guardrails explain ethical and technical limits of the lab; read them before contributing content or code.
