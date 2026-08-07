import { Command } from "commander";

import { bootstrapLab } from "@appsec/platform-core";

import { createWriter } from "../output";

export function registerBootstrap(parent: Command) {
  parent
    .command("bootstrap")
    .description("Initialize local state, directories, and master matrix cache")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const res = await bootstrapLab();
      w.emitJson({ ok: true, stateDir: res.stateDir, catalogVersion: res.catalogVersion });
      w.line(`Bootstrap ok. stateDir=${res.stateDir} catalogVersion=${res.catalogVersion}`);
    });
}
