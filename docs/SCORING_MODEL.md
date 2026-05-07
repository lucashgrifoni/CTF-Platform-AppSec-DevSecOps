# Scoring model

## Principle

- **Validation** produces a `ValidationResult` (`finalDecision`, phases, `feedback`).
- **Scoring** (`scoring/engine`) consumes `ValidationResult` + `ChallengeManifest` and, when available, the `EvidenceBundle`.
- Scoring rules are **explicit and deterministic**; they do not hide validation outcomes.
- **Do not** duplicate validation rules inside scoring (scoring uses already-normalized signals).

## Current behavior (implemented)

### 1) Validation gate

- If `ValidationResult.finalDecision !== "pass"`: **0** points.

### 2) Base (severity × difficulty)

Severity weights:

- `critical`: 100
- `high`: 70
- `medium`: 40
- `low`: 20

Difficulty multipliers:

- `easy`: 1
- `medium`: 1.5
- `advanced`: 2

Formula:

\[
\text{basePoints} = \mathrm{round}(\text{severityWeight} \times \text{difficultyMultiplier})
\]

### 3) Evidence completeness and quality (transparent)

When an `EvidenceBundle` exists, scoring applies:

- **Completeness bonuses**:
  - +10 if evidence/rootCause/remediation/hardening are filled in
  - +4 if there is partial evidence
- **Heuristic bonuses (explainable)**:
  - +6 root-cause specificity
  - +6 remediation quality (resolve + boundary)
  - +4 hardening quality (test/guardrails/policy)
- **Deductions**:
  - -5 per empty field (evidence/rootCause/remediation/hardening)
  - -2 with no attachments (optional, incentive)
  - -3 evidence too short

### 4) Policy and lab-tests (when applicable)

If the `ValidationResult` indicates a policy/test failure:

- -20 for `policy.phaseStatus === "failed"`
- -20 for `executableTest.phaseStatus === "failed"`

Note: in the layered validation, a failure in those phases usually implies `finalDecision="fail"` (hence 0); the rule is still made explicit for transparency.

See the code in `scoring/engine/src/scoring.ts` for the exact formula; this documentation does not replace the code.

## Possible evolution

- Additional criteria based on partial **findings** or time — only if they are derived from fields already present in the `ValidationResult`, keeping a single source of truth in validation.

## Submission and leaderboard

Submissions with evidence may update the leaderboard after a successful validation, according to the logic in `platform/core`. See [LEADERBOARD_GUIDE.md](./LEADERBOARD_GUIDE.md).
