import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { DifficultySchema, SeveritySchema } from "./enums";
import { ProjectIdSchema } from "./ids";

const ProgressCountsSchema = z.object({
  attempted: z.number().int().min(0),
  passed: z.number().int().min(0),
  totalInScope: z.number().int().min(0),
});

const OverallCountsSchema = z.object({
  attempted: z.number().int().min(0),
  passed: z.number().int().min(0),
  totalInScope: z.number().int().min(0),
});

export const DashboardAggregateSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  profileId: z.string().min(1).max(96),
  generatedAt: z.string().min(1),
  overall: OverallCountsSchema.optional(),
  byProject: z.record(ProjectIdSchema, ProgressCountsSchema).default({}),
  bySeverity: z.partialRecord(SeveritySchema, ProgressCountsSchema).default({}),
  byDifficulty: z.partialRecord(DifficultySchema, ProgressCountsSchema).default({}),
  byTechnicalTag: z.record(z.string().min(1).max(48), ProgressCountsSchema).default({}),
  validationSuccessRate: z.number().min(0).max(1),
  accumulatedScore: z.number().min(0),
  completedChallengesCount: z.number().int().min(0).optional(),
  completedChallengeIds: z.array(z.string().min(1).max(120)).default([]),
});

export type DashboardAggregate = z.infer<typeof DashboardAggregateSchema>;

export const DashboardCohortParticipantSummarySchema = z.object({
  profileId: z.string().min(1).max(96),
  displayName: z.string().min(1).max(96),
  totalScore: z.number().min(0),
  completedChallengesCount: z.number().int().min(0),
  validationSuccessRate: z.number().min(0).max(1),
});

export const DashboardCohortViewSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  generatedAt: z.string().min(1),
  cohortSize: z.number().int().min(0),
  participants: z.array(DashboardCohortParticipantSummarySchema).default([]),
  byProject: z.record(ProjectIdSchema, ProgressCountsSchema).default({}),
  bySeverity: z.partialRecord(SeveritySchema, ProgressCountsSchema).default({}),
  byDifficulty: z.partialRecord(DifficultySchema, ProgressCountsSchema).default({}),
  byTechnicalTag: z.record(z.string().min(1).max(48), ProgressCountsSchema).default({}),
});

export type DashboardCohortView = z.infer<typeof DashboardCohortViewSchema>;
