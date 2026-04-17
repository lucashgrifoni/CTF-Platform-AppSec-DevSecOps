import { Command } from "commander";

import { runLabTestsForSelection, type CatalogListFilter } from "@appsec/platform-core";

import { collectOption, catalogFilterFromOptions } from "../commandUtils";
import { createWriter } from "../output";
import { fmt } from "../format.js";

export function registerLabTests(parent: Command) {
  const lt = parent.command("lab-tests").description("Testes executáveis lab-only (por challenge package)");

  lt.command("run")
    .description("Executa lab-tests do(s) desafio(s) (usa perfil ativo para resolver workspaces)")
    .option("--project <id>", "Filtrar por projectId")
    .option("--challenge <id>", "Filtrar por challengeId")
    .option("--severity <s>", "Filtrar por severidade")
    .option("--difficulty <d>", "Filtrar por dificuldade")
    .option("--status <st>", "Filtrar por estado")
    .option("--tag <t>", "Filtrar por tag técnica (repetir)", collectOption, [] as string[])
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
      const filter = catalogFilterFromOptions(opts) as CatalogListFilter;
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
            w.line(`${fmt.prefix.ok()} ${id}: ${passed}/${total} passaram`);
          } else {
            w.line(`${fmt.prefix.fail()} ${id}: ${failed}/${total} falharam`);
          }
        }
      }
    });
}
