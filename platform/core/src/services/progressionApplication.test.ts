import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { PlayerProgressionSchema, SubmissionProgressionDeltaSchema } from "@appsec/contracts";

import { getChallengePackagePath } from "../infrastructure/repo/repoPaths";
import { bootstrapLab, createOrActivateProfile, listChallenges, startChallenge, submitEvidence, validateChallenge } from "./appsecCtfPlatform";
import { generateEvidenceBundleTemplate } from "./evidenceTemplateApplication";
import { buildLocalLeaderboardView } from "./leaderboardApplication";
import { getPlayerProgression } from "./progressionApplication";

const MISSION = "fix-path-traversal-01";

describe("progression application", () => {
  it("derives progression from real state and returns the submission delta", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-progression-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "Progression Runner" });
      const { projects, challenges } = await listChallenges();
      const missionCount = challenges.filter((c) => c.format === "mission" || c.format === "operation").length;
      const sectorCount = projects.filter(
        (p) => p.id !== "expert-operations" && challenges.some((c) => c.projectId === p.id && c.format !== "concept"),
      ).length;

      const fresh = await getPlayerProgression({ profileId: profile.profileId });
      expect(PlayerProgressionSchema.safeParse(fresh).success).toBe(true);
      expect(fresh.displayName).toBe("Progression Runner");
      expect(fresh.xp).toBe(0);
      expect(fresh.missions).toEqual({ cleared: 0, total: missionCount });
      expect(fresh.badges).toHaveLength(6 + sectorCount);
      expect(fresh.badges.every((b) => !b.unlocked)).toBe(true);

      // Pass the mission with its reference fix, validating once.
      const { workspacePath } = await startChallenge({ profileId: profile.profileId, challengeId: MISSION });
      await fs.copyFile(
        path.join(getChallengePackagePath(MISSION), "solution", "fixed", "lib", "pathResolver.js"),
        path.join(workspacePath, "lib", "pathResolver.js"),
      );
      const { report } = await validateChallenge({ profileId: profile.profileId, challengeId: MISSION });
      expect(report.finalDecision).toBe("pass");

      const bundle = await generateEvidenceBundleTemplate({ challengeId: MISSION, profile });
      const bundlePath = path.join(tempHome, `${bundle.submissionId}.json`);
      await fs.writeFile(bundlePath, JSON.stringify(bundle, null, 2), "utf8");

      const dry = await submitEvidence({ profileId: profile.profileId, challengeId: MISSION, evidenceBundlePath: bundlePath, dryRun: true });
      expect(dry.progression).toBeUndefined();

      const submitted = await submitEvidence({ profileId: profile.profileId, challengeId: MISSION, evidenceBundlePath: bundlePath });
      const delta = submitted.progression;
      expect(SubmissionProgressionDeltaSchema.safeParse(delta).success).toBe(true);
      expect(delta?.before.xp).toBe(0);
      expect(delta?.after.xp).toBe(submitted.points);
      expect(delta?.after.missions.cleared).toBe(1);
      expect(delta?.newBadges).toEqual(["first-blood", "clean-run"]);
      expect(delta?.leveledUp).toBe(submitted.points >= 100);
      expect(delta?.rank).toEqual({ before: null, after: 1 });

      // XP is the number the local leaderboard shows.
      const view = await buildLocalLeaderboardView();
      expect(view.entries.find((e) => e.profileId === profile.profileId)?.totalScore).toBe(delta?.after.xp);
      expect(await getPlayerProgression({ profileId: profile.profileId })).toEqual(delta?.after);
    } finally {
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});
