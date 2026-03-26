import fs from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { parseMasterChallengeMatrix } from "@appsec/contracts";

import { getMasterMatrixPath, getRepoRootDir } from "../infrastructure/repo/repoPaths";

describe("challenge package consistency", () => {
  it("todos os challenges published têm package mínimo consistente", async () => {
    const raw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8"));
    const matrix = parseMasterChallengeMatrix(raw);
    const published = matrix.challenges.filter((c) => c.status === "published");

    for (const ch of published) {
      const pkgDir = path.join(getRepoRootDir(), "projects", "challenges", ch.id);
      const challengeJson = path.join(pkgDir, "challenge.json");
      const starterReadme = path.join(pkgDir, "starter", "README.md");
      const validatorEntry = path.join(pkgDir, "validator", ch.validator.entry);

      await expect(fs.stat(pkgDir), `${ch.id}: package dir ausente`).resolves.toBeTruthy();
      await expect(fs.stat(challengeJson), `${ch.id}: challenge.json ausente`).resolves.toBeTruthy();
      await expect(fs.stat(starterReadme), `${ch.id}: starter/README.md ausente`).resolves.toBeTruthy();
      await expect(fs.stat(validatorEntry), `${ch.id}: validator entry ausente`).resolves.toBeTruthy();

      const chJsonRaw = JSON.parse(await fs.readFile(challengeJson, "utf8"));
      expect(chJsonRaw.id, `${ch.id}: id divergente`).toBe(ch.id);
      expect(chJsonRaw.projectId, `${ch.id}: projectId divergente`).toBe(ch.projectId);
      expect(chJsonRaw.status, `${ch.id}: status divergente`).toBe(ch.status);
    }
  });
});

