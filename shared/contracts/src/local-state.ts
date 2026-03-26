import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { LeaderboardSchema } from "./leaderboard";
import { ProfileSchema } from "./participant";
import { ProgressStateSchema } from "./progress";
import { WorkshopSessionSchema } from "./workshop";

/**
 * Visão agregada opcional do estado local (export/import ou debug).
 * Persistência real pode continuar em ficheiros separados (profiles.json, …).
 */
export const LocalStateSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  exportedAt: z.string().min(1),
  profiles: z.array(ProfileSchema),
  progress: z.array(ProgressStateSchema),
  workshopSessions: z.array(WorkshopSessionSchema).default([]),
  settings: z
    .object({
      activeProfileId: z.string().nullable().optional(),
    })
    .optional(),
  leaderboard: LeaderboardSchema.optional(),
});

export type LocalStateSnapshot = z.infer<typeof LocalStateSchema>;
