import { z } from "zod";

import { PolicyCategorySchema, PolicySeveritySchema } from "@appsec/contracts";

export const PolicyRuleBaseSchema = z.object({
  ruleId: z.string().min(3).max(120),
  category: PolicyCategorySchema,
  severity: PolicySeveritySchema,
  description: z.string().min(1).max(800).optional(),
});

export const ForbiddenRegexRuleSchema = PolicyRuleBaseSchema.extend({
  type: z.literal("forbidden_regex"),
  /** Regex string (JS) applied in `i` mode by default. */
  pattern: z.string().min(1).max(500),
  /** List of extensions (e.g. [\".yml\",\".yaml\"]) or empty for all. */
  extensions: z.array(z.string().min(1).max(16)).default([]),
  /** Words/segments that must be in the relative path to enter the scope. */
  pathTokensAny: z.array(z.string().min(1).max(40)).default([]),
});

export const TerraformOpenIngressRuleSchema = PolicyRuleBaseSchema.extend({
  type: z.literal("terraform_open_ingress"),
  /** Path tokens indicating IaC (e.g. terraform). */
  pathTokensAny: z.array(z.string().min(1).max(40)).default(["terraform", "iac"]),
});

export const KubernetesSecurityContextBaselineRuleSchema = PolicyRuleBaseSchema.extend({
  type: z.literal("k8s_security_context_baseline"),
  /** Path tokens indicating k8s manifests (e.g. k8s, kubernetes, manifests). */
  pathTokensAny: z.array(z.string().min(1).max(40)).default(["k8s", "kubernetes", "manifest"]),
});

export const GithubActionsPermissionsRuleSchema = PolicyRuleBaseSchema.extend({
  type: z.literal("github_actions_permissions"),
  /** Path tokens indicating workflows (e.g. .github/workflows). */
  pathTokensAny: z.array(z.string().min(1).max(80)).default([".github", "workflows"]),
});

export const PolicyRuleSchema = z.discriminatedUnion("type", [
  ForbiddenRegexRuleSchema,
  TerraformOpenIngressRuleSchema,
  KubernetesSecurityContextBaselineRuleSchema,
  GithubActionsPermissionsRuleSchema,
]);

export type PolicyRule = z.infer<typeof PolicyRuleSchema>;

export const PolicyFileSchema = z.object({
  id: z.string().min(3).max(80),
  version: z.number().int().min(1),
  title: z.string().min(1).max(160),
  description: z.string().min(1).max(800).optional(),
  rules: z.array(PolicyRuleSchema).min(1),
});

export type PolicyFile = z.infer<typeof PolicyFileSchema>;

