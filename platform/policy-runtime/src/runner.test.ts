import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { runPolicyPack } from "./runner";

const packsRoot = path.join(process.cwd(), "policies", "packs");
const cicdPack = path.join(packsRoot, "cicd-secrets-and-permissions");

const createdDirs: string[] = [];

afterAll(async () => {
  await Promise.allSettled(createdDirs.map((d) => fs.rm(d, { recursive: true, force: true })));
});

async function mkTmpDir(prefix: string) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  createdDirs.push(dir);
  return dir;
}

async function workspaceWithWorkflow(content: string): Promise<string> {
  const ws = await mkTmpDir("appsec-ctf-policy-ws-");
  await fs.mkdir(path.join(ws, ".github", "workflows"), { recursive: true });
  await fs.writeFile(path.join(ws, ".github", "workflows", "ci.yml"), content, "utf8");
  return ws;
}

function ruleIds(findings: Array<{ ruleId: string }>): string[] {
  return [...new Set(findings.map((f) => f.ruleId))].sort();
}

/**
 * The previous single test used a fixture that tripped both rules at once and
 * only asserted `findings.length > 0`, so it could not tell which rule fired —
 * a rule could break entirely and the test would still pass. Each rule now has
 * an isolated positive case and a negative case.
 */
describe("policy-runtime — cicd-secrets-and-permissions", () => {
  it("flags excessive workflow permissions", async () => {
    const ws = await workspaceWithWorkflow("name: ci\npermissions: write-all\njobs: {}\n");
    const r = await runPolicyPack({ packDir: cicdPack, workspacePath: ws });

    expect(r.pack.packId).toBe("edu.cicd.secrets-and-permissions");
    expect(r.ok).toBe(false);
    expect(ruleIds(r.findings)).toContain("github-actions-permissions");
    expect(r.findings.find((f) => f.ruleId === "github-actions-permissions")?.severity).toBe("medium");
  });

  it("flags a plaintext secret in a workflow", async () => {
    const ws = await workspaceWithWorkflow("name: ci\njobs: {}\ntoken: abc123\n");
    const r = await runPolicyPack({ packDir: cicdPack, workspacePath: ws });

    expect(r.ok).toBe(false);
    expect(ruleIds(r.findings)).toContain("forbidden-plaintext-secrets");
    expect(r.findings.find((f) => f.ruleId === "forbidden-plaintext-secrets")?.severity).toBe("high");
  });

  it("reports both rules when both are violated", async () => {
    const ws = await workspaceWithWorkflow("name: ci\npermissions: write-all\njobs: {}\npassword: hunter2\n");
    const r = await runPolicyPack({ packDir: cicdPack, workspacePath: ws });

    expect(ruleIds(r.findings)).toEqual(["forbidden-plaintext-secrets", "github-actions-permissions"]);
  });

  it("passes a workflow with least-privilege permissions and no secret", async () => {
    const ws = await workspaceWithWorkflow("name: ci\npermissions:\n  contents: read\njobs: {}\n");
    const r = await runPolicyPack({ packDir: cicdPack, workspacePath: ws });

    expect(r.findings).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it("reports the offending file path so a finding is actionable", async () => {
    const ws = await workspaceWithWorkflow("name: ci\npermissions: write-all\njobs: {}\n");
    const r = await runPolicyPack({ packDir: cicdPack, workspacePath: ws });

    const finding = r.findings.find((f) => f.ruleId === "github-actions-permissions");
    expect(finding?.filePath).toMatch(/ci\.yml$/);
  });
});
