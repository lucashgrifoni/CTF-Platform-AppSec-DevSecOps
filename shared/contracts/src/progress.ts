import { z } from "zod";
import { ChallengeIdSchema } from "./ids";
import { ValidationResultSchema } from "./validation-result";
import { WorkshopStepSchema } from "./workshop";

export const ProgressStateSchema = z.object({
  profileId: z.string().min(1).max(96),
  challengeId: ChallengeIdSchema,
  workspacePath: z.string().min(1),
  workshopStep: WorkshopStepSchema.default("plan"),
  attempts: z.number().int().min(0).default(0),
  startedAt: z.string().min(1).optional(),
  lastValidation: z
    .preprocess((v) => {
      if (!v) return undefined;
      if (typeof v !== "object") return v;
      const o = v as Record<string, unknown>;
      // Compat/robustez: alguns estados antigos podem ter lastValidation como {}
      // ou com shape incompleto; tratamos como "ausente".
      if (Object.keys(o).length === 0) return undefined;
      if (!("finalDecision" in o) || !("aggregateValidatorId" in o)) return undefined;
      return v;
    }, ValidationResultSchema.optional())
    .optional(),
  updatedAt: z.string().min(1),
});

export type ProgressState = z.infer<typeof ProgressStateSchema>;
