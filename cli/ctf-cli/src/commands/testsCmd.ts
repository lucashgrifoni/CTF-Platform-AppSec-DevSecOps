import { Command } from "commander";

import { runVitestSuite } from "@appsec/platform-core";

import { argvAfterSubcommands } from "../commandUtils";
import { createWriter } from "../output";

export function registerTests(parent: Command) {
  const tests = parent.command("tests").description("Testes de automatização do monorepo (Vitest)");

  tests
    .command("run")
    .description("node node_modules/vitest/vitest.mjs run [args...] (cwd=raiz do repo; sem shell)")
    .allowExcessArguments(true)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const extra = argvAfterSubcommands(["tests", "run"]);
      w.emitJson({ ok: true, vitestArgs: extra });
      const code = await runVitestSuite(extra);
      process.exit(code);
    });
}
