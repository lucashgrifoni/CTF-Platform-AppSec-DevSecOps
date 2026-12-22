import path from "node:path";
import { Command } from "commander";

import { runPolicyPack } from "@appsec/platform-core";

import { userPath } from "../commandUtils";
import { createWriter } from "../output";

export function registerPolicies(parent: Command) {
  const pol = parent.command("policies").description("Policy packs (file validation + rules over the workspace)");

  pol.command("run")
    .description("Run an educational policy pack (lab-only) against a workspace")
    .option("--pack <dir>", "Directory containing policy .json files", userPath)
    .requiredOption("--workspace <dir>", "Challenge workspace to analyze", userPath)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const opts = this.opts<{ pack?: string; workspace: string }>();
      const packDir = opts.pack?.length ? opts.pack : path.join(process.cwd(), "policies", "packs", "secure-config-baselines");
      const absPack = path.isAbsolute(packDir) ? packDir : path.resolve(process.cwd(), packDir);
      const ws = path.isAbsolute(opts.workspace) ? opts.workspace : path.resolve(process.cwd(), opts.workspace);
      const r = await runPolicyPack({ packDir: absPack, workspacePath: ws });
      w.emitJson(r);
      w.line(`${r.pack.packId} v${r.pack.version} | ok=${r.ok} | findings=${r.summary.findingsTotal}`);
      for (const f of r.findings.slice(0, 50)) {
        w.line(`[${f.severity}] ${f.category} ${f.ruleId}${f.filePath ? ` (${f.filePath})` : ""}: ${f.message}`);
      }
      if (!r.ok) process.exit(1);
    });
}
