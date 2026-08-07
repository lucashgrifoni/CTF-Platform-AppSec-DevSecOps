import fs from "node:fs/promises";
import path from "node:path";

import {
  CONTRACT_SCHEMA_VERSION,
  PolicyFindingSchema,
  PolicyPackManifestSchema,
  PolicyRunResultSchema,
  type PolicyFinding,
  type PolicyPackManifest,
  type PolicyRunResult,
} from "@appsec/contracts";

import { PolicyFileSchema, type PolicyFile, type PolicyRule } from "./rules";

function nowIso(): string {
  return new Date().toISOString();
}

function relPosix(root: string, abs: string): string {
  return path.relative(root, abs).split(path.sep).join("/");
}

async function listFilesRecursive(root: string): Promise<string[]> {
  const out: string[] = [];
  const entries = await fs.readdir(root, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(root, e.name);
    if (e.isDirectory()) out.push(...(await listFilesRecursive(full)));
    else if (e.isFile()) out.push(full);
  }
  return out;
}

function matchesTokens(rel: string, tokensAny: string[]): boolean {
  if (!tokensAny.length) return true;
  const parts = rel.toLowerCase().split("/");
  return tokensAny.some((t) => parts.includes(String(t).toLowerCase()));
}

function extensionAllowed(rel: string, extensions: string[]): boolean {
  if (!extensions.length) return true;
  return extensions.some((ext) => rel.toLowerCase().endsWith(ext.toLowerCase()));
}

function finding(params: Omit<PolicyFinding, "packId" | "policyId" | "ruleId"> & { packId: string; policyId: string; ruleId: string }): PolicyFinding {
  return PolicyFindingSchema.parse(params);
}

function isSafeRegex(pattern: string): boolean {
  const MAX_PATTERN_LENGTH = 512;
  if (pattern.length > MAX_PATTERN_LENGTH) return false;
  const dangerous = /(.)\1{4,}|\(\?[^)]*\)\{[^}]*,[^}]*\}|\(\.\*\)\+|\(\.\+\)\*/;
  return !dangerous.test(pattern);
}

async function evalForbiddenRegex(rule: Extract<PolicyRule, { type: "forbidden_regex" }>, ctx: { packId: string; policyId: string; workspacePath: string }): Promise<PolicyFinding[]> {
  if (!isSafeRegex(rule.pattern)) {
    return [
      finding({
        packId: ctx.packId,
        policyId: ctx.policyId,
        ruleId: rule.ruleId,
        category: rule.category,
        severity: "low",
        message: `Regex pattern rejected as potentially unsafe (ReDoS risk): ${rule.pattern}`,
        filePath: "",
      }),
    ];
  }
  const rx = new RegExp(rule.pattern, "i");
  const files = await listFilesRecursive(ctx.workspacePath);
  const out: PolicyFinding[] = [];
  for (const abs of files) {
    const rel = relPosix(ctx.workspacePath, abs);
    if (!matchesTokens(rel, rule.pathTokensAny)) continue;
    if (!extensionAllowed(rel, rule.extensions)) continue;
    const raw = await fs.readFile(abs, "utf8").catch(() => "");
    if (rx.test(raw)) {
      out.push(
        finding({
          packId: ctx.packId,
          policyId: ctx.policyId,
          ruleId: rule.ruleId,
          category: rule.category,
          severity: rule.severity,
          message: `Forbidden content matched by regex: ${rule.pattern}`,
          filePath: rel,
        }),
      );
    }
  }
  return out;
}

async function evalTerraformOpenIngress(rule: Extract<PolicyRule, { type: "terraform_open_ingress" }>, ctx: { packId: string; policyId: string; workspacePath: string }): Promise<PolicyFinding[]> {
  const files = await listFilesRecursive(ctx.workspacePath);
  const out: PolicyFinding[] = [];
  for (const abs of files) {
    const rel = relPosix(ctx.workspacePath, abs);
    if (!matchesTokens(rel, rule.pathTokensAny)) continue;
    if (!rel.toLowerCase().endsWith(".tf")) continue;
    const raw = await fs.readFile(abs, "utf8").catch(() => "");
    if (raw.includes("0.0.0.0/0") || raw.includes("::/0")) {
      out.push(
        finding({
          packId: ctx.packId,
          policyId: ctx.policyId,
          ruleId: rule.ruleId,
          category: rule.category,
          severity: rule.severity,
          message: "IaC: open range (0.0.0.0/0 or ::/0) found in Terraform (.tf).",
          filePath: rel,
        }),
      );
    }
  }
  return out;
}

async function evalK8sSecurityContext(rule: Extract<PolicyRule, { type: "k8s_security_context_baseline" }>, ctx: { packId: string; policyId: string; workspacePath: string }): Promise<PolicyFinding[]> {
  const files = await listFilesRecursive(ctx.workspacePath);
  const out: PolicyFinding[] = [];
  for (const abs of files) {
    const rel = relPosix(ctx.workspacePath, abs);
    if (!matchesTokens(rel, rule.pathTokensAny)) continue;
    const lower = rel.toLowerCase();
    if (!lower.endsWith(".yaml") && !lower.endsWith(".yml")) continue;
    const raw = await fs.readFile(abs, "utf8").catch(() => "");
    // Educational heuristic: require common baseline flags in the file.
    const hasRunAsNonRoot = /runAsNonRoot:\s*true/i.test(raw);
    const hasNoPrivEsc = /allowPrivilegeEscalation:\s*false/i.test(raw);
    const hasNotPriv = /privileged:\s*false/i.test(raw);
    if (!(hasRunAsNonRoot && hasNoPrivEsc && hasNotPriv)) {
      out.push(
        finding({
          packId: ctx.packId,
          policyId: ctx.policyId,
          ruleId: rule.ruleId,
          category: rule.category,
          severity: rule.severity,
          message:
            "Kubernetes: securityContext baseline missing/incomplete (expected: runAsNonRoot:true, allowPrivilegeEscalation:false, privileged:false).",
          filePath: rel,
        }),
      );
    }
  }
  return out;
}

async function evalGithubActionsPermissions(rule: Extract<PolicyRule, { type: "github_actions_permissions" }>, ctx: { packId: string; policyId: string; workspacePath: string }): Promise<PolicyFinding[]> {
  const files = await listFilesRecursive(ctx.workspacePath);
  const out: PolicyFinding[] = [];
  for (const abs of files) {
    const rel = relPosix(ctx.workspacePath, abs);
    if (!matchesTokens(rel, rule.pathTokensAny)) continue;
    const lower = rel.toLowerCase();
    if (!lower.endsWith(".yaml") && !lower.endsWith(".yml")) continue;
    const raw = await fs.readFile(abs, "utf8").catch(() => "");
    if (/permissions:\s*write-all/i.test(raw) || /contents:\s*write/i.test(raw)) {
      out.push(
        finding({
          packId: ctx.packId,
          policyId: ctx.policyId,
          ruleId: rule.ruleId,
          category: rule.category,
          severity: rule.severity,
          message: "CI/CD: excessive permissions detected (write-all or contents: write).",
          filePath: rel,
        }),
      );
    }
  }
  return out;
}

async function evalRule(rule: PolicyRule, ctx: { packId: string; policyId: string; workspacePath: string }): Promise<PolicyFinding[]> {
  if (rule.type === "forbidden_regex") return evalForbiddenRegex(rule, ctx);
  if (rule.type === "terraform_open_ingress") return evalTerraformOpenIngress(rule, ctx);
  if (rule.type === "k8s_security_context_baseline") return evalK8sSecurityContext(rule, ctx);
  if (rule.type === "github_actions_permissions") return evalGithubActionsPermissions(rule, ctx);
  return [];
}

async function loadPackManifest(packDir: string): Promise<PolicyPackManifest> {
  const raw = JSON.parse(await fs.readFile(path.join(packDir, "pack.json"), "utf8"));
  return PolicyPackManifestSchema.parse(raw);
}

async function loadPolicyFiles(packDir: string): Promise<PolicyFile[]> {
  const entries = (await fs.readdir(packDir)).filter((n) => n.toLowerCase().endsWith(".policy.json")).sort((a, b) => a.localeCompare(b));
  const out: PolicyFile[] = [];
  for (const name of entries) {
    const raw = JSON.parse(await fs.readFile(path.join(packDir, name), "utf8"));
    out.push(PolicyFileSchema.parse(raw));
  }
  return out;
}

export async function runPolicyPack(params: {
  packDir: string;
  workspacePath: string;
}): Promise<PolicyRunResult> {
  const executedAt = nowIso();
  const pack = await loadPackManifest(params.packDir);
  const policies = await loadPolicyFiles(params.packDir);

  const findings: PolicyFinding[] = [];
  let rulesEvaluated = 0;
  for (const p of policies) {
    for (const r of p.rules) {
      rulesEvaluated += 1;
      findings.push(...(await evalRule(r, { packId: pack.packId, policyId: p.id, workspacePath: params.workspacePath })));
    }
  }

  const findingsBySeverity: Record<string, number> = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const f of findings) findingsBySeverity[f.severity] = (findingsBySeverity[f.severity] ?? 0) + 1;

  const ok = findings.length === 0;
  return PolicyRunResultSchema.parse({
    contractVersion: CONTRACT_SCHEMA_VERSION,
    executedAt,
    pack,
    workspacePath: params.workspacePath,
    ok,
    findings,
    summary: {
      policiesEvaluated: policies.length,
      rulesEvaluated,
      findingsBySeverity,
      findingsTotal: findings.length,
    },
  });
}

