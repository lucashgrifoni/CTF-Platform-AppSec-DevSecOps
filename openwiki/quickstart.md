---
type: "guide"
title: "CTF Platform quickstart"
description: "Start the local defensive lab through the CLI and inspect the challenge catalog."
tags: ["ctf","quickstart"]
sources:
  - id: openwiki-source-ababc33fc613bd50818fcb67
    resource: repo://cli/ctf-cli/src/main.ts
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
generated: { by: "codex", at: "2026-11-25T16:05:06.439Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-11-25T16:05:06.439Z
---

# CTF Platform quickstart

## Lab scope

This is a defensive educational platform with a CLI and a localhost UI. Challenge results describe controlled lab work, not remediation of a real application. Use the [security model](../docs/03-security/SECURITY-MODEL.md) and [guardrails](../docs/SECURITY_GUARDRAILS.md) when preparing a session.

## Start locally

The root manifest declares Node 22 or newer and npm workspaces for the shared contracts, platform, scoring, CLI and UI packages. From the repository root:

```sh
npm ci
npm run ctf -- bootstrap
npm run ctf -- profile set "Learner"
npm run ctf -- catalog list
```

Inspect a challenge before starting it. Follow [QUICKSTART](../QUICKSTART.md) for the path-traversal tutorial and the difference between `validate` and `validate-full`. The CLI accepts a global `--json` option for structured output.

## Navigate

- [Validation and scoring](concepts/validation-and-scoring.md)
- [Local state and UI](architecture/local-state-and-ui.md)
- [CI and regression checks](testing/ci-and-dependencies.md)
- [OpenWiki setup](../docs/openwiki.md)

Sources: [package scripts and declared runtime](../package.json), [CLI composition](../cli/ctf-cli/src/main.ts#L1-L47).
