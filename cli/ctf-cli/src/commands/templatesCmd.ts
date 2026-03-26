import path from "node:path";
import { Command } from "commander";

import { generateChallengeFixItTemplate } from "@appsec/platform-core";

import { cliExitFail, createWriter } from "../output";

export function registerTemplates(parent: Command) {
  const t = parent.command("templates").description("Scaffolding a partir de modelos do repo");

  t.command("generate")
    .description("Gera pacote challenge-fix-it a partir do template")
    .requiredOption("--out <dir>", "Directório de destino (ex.: projects/challenges/meu-desafio)")
    .requiredOption("--challenge-id <id>", "ID kebab-case do desafio")
    .requiredOption("--project-id <id>", "ID do projecto no matrix")
    .requiredOption("--title <t>", "Título legível")
    .option("--kind <k>", "Tipo de template", "challenge-fix-it")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{
        out: string;
        challengeId: string;
        projectId: string;
        title: string;
        kind: string;
      }>();
      if (o.kind !== "challenge-fix-it") return cliExitFail(this, `Tipo de template não suportado: ${o.kind} (use challenge-fix-it)`);
      const absOut = path.isAbsolute(o.out) ? o.out : path.resolve(process.cwd(), o.out);
      await generateChallengeFixItTemplate({
        outDir: absOut,
        challengeId: o.challengeId,
        projectId: o.projectId,
        title: o.title,
      });
      w.emitJson({ ok: true, outDir: absOut });
      w.line(`Template gerado em: ${absOut}`);
    });
}
