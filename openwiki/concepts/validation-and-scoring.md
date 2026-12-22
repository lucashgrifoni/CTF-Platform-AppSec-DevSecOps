---
type: "concept"
title: "Validation and educational scoring"
description: "How validation phases, evidence bundles and points relate, and what they do not prove."
tags: ["ctf","validation","scoring"]
verified:
  - by: openwiki/0.7.2
    at: 2026-12-22T14:35:34.964Z
sources:
  - id: openwiki-source-f5dceaaa3b23e4691ec455c5
    resource: repo://platform/core/src/services/internal/readSubmissions.ts
  - id: openwiki-source-9c9bfa9fcda39b255de68118
    resource: repo://platform/core/src/services/internal/submissionOrchestrationService.ts
  - id: openwiki-source-64899d8686429db686908af8
    resource: repo://platform/core/src/services/internal/validationOrchestrationService.ts
  - id: openwiki-source-29e2f8c0d3c7320e7efa7625
    resource: repo://platform/core/src/services/submissionValidationApplication.ts
  - id: openwiki-source-0f90d160342fbb8a2487a061
    resource: repo://platform/lab-tests-runtime/src/runner.ts
  - id: openwiki-source-477fd33c085f1e0ca5658a6b
    resource: repo://platform/validation-runtime/src/submissionValidation.ts
  - id: openwiki-source-a6f35811649142e6a4a530a3
    resource: repo://scoring/engine/src/scoring.ts
  - id: openwiki-source-b7f0a52e3504ca339c8a4bbf
    resource: repo://shared/contracts/src/evidence-bundle.ts
  - id: openwiki-source-2aa3995dddfb9346ac0e89d8
    resource: repo://shared/contracts/src/validation-result.ts
generated: { by: "local-agent", at: "2026-12-22T13:57:31.087Z" }
---

# Validation and educational scoring

## Challenge formats

A challenge is a mission (runnable vulnerable code with lab tests), a concept card (study material) or an operation (an ordered chain of stages). Concept cards award no points, and the current catalog has none. A mission can add a discovery step, where a captured flag earns 40% of the base and the passing fix the other 60%; an operation splits 40% across its stages and 60% to the fix.

## Result phases

The validation result holds structural, challenge-specific, policy and executable-test phase blocks alongside `finalDecision` and feedback. `ctf challenge validate` checks the workspace: it runs the package validator and the lab tests, and leaves the structural and policy blocks skipped. In a discovery mission it also replays the last input sent before the flag was captured, and in an operation the recorded input of each solved stage. It fails if one of them still works or cannot run. Before a flag is captured or a stage is solved there is nothing to replay.

Full submission validation starts from an evidence bundle. It first checks the bundle schema and its deterministic `validationResult` hash; a structural failure stops the later phases. The challenge-specific phase is then decided by generic checks: the bundle names the right challenge, the referenced validation passed, and each narrative field holds at least 80 characters of the participant's own text, with the template sentence excluded. A package's own submission validator only adds low-severity advice. One that throws, takes more than 30 seconds or returns a malformed result fails the phase; one that is missing or does not load is ignored.

`ctf submission validate-full` takes the workspace from the active profile when `--workspace` is not given, and uses the package's policy pack or the baseline pack, so the policy and executable-test phases normally run. Without an active profile and without `--workspace` they are skipped. The aggregate fails if any phase fails, and a skipped phase does not fail it, so inspect each block rather than reading a final pass as proof that every layer ran.

## Lab test isolation

Lab tests run by default in a child process with a clean environment, closed stdin and a 30-second limit. This contains crashes and endless loops. It is not a sandbox: the child can still reach the filesystem and the network.

## Submission

`ctf challenge submit` accepts a bundle only when its validation result matches the one the platform recorded for that player and challenge, so editing the verdict in the file is refused. `--dry-run` applies the same checks and writes nothing. Bundles already stored are not compared with that record again: a file that breaks the schema or its own hash is ignored, and any other one counts. The hash uses no secret, so whoever controls the state directory can still forge a stored bundle.

## Points

The base is the severity weight (20, 40, 70 or 100) multiplied by the difficulty (1, 1.5, 2 or 3). The scoring engine returns no edit points when `finalDecision` is not pass. On a pass, an evidence bundle adds 10 points when all four narrative fields count as written, by the same 80-character rule, and 4 when only some do. It deducts 5 points for each field that does not count, 2 when there are no attachments, and 3 more when the whole evidence text is under 80 characters. These rules reward effort; they do not certify that the explanation is correct or that the learner's code is secure.

Sources: [result contract](../../shared/contracts/src/validation-result.ts), [submission validation](../../platform/validation-runtime/src/submissionValidation.ts), [full validation inputs](../../platform/core/src/services/submissionValidationApplication.ts), [workspace validation](../../platform/core/src/services/internal/validationOrchestrationService.ts), [submission recording](../../platform/core/src/services/internal/submissionOrchestrationService.ts), [authored-field rule](../../shared/contracts/src/evidence-bundle.ts), [lab test runner](../../platform/lab-tests-runtime/src/runner.ts), [scoring](../../scoring/engine/src/scoring.ts). Continue to [progress, badges and report](progress-and-report.md) or return to [quickstart](../quickstart.md).
