import path from "node:path";
import { Command } from "commander";

import { generateChallengeFixItTemplate } from "@appsec/platform-core";

import { cliExitFail, createWriter } from "../output";

export function registerTemplates(parent: Command) {
  const t = parent.command("templates").description("Scaffolding from repo templates");

  t.command("generate")
    .description("Generate a challenge-fix-it package from the template")
    .requiredOption("--out <dir>", "Destination directory (e.g. projects/challenges/my-challenge)")
    .requiredOption("--challenge-id <id>", "Kebab-case challenge ID")
    .requiredOption("--project-id <id>", "Project ID in the matrix")
    .requiredOption("--title <t>", "Readable title")
    .option("--kind <k>", "Template type", "challenge-fix-it")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{
        out: string;
        challengeId: string;
        projectId: string;
        title: string;
        kind: string;
      }>();
      if (o.kind !== "challenge-fix-it") return cliExitFail(this, `Unsupported template type: ${o.kind} (use challenge-fix-it)`);
      const absOut = path.isAbsolute(o.out) ? o.out : path.resolve(process.cwd(), o.out);
      await generateChallengeFixItTemplate({
        outDir: absOut,
        challengeId: o.challengeId,
        projectId: o.projectId,
        title: o.title,
      });
      w.emitJson({ ok: true, outDir: absOut });
      w.line(`Template generated at: ${absOut}`);
    });
}
