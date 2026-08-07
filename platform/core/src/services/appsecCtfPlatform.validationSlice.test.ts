import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  bootstrapLab,
  createOrActivateProfile,
  listChallenges,
  listProgressForProfile,
  startChallenge,
  validateChallenge,
} from "./appsecCtfPlatform";

describe("appsecCtfPlatform validation slice", () => {
  it("preserves validateChallenge orchestration and progress update", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-validation-slice-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "Validation Runner" });
      const { challenges } = await listChallenges();
      const published = challenges.find((challenge) => challenge.status === "published");
      expect(published).toBeDefined();
      if (!published) return;

      await startChallenge({ profileId: profile.profileId, challengeId: published.id });
      const validated = await validateChallenge({ profileId: profile.profileId, challengeId: published.id });
      expect(validated.report.finalDecision === "pass" || validated.report.finalDecision === "fail").toBe(true);

      const rows = await listProgressForProfile({ profileId: profile.profileId });
      const progress = rows.find((row) => row.challengeId === published.id);
      expect(progress).toBeDefined();
      expect(progress?.workshopStep).toBe("validate");
      expect(progress?.attempts).toBe(1);
      expect(progress?.lastValidation).toBeDefined();
    } finally {
      // Assigning `undefined` to a process.env property stores the STRING
      // "undefined", which would make getStateDir() resolve to <cwd>/undefined.
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});
