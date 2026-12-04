import { Command } from "commander";

import { runLabDoctor } from "@appsec/platform-core";

import { createWriter } from "../output";

async function doctorAction(cmd: Command) {
  const w = createWriter(cmd);
  const r = await runLabDoctor();
  w.emitJson({ ok: r.allOk, checks: r.checks });
  for (const c of r.checks) {
    w.line(`${c.ok ? "[OK]" : "[FAIL]"} ${c.id}: ${c.detail}`);
  }
  if (!r.allOk) process.exit(1);
}

export function registerDoctor(parent: Command) {
  parent
    .command("doctor")
    .description("Local health check (Node, state, matrix, cache, repository folders)")
    .action(async function (this: Command) {
      await doctorAction(this);
    });

  parent
    .command("health-check")
    .alias("health")
    .description("Alias for `doctor`")
    .action(async function (this: Command) {
      await doctorAction(this);
    });
}
