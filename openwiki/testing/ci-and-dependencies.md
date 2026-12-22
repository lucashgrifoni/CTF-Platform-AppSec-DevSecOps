---
type: "guide"
title: "CI and regression checks"
description: "The local gates, the mission quality gate and what the GitHub workflows run."
tags: ["ctf","ci","testing"]
verified:
  - by: openwiki/0.7.2
    at: 2026-12-22T14:35:34.964Z
sources:
  - id: openwiki-source-e4347ec9a24d3f6fdf562920
    resource: repo://.github/workflows/github-ci-cd.yml
  - id: openwiki-source-54e9868c5c0e267416e28e06
    resource: repo://.github/workflows/security-ci-cd.yml
  - id: openwiki-source-727b56653fd0103b1858eee2
    resource: repo://.gitleaks.toml
  - id: openwiki-source-edc266f81636396770f315e9
    resource: repo://e2e/design-system-a11y.spec.ts
  - id: openwiki-source-8d20f34d3549335c1ea19438
    resource: repo://e2e/progress-activity.spec.ts
  - id: openwiki-source-0872b555fe81a5e33e5bff08
    resource: repo://e2e/progression.spec.ts
  - id: openwiki-source-43b1e9d5ef1955cd8efaae2b
    resource: repo://e2e/security.spec.ts
  - id: openwiki-source-a2bc5a91d20c56f135a5f400
    resource: repo://e2e/ui-localhost.spec.ts
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-5b5f8c828902f0bd7a1823c3
    resource: repo://scripts/missionGate.ts
generated: { by: "local-agent", at: "2026-12-22T13:57:31.087Z" }
---

# CI and regression checks

## Product checks

The [root package scripts](../../package.json) define `ci:check` as catalog validation, the quality check, type checking, the design-system check, Vitest and a Prettier check of five listed files, in that order; `ci:full` runs it and then the Playwright suite. Run them from the repository root after installing the locked dependencies:

```sh
npm ci
npm run ci:check
npm run test:e2e:install
npm run test:e2e
```

The Playwright suite covers the [UI routes and API](../../e2e/ui-localhost.spec.ts), [levels, badges and submission screens](../../e2e/progression.spec.ts), [progress charts, activity and the report](../../e2e/progress-activity.spec.ts), [untrusted text rendered as text](../../e2e/security.spec.ts) and [contrast, focus and target size](../../e2e/design-system-a11y.spec.ts). The first of these also holds three security cases: a rebound Host header, the framework response header, and `bundlePath` confinement on `/api/submission/validate`. The suite does not test the `APPSEC_CTF_UI_TOKEN` check or the confinement of the other submission endpoints. A passing case is evidence for that path only.

## Mission quality gate

The quality check runs a gate over every mission and operation package. A mission needs three hints and an operation at least one per stage; each hint file must contain a question mark. Both need a write-up. The gate checks that the untouched starter fails, that the reference fix passes, and that the lab reports at least three malicious cases and one legitimate case. For discovery missions and operations it also replays the reference inputs against the starter and the fix. A green gate means the package is consistent; it does not review the quality of the teaching text.

## GitHub workflows

The [GitHub CI/CD workflow](../../.github/workflows/github-ci-cd.yml) runs `ci:full` on Ubuntu 24.04 after installing Chromium for Playwright. The [Security CI/CD workflow](../../.github/workflows/security-ci-cd.yml) runs Gitleaks and actionlint with read-only token permissions. On a push or a pull request Gitleaks scans only the commits of that event; the weekly run and a manual run scan the full git history. Paths allowlisted in `.gitleaks.toml`, which include the challenge packages and lab targets, are not reported. Both workflows pin their actions to commit SHAs. Code and dependency scanners are not part of CI, because the challenge packages ship deliberately vulnerable code. A green run covers only what these jobs execute.

Return to the [quickstart](../quickstart.md) or [validation and scoring](../concepts/validation-and-scoring.md).
