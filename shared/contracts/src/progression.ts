import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";

/**
 * Player progression: XP, level and badges.
 *
 * Everything here is derived from data the platform already stores (the
 * leaderboard entries, the per-challenge progress files and the catalog), so it
 * needs no state file of its own and existing players see their level at once.
 * XP is the player's score: the sum of the best points per challenge, the same
 * number the leaderboard shows. Concept cards award 0 points, so they award 0 XP.
 */

export const LEVELS = [
  { level: 1, title: "Recruit", minXp: 0 },
  { level: 2, title: "Trainee", minXp: 100 },
  { level: 3, title: "Analyst", minXp: 250 },
  { level: 4, title: "Defender", minXp: 500 },
  { level: 5, title: "Hunter", minXp: 900 },
  { level: 6, title: "Specialist", minXp: 1400 },
  { level: 7, title: "Architect", minXp: 2000 },
  { level: 8, title: "Warden", minXp: 2800 },
] as const;

export const BadgeIdSchema = z
  .string()
  .regex(/^(first-blood|clean-run|flag-hunter|hunt-master|glass-bank|full-clear|sector-[a-z0-9-]{1,80})$/);

export const PlayerLevelSchema = z.object({
  level: z.number().int().min(1).max(LEVELS.length),
  title: z.string().min(1).max(32),
  minXp: z.number().int().min(0),
  /** XP needed for the next level, or null at the top level. */
  nextLevelXp: z.number().int().min(0).nullable(),
  nextTitle: z.string().min(1).max(32).nullable(),
  /** Share of the way from minXp to nextLevelXp, 0..1; 1 at the top level. */
  progressToNext: z.number().min(0).max(1),
});

export const BadgeSchema = z.object({
  id: BadgeIdSchema,
  name: z.string().min(1).max(48),
  description: z.string().min(1).max(160),
  unlocked: z.boolean(),
  /** When the condition was first met, when the data can tell; absent otherwise. */
  unlockedAt: z.string().min(1).optional(),
});

export const PlayerProgressionSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  profileId: z.string().min(1).max(96),
  displayName: z.string().min(1).max(96),
  xp: z.number().int().min(0),
  level: PlayerLevelSchema,
  missions: z.object({
    cleared: z.number().int().min(0),
    total: z.number().int().min(0),
  }),
  /** All badges, locked and unlocked, in a stable display order. */
  badges: z.array(BadgeSchema),
});

/** What a successful submission returns besides its points and score breakdown. */
export const SubmissionProgressionDeltaSchema = z.object({
  before: PlayerProgressionSchema,
  after: PlayerProgressionSchema,
  /** Badge ids unlocked by this submission. */
  newBadges: z.array(BadgeIdSchema),
  leveledUp: z.boolean(),
  /** 1-based position in the local leaderboard, null when the player is not ranked. */
  rank: z.object({ before: z.number().int().min(1).nullable(), after: z.number().int().min(1).nullable() }),
});

export type PlayerLevel = z.infer<typeof PlayerLevelSchema>;
export type Badge = z.infer<typeof BadgeSchema>;
export type PlayerProgression = z.infer<typeof PlayerProgressionSchema>;
export type SubmissionProgressionDelta = z.infer<typeof SubmissionProgressionDeltaSchema>;
