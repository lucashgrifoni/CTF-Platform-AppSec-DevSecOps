---
type: "guide"
title: "CTF Platform quickstart"
description: "Start the local defensive lab through the CLI and inspect the challenge catalog."
tags: ["ctf","quickstart"]
verified:
  - by: openwiki/0.7.2
    at: 2026-12-22T14:35:34.964Z
sources:
  - id: openwiki-source-ababc33fc613bd50818fcb67
    resource: repo://cli/ctf-cli/src/main.ts
  - id: openwiki-source-579ce708e7249803557d9bfd
    resource: repo://cli/ctf-cli/src/output.ts
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-d77437192407dd1aaa21ff1f
    resource: repo://projects/catalog/master-challenge-matrix.json
generated: { by: "local-agent", at: "2026-12-22T13:57:31.087Z" }
---

# CTF Platform quickstart

## Lab scope

This is a defensive educational platform with a CLI and a localhost UI. Challenge results describe controlled lab work, not remediation of a real application. Use the [security model](../docs/03-security/SECURITY-MODEL.md) and [guardrails](../docs/SECURITY_GUARDRAILS.md) when preparing a session.

## Start locally

The root manifest requires Node 22.12 or newer and declares npm workspaces for the shared contracts, platform, scoring, CLI and UI packages. From the repository root:

```sh
npm ci
npm run ctf -- bootstrap
npm run ctf -- profile set "Learner"
npm run ctf -- catalog list
```

`npm run ui` starts the localhost UI over the same local state.

The catalog holds 163 playable packages in 13 projects: 162 missions and one Expert operation. Inspect a challenge before starting it. Follow [QUICKSTART](../QUICKSTART.md) for the path-traversal tutorial and the difference between `validate` and `validate-full`.

## CLI output and exit codes

The global `--json` option emits structured output. `--verbose` prints debug lines when `--json` is not set, and adds the stack trace of an unexpected error on stderr.

Exit code 2 means the command was rejected: the command line is malformed, or something it needs is missing, such as an active profile or a known catalog id. Exit code 1 means the command was accepted and then failed, for example `challenge start` with an id that does not exist. With `--json`, the reason is printed on stdout as a JSON document. `doctor` and `policies run` differ: when they fail, they exit with code 1 and print their usual result.

## Navigate

- [Validation and scoring](concepts/validation-and-scoring.md): how a result is decided and what earns points
- [Progress, badges and report](concepts/progress-and-report.md): levels, badges, the activity timeline and the HTML report
- [Local state and UI](architecture/local-state-and-ui.md): where learner data lives and what the UI refuses
- [CI and regression checks](testing/ci-and-dependencies.md): the local gates and the GitHub workflows
- [OpenWiki setup](../docs/openwiki.md)

Sources: [package scripts and declared runtime](../package.json), [catalog](../projects/catalog/master-challenge-matrix.json), [CLI entry point](../cli/ctf-cli/src/main.ts), [CLI output rules](../cli/ctf-cli/src/output.ts).
