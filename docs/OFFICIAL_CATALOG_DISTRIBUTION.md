# Official catalog — projects and challenges distribution

This document describes the official composition of the platform catalog: 12 logical projects with a base of 144 published challenges (`-01` to `-12` in each project), extra missions numbered from `-13`, and a separate project for expert operations.

Source of truth: `projects/catalog/master-challenge-matrix.json`.

## Projects and counts

| # | ID | Title | Base | Extra missions |
|---|-----|--------|------|----------------|
| 1 | `web-monolith-security` | Web Monolith Security | 12 | 4 |
| 2 | `api-security-fundamentals` | API Security Fundamentals | 12 | 5 |
| 3 | `identity-and-session-basics` | Identity and Session Basics | 12 | 3 |
| 4 | `business-logic-security` | Business Logic Security | 12 | 0 |
| 5 | `cicd-security` | CI/CD Security | 12 | 1 |
| 6 | `iac-security` | IaC Security | 12 | 0 |
| 7 | `logging-monitoring-and-detection` | Logging, Monitoring and Detection | 12 | 1 |
| 8 | `kubernetes-and-container-security` | Kubernetes and Container Security | 12 | 1 |
| 9 | `software-supply-chain-security` | Software Supply Chain Security | 12 | 1 |
| 10 | `ai-assisted-security-review-and-remediation` | AI-Assisted Security Review and Remediation | 12 | 2 |
| 11 | `cloud-security` | Cloud Security | 12 | 0 |
| 12 | `llm-application-security` | LLM Application Security | 12 | 0 |
| 13 | `expert-operations` | Expert Operations | — | operations only |

**Total: 144 base challenges plus 18 extra missions — all in `published` state.** Extra missions are always playable missions. Expert operations are multi-stage exercises stored in `projects/expert/<id>/` and unlock after three advanced challenges pass validation.

## Distribution criteria

Each project covers a self-contained security area and includes exactly 12 base challenges, plus any extra missions. The distribution follows the models defined in:

- [`DIFFICULTY_MODEL.md`](./DIFFICULTY_MODEL.md) — easy / medium / advanced / expert
- [`SEVERITY_MODEL.md`](./SEVERITY_MODEL.md) — low / medium / high / critical
- [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) — canonical matrix (vulnerability coverage)

## Challenges by category and difficulty

Counts include the extra missions. The Expert operation is the only `expert` package.

| Project | Easy | Medium | Advanced |
|---------|------|--------|----------|
| Web Monolith Security | 6 | 6 | 4 |
| API Security Fundamentals | 6 | 7 | 4 |
| Identity and Session Basics | 6 | 5 | 4 |
| Business Logic Security | 5 | 4 | 3 |
| CI/CD Security | 5 | 5 | 3 |
| IaC Security | 5 | 4 | 3 |
| Logging, Monitoring and Detection | 6 | 4 | 3 |
| Kubernetes and Container Security | 6 | 4 | 3 |
| Software Supply Chain Security | 6 | 4 | 3 |
| AI-Assisted Security Review and Remediation | 5 | 5 | 4 |
| Cloud Security | 5 | 4 | 3 |
| LLM Application Security | 5 | 4 | 3 |

## Included policy packs

Some projects have related policy packs, named in the `policyPackIds` field of their manifests. The field is metadata checked by `validate-catalog`; it does not choose the pack that runs (see [POLICIES.md](./POLICIES.md)):

| Pack | `packId` | Target projects |
|------|----------|--------------|
| IaC: insecure configuration | `edu.iac.insecure-config` | IaC Security |
| CI/CD: permissions and secrets | `edu.cicd.secrets-and-permissions` | CI/CD Security |
| Kubernetes: securityContext baseline | `edu.k8s.security-context` | Kubernetes and Container Security |
| Secure config baselines | `edu.config.baselines` | cross-cutting |

See [`POLICIES.md`](./POLICIES.md) for execution details.

## Lab targets

The 120 base challenges of the ten original projects have a lab target in `projects/lab-targets/`. Cloud Security, LLM Application Security, the extra missions and the Expert operation have none.  
Full list: [`projects/lab-targets/README.md`](../projects/lab-targets/README.md).

## Validation status

Verified automatically on every `ci:check` by:

- `npm run validate-catalog` — schema + referential integrity
- `npm run quality:check` — structure, packages, docs, lab-targets, and lab-tests
