import { Command } from "commander";

import { buildDashboardAggregateForProfile, buildDashboardCohortView } from "@appsec/platform-core";

import { requireActiveProfile } from "../commandUtils";
import { createWriter } from "../output";

export function registerDashboard(parent: Command) {
  const dash = parent.command("dashboard").description("Agregados de progresso");

  dash.command("build")
    .description("Constrói DashboardAggregate para o perfil activo")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const profile = await requireActiveProfile(this);
      const agg = await buildDashboardAggregateForProfile({ profileId: profile.profileId });
      w.emitJson(agg);
      w.line(`Perfil ${profile.profileId} | score acumulado: ${agg.accumulatedScore}`);
      w.line(`Taxa de sucesso validação: ${(agg.validationSuccessRate * 100).toFixed(1)}%`);
    });

  dash.command("cohort")
    .description("Constrói dashboard de coorte (workshop) a partir de todos os perfis locais")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const view = await buildDashboardCohortView();
      w.emitJson(view);
      w.line(`Cohort size=${view.cohortSize}`);
      for (const p of view.participants.slice(0, 20)) {
        w.line(`- ${p.displayName}: ${p.totalScore} pts | completados ${p.completedChallengesCount} | sucesso ${(p.validationSuccessRate * 100).toFixed(1)}%`);
      }
    });
}
