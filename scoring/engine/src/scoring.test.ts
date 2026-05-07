import { describe, expect, it } from "vitest";

import type { ChallengeManifest, EvidenceBundle, ValidationResult } from "@appsec/contracts";
import { CONTRACT_SCHEMA_VERSION, buildValidationResultFromChallengePhase } from "@appsec/contracts";

import { calculateScore } from "./scoring";

describe("scoring-engine", () => {
  const manifest: ChallengeManifest = {
    id: "test-challenge-01",
    projectId: "proj-test",
    title: "t",
    category: "appsec",
    difficulty: "easy",
    severity: "critical",
    status: "published",
    technicalTags: [],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "validator.js" },
  };

  it("scores when finalDecision is pass", () => {
    const result: ValidationResult = buildValidationResultFromChallengePhase({
      challengeId: "test-challenge-01",
      aggregateValidatorId: "v1",
      ok: true,
      findings: [],
      executedAt: new Date(0).toISOString(),
    });
    expect(result.contractVersion).toBe(CONTRACT_SCHEMA_VERSION);

    const score = calculateScore({ manifest, result });
    expect(score.ok).toBe(true);
    expect(score.totalPoints).toBe(100);
    expect(score.pointsByCategory.appsec).toBe(100);
  });

  it("applies bonuses/deductions with evidence (explainable)", () => {
    const result: ValidationResult = buildValidationResultFromChallengePhase({
      challengeId: "test-challenge-01",
      aggregateValidatorId: "v1",
      ok: true,
      findings: [],
      executedAt: new Date(0).toISOString(),
    });
    const evidence: EvidenceBundle = {
      contractVersion: 1,
      submissionId: "sub-12345",
      challengeId: "test-challenge-01",
      participant: { profileId: "p-1", displayName: "Test" },
      createdAt: new Date(0).toISOString(),
      evidence: "Path traversal with ../ and detailed observation.".repeat(10),
      rootCauseExplanation: "The bug is path.join and the base dir allows escaping. Use resolve.".repeat(10),
      remediationProposal: "Use path.resolve and boundary with startsWith/prefix on baseDir.".repeat(8),
      hardeningProposal: "Add regression tests and policy checks for hardening.".repeat(6),
      validationResult: result,
      attachments: [],
      references: [],
      validationResultHash: "x".repeat(64),
    };
    const score = calculateScore({ manifest, result, evidence });
    expect(score.ok).toBe(true);
    expect(score.bonuses.length).toBeGreaterThan(0);
    expect(score.explanation.length).toBeGreaterThan(0);
    expect(typeof score.breakdown?.basePoints).toBe("number");
  });

  it("zero points when finalDecision is fail", () => {
    const result: ValidationResult = buildValidationResultFromChallengePhase({
      challengeId: "test-challenge-01",
      aggregateValidatorId: "v1",
      ok: false,
      findings: [
        { code: "x", message: "m", severity: "high" },
      ],
      executedAt: new Date(0).toISOString(),
    });
    const score = calculateScore({ manifest, result });
    expect(score.ok).toBe(false);
    expect(score.totalPoints).toBe(0);
  });
});
