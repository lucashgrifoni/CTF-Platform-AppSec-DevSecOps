import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema } from "./ids";
import { SeveritySchema } from "./enums";

export const LabTestCaseSchema = z.object({
  id: z.string().min(3).max(120),
  title: z.string().min(1).max(200),
});

export const LabTestCaseResultSchema = z.object({
  id: z.string().min(3).max(120),
  title: z.string().min(1).max(200),
  ok: z.boolean(),
  kind: z.enum(["malicious", "legitimate"]).optional(),
  /** Short, educational message (optional). */
  message: z.string().min(1).max(2000).optional(),
  severity: SeveritySchema.default("medium"),
});

export const LabTestRunResultSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  executedAt: z.string().min(1),
  challengeId: ChallengeIdSchema,
  runnerId: z.string().min(3).max(120),
  ok: z.boolean(),
  cases: z.array(LabTestCaseResultSchema).default([]),
  /** Total cases and failures (useful for UI/CLI). */
  summary: z.object({
    total: z.number().int().min(0),
    failed: z.number().int().min(0),
  }),
});

export type LabTestCase = z.infer<typeof LabTestCaseSchema>;
export type LabTestCaseResult = z.infer<typeof LabTestCaseResultSchema>;
export type LabTestRunResult = z.infer<typeof LabTestRunResultSchema>;

