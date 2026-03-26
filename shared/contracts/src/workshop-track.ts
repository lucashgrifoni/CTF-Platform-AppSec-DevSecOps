import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema, ProjectIdSchema } from "./ids";
import { DifficultySchema, SeveritySchema, ChallengeStatusSchema } from "./enums";

export const WorkshopTrackIdSchema = z.string().min(3).max(80);

export const WorkshopTrackFilterSchema = z.object({
  projectId: ProjectIdSchema.optional(),
  difficulty: DifficultySchema.optional(),
  severity: SeveritySchema.optional(),
  status: ChallengeStatusSchema.optional(),
  technicalTagsAny: z.array(z.string().min(1).max(48)).default([]),
  challengeIds: z.array(ChallengeIdSchema).default([]),
});

export type WorkshopTrackFilter = z.infer<typeof WorkshopTrackFilterSchema>;

export const WorkshopTrackSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  trackId: WorkshopTrackIdSchema,
  title: z.string().min(1).max(160),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  filter: WorkshopTrackFilterSchema,
  notes: z.string().max(2000).optional(),
});

export type WorkshopTrack = z.infer<typeof WorkshopTrackSchema>;

export const WorkshopTracksStateSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  activeTrackId: WorkshopTrackIdSchema.nullable().optional(),
  tracks: z.array(WorkshopTrackSchema).default([]),
});

export type WorkshopTracksState = z.infer<typeof WorkshopTracksStateSchema>;

export const WorkshopExportSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  exportedAt: z.string().min(1),
  track: WorkshopTrackSchema.optional(),
  cohortDashboard: z.any().optional(),
  leaderboard: z.any().optional(),
  submissionsCount: z.number().int().min(0).optional(),
});

export type WorkshopExport = z.infer<typeof WorkshopExportSchema>;

