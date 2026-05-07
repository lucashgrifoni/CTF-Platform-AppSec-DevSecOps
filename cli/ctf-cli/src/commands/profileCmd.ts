import { Command } from "commander";

import { createOrActivateProfile } from "@appsec/platform-core";

import { createWriter } from "../output";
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
}
