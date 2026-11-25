import crypto from "node:crypto";
import path from "node:path";
import { z } from "zod";

import {
  CONTRACT_SCHEMA_VERSION,
  EvidenceBundleSchema,
  emptySkippedPhase,
  isAuthoredEvidenceField,
  PhaseValidationBlockSchema,
  type ChallengeManifest,
  type EvidenceBundle,
  type FeedbackItem,
  type PhaseValidationBlock,
  type ValidationFinding,
  type ValidationResult,
  ValidationResultSchema,
} from "@appsec/contracts";

import { runPolicyPack } from "@appsec/policy-runtime";
import { runChallengeLabTests } from "@appsec/lab-tests-runtime";

type PhaseName = "structural" | "challenge_specific" | "policy" | "executable_test";
const PHASE_TIMEOUT_MS = 30_000;

export type SubmissionValidationContext = {
  manifest: ChallengeManifest;
  bundle: EvidenceBundle;
  /** Optional: local challenge workspace (for policies and lab tests). */
  workspacePath?: string;
  /** Path to the challenge package (for pluggable validators/tests). */
  challengePackagePath: string;
  /** Directory of policies (JSON) to apply (optional). */
  policyPackDir?: string;
};

export type SubmissionPhaseResult = {
  phaseStatus: "passed" | "failed" | "skipped";
  validatorId: string;
  findings: ValidationFinding[];
  executedAt?: string;
  feedback?: FeedbackItem[];
};

function nowIso(): string {
  return new Date().toISOString();
}

/**
 * Must stay byte-for-byte identical to the copy in
 * platform/core/src/infrastructure/crypto/hash.ts: this one backs the structural layer,
 * that one backs submitEvidence, and a bundle only verifies if the two agree. Both used
 * `localeCompare`, whose ordering depends on the host locale and the Node ICU build; a
 * hash the contract calls deterministic cannot rest on that.
 */
function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const items = keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`);
  return `{${items.join(",")}}`;
}

function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

function hashJsonDeterministic(value: unknown): string {
  return sha256Hex(stableStringify(value));
}

function toBlock(r: SubmissionPhaseResult): PhaseValidationBlock {
  if (r.phaseStatus === "skipped") return emptySkippedPhase();
  return PhaseValidationBlockSchema.parse({
    phaseStatus: r.phaseStatus,
    validatorId: r.validatorId,
    findings: r.findings,
    executedAt: r.executedAt ?? nowIso(),
  });
}

function findingsToFeedback(findings: ValidationFinding[], phase: PhaseName): FeedbackItem[] {
  return findings.map((f) => ({
    code: f.code,
    message: f.message,
    severity: f.severity,
    phase,
    evidence: f.evidence,
  }));
}

function failFinding(code: string, message: string, severity: ValidationFinding["severity"]): ValidationFinding {
  return { code, message, severity };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function structuralValidateEvidenceBundle(raw: unknown): Promise<SubmissionPhaseResult> {
  const executedAt = nowIso();
  const r = EvidenceBundleSchema.safeParse(raw);
  if (!r.success) {
    const findings: ValidationFinding[] = r.error.issues.slice(0, 50).map((i) =>
      failFinding("schema-invalid", `${i.path.join(".") || "(root)"}: ${i.message}`, "high"),
    );
    return {
      phaseStatus: "failed",
      validatorId: "structural:zod-evidence-bundle",
      findings,
      executedAt,
      feedback: findingsToFeedback(findings, "structural"),
    };
  }
  const bundle = r.data;
  const expected = hashJsonDeterministic(bundle.validationResult);
  if (expected !== bundle.validationResultHash) {
    const findings: ValidationFinding[] = [
      failFinding(
        "validationResultHash-invalid",
        "validationResultHash does not match the deterministic hash of validationResult.",
        "high",
      ),
    ];
    return {
      phaseStatus: "failed",
      validatorId: "structural:zod-evidence-bundle",
      findings,
      executedAt,
      feedback: findingsToFeedback(findings, "structural"),
    };
  }
  return { phaseStatus: "passed", validatorId: "structural:zod-evidence-bundle", findings: [], executedAt };
}

type ChallengeSubmissionValidatorModule = {
  validateSubmission?: (params: { bundle: EvidenceBundle; manifest: ChallengeManifest; workspacePath?: string }) => Promise<{
    ok: boolean;
    findings: Array<{ code: string; message: string; severity: string }>;
    evidenceHints?: string[];
  }> | {
    ok: boolean;
    findings: Array<{ code: string; message: string; severity: string }>;
    evidenceHints?: string[];
  };
};

const SubmissionValidatorFindingSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  severity: z.string().min(1),
});

const SubmissionValidatorOutputSchema = z.object({
  ok: z.boolean(),
  findings: z.array(SubmissionValidatorFindingSchema),
  evidenceHints: z.array(z.string()).optional(),
});

function genericChallengeSpecificChecks(ctx: SubmissionValidationContext): SubmissionPhaseResult {
  const executedAt = nowIso();
  const findings: ValidationFinding[] = [];

  if (ctx.bundle.challengeId !== ctx.manifest.id) {
    findings.push(failFinding("challenge-id-mismatch", "bundle.challengeId does not match the manifest.", "high"));
  }
  if (ctx.bundle.validationResult.finalDecision !== "pass") {
    findings.push(
      failFinding(
        "validation-not-pass",
        "The submission references a validationResult that is not in 'pass'. Complete the challenge and validate again.",
        "high",
      ),
    );
  }

  // At least 80 characters of the participant's own text; the template sentence does not count.
  const own = " (at least 80 characters of your own text; the template sentence does not count).";
  if (!isAuthoredEvidenceField("evidence", ctx.bundle.evidence)) findings.push(failFinding("evidence-too-short", `Evidence too short${own}`, "medium"));
  if (!isAuthoredEvidenceField("rootCauseExplanation", ctx.bundle.rootCauseExplanation)) findings.push(failFinding("root-cause-too-short", `Root cause too short${own}`, "medium"));
  if (!isAuthoredEvidenceField("remediationProposal", ctx.bundle.remediationProposal)) findings.push(failFinding("remediation-too-short", `Remediation too short${own}`, "medium"));
  if (!isAuthoredEvidenceField("hardeningProposal", ctx.bundle.hardeningProposal)) findings.push(failFinding("hardening-too-short", `Hardening too short${own}`, "medium"));

  const ok = findings.length === 0;
  return {
    phaseStatus: ok ? "passed" : "failed",
    validatorId: "challenge-specific:generic",
    findings,
    executedAt,
    feedback: ok ? [] : findingsToFeedback(findings, "challenge_specific"),
  };
}

/**
 * The generic checks always decide this phase. A package's own `submissionValidator.js`
 * used to replace them, and every package's validator was a keyword match (`hasAny`), so a
 * bundle could pass with one listed word and no real text. Its findings are now advice:
 * they come back as low-severity feedback and never fail the phase. A package validator
 * that cannot run still fails the phase, because that is a defect in the package.
 */
export async function runChallengeSpecificSubmissionValidation(ctx: SubmissionValidationContext): Promise<SubmissionPhaseResult> {
  const generic = genericChallengeSpecificChecks(ctx);
  const entry = path.join(ctx.challengePackagePath, "validator", "submissionValidator.js");
  let mod: ChallengeSubmissionValidatorModule | null = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    mod = require(entry) as ChallengeSubmissionValidatorModule;
  } catch {
    mod = null;
  }

  if (!mod?.validateSubmission) {
    return generic;
  }

  let result: z.infer<typeof SubmissionValidatorOutputSchema>;
  try {
    result = SubmissionValidatorOutputSchema.parse(
      await withTimeout(
        Promise.resolve(mod.validateSubmission({ bundle: ctx.bundle, manifest: ctx.manifest, workspacePath: ctx.workspacePath })),
        PHASE_TIMEOUT_MS,
        "challenge-specific submission validator",
      ),
    );
  } catch (e: unknown) {
    const findings = [
      ...generic.findings,
      failFinding(
        "challenge-specific-execution-failed",
        e instanceof Error ? e.message : "Failed to execute submission validator.",
        "high",
      ),
    ];
    return {
      phaseStatus: "failed",
      validatorId: "challenge-specific:generic+package",
      findings,
      executedAt: generic.executedAt,
      feedback: findingsToFeedback(findings, "challenge_specific"),
    };
  }

  const advice: FeedbackItem[] = [
    ...(result.findings ?? []).map((f) => ({
      code: String(f.code ?? "challenge"),
      message: String(f.message ?? "Finding"),
      severity: "low" as const,
      phase: "challenge_specific" as const,
    })),
    ...(result.evidenceHints ?? []).map((h, i) => ({
      code: `hint-${i}`,
      message: String(h),
      severity: "low" as const,
      phase: "challenge_specific" as const,
    })),
  ];
  return {
    ...generic,
    validatorId: "challenge-specific:generic+package",
    feedback: [...(generic.feedback ?? []), ...advice],
  };
}

export async function runPolicyValidation(ctx: SubmissionValidationContext): Promise<SubmissionPhaseResult> {
  if (!ctx.workspacePath || !ctx.policyPackDir) {
    return { phaseStatus: "skipped", validatorId: "policy:skipped", findings: [] };
  }
  const executedAt = nowIso();
  let result: Awaited<ReturnType<typeof runPolicyPack>>;
  try {
    result = await withTimeout(
      runPolicyPack({ packDir: ctx.policyPackDir, workspacePath: ctx.workspacePath }),
      PHASE_TIMEOUT_MS,
      "policy validation",
    );
  } catch (e: unknown) {
    const findings = [
      failFinding("policy-execution-failed", e instanceof Error ? e.message : "Failed to execute policy runtime.", "high"),
    ];
    return {
      phaseStatus: "failed",
      validatorId: "policy:pack",
      findings,
      executedAt,
      feedback: findingsToFeedback(findings, "policy"),
    };
  }
  const findings: ValidationFinding[] = result.findings.map((f) => {
    const suffix = f.filePath ? ` (${f.filePath})` : "";
    return failFinding(`policy:${f.ruleId}`, `${f.message}${suffix}`, f.severity);
  });
  const ok = result.ok;
  return {
    phaseStatus: ok ? "passed" : "failed",
    validatorId: "policy:pack",
    findings,
    executedAt,
    feedback: findingsToFeedback(findings, "policy"),
  };
}

export async function runExecutableLabTests(ctx: SubmissionValidationContext): Promise<SubmissionPhaseResult> {
  if (!ctx.workspacePath) return { phaseStatus: "skipped", validatorId: "lab-tests:skipped", findings: [] };

  const executedAt = nowIso();
  let r: Awaited<ReturnType<typeof runChallengeLabTests>>;
  try {
    r = await withTimeout(
      runChallengeLabTests({
        manifest: ctx.manifest,
        challengePackagePath: ctx.challengePackagePath,
        workspacePath: ctx.workspacePath,
        bundle: ctx.bundle,
      }),
      PHASE_TIMEOUT_MS,
      "executable lab tests",
    );
  } catch (e: unknown) {
    const findings = [
      failFinding("lab-tests-execution-failed", e instanceof Error ? e.message : "Failed to execute lab-tests runtime.", "high"),
    ];
    return {
      phaseStatus: "failed",
      validatorId: "lab-tests:package",
      findings,
      executedAt,
      feedback: findingsToFeedback(findings, "executable_test"),
    };
  }
  if (r.kind === "skipped") return { phaseStatus: "skipped", validatorId: "lab-tests:skipped", findings: [] };

  const findings: ValidationFinding[] = r.result.cases
    .filter((c) => !c.ok)
    .map((c) => ({
      code: `lab:${c.id}`,
      message: c.message ?? c.title,
      severity: c.severity,
    }));
  const ok = r.result.ok && findings.length === 0;
  return {
    phaseStatus: ok ? "passed" : "failed",
    validatorId: "lab-tests:package",
    findings,
    executedAt,
    feedback: findingsToFeedback(findings, "executable_test"),
  };
}

export async function validateSubmissionAllLayers(params: {
  rawBundle: unknown;
  manifest: ChallengeManifest;
  challengePackagePath: string;
  workspacePath?: string;
  policyPackDir?: string;
  aggregateValidatorId?: string;
}): Promise<ValidationResult> {
  const executedAt = nowIso();
  const aggregateValidatorId = params.aggregateValidatorId ?? "submission-validator:v1";

  // Structural
  const structural = await structuralValidateEvidenceBundle(params.rawBundle);
  const structuralBlock = toBlock(structural);

  // If structural failed, do not proceed (deterministic fail-fast).
  if (structural.phaseStatus === "failed") {
    const out: ValidationResult = {
      contractVersion: CONTRACT_SCHEMA_VERSION,
      challengeId: params.manifest.id,
      finalDecision: "fail",
      structural: structuralBlock,
      challengeSpecific: emptySkippedPhase(),
      policy: emptySkippedPhase(),
      executableTest: emptySkippedPhase(),
      feedback: structural.feedback ?? [],
      aggregateValidatorId,
      executedAt,
    };
    return ValidationResultSchema.parse(out);
  }

  // From here on, the bundle is valid.
  const bundle = EvidenceBundleSchema.parse(params.rawBundle);
  const ctx: SubmissionValidationContext = {
    manifest: params.manifest,
    bundle,
    workspacePath: params.workspacePath,
    challengePackagePath: params.challengePackagePath,
    policyPackDir: params.policyPackDir,
  };

  const challengeSpecific = await runChallengeSpecificSubmissionValidation(ctx);
  const policy = await runPolicyValidation(ctx);
  const lab = await runExecutableLabTests(ctx);

  const blocks = {
    structural: structuralBlock,
    challengeSpecific: toBlock(challengeSpecific),
    policy: toBlock(policy),
    executableTest: toBlock(lab),
  };

  const anyFailed =
    blocks.structural.phaseStatus === "failed" ||
    blocks.challengeSpecific.phaseStatus === "failed" ||
    blocks.policy.phaseStatus === "failed" ||
    blocks.executableTest.phaseStatus === "failed";

  const feedback: FeedbackItem[] = [
    ...(structural.feedback ?? []),
    ...(challengeSpecific.feedback ?? []),
    ...(policy.feedback ?? []),
    ...(lab.feedback ?? []),
  ];

  const out: ValidationResult = {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    challengeId: params.manifest.id,
    finalDecision: anyFailed ? "fail" : "pass",
    structural: blocks.structural,
    challengeSpecific: blocks.challengeSpecific,
    policy: blocks.policy,
    executableTest: blocks.executableTest,
    feedback,
    aggregateValidatorId,
    executedAt,
  };
  return ValidationResultSchema.parse(out);
}

