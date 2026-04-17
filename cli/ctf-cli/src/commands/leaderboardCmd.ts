import { Command } from "commander";

import { buildLocalLeaderboardView } from "@appsec/platform-core";

import { createWriter } from "../output";
import { fmt } from "../format.js";

const DEMO_PROFILE_IDS = new Set(["p-demo-playablecore"]);
const DEMO_DISPLAY_NAMES = new Set(["PlayableCore"]);

export function registerLeaderboard(parent: Command) {
  const lb = parent.command("leaderboard").description("Leaderboard local");

  lb.command("show")
    .description("Mostra ranking agregado por participante (derivado de submissões)")
    .option("--include-demo", "Incluir perfis de demonstração no ranking", false)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const includeDemo = this.opts<{ includeDemo?: boolean }>().includeDemo ?? false;
      const view = await buildLocalLeaderboardView();
      const entries = includeDemo
        ? view.entries
        : view.entries.filter((e) => !DEMO_PROFILE_IDS.has(e.profileId) && !DEMO_DISPLAY_NAMES.has(e.displayName));
      w.emitJson({ ...view, entries });
      w.line(`${fmt.bold("Leaderboard")} ${fmt.muted(`(local | ${entries.length} participantes | ${view.generatedAt})`)}`);
      w.line(fmt.separator(52));
      w.line(fmt.bold(`  ${"#".padStart(3)}  ${"Nome".padEnd(22)}  ${"Score".padStart(7)}   Completados`));
      w.line(fmt.separator(52));
      entries.forEach((e, i) => {
        const rank = String(i + 1).padStart(3);
        const name = e.displayName.padEnd(22);
        const score = fmt.points(e.totalScore).padStart(7);
        w.line(`  ${rank}  ${name}  ${score}   ${e.completedChallenges.length}`);
      });
    });
}
