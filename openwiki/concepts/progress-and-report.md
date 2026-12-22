---
type: "concept"
title: "Progress, badges and report"
description: "How cleared missions, XP, levels, badges, the activity timeline and the HTML report are derived from local data."
tags: ["ctf","progress","report"]
verified:
  - by: openwiki/0.7.2
    at: 2026-12-22T14:54:02.284Z
sources:
  - id: openwiki-source-4f8f4d92a0d4feb0789dbf96
    resource: repo://cli/ctf-cli/src/commands/reportCmd.ts
  - id: openwiki-source-eb98e0683a4a297fe1e0d575
    resource: repo://platform/core/src/domain/activity.ts
  - id: openwiki-source-c9a5a9fc23167e2489ab4e21
    resource: repo://platform/core/src/domain/leaderboardAggregate.ts
  - id: openwiki-source-eb8ae251c1a0c880824c9a9c
    resource: repo://platform/core/src/domain/progression.ts
  - id: openwiki-source-2be0590b1aad6b0ed5383b7d
    resource: repo://platform/core/src/domain/report.ts
  - id: openwiki-source-b6010be4c85a2ea5cccb89ed
    resource: repo://platform/core/src/domain/reportHtml.ts
  - id: openwiki-source-9c9bfa9fcda39b255de68118
    resource: repo://platform/core/src/services/internal/submissionOrchestrationService.ts
  - id: openwiki-source-4713bc010b3609d12f42ab92
    resource: repo://platform/core/src/services/reportApplication.test.ts
  - id: openwiki-source-782f12abfaa2ca42dd84f952
    resource: repo://platform/core/src/services/reportApplication.ts
  - id: openwiki-source-bab8cb77e8dd2543af2393c7
    resource: repo://shared/contracts/src/progression.ts
  - id: openwiki-source-8604ac5615ab8927dcfd8175
    resource: repo://ui/localhost-ui/src/server.ts
generated: { by: "local-agent", at: "2026-12-22T14:35:34.964Z" }
---

# Progress, badges and report

## What counts as cleared

A mission is cleared when a stored submission passed and is worth more than zero points. XP is the sum of the best passing score of each challenge. A new submission changes the total only when its score is higher. Submitting again with the same `submissionId` replaces the stored bundle, so the total can also go down. Points for a captured flag or solved stages count toward XP only once a submission for that challenge passes.

## Levels and badges

There are eight levels, from Recruit at 0 XP to Warden at 2800 XP. Badges come in two groups: six general ones, such as First Blood for the first cleared mission, and one for clearing every mission of a project. The Expert Operations project has no project badge, because the Glass Bank badge covers it. With the current catalog that makes 18 badges.

The rules read data the platform already stores: submissions, progress rows and the catalog. A catalog that gains missions can therefore lock a badge that needed all of them.

## Activity timeline

The timeline lists started, validated, flag, cleared and badge events, newest first. It is derived from the current state and is not a log: progress keeps only the last validation of each challenge, so earlier attempts do not appear. An event without a readable timestamp is left out.

## Progress report

`ctf report --out <file>` and the UI route `/report` build the same HTML document for the active profile: level, cleared missions, mastery by project and category, badges, up to five missions that took two or more validations, and up to eight lab cases that still fail in missions not cleared yet. It is one self-contained file whose content security policy blocks scripts and external resources; print it to save a PDF. The report has no field for flags, hunt inputs, workspace paths or submitted code. Failing lab cases appear by title. A lab test that ended with an error appears as one fixed line, without the error text, because that text can quote local paths or the player's code.

Building the report changes nothing in the state directory. The participant owns that directory, so the report shows local progress and is not a certificate a third party can verify.

Sources: [progression rules](../../platform/core/src/domain/progression.ts), [levels](../../shared/contracts/src/progression.ts), [leaderboard aggregation](../../platform/core/src/domain/leaderboardAggregate.ts), [activity](../../platform/core/src/domain/activity.ts), [report data](../../platform/core/src/domain/report.ts), [report page](../../platform/core/src/domain/reportHtml.ts), [CLI command](../../cli/ctf-cli/src/commands/reportCmd.ts). Return to [validation and scoring](validation-and-scoring.md) or [quickstart](../quickstart.md).
