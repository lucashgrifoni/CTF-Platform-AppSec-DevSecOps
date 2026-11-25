import { Command } from "commander";

import { runLabTestsForSelection, type CatalogListFilter } from "@appsec/platform-core";

import { collectOption, catalogFilterFromOptionsOrExit } from "../commandUtils";
import { createWriter } from "../output";
import { fmt } from "../format.js";

export function registerLabTests(parent: Command) {
  const lt = parent.command("lab-tests").description("Executable lab-only tests (per challenge package)");

  lt.command("run")
    .description("Run lab-tests for the selected challenge(s) (uses the active profile to resolve workspaces)")
    .option("--project <id>", "Filter by projectId")
    .option("--challenge <id>", "Filter by challengeId")
    .option("--severity <s>", "Filter by severity")
    .option("--difficulty <d>", "Filter by difficulty")
    .option("--status <st>", "Filter by status")
    .option("--tag <t>", "Filter by technical tag (repeat)", collectOption, [] as string[])
    .action(async function (this: Command) {
      const w = createWriter(this);
      const opts = this.opts<{
        project?: string;
        challenge?: string;
        severity?: string;
        difficulty?: string;
        status?: string;
        tag: string[];
      }>();
      const filter = catalogFilterFromOptionsOrExit(this, opts) as CatalogListFilter;
      const res = await runLabTestsForSelection({ filter });
      w.emitJson(res);
      for (const row of res.challenges) {
        const id = row.manifest.id;
        const o = row.outcome;
        if (!o.ok) {
          w.line(`${fmt.prefix.skip()} ${id}: ${o.reason}`);
        } else {
          const { failed, total } = o.result.summary;
          const passed = total - failed;
          if (failed === 0) {
            w.line(`${fmt.prefix.ok()} ${id}: ${passed}/${total} passed`);
          } else {
            w.line(`${fmt.prefix.fail()} ${id}: ${failed}/${total} failed`);
          }
        }
      }
    });
}
