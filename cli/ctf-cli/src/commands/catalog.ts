import { Command } from "commander";

import { queryCatalogList, queryCatalogShow } from "@appsec/platform-core";

import { catalogFilterFromOptions, collectOption } from "../commandUtils";
import { cliExitFail, createWriter } from "../output";
import { fmt } from "../format.js";

export function registerCatalog(parent: Command) {
  const catalog = parent.command("catalog").description("Catálogo (master matrix em cache local)");

  catalog
    .command("list")
    .description("Lista projectos e desafios (filtros opcionais)")
    .option("--project <id>", "Filtrar por projectId")
    .option("--challenge <id>", "Filtrar por challengeId")
    .option("--severity <s>", "Filtrar por severidade")
    .option("--difficulty <d>", "Filtrar por dificuldade")
    .option("--status <st>", "Filtrar por estado (draft|published|deprecated)")
    .option("--tag <t>", "Filtrar por tag técnica; case-insensitive (repetir para OR)", collectOption, [] as string[])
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
      const filter = catalogFilterFromOptions(opts);
      const res = await queryCatalogList(filter);
      const payload = { projects: res.projects, challenges: res.challenges };
      w.emitJson(payload);
      w.line(fmt.bold(`Projetos: ${res.projects.length} | Desafios: ${res.challenges.length}`));
      w.line(fmt.separator());
      for (const p of res.projects) {
        const projectChallenges = res.challenges.filter((c) => c.projectId === p.id);
        w.line(`${fmt.id(p.id)}  ${p.title}`);
        for (const c of projectChallenges) {
          w.line(`  ${fmt.muted("*")} ${fmt.id(c.id)}  [${fmt.difficulty(c.difficulty)}/${fmt.severity(c.severity)}]  ${c.title}`);
        }
      }
    });

  catalog
    .command("show")
    .description("Mostra um projecto ou desafio por id")
    .argument("<id>", "ID de projecto ou desafio")
    .action(async function (this: Command, id: string) {
      const w = createWriter(this);
      const res = await queryCatalogShow(id);
      if (!res) return cliExitFail(this, `ID não encontrado no catálogo: ${id}`);
      w.emitJson(res);
      if (res.kind === "project") {
        w.line(`${fmt.bold("Projecto")} ${fmt.id(res.project.id)}: ${res.project.title}`);
        for (const c of res.challenges) {
          w.line(`  - ${fmt.id(c.id)}  [${fmt.severity(c.severity)}/${fmt.difficulty(c.difficulty)}]  ${c.title}`);
        }
      } else {
        w.line(`${fmt.bold("Desafio")} ${fmt.id(res.challenge.id)}: ${res.challenge.title}`);
        w.line(`  project: ${res.challenge.projectId}`);
        w.line(`  category: ${res.challenge.category} | validation: ${res.challenge.validationType}`);
        w.line(`  tags: ${res.challenge.technicalTags.join(", ") || "(nenhuma)"}`);
      }
    });
}
