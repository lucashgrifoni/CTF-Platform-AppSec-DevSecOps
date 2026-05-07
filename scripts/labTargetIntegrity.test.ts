import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CONTRACT_SCHEMA_VERSION } from "@appsec/contracts";

import { collectLabTargetConsistencyIssues } from "./labTargetIntegrity";

const minimalMatrix = {
  schemaVersion: CONTRACT_SCHEMA_VERSION,
  version: 1,
  projects: [{ id: "web-monolith-security", title: "W", challengeIds: ["fix-path-traversal-01"] }],
  challenges: [
    {
      id: "fix-path-traversal-01",
      projectId: "web-monolith-security",
      title: "T",
      category: "appsec",
      difficulty: "easy",
      severity: "high",
      status: "published",
      technicalTags: [],
      learningObjectives: [],
      validationType: "static_analysis",
      validator: { entry: "validator.js" },
      labTargetProjectId: "path-traversal-lab-v1",
    },
  ],
} as const;

describe("collectLabTargetConsistencyIssues", () => {
  it("fails if projects/lab-targets does not exist but there is a labTargetProjectId", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-lab-target-"));
    const issues = collectLabTargetConsistencyIssues(minimalMatrix as never, tmp);
    expect(issues.some((i) => i.code === "lab-targets-dir-missing")).toBe(true);
  });

  it("OK with a consistent manifest", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-lab-target-"));
    const root = path.join(tmp, "projects", "lab-targets", "path-traversal-lab-v1");
    fs.mkdirSync(root, { recursive: true });
    fs.writeFileSync(
      path.join(root, "manifest.json"),
      JSON.stringify({
        schemaVersion: CONTRACT_SCHEMA_VERSION,
        id: "path-traversal-lab-v1",
        title: "Lab",
        linkedChallengeIds: ["fix-path-traversal-01"],
      }),
      "utf8",
    );
    const issues = collectLabTargetConsistencyIssues(minimalMatrix as never, tmp);
    expect(issues).toEqual([]);
  });

  it("fails if manifest does not list the challenge", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-lab-target-"));
    const root = path.join(tmp, "projects", "lab-targets", "path-traversal-lab-v1");
    fs.mkdirSync(root, { recursive: true });
    fs.writeFileSync(
      path.join(root, "manifest.json"),
      JSON.stringify({
        id: "path-traversal-lab-v1",
        title: "Lab",
        linkedChallengeIds: [],
      }),
      "utf8",
    );
    const issues = collectLabTargetConsistencyIssues(minimalMatrix as never, tmp);
    expect(issues.some((i) => i.code === "lab-target-backlink-missing")).toBe(true);
  });
});
