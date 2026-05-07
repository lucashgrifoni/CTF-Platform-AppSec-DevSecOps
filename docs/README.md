# Documentation

## Foundation

| Document | Description |
|-----------|-----------|
| [CTF_OVERVIEW.md](./CTF_OVERVIEW.md) | Vision of the defensive, local-first product. |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Monorepo and Clean Architecture (current paths). |
| [MODULE_BOUNDARIES.md](./MODULE_BOUNDARIES.md) | Dependency rules between modules. |
| [LOCAL_EXECUTION_MODEL.md](./LOCAL_EXECUTION_MODEL.md) | Processes, on-disk state, bootstrap. |
| [ROADMAP.md](./ROADMAP.md) | Incremental deliveries; honest about what is missing. |

## Models

| Document | Description |
|-----------|-----------|
| [DIFFICULTY_MODEL.md](./DIFFICULTY_MODEL.md) | easy / medium / advanced levels. |
| [SEVERITY_MODEL.md](./SEVERITY_MODEL.md) | Severity in the lab context. |
| [SCORING_MODEL.md](./SCORING_MODEL.md) | Scoring from `ValidationResult`. |
| [contracts/SCHEMAS.md](./contracts/SCHEMAS.md) | Zod contracts: matrix, manifest, evidence, validation, score, leaderboard, dashboard, workshop, local state. |
| [VALIDATION_ARCHITECTURE.md](./VALIDATION_ARCHITECTURE.md) | Layered validation: structural, challenge-specific, policy, and lab tests. |
| [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) | Canonical catalog matrix (10 projects × 120 challenges). |

## Guides

| Document | Audience |
|-----------|-----------|
| [PLAYER_GUIDE.md](./PLAYER_GUIDE.md) | Participant |
| [INSTRUCTOR_GUIDE.md](./INSTRUCTOR_GUIDE.md) | Instructor |
| [MAINTAINER_GUIDE.md](./MAINTAINER_GUIDE.md) | Maintainer (incl. new challenge end-to-end) |
| [WORKSHOP_GUIDE.md](./WORKSHOP_GUIDE.md) | Workshop mode |
| [LEADERBOARD_GUIDE.md](./LEADERBOARD_GUIDE.md) | Local leaderboard |
| [DASHBOARD_GUIDE.md](./DASHBOARD_GUIDE.md) | Aggregated dashboard / UI |
| [CLI_GUIDE.md](./CLI_GUIDE.md) | CLI |
| [UI_GUIDE.md](./UI_GUIDE.md) | Localhost-only UI |
| [COMPATIBILITY_GUIDE.md](./COMPATIBILITY_GUIDE.md) | Linux / Ubuntu / Windows / WSL |
| [POLICIES.md](./POLICIES.md) | Executable policies subsystem (lab-only). |
| [LAB_TESTS.md](./LAB_TESTS.md) | Executable lab-only test subsystem per challenge. |

## Governance and security

| Document | Description |
|-----------|-----------|
| [AI_USAGE_GUIDELINES.md](./AI_USAGE_GUIDELINES.md) | Responsible AI use |
| [SECURITY_GUARDRAILS.md](./SECURITY_GUARDRAILS.md) | Lab-only; no offensive reuse |
| [DECISIONS.md](./DECISIONS.md) | Lightweight ADRs |
| [01-foundation/DELIVERABLE-1-ARCHITECTURE.md](./01-foundation/DELIVERABLE-1-ARCHITECTURE.md) | First-delivery history |

## Compatibility

[COMPATIBILITY.md](./COMPATIBILITY.md) redirects to [COMPATIBILITY_GUIDE.md](./COMPATIBILITY_GUIDE.md).

## Challenges

| Document | Description |
|-----------|-----------|
| [05-challenges/CHALLENGE-PACKAGE-SPEC.md](./05-challenges/CHALLENGE-PACKAGE-SPEC.md) | Package specification |
| [03-security/SECURITY-MODEL.md](./03-security/SECURITY-MODEL.md) | Lab security model |
| [02-quickstart/LOCAL-FIRST.md](./02-quickstart/LOCAL-FIRST.md) | Legacy quickstart (prefer [../QUICKSTART.md](../QUICKSTART.md) at the root) |
