# Security policy

## Scope

This repository describes an **educational** and **local** platform. The code and challenges are for the **lab**, with **intentional** flaws in a controlled context.

## How to report vulnerabilities in the project

If you find an **accidental** vulnerability in the platform code (for example, undue exposure outside the lab-only model):

1. **GitHub repository (public):** use the repository's [**Security advisories**](https://docs.github.com/en/code-security/security-advisories) if enabled; otherwise open a public **issue** with the title prefixed `[security]` and **without** including a full exploit against third parties — describe the impact in the *localhost / lab-only* model.
2. **Other forges:** open a private ticket with the maintainer or an issue prefixed `[security]`, per the project's policy.
3. **Contributors:** do not use the repository to coordinate attacks against systems without authorization; see [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md).

Include:

- A short reproducible description
- Impact limited to the threat model (local / participant on the same machine)

## What this policy is **not** about

- We do not provide support for using the materials against systems without authorization.
- We do not accept "how to exploit" reports targeting real infrastructure using this repo.

## Dependencies and alerts (Dependabot / npm audit)

The repository may show **alerts** on GitHub (**Dependabot**) or via `npm audit`. **Do not** assume "zero vulnerabilities" just because the product is lab-only. The evaluation and remediation policy is documented in [**docs/RELEASE_VERSIONING.md**](docs/RELEASE_VERSIONING.md) (section *Active gates and policies*) and is enforced by the [`.github/workflows/security-ci-cd.yml`](.github/workflows/security-ci-cd.yml) workflow (SAST + SCA + secrets + IaC + `npm audit` as a gate).

> **Note — CTF intentional fixtures.** The scanners (Semgrep, CodeQL, Trivy, Snyk, Gitleaks) exclude by design the paths `projects/challenges/**`, `projects/lab-targets/**`, `templates/**`, and `docs/05-challenges/**`, which contain **intentional** vulnerabilities for didactic purposes (see [`.semgrepignore`](.semgrepignore), [`.github/codeql/config.yml`](.github/codeql/config.yml), [`.gitleaks.toml`](.gitleaks.toml), [`.snyk`](.snyk)). The actual platform code (`cli/`, `platform/`, `shared/`, `scoring/`, `ui/localhost-ui/`, `scripts/`, `.github/`, `gitpage/`, root configs) **remains** under strict analysis.

## Relationship with [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md)

The guardrails explain ethical and technical limits of the lab; read them before contributing content or code.
