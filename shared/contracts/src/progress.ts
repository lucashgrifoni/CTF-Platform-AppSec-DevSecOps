import { z } from "zod";
import { ChallengeIdSchema } from "./ids";
import { ValidationResultSchema } from "./validation-result";
import { WorkshopStepSchema } from "./workshop";

const discoveryInput = z.string().max(8192)
  .refine(value => new TextEncoder().encode(value).length <= 8192, "Discovery input exceeds 8 KiB")
  .refine(value => !/CTF\{[0-9a-f]{32}\}/.test(value), "Discovery input contains a token");

export const ProgressStateSchema = z.object({
  profileId: z.string().min(1).max(96),
  challengeId: ChallengeIdSchema,
  workspacePath: z.string().min(1),
  workshopStep: WorkshopStepSchema.default("plan"),
  attempts: z.number().int().min(0).default(0),
  startedAt: z.string().min(1).optional(),
  operation: z.object({
    nonce: z.string().regex(/^[0-9a-f]{32}$/),
    scenario: z.record(z.string(), z.string()),
    runs: z.record(z.string(), z.number().int().nonnegative()),
    records: z.record(z.string(), z.object({
      stamps: z.record(z.string(), z.string()),
      solvedAt: z.string().datetime(),
      input: discoveryInput,
      receipt: z.string().regex(/^[0-9a-f]{32}$/),
    })),
    flagCapturedAt: z.string().datetime().optional(),
  }).refine(value => !/CTF\{[0-9a-f]{32}\}/.test(JSON.stringify(value)), "Operation progress contains a token").optional(),
  huntNonce: z.string().regex(/^[0-9a-f]{32}$/).optional(),
  huntLastInput: discoveryInput.optional(),
  huntPayload: discoveryInput.optional(),
  huntCapturedAt: z.string().datetime().optional(),
  huntAttempts: z.number().int().nonnegative().optional(),
  lastValidation: z
    .preprocess((v) => {
      if (!v) return undefined;
      if (typeof v !== "object") return v;
      const o = v as Record<string, unknown>;
      // Compatibility: older state files may carry lastValidation as {} or with
      // an incomplete shape; both are treated as absent.
      if (Object.keys(o).length === 0) return undefined;
      if (!("finalDecision" in o) || !("aggregateValidatorId" in o)) return undefined;
      return v;
    }, ValidationResultSchema.optional())
    .optional(),
  updatedAt: z.string().min(1),
});

export type ProgressState = z.infer<typeof ProgressStateSchema>;
