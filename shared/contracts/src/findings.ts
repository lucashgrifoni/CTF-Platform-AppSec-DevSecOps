import { z } from "zod";
import { SeveritySchema, ValidationFeedbackPhaseSchema } from "./enums";

export const EvidenceRefSchema = z.object({
  path: z.string().min(1).max(500),
  digest: z.string().min(1).max(128),
});

export const ValidationFindingSchema = z.object({
  code: z.string().min(1).max(80),
  message: z.string().min(1).max(2000),
  severity: SeveritySchema,
  evidence: EvidenceRefSchema.optional(),
});

export const FeedbackItemSchema = z.object({
  code: z.string().min(1).max(80),
  message: z.string().min(1).max(2000),
  severity: SeveritySchema,
  phase: ValidationFeedbackPhaseSchema,
  evidence: EvidenceRefSchema.optional(),
});

export type ValidationFinding = z.infer<typeof ValidationFindingSchema>;
export type FeedbackItem = z.infer<typeof FeedbackItemSchema>;
