import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import type { ChallengeManifest } from "@appsec/contracts";

import { runChallengeLabTests } from "./runner";

const createdDirs: string[] = [];

afterAll(async () => {
  await Promise.allSettled(createdDirs.map((d) => fs.rm(d, { recursive: true, force: true })));
});

async function mkTmpDir(prefix: string) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  createdDirs.push(dir);
  return dir;
}

function manifest(): ChallengeManifest {
  return {
    id: "fix-path-traversal-01",
    projectId: "foundations",
    title: "Fixture",
    category: "appsec",
    difficulty: "easy",
    severity: "high",
    status: "published",
    format: "mission",
    technicalTags: [],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "validator.js" },
  };
}

describe("lab-tests-runtime", () => {
  it("faz parse do runner legacy (ok/findings) em LabTestRunResult", async () => {
    const ws = await mkTmpDir("appsec-ctf-ws-");
    // workspace vazio → legacy test do fix-path-traversal falha em missing-module.
    const r = await runChallengeLabTests({
      manifest: manifest(),
      challengePackagePath: path.join(process.cwd(), "projects", "challenges", "fix-path-traversal-01"),
      workspacePath: ws,
    });
    expect(r.kind).toBe("ok");
    if (r.kind === "ok") {
      expect(r.result.challengeId).toBe("fix-path-traversal-01");
      expect(typeof r.result.summary.total).toBe("number");
    }
  });
});

