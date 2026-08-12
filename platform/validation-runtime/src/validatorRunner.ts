import path from "node:path";
import { z } from "zod";

import { runChallengeLabTests } from "@appsec/lab-tests-runtime";

import {
  buildValidationResultFromChallengePhase,
  emptySkippedPhase,
  SeveritySchema,
  type ChallengeManifest,
  type PhaseValidationBlock,
  type Severity,
  type ValidationFinding,
  type ValidationResult,
} from "@appsec/contracts";

const VALIDATOR_TIMEOUT_MS = 30_000;

type ValidatorModule = {
  validate: (workspacePath: string) => Promise<{
    ok: boolean;
    findings: Array<{ code: string; message: string; severity: string; evidence?: unknown }>;
    evidenceHints?: string[];
    details?: unknown;
  }> | {
    ok: boolean;
    findings: Array<{ code: string; message: string; severity: string; evidence?: unknown }>;
    evidenceHints?: string[];
    details?: unknown;
  };
};

const ValidatorFindingSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  severity: z.string().min(1),
  evidence: z.unknown().optional(),
});

const ValidatorOutputSchema = z.object({
  ok: z.boolean(),
  findings: z.array(ValidatorFindingSchema),
  evidenceHints: z.array(z.string()).optional(),
  details: z.unknown().optional(),
});

function coerceSeverity(value: unknown): Severity {
  const r = SeveritySchema.safeParse(value);
  return r.success ? r.data : "medium";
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

export async function runChallengeValidator(params: {
  workspacePath: string;
  manifest: ChallengeManifest;
  challengePackagePath: string;
}): Promise<ValidationResult> {
  const { workspacePath, manifest, challengePackagePath } = params;
  const validatorEntry = manifest.validator.entry;
  const validatorId = manifest.validator.validatorId ?? validatorEntry;
  const executedAt = new Date().toISOString();

  const validatorDir = path.resolve(challengePackagePath, "validator");
  const entryPath = path.resolve(validatorDir, validatorEntry);
  if (!entryPath.startsWith(validatorDir + path.sep) && entryPath !== validatorDir) {
    return buildValidationResultFromChallengePhase({
      challengeId: manifest.id,
      aggregateValidatorId: validatorId,
      ok: false,
      findings: [
        {
          code: "validator-path-traversal",
          message: `Validator entry "${validatorEntry}" resolves outside the validator directory.`,
          severity: "high",
        },
      ],
      executedAt,
    });
  }
  let mod: ValidatorModule;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    mod = require(entryPath);
  } catch (e: unknown) {
    return buildValidationResultFromChallengePhase({
      challengeId: manifest.id,
      aggregateValidatorId: validatorId,
      ok: false,
      findings: [
        {
          code: "validator-load-failed",
          message: e instanceof Error ? e.message : `Failed to load validator: ${entryPath}`,
          severity: "high",
        },
      ],
      executedAt,
    });
  }

  if (!mod?.validate || typeof mod.validate !== "function") {
    return buildValidationResultFromChallengePhase({
      challengeId: manifest.id,
      aggregateValidatorId: validatorId,
      ok: false,
      findings: [
        {
          code: "validator-missing-entrypoint",
          message: `Validator module missing validate(): ${entryPath}`,
          severity: "high",
        },
      ],
      executedAt,
    });
  }

  let result: z.infer<typeof ValidatorOutputSchema>;
  try {
    result = ValidatorOutputSchema.parse(
      await withTimeout(Promise.resolve(mod.validate(workspacePath)), VALIDATOR_TIMEOUT_MS, "validator execution"),
    );
  } catch (e: unknown) {
    return buildValidationResultFromChallengePhase({
      challengeId: manifest.id,
      aggregateValidatorId: validatorId,
      ok: false,
      findings: [
        {
          code: "validator-execution-failed",
          message: e instanceof Error ? e.message : "Failed to execute validator.",
          severity: "high",
        },
      ],
      executedAt,
    });
  }

  const findings: ValidationFinding[] = (result.findings ?? []).map((f) => ({
    code: String(f.code ?? "validation"),
    message: String(f.message ?? "Finding"),
    severity: coerceSeverity(f.severity),
    evidence:
      f.evidence &&
      typeof f.evidence === "object" &&
      f.evidence !== null &&
      "path" in f.evidence &&
      "digest" in f.evidence
        ? {
            path: String((f.evidence as { path: unknown }).path),
            digest: String((f.evidence as { digest: unknown }).digest),
          }
        : undefined,
  }));

  return buildValidationResultFromChallengePhase({
    challengeId: manifest.id,
    aggregateValidatorId: validatorId,
    // Guardrail: do not allow "pass" with findings.
    ok: Boolean(result.ok) && findings.length === 0,
    findings,
    evidenceHints: result.evidenceHints ?? [],
    executedAt,
    executableTest: await runLabTestPhase({ manifest, challengePackagePath, workspacePath }),
  });
}

/**
 * Runs the challenge's executable lab test, if it ships one.
 *
 * `challenge validate` used to record this phase as "skipped" unconditionally, so the
 * static validator's opinion was the whole verdict. The static validator is pattern
 * matching — for fix-path-traversal-01 it looks for `path.resolve` and a `startsWith`
 * boundary check in the source — and a workspace can satisfy the pattern while still
 * being traversable. The lab test calls the function and observes what it returns, which
 * is why the two disagreed and why the behavioural one has to be in the loop.
 *
 * 5 of the 120 published challenges ship a lab test (exactly the 5 with code to fix); for
 * the rest the runtime reports "skipped" without spawning anything, so the cost is
 * confined to the challenges that need it.
 */
async function runLabTestPhase(params: {
  manifest: ChallengeManifest;
  challengePackagePath: string;
  workspacePath: string;
}): Promise<PhaseValidationBlock> {
  const executedAt = new Date().toISOString();
  try {
    const r = await runChallengeLabTests({
      manifest: params.manifest,
      challengePackagePath: params.challengePackagePath,
      workspacePath: params.workspacePath,
    });
    if (r.kind === "skipped") return emptySkippedPhase();

    const findings: ValidationFinding[] = r.result.cases
      .filter((c) => !c.ok)
      .map((c) => ({
        code: c.id,
        message: c.message ?? `Lab test failed: ${c.title || c.id}`,
        severity: coerceSeverity(c.severity),
      }));

    return {
      phaseStatus: findings.length === 0 ? "passed" : "failed",
      validatorId: "lab-tests:package",
      findings,
      executedAt,
    };
  } catch (e: unknown) {
    // A lab test that cannot run is not evidence that the workspace is fixed.
    return {
      phaseStatus: "failed",
      validatorId: "lab-tests:package",
      findings: [
        {
          code: "lab-tests-execution-failed",
          message: e instanceof Error ? e.message : "Failed to execute lab-tests runtime.",
          severity: "high",
        },
      ],
      executedAt,
    };
  }
}
