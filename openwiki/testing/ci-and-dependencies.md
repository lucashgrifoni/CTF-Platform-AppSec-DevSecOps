---
type: "guide"
title: "CI and regression checks"
description: "The local gates, the mission quality gate and what the GitHub workflows run."
tags: ["ctf","ci","testing"]
sources:
  - id: openwiki-source-e4347ec9a24d3f6fdf562920
    resource: repo://.github/workflows/github-ci-cd.yml
  - id: openwiki-source-54e9868c5c0e267416e28e06
    resource: repo://.github/workflows/security-ci-cd.yml
  - id: openwiki-source-a2bc5a91d20c56f135a5f400
    resource: repo://e2e/ui-localhost.spec.ts
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-5b5f8c828902f0bd7a1823c3
    resource: repo://scripts/missionGate.ts
generated: { by: "codex", at: "2026-11-25T16:05:06.439Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-11-25T16:05:06.439Z
---

# CI and regression checks

## Product checks

The [root package scripts](../../package.json) define `ci:check` as catalog validation, the quality check, type checking, the design-system check, Vitest and formatting; `ci:full` adds the Playwright suite. Run them from the repository root after installing the locked dependencies:

```sh
npm ci
npm run ci:check
npm run test:e2e:install
npm run test:e2e
```

The [localhost UI specs](../../e2e/ui-localhost.spec.ts) include security cases for a rebound Host header, the framework response header and `bundlePath` confinement. A passing case is evidence for that path; it does not show that every UI path is covered.

## Mission quality gate

The quality check runs a gate over every mission package. It requires three hints and a write-up, checks that the starter fails and the reference fix passes, and counts at least three malicious and one legitimate lab case. For discovery missions and operations it also replays the reference inputs against the starter and the fix. A green gate means the package is consistent; it does not review the quality of the teaching text.

## GitHub workflows

The [GitHub CI/CD workflow](../../.github/workflows/github-ci-cd.yml) runs `ci:full` on Ubuntu 24.04 after installing Chromium for Playwright. The [Security CI/CD workflow](../../.github/workflows/security-ci-cd.yml) runs Gitleaks over the git history and actionlint over the workflows, with read-only token permissions. Code and dependency scanners are not part of CI, because the challenge packages ship deliberately vulnerable code. A green run covers only what these jobs execute.

Return to the [quickstart](../quickstart.md) or [validation and scoring](../concepts/validation-and-scoring.md).
