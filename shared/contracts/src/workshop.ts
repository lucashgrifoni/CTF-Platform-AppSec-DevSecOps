import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema, ProjectIdSchema } from "./ids";

export const WorkshopStepSchema = z.enum(["plan", "workspace", "validate", "submit"]);

export const WorkshopSessionSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  sessionId: z.string().min(8).max(96),
  profileId: z.string().min(1).max(96),
  challengeId: ChallengeIdSchema,
  currentStep: WorkshopStepSchema,
  startedAt: z.string().min(1),
  updatedAt: z.string().min(1),
  attemptCount: z.number().int().min(0).default(0),
  notes: z.string().max(4000).optional(),
});

export type WorkshopSession = z.infer<typeof WorkshopSessionSchema>;

/**
 * Sessão de workshop sequencial por projecto (checkpoints).
 * Rastreia a posição actual do participante dentro de um projecto lógico
 * (ex.: api-security-fundamentals), challenge a challenge, sem fork do core.
 */
export const WorkshopProjectSessionSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  sessionId: z.string().min(8).max(120),
  profileId: z.string().min(1).max(96),
  projectId: ProjectIdSchema,
  /** IDs dos desafios do projecto, em ordem de progressão. */
  checkpoints: z.array(ChallengeIdSchema).min(1),
  /** Índice (0-based) do checkpoint actual. */
  currentIndex: z.number().int().min(0),
  startedAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export type WorkshopProjectSession = z.infer<typeof WorkshopProjectSessionSchema>;
