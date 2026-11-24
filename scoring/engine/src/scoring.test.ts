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
    format: "mission",
    technicalTags: [],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "validator.js" },
  };

  it.each([
    { ok: true, withEvidence: false },
    { ok: true, withEvidence: true },
    { ok: false, withEvidence: false },
  ])("keeps concepts at zero (ok=$ok, evidence=$withEvidence)", ({ ok, withEvidence }) => {
    const result = buildValidationResultFromChallengePhase({
      challengeId: manifest.id,
      aggregateValidatorId: "v1",
      ok,
      findings: [],
      executedAt: new Date(0).toISOString(),
    });
    const evidence: EvidenceBundle | undefined = withEvidence ? {
      contractVersion: CONTRACT_SCHEMA_VERSION,
      challengeId: manifest.id,
      submissionId: "sub-concept",
      participant: { profileId: "reader" },
      createdAt: result.executedAt,
      evidence: "The recorded validation and regression test both show the boundary is enforced for the workspace.",
      rootCauseExplanation: "The original join did not enforce the base directory.",
      remediationProposal: "Resolve the path and check its boundary.",
      hardeningProposal: "Keep a regression test.",
      validationResult: result,
      attachments: [{ label: "Test log", relativePath: "test.log" }],
      references: [],
      validationResultHash: "0".repeat(64),
    } : undefined;

    const score = calculateScore({ manifest: { ...manifest, format: "concept" }, result, evidence });
    expect(score).toMatchObject({
      ok, totalPoints: 0, pointsByCategory: { appsec: 0 }, deductions: [], bonuses: [],
      breakdown: { basePoints: 0, deductions: [], bonuses: [] },
    });
    expect(score.explanation.some((line) => /\bconcept\b/i.test(line))).toBe(true);
  });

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
