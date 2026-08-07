import { afterAll, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { ChallengeManifestInputSchema, isValidationSuccess, type ChallengeManifest } from "@appsec/contracts";
import { runChallengeValidator } from "./validatorRunner";

async function copyDirRecursive(params: { src: string; dst: string }): Promise<void> {
  const { src, dst } = params;
  await fs.mkdir(dst, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const from = path.join(src, entry.name);
    const to = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      await copyDirRecursive({ src: from, dst: to });
    } else if (entry.isFile()) {
      await fs.copyFile(from, to);
    }
  }
}

/** Temp dirs created by the cases below, removed so runs do not accumulate. */
const createdDirs: string[] = [];

afterAll(async () => {
  await Promise.allSettled(createdDirs.map((d) => fs.rm(d, { recursive: true, force: true })));
});
describe("validation-runtime", () => {
  it("detects vulnerability and accepts remediation on the first challenge", async () => {
    const repoRoot = path.resolve(__dirname, "../../../");
    const challengeId = "fix-path-traversal-01";

    const challengePackagePath = path.join(repoRoot, "projects", "challenges", challengeId);
    const starterPath = path.join(challengePackagePath, "starter");

    const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-"));
    createdDirs.push(workspaceRoot);
    const workspacePath = path.join(workspaceRoot, "workspace");
    await copyDirRecursive({ src: starterPath, dst: workspacePath });

    const manifest: ChallengeManifest = ChallengeManifestInputSchema.parse({
      id: challengeId,
      projectId: "web-monolith-security",
      title: "Fix Path Traversal (Fix-it)",
      difficulty: "easy",
      severity: "high",
      tags: ["appsec"],
      validator: { entry: "validator.js", validatorId: "static-path-traversal-check" },
    });

    const reportVuln = await runChallengeValidator({ workspacePath, manifest, challengePackagePath });
    expect(isValidationSuccess(reportVuln)).toBe(false);
    expect(reportVuln.challengeSpecific.findings.some((f) => f.code === "unsafe-path-join")).toBe(true);

    const fixed = `const path = require("node:path");\n+\n+function resolvePath(baseDir, userPath) {\n+  const resolved = path.resolve(baseDir, userPath);\n+  const canonicalBase = path.resolve(baseDir);\n+\n+  if (!resolved.startsWith(canonicalBase + path.sep) && resolved !== canonicalBase) {\n+    throw new Error("Invalid path: outside of baseDir boundary");\n+  }\n+\n+  return resolved;\n+}\n+\n+module.exports = { resolvePath };\n+`;

    await fs.writeFile(path.join(workspacePath, "lib", "pathResolver.js"), fixed, "utf8");

    const reportFixed = await runChallengeValidator({ workspacePath, manifest, challengePackagePath });
    expect(isValidationSuccess(reportFixed)).toBe(true);
    expect(reportFixed.finalDecision).toBe("pass");
  });

  it("does not approve when plugin returns ok=true with findings", async () => {
    const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-"));
    createdDirs.push(workspaceRoot);
    const workspacePath = path.join(workspaceRoot, "workspace");
    const challengePackagePath = path.join(workspaceRoot, "challenge");
    await fs.mkdir(workspacePath, { recursive: true });
    await fs.mkdir(path.join(challengePackagePath, "validator"), { recursive: true });
    await fs.writeFile(
      path.join(challengePackagePath, "validator", "validator.js"),
      `module.exports.validate = async () => ({ ok: true, findings: [{ code: "should-fail", message: "finding", severity: "high" }] });`,
      "utf8",
    );

    const manifest: ChallengeManifest = ChallengeManifestInputSchema.parse({
      id: "api-security-01",
      projectId: "api-security-fundamentals",
      title: "BOLA",
      difficulty: "easy",
      severity: "high",
      tags: ["appsec"],
      validator: { entry: "validator.js", validatorId: "test-validator" },
    });

    const report = await runChallengeValidator({ workspacePath, manifest, challengePackagePath });
    expect(report.finalDecision).toBe("fail");
    expect(report.challengeSpecific.findings.length).toBeGreaterThan(0);
  });

  it("fails explicitly when plugin returns invalid contract", async () => {
    const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-"));
    createdDirs.push(workspaceRoot);
    const workspacePath = path.join(workspaceRoot, "workspace");
    const challengePackagePath = path.join(workspaceRoot, "challenge");
    await fs.mkdir(workspacePath, { recursive: true });
    await fs.mkdir(path.join(challengePackagePath, "validator"), { recursive: true });
    await fs.writeFile(
      path.join(challengePackagePath, "validator", "validator.js"),
      `module.exports.validate = async () => ({ ok: "yes", findings: "invalid" });`,
      "utf8",
    );

    const manifest: ChallengeManifest = ChallengeManifestInputSchema.parse({
      id: "api-security-01",
      projectId: "api-security-fundamentals",
      title: "BOLA",
      difficulty: "easy",
      severity: "high",
      tags: ["appsec"],
      validator: { entry: "validator.js", validatorId: "test-validator" },
    });

    const report = await runChallengeValidator({ workspacePath, manifest, challengePackagePath });
    expect(report.finalDecision).toBe("fail");
    expect(report.challengeSpecific.findings.some((f) => f.code === "validator-execution-failed")).toBe(true);
  });
});
