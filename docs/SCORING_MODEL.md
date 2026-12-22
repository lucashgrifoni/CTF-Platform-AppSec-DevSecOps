# Scoring model

## Principle

- **Validation** produces a `ValidationResult` (`finalDecision`, phases, `feedback`).
- **Scoring** (`scoring/engine`) consumes `ValidationResult` + `ChallengeManifest` and, when available, the `EvidenceBundle`.
- Scoring rules are **explicit and deterministic**; they do not hide validation outcomes.
- **Do not** duplicate validation rules inside scoring (scoring uses already-normalized signals).

## Current behavior (implemented)

### 1) Validation gate

- If `ValidationResult.finalDecision !== "pass"`, the fix scores **0**. A mission with a hunt step keeps 40% of the base points once its flag is captured, and an operation keeps 40% of the base points times the share of solved stages. Any other mission scores **0**. A submission whose validation failed is stored but does not count for the ranking or the level.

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
- `expert`: 3

For missions with a hunt step and for operations, the base points are split: 60% for the passing fix and 40% for the captured flag or the solved stages.

Formula:

\[
\text{basePoints} = \mathrm{round}(\text{severityWeight} \times \text{difficultyMultiplier})
\]

### 3) Evidence completeness and quality (transparent)

When an `EvidenceBundle` exists, scoring applies:

- A narrative field (evidence/rootCause/remediation/hardening) counts as written only when it holds at least 80 characters of the participant's own text. The template sentence that `ctf submission init` writes does not count, on its own or with a few words added.
- **Completeness bonuses**:
  - +10 if all four fields are written
  - +4 if at least one is written
- **Deductions**:
  - -5 per field that is empty or still the template (evidence/rootCause/remediation/hardening)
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

### Where the verdict comes from

`ctf challenge validate` runs the validators and writes the resulting `ValidationResult` to `progress.lastValidation` in the state directory. `ctf submission init` copies that recorded result into the evidence bundle verbatim.

At submit time the score is computed from **the recorded result**, not from the copy inside the bundle. The bundle must still agree with the record, otherwise the submission is refused. You are expected to edit the narrative fields — `evidence`, `rootCauseExplanation`, `remediationProposal`, `hardeningProposal`, `references`, `attachments` — and those are the only fields that feed the bonuses.

`validationResultHash` is a keyless SHA-256 over a deterministic serialisation. It detects a bundle that was corrupted or partially edited; it is **not** a signature and cannot establish authenticity, because the algorithm is public and there is no secret. Before this was corrected, flipping `finalDecision` to `pass` and recomputing that hash produced a bundle that scored and reached the leaderboard for a challenge that had never been solved.

### Honest limitation

The state directory belongs to the participant. Nothing computed entirely on the participant's machine can be adversarially trustworthy — someone determined to fake a score can edit `progress.json` directly. What the platform guarantees is narrower and worth stating plainly:

- the score always derives from a validation the platform itself ran and recorded;
- the normal workflow never asks you to hand-edit a verdict;
- an inconsistency between the bundle and the record is detected and refused.

For a workshop where the ranking matters, treat the local leaderboard as **self-reported**. Corroborate it with the workspace diff and the evidence narrative — which is the pedagogically interesting artifact anyway — rather than with the number alone.
