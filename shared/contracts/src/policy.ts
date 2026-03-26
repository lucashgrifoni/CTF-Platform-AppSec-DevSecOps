import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";

export const PolicyCategorySchema = z.enum(["cicd", "iac", "kubernetes", "config", "standards", "other"]);
export type PolicyCategory = z.infer<typeof PolicyCategorySchema>;

export const PolicySeveritySchema = z.enum(["low", "medium", "high", "critical"]);
export type PolicySeverity = z.infer<typeof PolicySeveritySchema>;

/** Identificador estável e versionável de policy pack (ex.: `edu.cicd.basics`). */
export const PolicyPackIdSchema = z.string().min(3).max(80);
export type PolicyPackId = z.infer<typeof PolicyPackIdSchema>;

/** Identificador estável de policy (ex.: `no-plain-secrets`). */
export const PolicyIdSchema = z.string().min(3).max(80);
export type PolicyId = z.infer<typeof PolicyIdSchema>;

/** Identificador estável de regra (ex.: `forbidden-regex-secrets`). */
export const PolicyRuleIdSchema = z.string().min(3).max(120);
export type PolicyRuleId = z.infer<typeof PolicyRuleIdSchema>;

export const PolicyPackManifestSchema = z.object({
  schemaVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  packId: PolicyPackIdSchema,
  version: z.number().int().min(1),
  title: z.string().min(1).max(160),
  description: z.string().min(1).max(800).optional(),
});

export type PolicyPackManifest = z.infer<typeof PolicyPackManifestSchema>;

export const PolicyFindingSchema = z.object({
  packId: PolicyPackIdSchema,
  policyId: PolicyIdSchema,
  ruleId: PolicyRuleIdSchema,
  category: PolicyCategorySchema,
  severity: PolicySeveritySchema,
  message: z.string().min(1).max(2000),
  filePath: z.string().min(1).max(800).optional(),
  lineHint: z.number().int().min(1).optional(),
});

export type PolicyFinding = z.infer<typeof PolicyFindingSchema>;

export const PolicyRunSummarySchema = z.object({
  policiesEvaluated: z.number().int().min(0),
  rulesEvaluated: z.number().int().min(0),
  findingsBySeverity: z.record(PolicySeveritySchema, z.number().int().min(0)).default({}),
  findingsTotal: z.number().int().min(0),
});

export type PolicyRunSummary = z.infer<typeof PolicyRunSummarySchema>;

export const PolicyRunResultSchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  executedAt: z.string().min(1),
  pack: PolicyPackManifestSchema,
  workspacePath: z.string().min(1),
  ok: z.boolean(),
  findings: z.array(PolicyFindingSchema).default([]),
  summary: PolicyRunSummarySchema,
});

export type PolicyRunResult = z.infer<typeof PolicyRunResultSchema>;

