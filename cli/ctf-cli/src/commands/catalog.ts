import { Command } from "commander";

import { queryCatalogList, queryCatalogShow } from "@appsec/platform-core";

import { catalogFilterFromOptions, collectOption } from "../commandUtils";
import { cliExitFail, createWriter } from "../output";
import { fmt } from "../format.js";
import { msg } from "../messages/index.js";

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
      w.line(fmt.bold(msg.CATALOG_HEADER(res.projects.length, res.challenges.length)));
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
      if (!res) return cliExitFail(this, msg.CATALOG_ID_NOT_FOUND(id));
      w.emitJson(res);
      if (res.kind === "project") {
        w.line(`${fmt.bold(msg.CATALOG_PROJECT_LABEL)} ${fmt.id(res.project.id)}: ${res.project.title}`);
        for (const c of res.challenges) {
          w.line(`  - ${fmt.id(c.id)}  [${fmt.severity(c.severity)}/${fmt.difficulty(c.difficulty)}]  ${c.title}`);
        }
      } else {
        const c = res.challenge;
        w.line(`${fmt.bold(msg.CATALOG_CHALLENGE_LABEL)} ${fmt.id(c.id)}: ${c.title}`);
        w.line(`  project:    ${c.projectId}`);
        w.line(`  difficulty: ${fmt.difficulty(c.difficulty)}  |  severity: ${fmt.severity(c.severity)}  |  status: ${c.status}`);
        w.line(`  category:   ${c.category}  |  validation: ${c.validationType}`);
        w.line(`  tags:       ${c.technicalTags.join(", ") || msg.CATALOG_TAGS_NONE}`);
        if (c.labTargetProjectId) {
          w.line(`  lab target: ${c.labTargetProjectId}`);
        }
        if (c.learningObjectives.length > 0) {
          w.line(fmt.muted("  learning objectives:"));
          for (const obj of c.learningObjectives) {
            w.line(`    - ${obj}`);
          }
        }
      }
    });
}
