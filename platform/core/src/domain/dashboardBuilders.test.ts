import { describe, expect, it } from "vitest";

import type { ChallengeManifest, EvidenceBundle, Profile, ProgressState, ValidationResult } from "@appsec/contracts";
import { CONTRACT_SCHEMA_VERSION } from "@appsec/contracts";

import { buildDashboardAggregateFromData, buildDashboardCohortViewFromData } from "./dashboardBuilders";

function passResult(challengeId: string): ValidationResult {
  return {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    challengeId,
    finalDecision: "pass",
    structural: { phaseStatus: "skipped", findings: [] },
    challengeSpecific: { phaseStatus: "passed", findings: [], executedAt: new Date(0).toISOString(), validatorId: "v" },
    policy: { phaseStatus: "skipped", findings: [] },
    executableTest: { phaseStatus: "skipped", findings: [] },
    feedback: [],
    aggregateValidatorId: "v",
    executedAt: new Date(0).toISOString(),
  };
}

describe("dashboard builders", () => {
  it("computes completed and accumulated score from submissions (best per challenge)", () => {
    const m: ChallengeManifest = {
      id: "fix-path-traversal-01",
      projectId: "foundations",
      title: "t",
      category: "appsec",
      difficulty: "easy",
      severity: "critical",
      status: "published",
      format: "mission",
      technicalTags: ["secure-by-default"],
      learningObjectives: [],
      validationType: "static_analysis",
      validator: { entry: "validator.js" },
    };
    const p: ProgressState = {
      profileId: "p1",
      challengeId: m.id,
      workspacePath: "x",
      workshopStep: "validate",
      attempts: 1,
      lastValidation: passResult(m.id),
      updatedAt: new Date(0).toISOString(),
    };
    const b: EvidenceBundle = {
      contractVersion: 1,
      submissionId: "sub-1",
      challengeId: m.id,
      participant: { profileId: "p1", displayName: "A" },
      createdAt: new Date(0).toISOString(),
      evidence: "e".repeat(200),
      rootCauseExplanation: "r".repeat(200),
      remediationProposal: "m".repeat(200),
      hardeningProposal: "h".repeat(200),
      validationResult: passResult(m.id),
      attachments: [],
      references: [],
      validationResultHash: "x".repeat(64),
    };
    const out = buildDashboardAggregateFromData({
      profileId: "p1",
      projects: [{ id: "foundations", challengeIds: [m.id] }],
      manifests: [m],
      progress: [p],
      submissions: [b],
      generatedAt: new Date(0).toISOString(),
    });
    expect(out.completedChallengesCount).toBe(1);
    expect(out.completedChallengeIds).toContain(m.id);
    expect(out.accumulatedScore).toBeGreaterThan(0);
  });

  it("generates cohort view with size and ranking by totalScore", () => {
    const m: ChallengeManifest = {
      id: "fix-path-traversal-01",
      projectId: "foundations",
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
    const profiles: Profile[] = [
      { profileId: "p1", displayName: "A", updatedAt: new Date(0).toISOString() },
      { profileId: "p2", displayName: "B", updatedAt: new Date(0).toISOString() },
    ];
    const progress: ProgressState[] = [
      { profileId: "p1", challengeId: m.id, workspacePath: "x", workshopStep: "validate", attempts: 1, lastValidation: passResult(m.id), updatedAt: new Date(0).toISOString() },
      { profileId: "p2", challengeId: m.id, workspacePath: "y", workshopStep: "validate", attempts: 1, lastValidation: passResult(m.id), updatedAt: new Date(0).toISOString() },
    ];
    const submissions: EvidenceBundle[] = [
      { contractVersion: 1, submissionId: "s1", challengeId: m.id, participant: { profileId: "p1", displayName: "A" }, createdAt: new Date(0).toISOString(), evidence: "e".repeat(200), rootCauseExplanation: "r".repeat(200), remediationProposal: "m".repeat(200), hardeningProposal: "h".repeat(200), validationResult: passResult(m.id), attachments: [], references: [], validationResultHash: "x".repeat(64) },
    ];
    const cohort = buildDashboardCohortViewFromData({
      profiles,
      projects: [{ id: "foundations", challengeIds: [m.id] }],
      manifests: [m],
      progress,
      submissions,
      generatedAt: new Date(0).toISOString(),
    });
    expect(cohort.cohortSize).toBe(2);
    expect(cohort.participants.length).toBe(2);
  });

  it("sorts cohort by displayName when score ties", () => {
    const m: ChallengeManifest = {
      id: "fix-path-traversal-01",
      projectId: "foundations",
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
    const profiles: Profile[] = [
      { profileId: "p2", displayName: "Bruno", updatedAt: new Date(0).toISOString() },
      { profileId: "p1", displayName: "Ana", updatedAt: new Date(0).toISOString() },
    ];
    const progress: ProgressState[] = [
      { profileId: "p1", challengeId: m.id, workspacePath: "x", workshopStep: "validate", attempts: 1, lastValidation: passResult(m.id), updatedAt: new Date(0).toISOString() },
      { profileId: "p2", challengeId: m.id, workspacePath: "y", workshopStep: "validate", attempts: 1, lastValidation: passResult(m.id), updatedAt: new Date(0).toISOString() },
    ];
    const submissions: EvidenceBundle[] = [
      { contractVersion: 1, submissionId: "s1", challengeId: m.id, participant: { profileId: "p1", displayName: "Ana" }, createdAt: new Date(0).toISOString(), evidence: "e".repeat(200), rootCauseExplanation: "r".repeat(200), remediationProposal: "m".repeat(200), hardeningProposal: "h".repeat(200), validationResult: passResult(m.id), attachments: [], references: [], validationResultHash: "x".repeat(64) },
      { contractVersion: 1, submissionId: "s2", challengeId: m.id, participant: { profileId: "p2", displayName: "Bruno" }, createdAt: new Date(0).toISOString(), evidence: "e".repeat(200), rootCauseExplanation: "r".repeat(200), remediationProposal: "m".repeat(200), hardeningProposal: "h".repeat(200), validationResult: passResult(m.id), attachments: [], references: [], validationResultHash: "x".repeat(64) },
    ];
    const cohort = buildDashboardCohortViewFromData({
      profiles,
      projects: [{ id: "foundations", challengeIds: [m.id] }],
      manifests: [m],
      progress,
      submissions,
      generatedAt: new Date(0).toISOString(),
    });
    expect(cohort.participants.map((p) => p.displayName)).toEqual(["Ana", "Bruno"]);
  });

  it("keeps aggregations stable without profiles/manifests/progress", () => {
    const cohort = buildDashboardCohortViewFromData({
      profiles: [],
      projects: [],
      manifests: [],
      progress: [],
      submissions: [],
      generatedAt: new Date(0).toISOString(),
    });
    expect(cohort.cohortSize).toBe(0);
    expect(cohort.participants).toEqual([]);
    expect(cohort.byProject).toEqual({});
    expect(cohort.bySeverity).toEqual({});
    expect(cohort.byDifficulty).toEqual({});
    expect(cohort.byTechnicalTag).toEqual({});
  });

  it("ignores submissions for challenges missing from the catalog for score/completed", () => {
    const known: ChallengeManifest = {
      id: "fix-path-traversal-01",
      projectId: "foundations",
      title: "t",
      category: "appsec",
      difficulty: "easy",
      severity: "critical",
      status: "published",
      format: "mission",
      technicalTags: ["secure-by-default"],
      learningObjectives: [],
      validationType: "static_analysis",
      validator: { entry: "validator.js" },
    };
    const out = buildDashboardAggregateFromData({
      profileId: "p1",
      projects: [{ id: "foundations", challengeIds: [known.id] }],
      manifests: [known],
      progress: [],
      submissions: [
        {
          contractVersion: 1,
          submissionId: "ghost-1",
          challengeId: "nonexistent-challenge",
          participant: { profileId: "p1", displayName: "A" },
          createdAt: new Date(0).toISOString(),
          evidence: "e".repeat(200),
          rootCauseExplanation: "r".repeat(200),
          remediationProposal: "m".repeat(200),
          hardeningProposal: "h".repeat(200),
          validationResult: passResult("nonexistent-challenge"),
          attachments: [],
          references: [],
          validationResultHash: "x".repeat(64),
        },
      ],
      generatedAt: new Date(0).toISOString(),
    });
    expect(out.accumulatedScore).toBe(0);
    expect(out.completedChallengesCount).toBe(0);
    expect(out.completedChallengeIds).toEqual([]);
  });
});

