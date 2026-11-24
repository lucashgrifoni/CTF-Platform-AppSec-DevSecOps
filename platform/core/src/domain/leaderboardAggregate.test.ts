import { describe, expect, it } from "vitest";

import type { ChallengeManifest, EvidenceBundle, ValidationResult } from "@appsec/contracts";
import { CONTRACT_SCHEMA_VERSION } from "@appsec/contracts";

import { buildLeaderboardViewFromSubmissions } from "./leaderboardAggregate";

function manifest(id: string, projectId: string, severity: ChallengeManifest["severity"], difficulty: ChallengeManifest["difficulty"], tags: string[]): ChallengeManifest {
  return {
    id,
    projectId,
    title: id,
    category: "appsec",
    difficulty,
    severity,
    status: "published",
    format: "mission",
    technicalTags: tags,
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "validator.js" },
  };
}

function passResult(challengeId: string): ValidationResult {
  return {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    challengeId,
    finalDecision: "pass",
    structural: { phaseStatus: "skipped", findings: [] },
    challengeSpecific: { phaseStatus: "passed", findings: [], executedAt: "t", validatorId: "v" },
    policy: { phaseStatus: "skipped", findings: [] },
    executableTest: { phaseStatus: "skipped", findings: [] },
    feedback: [],
    aggregateValidatorId: "v",
    executedAt: "t",
  };
}

function bundle(params: { profileId: string; displayName: string; challengeId: string; pointsHint: number; createdAt: string }): EvidenceBundle {
  const vr = passResult(params.challengeId);
  return {
    contractVersion: 1,
    submissionId: `sub-${params.profileId}-${params.challengeId}-${params.pointsHint}`,
    challengeId: params.challengeId,
    participant: { profileId: params.profileId, displayName: params.displayName },
    createdAt: params.createdAt,
    evidence: "x".repeat(200),
    rootCauseExplanation: "x".repeat(200),
    remediationProposal: "x".repeat(200),
    hardeningProposal: "x".repeat(200),
    validationResult: vr,
    attachments: [],
    references: [],
    validationResultHash: "a".repeat(64),
  };
}

describe("leaderboard aggregation", () => {
  it("aggregates per participant and uses best score per challenge", () => {
    const m1 = manifest("chal-01", "p1", "high", "easy", ["t1"]);
    const m2 = manifest("chal-02", "p1", "low", "easy", ["t2"]);
    const subs = [
      { bundle: bundle({ profileId: "u1", displayName: "A", challengeId: "chal-01", pointsHint: 1, createdAt: "2026-01-01T00:00:00.000Z" }) },
      { bundle: bundle({ profileId: "u1", displayName: "A", challengeId: "chal-01", pointsHint: 2, createdAt: "2026-01-02T00:00:00.000Z" }) },
      { bundle: bundle({ profileId: "u2", displayName: "B", challengeId: "chal-02", pointsHint: 1, createdAt: "2026-01-03T00:00:00.000Z" }) },
    ];
    const view = buildLeaderboardViewFromSubmissions({ submissions: subs, manifests: [m1, m2], catalogVersion: 1 });
    expect(view.entries.length).toBe(2);
    expect(view.entries[0].totalScore).toBeGreaterThanOrEqual(view.entries[1].totalScore);
    // u1 has 2 submissions but 1 completed challenge
    const u1 = view.entries.find((e) => e.profileId === "u1")!;
    expect(u1.submissionsCount).toBe(2);
    expect(u1.completedChallenges.length).toBe(1);
  });

  it("reports the newest submission as the timestamp the data is current through", () => {
    const m1 = manifest("chal-01", "p1", "high", "easy", ["t1"]);
    const subs = [
      { bundle: bundle({ profileId: "u1", displayName: "A", challengeId: "chal-01", pointsHint: 1, createdAt: "2026-01-01T00:00:00.000Z" }) },
      { bundle: bundle({ profileId: "u1", displayName: "A", challengeId: "chal-01", pointsHint: 2, createdAt: "2026-03-09T00:00:00.000Z" }) },
    ];
    const view = buildLeaderboardViewFromSubmissions({ submissions: subs, manifests: [m1], catalogVersion: 1 });
    expect(view.generatedAt).toBe("2026-03-09T00:00:00.000Z");
  });

  /**
   * Regression: the timestamp was seeded with the epoch and returned unchanged when
   * there was nothing to compare against, so `ctf leaderboard show` on a freshly
   * bootstrapped state greeted the user with "1970-01-01T00:00:00.000Z".
   */
  it("does not show the epoch sentinel when there are no submissions", () => {
    const before = Date.now();
    const view = buildLeaderboardViewFromSubmissions({ submissions: [], manifests: [], catalogVersion: 1 });

    expect(view.entries).toEqual([]);
    expect(view.generatedAt).not.toBe("1970-01-01T00:00:00.000Z");

    const generated = Date.parse(view.generatedAt);
    expect(Number.isNaN(generated)).toBe(false);
    expect(generated).toBeGreaterThanOrEqual(before);
    expect(generated).toBeLessThanOrEqual(Date.now());
  });
});

