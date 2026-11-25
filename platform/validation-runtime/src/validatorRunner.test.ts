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
    // The lab test, not a text pattern, is what rejects the starter.
    expect(reportVuln.executableTest.phaseStatus).toBe("failed");

    /**
     * This fixture used to carry diff-style "+" prefixes on every line ("\n+  const ..."),
     * so what it wrote was not valid JavaScript and could never have run. The test still
     * passed, because the only grader was the static validator matching text — it saw
     * `path.resolve` and `startsWith` and was satisfied. Now that `runChallengeValidator`
     * also executes the lab test, the fixture has to be real code, which is the point.
     */
    const fixed = [
      'const path = require("node:path");',
      "",
      "function resolvePath(baseDir, userPath) {",
      "  const canonicalBase = path.resolve(baseDir);",
      "  const resolved = path.resolve(canonicalBase, userPath);",
      "",
      "  if (!resolved.startsWith(canonicalBase + path.sep) && resolved !== canonicalBase) {",
      '    throw new Error("Invalid path: outside of baseDir boundary");',
      "  }",
      "",
      "  return resolved;",
      "}",
      "",
      "module.exports = { resolvePath };",
      "",
    ].join("\n");

    await fs.writeFile(path.join(workspacePath, "lib", "pathResolver.js"), fixed, "utf8");

    const reportFixed = await runChallengeValidator({ workspacePath, manifest, challengePackagePath });
    expect(isValidationSuccess(reportFixed)).toBe(true);
    expect(reportFixed.finalDecision).toBe("pass");
    // The behavioural grader must have actually run and agreed, not been skipped.
    expect(reportFixed.executableTest.phaseStatus).toBe("passed");

    // A correct fix that never calls startsWith must pass too: the static validator used to
    // require `startsWith(`, the prefix comparison the sibling-directory case defeats.
    const relativeFix = [
      'const path = require("node:path");',
      "function resolvePath(baseDir, userPath) {",
      "  const resolved = path.resolve(baseDir, userPath);",
      "  const route = path.relative(path.resolve(baseDir), resolved);",
      '  if (route === ".." || route.split(path.sep)[0] === ".." || path.isAbsolute(route)) {',
      '    throw new Error("Invalid path: outside of baseDir boundary");',
      "  }",
      "  return resolved;",
      "}",
      "module.exports = { resolvePath };",
      "",
    ].join("\n");
    await fs.writeFile(path.join(workspacePath, "lib", "pathResolver.js"), relativeFix, "utf8");
    const reportRelative = await runChallengeValidator({ workspacePath, manifest, challengePackagePath });
    expect(reportRelative.finalDecision).toBe("pass");
  });

  /**
   * `challenge validate` recorded executableTest as "skipped" unconditionally, so the
   * static validator's opinion was the whole verdict. Since that validator matches text,
   * a workspace could satisfy it while remaining exploitable — and `validate` paid points
   * for it while the platform's own lab test said the opposite.
   */
  it("fails a workspace that satisfies the static patterns but is still exploitable", async () => {
    const repoRoot = path.resolve(__dirname, "../../../");
    const challengeId = "fix-path-traversal-01";
    const challengePackagePath = path.join(repoRoot, "projects", "challenges", challengeId);

    const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-"));
    createdDirs.push(workspaceRoot);
    const workspacePath = path.join(workspaceRoot, "workspace");
    await copyDirRecursive({ src: path.join(challengePackagePath, "starter"), dst: workspacePath });

    const manifest: ChallengeManifest = ChallengeManifestInputSchema.parse({
      id: challengeId,
      projectId: "web-monolith-security",
      title: "Fix Path Traversal (Fix-it)",
      difficulty: "easy",
      severity: "high",
      tags: ["appsec"],
      validator: { entry: "validator.js", validatorId: "static-path-traversal-check" },
    });

    // Mentions path.resolve and computes a startsWith boundary — then ignores it and
    // returns the escaped path anyway.
    const looksFixed = [
      'const path = require("node:path");',
      "",
      "function resolvePath(baseDir, userPath) {",
      "  const canonicalBase = path.resolve(baseDir);",
      "  const resolved = path.resolve(canonicalBase, userPath);",
      "  const inside = resolved.startsWith(canonicalBase + path.sep);",
      "  return resolved;",
      "}",
      "",
      "module.exports = { resolvePath };",
      "",
    ].join("\n");
    await fs.writeFile(path.join(workspacePath, "lib", "pathResolver.js"), looksFixed, "utf8");

    const report = await runChallengeValidator({ workspacePath, manifest, challengePackagePath });

    expect(report.challengeSpecific.findings).toHaveLength(0);
    expect(report.executableTest.phaseStatus).toBe("failed");
    expect(report.finalDecision).toBe("fail");
    expect(isValidationSuccess(report)).toBe(false);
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
