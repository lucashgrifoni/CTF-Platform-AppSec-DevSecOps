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
    .option("--force", "Write into a destination that already has entries", false)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{
        out: string;
        challengeId: string;
        projectId: string;
        title: string;
        kind: string;
        force: boolean;
      }>();
      if (o.kind !== "challenge-fix-it") return cliExitFail(this, `Unsupported template type: ${o.kind} (use challenge-fix-it)`);
      // requiredOption only asserts the flag is present, not that it has a value.
      // An empty --out resolves to the current directory, which then received the
      // template on top of whatever was already there.
      for (const [flag, value] of [
        ["--out", o.out],
        ["--challenge-id", o.challengeId],
        ["--project-id", o.projectId],
        ["--title", o.title],
      ] as const) {
        if (!value || !value.trim()) return cliExitFail(this, `${flag} must not be empty.`);
      }
      const absOut = path.isAbsolute(o.out) ? o.out : path.resolve(process.cwd(), o.out);
      try {
        await generateChallengeFixItTemplate({
          outDir: absOut,
          challengeId: o.challengeId.trim(),
          projectId: o.projectId.trim(),
          title: o.title.trim(),
          force: o.force,
        });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({ ok: true, outDir: absOut });
      w.line(`Template generated at: ${absOut}`);
    });
}
