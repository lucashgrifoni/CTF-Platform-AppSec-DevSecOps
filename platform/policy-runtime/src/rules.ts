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
  /** Regex string (JS) aplicada em modo `i` por defeito. */
  pattern: z.string().min(1).max(500),
  /** Lista de extensões (ex.: [\".yml\",\".yaml\"]) ou vazio para todos. */
  extensions: z.array(z.string().min(1).max(16)).default([]),
  /** Palavras/segmentos que devem estar no path relativo para entrar no scope. */
  pathTokensAny: z.array(z.string().min(1).max(40)).default([]),
});

export const TerraformOpenIngressRuleSchema = PolicyRuleBaseSchema.extend({
  type: z.literal("terraform_open_ingress"),
  /** Tokens de path que indicam IaC (ex.: terraform). */
  pathTokensAny: z.array(z.string().min(1).max(40)).default(["terraform", "iac"]),
});

export const KubernetesSecurityContextBaselineRuleSchema = PolicyRuleBaseSchema.extend({
  type: z.literal("k8s_security_context_baseline"),
  /** Tokens de path que indicam manifests k8s (ex.: k8s, kubernetes, manifests). */
  pathTokensAny: z.array(z.string().min(1).max(40)).default(["k8s", "kubernetes", "manifest"]),
});

export const GithubActionsPermissionsRuleSchema = PolicyRuleBaseSchema.extend({
  type: z.literal("github_actions_permissions"),
  /** Tokens de path que indicam workflows (ex.: .github/workflows). */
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

