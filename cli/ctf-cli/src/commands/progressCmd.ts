import { Command } from "commander";

import { listProgressForProfile, queryCatalogList } from "@appsec/platform-core";

import { requireActiveProfile } from "../commandUtils";
import { createWriter } from "../output";
import { msg } from "../messages/index.js";

export function registerProgress(parent: Command) {
  const pr = parent.command("progress").description("Locally persisted progress");

  pr.command("show")
    .description("List ProgressState for the active profile")
    .option("--challenge <id>", "Filter by challenge")
    .option("--project <id>", "Filter by project (via catalog)")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const profile = await requireActiveProfile(this);
      const { challenge, project } = this.opts<{ challenge?: string; project?: string }>();
      let rows = await listProgressForProfile({ profileId: profile.profileId });
      if (challenge) rows = rows.filter((r) => r.challengeId === challenge);
      if (project) {
        const cat = await queryCatalogList({ projectId: project });
        const idSet = new Set(cat.challenges.map((c) => c.id));
        rows = rows.filter((r) => idSet.has(r.challengeId));
      }
      w.emitJson({ profileId: profile.profileId, progress: rows });
      if (!rows.length) {
        w.line(msg.PROGRESS_NONE);
        return;
      }
      for (const r of rows) {
        const last = r.lastValidation?.finalDecision ?? msg.PROGRESS_NO_VALIDATION;
        w.line(msg.PROGRESS_ROW(r.challengeId, r.workshopStep, r.attempts, last));
      }
    });
}
