import { Command } from "commander";

import { validateMasterMatrixFile } from "@appsec/platform-core";

import { createWriter } from "../output";

export function registerMatrix(parent: Command) {
  const matrix = parent.command("matrix").description("Master challenge matrix validation");

  matrix
    .command("validate")
    .description("Validate integrity of the matrix file (Zod + invariants)")
    .option("--file <path>", "Alternative path to the repo's matrix")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const { file } = this.opts<{ file?: string }>();
      const r = await validateMasterMatrixFile({ filePath: file });
      if (!r.ok) {
        w.emitJson({ ok: false, errors: r.errors });
        for (const e of r.errors) w.line(`error: ${e}`);
        process.exit(1);
      }
      w.emitJson({ ok: true, version: r.version });
      w.line(`Valid matrix (version ${r.version}).`);
    });
}
