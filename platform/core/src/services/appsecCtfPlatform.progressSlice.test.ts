import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  bootstrapLab,
  createOrActivateProfile,
  listAllProgress,
  listChallenges,
  listProgressForProfile,
  startChallenge,
} from "./appsecCtfPlatform";

describe("appsecCtfPlatform progress slice", () => {
  it("preserves persistence and progress projection per profile", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-progress-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "Progress Runner" });
      const { challenges } = await listChallenges();
      expect(challenges.length).toBeGreaterThan(0);

      const selected = challenges.slice(0, Math.min(2, challenges.length)).reverse();
      for (const challenge of selected) {
        await startChallenge({ profileId: profile.profileId, challengeId: challenge.id });
      }

      const all = await listAllProgress();
      const mine = await listProgressForProfile({ profileId: profile.profileId });
      expect(mine.length).toBe(selected.length);
      expect(all.some((row) => row.profileId === profile.profileId)).toBe(true);

      const sortedChallengeIds = [...mine.map((row) => row.challengeId)].sort((a, b) => a.localeCompare(b));
      expect(mine.map((row) => row.challengeId)).toEqual(sortedChallengeIds);
      expect(mine.every((row) => row.workspacePath.length > 0)).toBe(true);
    } finally {
      // Assigning `undefined` to a process.env property stores the STRING
      // "undefined", which would make getStateDir() resolve to <cwd>/undefined.
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});
