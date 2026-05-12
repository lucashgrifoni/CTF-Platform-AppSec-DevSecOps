import { Command } from "commander";

import { runVitestSuite } from "@appsec/platform-core";

import { argvAfterSubcommands } from "../commandUtils";
import { createWriter } from "../output";

export function registerTests(parent: Command) {
  const tests = parent.command("tests").description("Monorepo automation tests (Vitest)");

  tests
    .command("run")
    .description("node node_modules/vitest/vitest.mjs run [args...] (cwd=repo root; no shell)")
    .allowExcessArguments(true)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const extra = argvAfterSubcommands(["tests", "run"]);
      const code = await runVitestSuite(extra);
      w.emitJson({ ok: code === 0, vitestArgs: extra, exitCode: code });
      process.exit(code);
    });
}
