import path from "node:path";
import { Command } from "commander";

import { runPolicyPack } from "@appsec/platform-core";

import { createWriter } from "../output";

export function registerPolicies(parent: Command) {
  const pol = parent.command("policies").description("Pacotes de política (validação de ficheiro + regras no workspace)");

  pol.command("run")
    .description("Executa pack de políticas educacionais (lab-only) sobre um workspace")
    .option("--pack <dir>", "Directório com .json de política")
    .requiredOption("--workspace <dir>", "Workspace do desafio a analisar")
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
