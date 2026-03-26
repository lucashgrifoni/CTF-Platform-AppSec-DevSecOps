import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema } from "./ids";

export const ScoreCompletenessSchema = z.object({
  evidenceNarrative: z.boolean(),
  rootCause: z.boolean(),
  remediation: z.boolean(),
  hardening: z.boolean(),
  attachmentsPresent: z.boolean(),
});

export const ScoreDeductionSchema = z.object({
  code: z.string().min(1).max(64),
  reason: z.string().min(1).max(500),
  /** Pontos deduzidos (tipicamente ≤ 0). */
  points: z.number().max(0),
});

export const ScoreBonusSchema = z.object({
  code: z.string().min(1).max(64),
  reason: z.string().min(1).max(500),
  /** Pontos adicionados (≥ 0). */
  points: z.number().min(0),
});

export const ScoreBreakdownSchema = z.object({
  basePoints: z.number(),
  bonuses: z.array(ScoreBonusSchema).default([]),
  deductions: z.array(ScoreDeductionSchema).default([]),
});

export const ScoreResultSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  challengeId: ChallengeIdSchema,
  ok: z.boolean(),
  totalPoints: z.number(),
  pointsByCategory: z.record(z.string().min(1).max(64), z.number()).default({}),
  deductions: z.array(ScoreDeductionSchema).default([]),
  bonuses: z.array(ScoreBonusSchema).default([]),
  breakdown: ScoreBreakdownSchema.optional(),
  explanation: z.array(z.string().min(1).max(500)).default([]),
  completeness: ScoreCompletenessSchema,
});

export type ScoreResult = z.infer<typeof ScoreResultSchema>;
