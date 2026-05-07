import { z } from "zod";

import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema } from "./ids";

/**
 * Lab target project ID (kebab-case, aligned with `ChallengeIdSchema`).
 * E.g. `path-traversal-lab-v1`
 */
export const LabTargetProjectIdSchema = z
  .string()
  .min(5)
  .max(64)
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/);

export type LabTargetProjectId = z.infer<typeof LabTargetProjectIdSchema>;

/**
 * Sidecar manifest at `projects/lab-targets/<id>/manifest.json`.
 * Bidirectional link: challenges declare `labTargetProjectId`; the manifest lists `linkedChallengeIds`.
 */
export const LabTargetManifestSchema = z
  .object({
    schemaVersion: z.literal(CONTRACT_SCHEMA_VERSION).optional(),
    id: LabTargetProjectIdSchema,
    title: z.string().min(1).max(200),
    description: z.string().min(1).max(2000).optional(),
    linkedChallengeIds: z.array(ChallengeIdSchema).default([]),
  })
  .superRefine((v, ctx) => {
    if (v.linkedChallengeIds.length > 64) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Maximum 64 linkedChallengeIds",
        path: ["linkedChallengeIds"],
      });
    }
  });

export type LabTargetManifest = z.infer<typeof LabTargetManifestSchema>;
