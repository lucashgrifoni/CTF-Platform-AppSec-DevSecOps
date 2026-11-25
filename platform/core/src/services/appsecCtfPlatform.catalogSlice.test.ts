import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { bootstrapLab, getCatalogMatrix, listChallenges, resolveChallengeManifest } from "./appsecCtfPlatform";

describe("appsecCtfPlatform catalog slice", () => {
  it("preserves catalog read and manifest resolution", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-catalog-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();

      const matrix = await getCatalogMatrix();
      const listed = await listChallenges();
      expect(matrix.projects).toEqual(listed.projects);
      expect(matrix.challenges).toEqual(listed.challenges);
      expect(matrix.challenges.length).toBeGreaterThan(0);

      const first = matrix.challenges[0];
      const resolved = await resolveChallengeManifest({ challengeId: first.id });
      expect(resolved).toEqual(first);
    } finally {
      // Assigning `undefined` to a process.env property stores the STRING
      // "undefined", which would make getStateDir() resolve to <cwd>/undefined.
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});
