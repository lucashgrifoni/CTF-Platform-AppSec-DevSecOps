import { Command } from "commander";

import { createOrActivateProfile, getActiveProfile, getPlayerProgression } from "@appsec/platform-core";

import { cliExitFail, createWriter } from "../output";
import { fmt } from "../format.js";
import { msg } from "../messages/index.js";

export function registerProfile(parent: Command) {
  const prof = parent.command("profile").description("Local profile (leaderboard and progress)");

  prof
    .command("set")
    .description("Create or activate a profile by display name")
    .argument("<displayName>", "Participant name")
    .action(async function (this: Command, displayName: string) {
      const w = createWriter(this);
      const profile = await createOrActivateProfile({ displayName });
      w.emitJson({ ok: true, profile });
      w.line(msg.PROFILE_ACTIVE(profile.displayName, profile.profileId));
    });

  prof
    .command("show")
    .description("Show the active profile's level, XP, cleared missions and badges")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const p = await getPlayerProgression({ profileId: profile.profileId });
      w.emitJson(p);
      w.line(fmt.bold(msg.PROFILE_NAME(p.displayName, p.profileId)));
      w.line(msg.PROFILE_LEVEL(p.level.level, p.level.title));
      w.line(
        p.level.nextLevelXp === null || p.level.nextTitle === null
          ? msg.PROFILE_XP_MAX(p.xp)
          : msg.PROFILE_XP(p.xp, p.level.nextLevelXp - p.xp, p.level.nextTitle),
      );
      w.line(msg.PROFILE_MISSIONS(p.missions.cleared, p.missions.total));
      const unlocked = p.badges.filter((b) => b.unlocked);
      w.line(msg.PROFILE_BADGES(unlocked.length, p.badges.length - unlocked.length));
      for (const b of unlocked) w.line(`  ${fmt.success("+")} ${b.name} ${fmt.muted(`- ${b.description}`)}`);
    });
}
