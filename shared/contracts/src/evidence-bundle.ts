import { z, type ZodError } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema } from "./ids";
import { ValidationResultSchema } from "./validation-result";

export const EvidenceAttachmentSchema = z
  .object({
    label: z.string().min(1).max(160),
    relativePath: z.string().min(1).max(500).optional(),
    reference: z.string().min(1).max(500).optional(),
    digest: z.string().min(1).max(128).optional(),
  })
  .superRefine((a, ctx) => {
    if (!a.relativePath && !a.reference) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Attachment: provide relativePath or reference (lab-only)",
        path: ["relativePath"],
      });
    }
  });

export const EvidenceBundleSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  submissionId: z.string().min(5).max(96),
  challengeId: ChallengeIdSchema,
  participant: z.object({
    profileId: z.string().min(1).max(96),
    localAlias: z.string().min(1).max(96).optional(),
    displayName: z.string().min(1).max(96).optional(),
  }),
  createdAt: z.string().min(1),
  evidence: z.string().min(1).max(50_000),
  rootCauseExplanation: z.string().min(1).max(15_000),
  remediationProposal: z.string().min(1).max(15_000),
  hardeningProposal: z.string().min(1).max(15_000),
  validationResult: ValidationResultSchema,
  attachments: z.array(EvidenceAttachmentSchema).default([]),
  references: z.array(z.string().min(1).max(400)).default([]),
  validationResultHash: z.string().min(16).max(128),
});

export type EvidenceBundle = z.infer<typeof EvidenceBundleSchema>;

export type EvidenceBundleParseResult =
  | { success: true; data: EvidenceBundle }
  | { success: false; error: ZodError };

/** Deterministic bundle validation (single source for CLI/UI). */
export function validateEvidenceBundle(input: unknown): EvidenceBundleParseResult {
  const r = EvidenceBundleSchema.safeParse(input);
  if (r.success) return { success: true, data: r.data };
  return { success: false, error: r.error };
}
