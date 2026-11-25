---
type: "concept"
title: "Validation and educational scoring"
description: "How validation phases, evidence bundles and points relate, and what they do not prove."
tags: ["ctf","validation","scoring"]
sources:
  - id: openwiki-source-477fd33c085f1e0ca5658a6b
    resource: repo://platform/validation-runtime/src/submissionValidation.ts
  - id: openwiki-source-a6f35811649142e6a4a530a3
    resource: repo://scoring/engine/src/scoring.ts
  - id: openwiki-source-b7f0a52e3504ca339c8a4bbf
    resource: repo://shared/contracts/src/evidence-bundle.ts
  - id: openwiki-source-2aa3995dddfb9346ac0e89d8
    resource: repo://shared/contracts/src/validation-result.ts
generated: { by: "codex", at: "2026-11-25T16:05:06.439Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-11-25T16:05:06.439Z
---

# Validation and educational scoring

## Challenge formats

A challenge is a mission (runnable vulnerable code with lab tests), a concept card (study material) or an operation (an ordered chain of stages). Concept cards award no points. A mission can add a discovery step, where a captured flag earns 40% of the base and the passing fix the other 60%; an operation splits 40% across its stages and 60% to the fix.

## Result phases

The validation result holds structural, challenge-specific, policy and executable-test phase blocks alongside `finalDecision` and feedback. Full submission validation first checks the evidence bundle schema and its deterministic `validationResult` hash; a structural failure stops the later phases.

The challenge-specific phase is decided by generic checks: the bundle names the right challenge, the referenced validation passed, and each narrative field holds at least 80 characters of the participant's own text, with the template sentence excluded. A package's own submission validator only adds low-severity advice. Policy and executable tests run when a workspace is supplied, and the executable phase is skipped without one. The aggregate fails if any phase fails, so inspect each block rather than reading a final pass as proof that every layer ran.

## Points

The scoring engine returns no edit points when `finalDecision` is not pass. A passing result starts from the severity weight multiplied by the difficulty. An evidence bundle adds a completeness bonus only for fields the participant wrote, and deducts points for empty or template fields and missing attachments. These rules reward effort; they do not certify that the explanation is correct or that the learner's code is secure.

Sources: [result contract](../../shared/contracts/src/validation-result.ts#L9-L22), [structural validation](../../platform/validation-runtime/src/submissionValidation.ts#L109-L124), [generic checks and package advice](../../platform/validation-runtime/src/submissionValidation.ts#L169-L271), [phase orchestration](../../platform/validation-runtime/src/submissionValidation.ts#L358-L437), [authored-field rule](../../shared/contracts/src/evidence-bundle.ts#L81-L99), [scoring](../../scoring/engine/src/scoring.ts#L50-L139). Return to [quickstart](../quickstart.md).
