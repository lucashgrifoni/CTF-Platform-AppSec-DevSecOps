import { z } from "zod";
import { PhaseStatusSchema } from "./enums";
import { ValidationFindingSchema } from "./findings";

export const PhaseValidationBlockSchema = z
  .object({
    phaseStatus: PhaseStatusSchema,
    validatorId: z.string().min(1).max(120).optional(),
    findings: z.array(ValidationFindingSchema).default([]),
    /** ISO-8601 obrigatório se phaseStatus !== skipped */
    executedAt: z.string().min(1).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.phaseStatus !== "skipped" && !val.executedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "executedAt é obrigatório quando a fase não está skipped",
        path: ["executedAt"],
      });
    }
  });

export type PhaseValidationBlock = z.infer<typeof PhaseValidationBlockSchema>;

export function emptySkippedPhase(): PhaseValidationBlock {
  return {
    phaseStatus: "skipped",
    findings: [],
  };
}
