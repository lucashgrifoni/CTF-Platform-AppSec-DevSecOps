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

/**
 * `submissionId` names the file the bundle is stored as, so it must not be able to
 * describe a path. It was only length-constrained, and `ctf submission init` hands the
 * value straight to the user via `--submission-id`: an id of `../../pwned-marker` wrote
 * the bundle two directories above the state directory while `submissions/` stayed empty
 * and the CLI reported success, and `../progress` overwrote `progress.json` and bricked
 * the lab. Bundles are shared artifacts in a workshop, so the id is not always authored
 * by the person importing it.
 *
 * Letters, digits, dot, underscore and hyphen only — which the generated `sub-<digest>`
 * form already satisfies — and no leading dot, so `..` cannot be spelled at all.
 */
export const SubmissionIdSchema = z
  .string()
  .min(5)
  .max(96)
  .regex(
    /^[A-Za-z0-9][A-Za-z0-9._-]*$/,
    "submissionId may contain only letters, digits, '.', '_' and '-', and must not start with '.'",
  );

export const EvidenceBundleSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  submissionId: SubmissionIdSchema,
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
