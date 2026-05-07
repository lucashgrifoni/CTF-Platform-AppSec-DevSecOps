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
 * Sequential workshop session per project (checkpoints).
 * Tracks the participant's current position inside a logical project
 * (e.g. api-security-fundamentals), challenge by challenge, without forking the core.
 */
export const WorkshopProjectSessionSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  sessionId: z.string().min(8).max(120),
  profileId: z.string().min(1).max(96),
  projectId: ProjectIdSchema,
  /** IDs of the project's challenges, in progression order. */
  checkpoints: z.array(ChallengeIdSchema).min(1),
  /** Current checkpoint index (0-based). */
  currentIndex: z.number().int().min(0),
  startedAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export type WorkshopProjectSession = z.infer<typeof WorkshopProjectSessionSchema>;
