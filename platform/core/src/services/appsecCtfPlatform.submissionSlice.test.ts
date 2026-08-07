import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  bootstrapLab,
  createOrActivateProfile,
  getLeaderboardSnapshot,
  listChallenges,
  listProgressForProfile,
  startChallenge,
  submitEvidence,
  validateChallenge,
} from "./appsecCtfPlatform";
import { generateEvidenceBundleTemplate } from "./evidenceTemplateApplication";

describe("appsecCtfPlatform submission slice", () => {
  it("preserves submitEvidence orchestration with progress and leaderboard", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-submission-slice-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "Submission Runner" });
      const { challenges } = await listChallenges();
      const published = challenges.find((challenge) => challenge.status === "published");
      expect(published).toBeDefined();
      if (!published) return;

      await startChallenge({ profileId: profile.profileId, challengeId: published.id });
      await validateChallenge({ profileId: profile.profileId, challengeId: published.id });

      const bundle = await generateEvidenceBundleTemplate({
        challengeId: published.id,
        profile,
      });
      const bundlePath = path.join(tempHome, `${bundle.submissionId}.json`);
      await fs.writeFile(bundlePath, JSON.stringify(bundle, null, 2), "utf8");

      const submitted = await submitEvidence({
        profileId: profile.profileId,
        challengeId: published.id,
        evidenceBundlePath: bundlePath,
      });
      expect(typeof submitted.points).toBe("number");
      expect(Array.isArray(submitted.leaderboard.entries)).toBe(true);

      const progressRows = await listProgressForProfile({ profileId: profile.profileId });
      const progress = progressRows.find((row) => row.challengeId === published.id);
      expect(progress?.workshopStep).toBe("submit");

      const leaderboard = await getLeaderboardSnapshot();
      expect(Array.isArray(leaderboard.entries)).toBe(true);
    } finally {
      // Assigning `undefined` to a process.env property stores the STRING
      // "undefined", which would make getStateDir() resolve to <cwd>/undefined.
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});
