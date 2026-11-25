import { Command } from "commander";

import { runVitestSuite } from "@appsec/platform-core";

import { argvAfterSubcommands } from "../commandUtils";
import { createWriter, wantsJsonOutput } from "../output";

export function registerTests(parent: Command) {
  const tests = parent.command("tests").description("Monorepo automation tests (Vitest)");

  tests
    .command("run")
    .description("node node_modules/vitest/vitest.mjs run [args...] (cwd=repo root; no shell)")
    .allowExcessArguments(true)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const extra = argvAfterSubcommands(["tests", "run"]);
      // The result document has to follow the run, not precede it: emitting
      // ok:true up front reported success even when the suite failed.
      // Under --json Vitest's report goes to stderr, so stdout holds only this document.
      const code = await runVitestSuite(extra, { keepStdoutClean: wantsJsonOutput(this) });
      // Carry the documented `error` key when the run failed, so a script reading
      // `.error` gets a reason instead of undefined.
      w.emitJson(
        code === 0
          ? { ok: true, exitCode: code, vitestArgs: extra }
          : { ok: false, error: `Test suite failed (exit ${code}).`, exitCode: code, vitestArgs: extra },
      );
      process.exit(code);
    });
}
