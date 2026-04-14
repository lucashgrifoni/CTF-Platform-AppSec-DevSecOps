import { z } from "zod";
import { ChallengeIdSchema, ProjectIdSchema } from "./ids";
import { LabTargetProjectIdSchema } from "./lab-target";
import { PolicyPackIdSchema } from "./policy";
import {
  ChallengeCategorySchema,
  ChallengeStatusSchema,
  DifficultySchema,
  SeveritySchema,
  ValidationTypeSchema,
} from "./enums";

export const ChallengeManifestSchema = z
  .object({
    id: ChallengeIdSchema,
    /** Projecto lógico (agrupador no master matrix). */
    projectId: ProjectIdSchema,
    title: z.string().min(1).max(200),
    category: ChallengeCategorySchema,
    difficulty: DifficultySchema,
    severity: SeveritySchema,
    status: ChallengeStatusSchema.default("published"),
    technicalTags: z.array(z.string().min(1).max(48)).default([]),
    learningObjectives: z.array(z.string().min(1).max(600)).default([]),
    validationType: ValidationTypeSchema.default("static_analysis"),
    validator: z.object({
      entry: z.string().min(1),
      validatorId: z.string().min(1).optional(),
    }),
    /** Opcional: projecto alvo em `projects/lab-targets/<id>/` (laboratório local). */
    labTargetProjectId: LabTargetProjectIdSchema.optional(),
    /** Opcional: policy packs executáveis associados ao desafio (packIds de `policies/packs/`). */
    policyPackIds: z.array(PolicyPackIdSchema).default([]).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.technicalTags.length > 32) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Máximo 32 technicalTags",
        path: ["technicalTags"],
      });
    }
  });

/** Aceita campos legacy (`tags`) e preenche metadados mínimos em falta (determinístico). */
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
