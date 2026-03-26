import { Command } from "commander";

import { validateMasterMatrixFile } from "@appsec/platform-core";

import { createWriter } from "../output";

export function registerMatrix(parent: Command) {
  const matrix = parent.command("matrix").description("Validação do master challenge matrix");

  matrix
    .command("validate")
    .description("Valida integridade do ficheiro matrix (Zod + invariantes)")
    .option("--file <path>", "Caminho alternativo ao matrix do repo")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const { file } = this.opts<{ file?: string }>();
      const r = await validateMasterMatrixFile({ filePath: file });
      if (!r.ok) {
        w.emitJson({ ok: false, errors: r.errors });
        for (const e of r.errors) w.line(`erro: ${e}`);
        process.exit(1);
      }
      w.emitJson({ ok: true, version: r.version });
      w.line(`Matrix válido (versão ${r.version}).`);
    });
}
