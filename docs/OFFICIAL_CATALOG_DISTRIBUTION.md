# Official catalog — projects and challenges distribution

This document describes the official composition of the platform catalog: 10 logical projects with 120 published challenges.

Source of truth: `projects/catalog/master-challenge-matrix.json`.

## Projects and counts

| # | ID | Title | Challenges |
|---|-----|--------|----------|
| 1 | `web-monolith-security` | Web Monolith Security | 12 |
| 2 | `api-security-fundamentals` | API Security Fundamentals | 12 |
| 3 | `identity-and-session-basics` | Identity and Session Basics | 12 |
| 4 | `business-logic-security` | Business Logic Security | 12 |
| 5 | `cicd-security` | CI/CD Security | 12 |
| 6 | `iac-security` | IaC Security | 12 |
| 7 | `logging-monitoring-and-detection` | Logging, Monitoring and Detection | 12 |
| 8 | `kubernetes-and-container-security` | Kubernetes and Container Security | 12 |
| 9 | `software-supply-chain-security` | Software Supply Chain Security | 12 |
| 10 | `ai-assisted-security-review-and-remediation` | AI-Assisted Security Review and Remediation | 12 |

**Total: 120 challenges — all in `published` state.**

## Distribution criteria

Each project covers a self-contained security area and includes exactly 12 challenges. The distribution follows the models defined in:

- [`DIFFICULTY_MODEL.md`](./DIFFICULTY_MODEL.md) — easy / medium / advanced
- [`SEVERITY_MODEL.md`](./SEVERITY_MODEL.md) — low / medium / high / critical
- [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) — canonical matrix (vulnerability coverage)

## Challenges by category and difficulty

| Project | Easy | Medium | Advanced |
|---------|------|--------|----------|
| Web Monolith Security | ~4 | ~4 | ~4 |
| API Security Fundamentals | ~4 | ~4 | ~4 |
| Identity and Session Basics | ~4 | ~4 | ~4 |
| Business Logic Security | ~4 | ~4 | ~4 |
| CI/CD Security | ~4 | ~4 | ~4 |
| IaC Security | ~4 | ~4 | ~4 |
| Logging, Monitoring and Detection | ~4 | ~4 | ~4 |
| Kubernetes and Container Security | ~4 | ~4 | ~4 |
| Software Supply Chain Security | ~4 | ~4 | ~4 |
| AI-Assisted Security Review and Remediation | ~4 | ~4 | ~4 |

## Included policy packs

Some projects have associated executable policy packs (the `policyPackIds` field in their manifests):

| Pack | `packId` | Target projects |
|------|----------|--------------|
| IaC: insecure configuration | `edu.iac.insecure-config` | IaC Security |
| CI/CD: permissions and secrets | `edu.cicd.secrets-and-permissions` | CI/CD Security |
| Kubernetes: securityContext baseline | `edu.k8s.security-context` | Kubernetes and Container Security |
| Secure config baselines | `edu.config.baselines` | cross-cutting |

See [`POLICIES.md`](./POLICIES.md) for execution details.

## Lab targets

All 120 challenges have a lab target in `projects/lab-targets/` (100% coverage).  
Full list: [`projects/lab-targets/README.md`](../projects/lab-targets/README.md).

## Validation status

Verified automatically on every `ci:check` by:

- `npm run validate-catalog` — schema + referential integrity
- `npm run quality:check` — structure, packages, docs, lab-targets, and lab-tests

Last validation: `v3.0.1`.
