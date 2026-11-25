import { z } from "zod";

export const DifficultySchema = z.enum(["easy", "medium", "advanced", "expert"]);
export const SeveritySchema = z.enum(["low", "medium", "high", "critical"]);

export const ChallengeCategorySchema = z.enum([
  "appsec",
  "devsecops",
  "supply_chain",
  "iam",
  "secrets",
  "container",
  "network",
  "logging",
  "privacy",
  "other",
]);

export const ChallengeStatusSchema = z.enum(["draft", "published", "deprecated"]);
export const ChallengeFormatSchema = z.enum(["mission", "concept", "operation"]);

export const ValidationTypeSchema = z.enum([
  "static_analysis",
  "policy_gate",
  "executable_tests",
  "composite",
]);

export const PhaseStatusSchema = z.enum(["passed", "failed", "skipped"]);

export const FinalDecisionSchema = z.enum(["pass", "fail"]);

export const ValidationFeedbackPhaseSchema = z.enum([
  "structural",
  "challenge_specific",
  "policy",
  "executable_test",
  "aggregate",
]);

export type Difficulty = z.infer<typeof DifficultySchema>;
export type Severity = z.infer<typeof SeveritySchema>;
export type ChallengeCategory = z.infer<typeof ChallengeCategorySchema>;
export type ChallengeStatus = z.infer<typeof ChallengeStatusSchema>;
export type ChallengeFormat = z.infer<typeof ChallengeFormatSchema>;
export type ValidationType = z.infer<typeof ValidationTypeSchema>;
export type PhaseStatus = z.infer<typeof PhaseStatusSchema>;
