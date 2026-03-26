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

  it("pontua quando finalDecision é pass", () => {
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

  it("aplica bónus/deduções com evidence (explicável)", () => {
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
      evidence: "Path traversal com ../ e observação detalhada.".repeat(10),
      rootCauseExplanation: "O bug é o path.join e o base dir permite escapar. Use resolve.".repeat(10),
      remediationProposal: "Usar path.resolve e boundary com startsWith/prefix no baseDir.".repeat(8),
      hardeningProposal: "Adicionar testes de regressão e policy checks para hardening.".repeat(6),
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

  it("zero pontos quando finalDecision é fail", () => {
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
