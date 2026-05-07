import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeIdSchema } from "./ids";

export const LeaderboardEntrySchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION).optional(),
  profileId: z.string().min(1).max(96),
  displayName: z.string().min(1).max(96),
  challengeId: ChallengeIdSchema,
  totalPoints: z.number(),
  pointsByCategory: z.record(z.string().min(1).max(64), z.number()).optional(),
  bestSubmittedAt: z.string().min(1),
  bestValidationAt: z.string().min(1),
});

export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

/** Supports legacy entries with a `score` field. */
export const LeaderboardEntryInputSchema = z.preprocess((raw) => {
  if (!raw || typeof raw !== "object") return raw;
  const o = { ...(raw as Record<string, unknown>) };
  if (!("totalPoints" in o) && typeof o.score === "number") {
    o.totalPoints = o.score;
    delete o.score;
  }
  return o;
}, LeaderboardEntrySchema);

export const LeaderboardSchema = z.preprocess(
  (raw) => {
    if (raw && typeof raw === "object" && !("schemaVersion" in (raw as object))) {
      return { schemaVersion: CONTRACT_SCHEMA_VERSION, ...(raw as object) };
    }
    return raw;
  },
  z.object({
    schemaVersion: z.literal(CONTRACT_SCHEMA_VERSION),
    version: z.number().int().min(1),
    entries: z.array(LeaderboardEntryInputSchema),
  }),
);

export type Leaderboard = z.infer<typeof LeaderboardSchema>;

// ---- Aggregated read-model (deterministic; derived from submissions) ----

export const LeaderboardChallengeCompletionSchema = z.object({
  challengeId: ChallengeIdSchema,
  bestPoints: z.number(),
  bestSubmittedAt: z.string().min(1),
});

export const LeaderboardParticipantAggregateSchema = z.object({
  profileId: z.string().min(1).max(96),
  displayName: z.string().min(1).max(96),
  localAlias: z.string().min(1).max(96).optional(),
  totalScore: z.number().min(0),
  submissionsCount: z.number().int().min(0),
  passedSubmissionsCount: z.number().int().min(0),
  validationSuccessRate: z.number().min(0).max(1),
  completedChallenges: z.array(LeaderboardChallengeCompletionSchema).default([]),
  scoreByProject: z.record(z.string().min(1).max(80), z.number()).default({}),
  scoreBySeverity: z.record(z.string().min(1).max(40), z.number()).default({}),
  scoreByDifficulty: z.record(z.string().min(1).max(40), z.number()).default({}),
  scoreByTechnicalTag: z.record(z.string().min(1).max(48), z.number()).default({}),
});

export type LeaderboardParticipantAggregate = z.infer<typeof LeaderboardParticipantAggregateSchema>;

export const LeaderboardViewSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  generatedAt: z.string().min(1),
  catalogVersion: z.number().int().min(1).optional(),
  entries: z.array(LeaderboardParticipantAggregateSchema).default([]),
});

export type LeaderboardView = z.infer<typeof LeaderboardViewSchema>;
