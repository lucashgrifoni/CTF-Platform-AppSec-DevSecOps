import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema } from "./ids";
import { FinalDecisionSchema } from "./enums";
import { FeedbackItemSchema } from "./findings";
import { PhaseValidationBlockSchema, emptySkippedPhase, type PhaseValidationBlock } from "./phase-validation";
import type { ValidationFinding } from "./findings";

export const ValidationResultSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  challengeId: ChallengeIdSchema,
  finalDecision: FinalDecisionSchema,
  structural: PhaseValidationBlockSchema,
  challengeSpecific: PhaseValidationBlockSchema,
  policy: PhaseValidationBlockSchema,
  executableTest: PhaseValidationBlockSchema,
  feedback: z.array(FeedbackItemSchema).default([]),
  aggregateValidatorId: z.string().min(1).max(120),
  executedAt: z.string().min(1),
});

export type ValidationResult = z.infer<typeof ValidationResultSchema>;

export function isValidationSuccess(result: ValidationResult): boolean {
  return result.finalDecision === "pass";
}

function findingsToFeedback(
  findings: ValidationFinding[],
  phase: "structural" | "challenge_specific" | "policy" | "executable_test",
): z.infer<typeof FeedbackItemSchema>[] {
  return findings.map((f) => ({
    code: f.code,
    message: f.message,
    severity: f.severity,
    phase,
    evidence: f.evidence,
  }));
}

/** Constrói um resultado completo quando só a fase challenge-specific corre (runtime actual). */
export function buildValidationResultFromChallengePhase(params: {
  challengeId: string;
  aggregateValidatorId: string;
  ok: boolean;
  findings: ValidationFinding[];
  evidenceHints?: string[];
  executedAt: string;
}): ValidationResult {
  const challengeBlock: PhaseValidationBlock = {
    phaseStatus: params.ok ? "passed" : "failed",
    validatorId: params.aggregateValidatorId,
    findings: params.findings,
    executedAt: params.executedAt,
  };

  const feedback = [
    ...findingsToFeedback(params.findings, "challenge_specific"),
    ...(params.evidenceHints ?? []).map((hint, i) => ({
      code: `hint-${i}`,
      message: hint,
      severity: "low" as const,
      phase: "challenge_specific" as const,
    })),
  ];

  return {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    challengeId: params.challengeId,
    finalDecision: params.ok ? "pass" : "fail",
    structural: emptySkippedPhase(),
    challengeSpecific: challengeBlock,
    policy: emptySkippedPhase(),
    executableTest: emptySkippedPhase(),
    feedback,
    aggregateValidatorId: params.aggregateValidatorId,
    executedAt: params.executedAt,
  };
}
