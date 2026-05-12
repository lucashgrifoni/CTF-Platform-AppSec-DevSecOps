import { Command } from "commander";

import { buildLocalLeaderboardView } from "@appsec/platform-core";

import { createWriter } from "../output";
import { fmt } from "../format.js";

const DEMO_PROFILE_IDS = new Set(["p-demo-playablecore"]);
const DEMO_DISPLAY_NAMES = new Set(["PlayableCore"]);

export function registerLeaderboard(parent: Command) {
  const lb = parent.command("leaderboard").description("Local leaderboard");

  lb.command("show")
    .description("Show ranking aggregated per participant (derived from submissions)")
    .option("--include-demo", "Include demo profiles in the ranking", false)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const includeDemo = this.opts<{ includeDemo?: boolean }>().includeDemo ?? false;
      const view = await buildLocalLeaderboardView();
      const entries = includeDemo
        ? view.entries
        : view.entries.filter((e) => !DEMO_PROFILE_IDS.has(e.profileId) && !DEMO_DISPLAY_NAMES.has(e.displayName));
      w.emitJson({ ...view, entries });
      w.line(`${fmt.bold("Leaderboard")} ${fmt.muted(`(local | ${entries.length} participants | ${view.generatedAt})`)}`);
      w.line(fmt.separator(52));
      w.line(fmt.bold(`  ${"#".padStart(3)}  ${"Name".padEnd(22)}  ${"Score".padStart(7)}   Completed`));
      w.line(fmt.separator(52));
      entries.forEach((e, i) => {
        const rank = String(i + 1).padStart(3);
        const name = e.displayName.padEnd(22);
        const rawScore = String(e.totalScore);
        const padded = rawScore.padStart(7);
        const coloredScore = padded.replace(rawScore, fmt.points(e.totalScore));
        w.line(`  ${rank}  ${name}  ${coloredScore}   ${e.completedChallenges.length}`);
      });
    });
}
