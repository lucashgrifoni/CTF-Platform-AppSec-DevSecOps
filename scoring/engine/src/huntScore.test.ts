import { expect, it } from "vitest";
import { buildValidationResultFromChallengePhase, ChallengeManifestInputSchema } from "@appsec/contracts";
import { calculateScore } from "./scoring";
import type { EvidenceBundle } from "@appsec/contracts";

const manifest = ChallengeManifestInputSchema.parse({ id: "demo-mission", projectId: "demo", title: "Demo",
  severity: "high", difficulty: "easy", format: "mission", validator: { entry: "check.js" },
  hunt: { harness: "hunt/harness.js", referenceInput: "solution/reference-input.txt" } });
it.each([
  [false, false, 0], [false, true, 28], [true, false, 42], [true, true, 70],
] as const)("edit=%s capture=%s earns %i", (ok, captured, points) => {
  const date = new Date(0).toISOString();
  const result = buildValidationResultFromChallengePhase({ challengeId: manifest.id,
    aggregateValidatorId: "check", executedAt: date, ok, findings: [] });
  const score = calculateScore({ manifest, result: { ...result, huntCapturedAt: captured ? date : undefined } });
  expect(score.ok).toBe(ok);
  expect(score.totalPoints).toBe(points);
  expect(score.pointsByCategory.appsec).toBe(points);
  expect(score.explanation.join(" ")).toMatch(/edit/i);
  expect(score.explanation.join(" ")).toMatch(/discovery/i);
});

it("applies evidence adjustments only to the edit", () => {
  const date = new Date(0).toISOString();
  const result = { ...buildValidationResultFromChallengePhase({ challengeId: manifest.id,
    aggregateValidatorId: "check", ok: true, findings: [], executedAt: date }), huntCapturedAt: date };
  const evidence: EvidenceBundle = {
    contractVersion: 1, submissionId: "sub-demo", createdAt: date, participant: { profileId: "demo" },
    challengeId: manifest.id, evidence: "Observed in the classroom fixture: the score accepted a value past the limit. ".repeat(2),
    rootCauseExplanation: "The input check compared against the wrong bound, so an out-of-range value slipped through. ",
    remediationProposal: "Check both bounds before accepting the score and reject anything outside the allowed range. ",
    hardeningProposal: "Add tests for the edge values on both sides of each bound and keep them in the regression suite. ",
    validationResult: result, validationResultHash: "0".repeat(64), attachments: [], references: [],
  };
  const score = calculateScore({ manifest, result, evidence });
  expect(score.bonuses.length).toBeGreaterThan(0);
  expect(score.deductions.length).toBeGreaterThan(0);
  const editOnly = calculateScore({ manifest, result: { ...result, huntCapturedAt: undefined }, evidence });
  expect(score.totalPoints - editOnly.totalPoints).toBe(28);
  const failed = calculateScore({ manifest, result: { ...result, finalDecision: "fail" }, evidence });
  expect(failed).toMatchObject({ totalPoints: 28, bonuses: [], deductions: [] });
});
