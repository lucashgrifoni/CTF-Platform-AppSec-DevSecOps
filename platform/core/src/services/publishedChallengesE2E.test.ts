import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { buildDashboardAggregateForProfile } from "./dashboardApplication";
import { buildLocalLeaderboardView } from "./leaderboardApplication";
import { bootstrapLab, createOrActivateProfile, listChallenges, startChallenge, validateChallenge } from "./appsecCtfPlatform";

describe("published challenges e2e loop", () => {
  it("executa start->validate e projeções para todos published", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-e2e-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "E2E Runner" });
      const { challenges } = await listChallenges();
      const published = challenges.filter((c) => c.status === "published");
      expect(published.length).toBeGreaterThan(0);

      for (const challenge of published) {
        await startChallenge({ profileId: profile.profileId, challengeId: challenge.id });
        const { report } = await validateChallenge({ profileId: profile.profileId, challengeId: challenge.id });
        expect(report.finalDecision === "pass" || report.finalDecision === "fail").toBe(true);
      }

      const leaderboard = await buildLocalLeaderboardView();
      const dashboard = await buildDashboardAggregateForProfile({ profileId: profile.profileId });
      expect(leaderboard.entries).toBeDefined();
      expect((dashboard.overall?.attempted ?? 0)).toBeGreaterThanOrEqual(published.length);
    } finally {
      process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});

