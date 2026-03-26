import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { bootstrapLab, createOrActivateProfile, listChallenges, listProgressForProfile, startChallenge } from "./appsecCtfPlatform";

describe("appsecCtfPlatform challenge lifecycle slice", () => {
  it("preserva startChallenge com inicialização de progresso e timestamps de início", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-challenge-lifecycle-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "Lifecycle Runner" });
      const { challenges } = await listChallenges();
      expect(challenges.length).toBeGreaterThan(0);

      const challenge = challenges[0];
      const started = await startChallenge({ profileId: profile.profileId, challengeId: challenge.id });

      const rows = await listProgressForProfile({ profileId: profile.profileId });
      const row = rows.find((progress) => progress.challengeId === challenge.id);
      expect(row).toBeDefined();
      expect(row?.workspacePath).toBe(started.workspacePath);
      expect(row?.workshopStep).toBe("workspace");
      expect(row?.attempts).toBe(0);
      expect(row?.startedAt).toBeDefined();
      expect(row?.updatedAt).toBe(row?.startedAt);
    } finally {
      process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});
