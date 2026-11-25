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
  /** Capture at validation time keeps local score previews reproducible after reset. */
  operationSolvedStages: z.number().int().min(0).max(12).optional(),
  huntCapturedAt: z.string().datetime().optional(),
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

/**
 * Builds a complete result from the challenge-specific phase, optionally including the
 * executable lab-test phase.
 *
 * `executableTest` used to be hard-coded to "skipped" here, which meant `ctf challenge
 * validate` — the step QUICKSTART.md documents before `submit` — recorded a pass without
 * the behavioural check ever running. On fix-path-traversal-01 that certified a workspace
 * whose `resolvePath("/srv/data","../../etc/passwd")` still returned `C:\etc\passwd`:
 * `validate` said pass and paid 70 points while the platform's own lab test said
 * `1/1 failed` and `validate-full` said `finalDecision=fail`. Two graders disagreeing
 * about one workspace, with the paying one blind.
 *
 * Passing the block in keeps the verdict honest: a failed lab test fails the result.
 */
export function buildValidationResultFromChallengePhase(params: {
  challengeId: string;
  aggregateValidatorId: string;
  ok: boolean;
  findings: ValidationFinding[];
  evidenceHints?: string[];
  executedAt: string;
  executableTest?: PhaseValidationBlock;
}): ValidationResult {
  const challengeBlock: PhaseValidationBlock = {
    phaseStatus: params.ok ? "passed" : "failed",
    validatorId: params.aggregateValidatorId,
    findings: params.findings,
    executedAt: params.executedAt,
  };

  const executableTest = params.executableTest ?? emptySkippedPhase();

  const feedback = [
    ...findingsToFeedback(params.findings, "challenge_specific"),
    ...findingsToFeedback(executableTest.findings ?? [], "executable_test"),
    ...(params.evidenceHints ?? []).map((hint, i) => ({
      code: `hint-${i}`,
      message: hint,
      severity: "low" as const,
      phase: "challenge_specific" as const,
    })),
  ];

  // A skipped lab test cannot fail the result; a failed one must.
  const passed = params.ok && executableTest.phaseStatus !== "failed";

  return {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    challengeId: params.challengeId,
    finalDecision: passed ? "pass" : "fail",
    structural: emptySkippedPhase(),
    challengeSpecific: challengeBlock,
    policy: emptySkippedPhase(),
    executableTest,
    feedback,
    aggregateValidatorId: params.aggregateValidatorId,
    executedAt: params.executedAt,
  };
}
