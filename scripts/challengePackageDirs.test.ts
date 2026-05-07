import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { collectMissingChallengePackageDirs } from "./challengePackageDirs";

describe("collectMissingChallengePackageDirs", () => {
  it("reports missing folder", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-validate-catalog-"));
    const errs = collectMissingChallengePackageDirs(["missing-challenge-xyz"], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("missing-challenge-xyz");
    expect(errs[0]).toContain("projects/challenges/missing-challenge-xyz");
  });

  it("accepts an existing package directory", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-validate-catalog-"));
    const id = "pkg-ok-01";
    fs.mkdirSync(path.join(tmp, "projects", "challenges", id), { recursive: true });
    expect(collectMissingChallengePackageDirs([id], tmp)).toEqual([]);
  });

  it("fails if the path exists but is not a directory", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-validate-catalog-"));
    const id = "not-a-dir";
    const p = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, "x", "utf8");
    const errs = collectMissingChallengePackageDirs([id], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("is not a directory");
  });
});
