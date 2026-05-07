import { describe, expect, it } from "vitest";

import {
  ChallengeIdSchema,
  checkMasterMatrixIntegrity,
  EvidenceBundleSchema,
  validateEvidenceBundle,
  buildValidationResultFromChallengePhase,
  CONTRACT_SCHEMA_VERSION,
  LabTargetManifestSchema,
} from "./index";

describe("@appsec/contracts", () => {
  it("LabTargetManifestSchema accepts minimal valid manifest", () => {
    const r = LabTargetManifestSchema.safeParse({
      schemaVersion: CONTRACT_SCHEMA_VERSION,
      id: "path-traversal-lab-v1",
      title: "Lab",
      linkedChallengeIds: ["fix-path-traversal-01"],
    });
    expect(r.success).toBe(true);
  });

  it("LabTargetManifestSchema rejects invalid id", () => {
    const r = LabTargetManifestSchema.safeParse({
      id: "BadId",
      title: "Lab",
      linkedChallengeIds: [],
    });
    expect(r.success).toBe(false);
  });

  it("ChallengeIdSchema rejects malformed IDs", () => {
    expect(ChallengeIdSchema.safeParse("bad").success).toBe(false);
    expect(ChallengeIdSchema.safeParse("noLeadingNumber-01").success).toBe(false);
    expect(ChallengeIdSchema.safeParse("valid-id-01").success).toBe(true);
  });

  it("checkMasterMatrixIntegrity fails with duplicate id", () => {
    const raw = {
      schemaVersion: CONTRACT_SCHEMA_VERSION,
      version: 1,
      projects: [
        {
          id: "p-one",
          title: "P1",
          challengeIds: ["c-one-01", "c-one-02"],
        },
      ],
      challenges: [
        {
          id: "c-one-01",
          projectId: "p-one",
          title: "A",
          category: "appsec",
          difficulty: "easy",
          severity: "low",
          validator: { entry: "v.js" },
        },
        {
          id: "c-one-01",
          projectId: "p-one",
          title: "Dup",
          category: "appsec",
          difficulty: "easy",
          severity: "low",
          validator: { entry: "v.js" },
        },
        {
          id: "c-one-02",
          projectId: "p-one",
          title: "B",
          category: "appsec",
          difficulty: "easy",
          severity: "low",
          validator: { entry: "v.js" },
        },
      ],
    };
    const r = checkMasterMatrixIntegrity(raw);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.some((e) => e.includes("duplicate"))).toBe(true);
  });

  it("validateEvidenceBundle requires attachment with path or reference", () => {
    const vr = buildValidationResultFromChallengePhase({
      challengeId: "c-one-01",
      aggregateValidatorId: "v",
      ok: true,
      findings: [],
      executedAt: new Date(0).toISOString(),
    });
    const base = {
      contractVersion: CONTRACT_SCHEMA_VERSION,
      submissionId: "sub-12345",
      challengeId: "c-one-01",
      participant: { profileId: "p1" },
      createdAt: new Date(0).toISOString(),
      evidence: "text",
      rootCauseExplanation: "rc",
      remediationProposal: "rem",
      hardeningProposal: "hard",
      validationResult: vr,
      attachments: [{ label: "x" }],
      validationResultHash: "a".repeat(32),
    };
    expect(validateEvidenceBundle(base).success).toBe(false);
    const good = { ...base, attachments: [{ label: "x", reference: "docs/local.md" }] };
    const parsed = EvidenceBundleSchema.safeParse(good);
    expect(parsed.success).toBe(true);
  });
});
