import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { collectChallengeJsonZodErrors } from "./challengeManifestGate";

const minimalValidManifest = (id: string) => ({
  id,
  projectId: "web-monolith-security",
  title: "Minimal test title",
  category: "appsec",
  difficulty: "easy",
  severity: "low",
  status: "published",
  technicalTags: ["test"],
  learningObjectives: ["obj"],
  validationType: "static_analysis",
  validator: { entry: "validator.js" },
});

describe("collectChallengeJsonZodErrors", () => {
  it("accepts a valid challenge.json with id aligned with the folder", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-valid-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(path.join(pkg, "challenge.json"), JSON.stringify(minimalValidManifest(id), null, 2), "utf8");
    expect(collectChallengeJsonZodErrors([id], tmp)).toEqual([]);
  });

  it("reports invalid JSON", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-badjson-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(path.join(pkg, "challenge.json"), "{", "utf8");
    const errs = collectChallengeJsonZodErrors([id], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("unreadable");
  });

  it("reports Zod failure (incomplete manifest)", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-zodfail-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(path.join(pkg, "challenge.json"), JSON.stringify({ id }), "utf8");
    const errs = collectChallengeJsonZodErrors([id], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("does not conform");
  });

  it("reports id in the file differing from package id", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-mismatch-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    const wrong = minimalValidManifest("other-id-slug-99");
    fs.writeFileSync(path.join(pkg, "challenge.json"), JSON.stringify(wrong, null, 2), "utf8");
    const errs = collectChallengeJsonZodErrors([id], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("differs");
  });
});
