import { Command } from "commander";

import { buildLocalLeaderboardView } from "@appsec/platform-core";

import { createWriter } from "../output";

export function registerLeaderboard(parent: Command) {
  const lb = parent.command("leaderboard").description("Leaderboard local");

  lb.command("show")
    .description("Mostra ranking agregado por participante (derivado de submissões)")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const view = await buildLocalLeaderboardView();
      w.emitJson(view);
      w.line(`Leaderboard (local) | entries=${view.entries.length} | generatedAt=${view.generatedAt}`);
      for (const e of view.entries) {
        w.line(`- ${e.displayName} | total=${e.totalScore} | completados=${e.completedChallenges.length} | sucesso=${(e.validationSuccessRate * 100).toFixed(1)}%`);
      }
    });
}
