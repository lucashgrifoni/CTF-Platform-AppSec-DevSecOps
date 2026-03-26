import path from "node:path";
import { z } from "zod";

import {
  buildValidationResultFromChallengePhase,
  SeveritySchema,
  type ChallengeManifest,
  type Severity,
  type ValidationFinding,
  type ValidationResult,
} from "@appsec/contracts";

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

export async function runChallengeValidator(params: {
  workspacePath: string;
  manifest: ChallengeManifest;
  challengePackagePath: string;
}): Promise<ValidationResult> {
  const { workspacePath, manifest, challengePackagePath } = params;
  const validatorEntry = manifest.validator.entry;
  const validatorId = manifest.validator.validatorId ?? validatorEntry;

  const entryPath = path.join(challengePackagePath, "validator", validatorEntry);
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod: ValidatorModule = require(entryPath);

  if (!mod?.validate || typeof mod.validate !== "function") {
    throw new Error(`Validator module missing validate(): ${entryPath}`);
  }

  const result = ValidatorOutputSchema.parse(await mod.validate(workspacePath));
  const executedAt = new Date().toISOString();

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
    // Guardrail: não permitir "pass" com findings.
    ok: Boolean(result.ok) && findings.length === 0,
    findings,
    evidenceHints: result.evidenceHints ?? [],
    executedAt,
  });
}
