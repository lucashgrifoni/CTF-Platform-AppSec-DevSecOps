import fs from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { parseMasterChallengeMatrix } from "@appsec/contracts";

import { getChallengePackagePath, getMasterMatrixPath } from "../infrastructure/repo/repoPaths";

describe("challenge package consistency", () => {
  it("all published challenges have a consistent minimum package", async () => {
    const raw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8"));
    const matrix = parseMasterChallengeMatrix(raw);
    const published = matrix.challenges.filter((c) => c.status === "published");

    for (const ch of published) {
      // Expert operations live in projects/expert/<id>/; the resolver checks there first.
      const pkgDir = getChallengePackagePath(ch.id);
      const challengeJson = path.join(pkgDir, "challenge.json");
      const starterReadme = path.join(pkgDir, "starter", "README.md");
      const validatorEntry = path.join(pkgDir, "validator", ch.validator.entry);

      await expect(fs.stat(pkgDir), `${ch.id}: package dir missing`).resolves.toBeTruthy();
      await expect(fs.stat(challengeJson), `${ch.id}: challenge.json missing`).resolves.toBeTruthy();
      await expect(fs.stat(starterReadme), `${ch.id}: starter/README.md missing`).resolves.toBeTruthy();
      await expect(fs.stat(validatorEntry), `${ch.id}: validator entry missing`).resolves.toBeTruthy();

      const chJsonRaw = JSON.parse(await fs.readFile(challengeJson, "utf8"));
      expect(chJsonRaw.id, `${ch.id}: divergent id`).toBe(ch.id);
      expect(chJsonRaw.projectId, `${ch.id}: divergent projectId`).toBe(ch.projectId);
      expect(chJsonRaw.status, `${ch.id}: divergent status`).toBe(ch.status);
    }
  });
});

