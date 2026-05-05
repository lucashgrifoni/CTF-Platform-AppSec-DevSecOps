import { Command } from "commander";

import { createOrActivateProfile } from "@appsec/platform-core";

import { createWriter } from "../output";
import { msg } from "../messages/index.js";

export function registerProfile(parent: Command) {
  const prof = parent.command("profile").description("Perfil local (leaderboard e progresso)");

  prof
    .command("set")
    .description("Cria ou activa perfil por nome apresentado")
    .argument("<displayName>", "Nome do participante")
    .action(async function (this: Command, displayName: string) {
      const w = createWriter(this);
      const profile = await createOrActivateProfile({ displayName });
      w.emitJson({ ok: true, profile });
      w.line(msg.PROFILE_ACTIVE(profile.displayName, profile.profileId));
    });
}
