import { z } from "zod";
import { ChallengeIdSchema, ProjectIdSchema } from "./ids";
import { LabTargetProjectIdSchema } from "./lab-target";
import { PolicyPackIdSchema } from "./policy";
import {
  ChallengeCategorySchema,
  ChallengeFormatSchema,
  ChallengeStatusSchema,
  DifficultySchema,
  SeveritySchema,
  ValidationTypeSchema,
} from "./enums";

export const ChallengeManifestSchema = z
  .object({
    id: ChallengeIdSchema,
    /** Logical project (grouping in the master matrix). */
    projectId: ProjectIdSchema,
    title: z.string().min(1).max(200),
    category: ChallengeCategorySchema,
    difficulty: DifficultySchema,
    severity: SeveritySchema,
    status: ChallengeStatusSchema.default("published"),
    format: ChallengeFormatSchema.default("concept"),
    operation: z.object({
      stages: z.array(z.object({
        id: z.string().regex(/^[a-zA-Z0-9_-]+$/).refine(id => !(id in Object.prototype)),
        title: z.string().min(1),
        checker: z.string().regex(/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.js$/),
        /** Workspace files kept encrypted until the previous stage is solved (ignored for the first stage). */
        layer: z.array(z.string().regex(/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*$/)
          .refine(p => !p.split("/").includes("..") && !p.endsWith(".locked"), "Unsafe layer path")).max(20).optional(),
      })).min(2).max(12).refine(stages => new Set(stages.map(s => s.id)).size === stages.length, "Duplicate stage id"),
      randomize: z.record(z.string(), z.array(z.string().min(1)).nonempty()),
    }).optional(),
    hunt: z.object({
      harness: z.string().min(1),
      referenceInput: z.string().min(1),
    }).optional(),
    technicalTags: z.array(z.string().min(1).max(48)).default([]),
    learningObjectives: z.array(z.string().min(1).max(600)).default([]),
    validationType: ValidationTypeSchema.default("static_analysis"),
    validator: z.object({
      entry: z.string().min(1),
      validatorId: z.string().min(1).optional(),
    }),
    /** Optional: target project in `projects/lab-targets/<id>/` (local laboratory). */
    labTargetProjectId: LabTargetProjectIdSchema.optional(),
    /** Optional: executable policy packs associated with the challenge (packIds from `policies/packs/`). */
    policyPackIds: z.array(PolicyPackIdSchema).default([]).optional(),
  })
  .superRefine((v, ctx) => {
    if ((v.format === "operation") !== Boolean(v.operation)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Operation metadata requires operation format and vice versa", path: ["operation"] });
    }
    if (v.hunt && v.format !== "mission") {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Discovery requires a mission", path: ["hunt"] });
    }
    if (v.technicalTags.length > 32) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Maximum 32 technicalTags",
        path: ["technicalTags"],
      });
    }
  });

/** Accepts legacy fields (`tags`) and fills missing minimum metadata (deterministic). */
export const ChallengeManifestInputSchema = z.preprocess(
  (raw) => {
    if (!raw || typeof raw !== "object") return raw;
    const o = { ...(raw as Record<string, unknown>) };
    if (!("technicalTags" in o) && Array.isArray(o.tags)) {
      o.technicalTags = o.tags;
      delete o.tags;
    }
    if (!("category" in o)) o.category = "appsec";
    if (!("status" in o)) o.status = "published";
    if (!("learningObjectives" in o)) o.learningObjectives = [];
    if (!("validationType" in o)) o.validationType = "static_analysis";
    return o;
  },
  ChallengeManifestSchema,
);

export type ChallengeManifest = z.infer<typeof ChallengeManifestSchema>;

export const ProjectManifestSchema = z.object({
  id: ProjectIdSchema,
  title: z.string().min(1).max(160),
  description: z.string().min(1).max(800).optional(),
  challengeIds: z.array(ChallengeIdSchema).default([]),
});

export type ProjectManifest = z.infer<typeof ProjectManifestSchema>;
