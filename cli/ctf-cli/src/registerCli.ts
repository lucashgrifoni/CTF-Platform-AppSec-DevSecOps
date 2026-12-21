import type { Command } from "commander";

import { registerBootstrap } from "./commands/bootstrapCmd";
import { registerCompletions } from "./commands/completionsCmd";
import { registerCatalog } from "./commands/catalog";
import { registerChallenge } from "./commands/challengeCmd";
import { registerDashboard } from "./commands/dashboardCmd";
import { registerDoctor } from "./commands/doctorCmd";
import { registerLegacyAliases } from "./commands/legacyCmd";
import { registerLeaderboard } from "./commands/leaderboardCmd";
import { registerLabTests } from "./commands/labTestsCmd";
import { registerMatrix } from "./commands/matrixCmd";
import { registerPolicies } from "./commands/policiesCmd";
import { registerProfile } from "./commands/profileCmd";
import { registerProgress } from "./commands/progressCmd";
import { registerReport } from "./commands/reportCmd";
import { registerSubmission } from "./commands/submissionCmd";
import { registerTemplates } from "./commands/templatesCmd";
import { registerTests } from "./commands/testsCmd";
import { registerWorkshop } from "./commands/workshopCmd";

export function attachCli(program: Command): void {
  registerBootstrap(program);
  registerCompletions(program);
  registerDoctor(program);
  registerCatalog(program);
  registerMatrix(program);
  registerProfile(program);
  registerChallenge(program);
  registerSubmission(program);
  registerLabTests(program);
  registerLeaderboard(program);
  registerDashboard(program);
  registerWorkshop(program);
  registerProgress(program);
  registerReport(program);
  registerTemplates(program);
  registerPolicies(program);
  registerTests(program);
  registerLegacyAliases(program);
}
