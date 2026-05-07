import { Command } from "commander";

import { buildDashboardAggregateForProfile, buildDashboardCohortView } from "@appsec/platform-core";

import { requireActiveProfile } from "../commandUtils";
import { createWriter } from "../output";

export function registerDashboard(parent: Command) {
  const dash = parent.command("dashboard").description("Progress aggregates");

  dash.command("build")
    .description("Build DashboardAggregate for the active profile")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const profile = await requireActiveProfile(this);
      const agg = await buildDashboardAggregateForProfile({ profileId: profile.profileId });
      w.emitJson(agg);
      w.line(`Profile ${profile.profileId} | accumulated score: ${agg.accumulatedScore}`);
      w.line(`Validation success rate: ${(agg.validationSuccessRate * 100).toFixed(1)}%`);
    });

  dash.command("cohort")
    .description("Build cohort dashboard (workshop) from all local profiles")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const view = await buildDashboardCohortView();
      w.emitJson(view);
      w.line(`Cohort size=${view.cohortSize}`);
      for (const p of view.participants.slice(0, 20)) {
        w.line(`- ${p.displayName}: ${p.totalScore} pts | completed ${p.completedChallengesCount} | success ${(p.validationSuccessRate * 100).toFixed(1)}%`);
      }
    });
}
