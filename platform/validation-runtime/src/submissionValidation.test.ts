import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CONTRACT_SCHEMA_VERSION, type ChallengeManifest, type ValidationResult } from "@appsec/contracts";

import { validateSubmissionAllLayers } from "./submissionValidation";

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort((a, b) => a.localeCompare(b));
  const items = keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`);
  return `{${items.join(",")}}`;
}

function hashJsonDeterministic(value: unknown): string {
  return crypto.createHash("sha256").update(stableStringify(value), "utf8").digest("hex");
}

function manifestForFixture(): ChallengeManifest {
  return {
    id: "fix-path-traversal-01",
    projectId: "foundations",
    title: "Fixture",
    category: "appsec",
    difficulty: "easy",
    severity: "high",
    status: "published",
    format: "mission",
    technicalTags: ["secure-by-default"],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "validator.js", validatorId: "fixture" },
  };
}

function minimalPassResult(challengeId: string): ValidationResult {
  return {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    challengeId,
    finalDecision: "pass",
    structural: { phaseStatus: "skipped", findings: [] },
    challengeSpecific: { phaseStatus: "passed", findings: [], executedAt: new Date().toISOString(), validatorId: "fixture" },
    policy: { phaseStatus: "skipped", findings: [] },
    executableTest: { phaseStatus: "skipped", findings: [] },
    feedback: [],
    aggregateValidatorId: "fixture",
    executedAt: new Date().toISOString(),
  };
}

describe("submission validation (layered)", () => {
  it("fails structurally when bundle does not match schema", async () => {
    const manifest = manifestForFixture();
    const out = await validateSubmissionAllLayers({
      rawBundle: { nope: true },
      manifest,
      challengePackagePath: path.join(process.cwd(), "projects", "challenges", manifest.id),
    });
    expect(out.finalDecision).toBe("fail");
    expect(out.structural.phaseStatus).toBe("failed");
    expect(out.challengeSpecific.phaseStatus).toBe("skipped");
  });

  it("fails structurally when validationResultHash is incorrect", async () => {
    const manifest = manifestForFixture();
    const validationResult = minimalPassResult(manifest.id);
    const rawBundle = {
      contractVersion: 1,
      submissionId: "sub-12345",
      challengeId: manifest.id,
      participant: { profileId: "p-test", displayName: "Test" },
      createdAt: new Date().toISOString(),
      evidence: "e".repeat(200),
      rootCauseExplanation: "r".repeat(200),
      remediationProposal: "m".repeat(200),
      hardeningProposal: "h".repeat(200),
      validationResult,
      attachments: [],
      references: [],
      validationResultHash: "deadbeef",
    };
    const out = await validateSubmissionAllLayers({
      rawBundle,
      manifest,
      challengePackagePath: path.join(process.cwd(), "projects", "challenges", manifest.id),
    });
    expect(out.finalDecision).toBe("fail");
    expect(out.structural.phaseStatus).toBe("failed");
  });

  it("uses submissionValidator.js from the package when it exists", async () => {
    const manifest = manifestForFixture();
    const validationResult = minimalPassResult(manifest.id);
    const rawBundle = {
      contractVersion: 1,
      submissionId: "sub-12345",
      challengeId: manifest.id,
      participant: { profileId: "p-test", displayName: "Test" },
      createdAt: new Date().toISOString(),
      evidence: "Path traversal with ../ in userPath. Reproduced and observed the baseDir escape.".repeat(2),
      rootCauseExplanation: "path.join(baseDir, userPath) allows escaping the base directory if userPath includes ../.".repeat(2),
      remediationProposal: "Use path.resolve and validate boundary (startsWith(baseDir)) before accepting the path.".repeat(2),
      hardeningProposal: "Add anti-regression tests and a boundary check with startsWith.".repeat(2),
      validationResult,
      attachments: [],
      references: [],
      validationResultHash: hashJsonDeterministic(validationResult),
    };
    const out = await validateSubmissionAllLayers({
      rawBundle,
      manifest,
      challengePackagePath: path.join(process.cwd(), "projects", "challenges", manifest.id),
    });
    expect(out.structural.phaseStatus).toBe("passed");
    expect(out.challengeSpecific.validatorId).toContain("challenge-specific");
  });

  it("fails explicitly when submissionValidator returns invalid shape", async () => {
    const manifest = manifestForFixture();
    const tempChallenge = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-sub-val-"));
    await fs.mkdir(path.join(tempChallenge, "validator"), { recursive: true });
    await fs.writeFile(
      path.join(tempChallenge, "validator", "submissionValidator.js"),
      `module.exports.validateSubmission = async () => ({ ok: "yes", findings: "bad-shape" });`,
      "utf8",
    );
    const validationResult = minimalPassResult(manifest.id);
    const rawBundle = {
      contractVersion: 1,
      submissionId: "sub-12345",
      challengeId: manifest.id,
      participant: { profileId: "p-test", displayName: "Test" },
      createdAt: new Date().toISOString(),
      evidence: "Minimal evidence",
      rootCauseExplanation: "Minimal cause",
      remediationProposal: "Minimal remediation",
      hardeningProposal: "Minimal hardening",
      validationResult,
      attachments: [],
      references: [],
      validationResultHash: hashJsonDeterministic(validationResult),
    };
    const out = await validateSubmissionAllLayers({
      rawBundle,
      manifest,
      challengePackagePath: tempChallenge,
    });
    expect(out.finalDecision).toBe("fail");
    expect(out.challengeSpecific.phaseStatus).toBe("failed");
    expect(out.challengeSpecific.findings.some((f) => f.code === "challenge-specific-execution-failed")).toBe(true);
    await fs.rm(tempChallenge, { recursive: true, force: true }).catch(() => undefined);
  });
});

