import fs from "node:fs/promises";
import { Command } from "commander";

import {
  createOrActivateProfile,
  getActiveProfile,
  queryCatalogList,
  startChallenge,
  submitEvidence,
  validateChallenge,
} from "@appsec/platform-core";

import { catalogFilterFromOptions } from "../commandUtils";
import { cliExitFail, createWriter } from "../output";
import { msg } from "../messages/index.js";

const REMOVAL_VERSION = "v4.0";

function deprecated(canonical: string): string {
  return msg.DEPRECATED(canonical, REMOVAL_VERSION);
}

/** Comandos legados (retrocompatibilidade); todos delegam aos mesmos serviços que os comandos novos. */
export function registerLegacyAliases(program: Command) {
  program
    .command("list")
    .description("Alias: ctf catalog list")
    .action(async function (this: Command) {
      const w = createWriter(this);
      w.line(deprecated("ctf catalog list"));
      const res = await queryCatalogList(catalogFilterFromOptions({}));
      w.emitJson({ projects: res.projects, challenges: res.challenges });
      w.line(`Projetos: ${res.projects.length} | Desafios: ${res.challenges.length}`);
      for (const p of res.projects) w.line(`- ${p.id}: ${p.title}`);
      for (const c of res.challenges) w.line(`  * ${c.id} [${c.difficulty}/${c.severity}] ${c.title}`);
    });

  program
    .command("profile-set-name")
    .description("Alias: ctf profile set")
    .argument("<displayName>", "Nome exibido")
    .action(async function (this: Command, displayName: string) {
      const w = createWriter(this);
      w.line(deprecated("ctf profile set"));
      const profile = await createOrActivateProfile({ displayName });
      w.emitJson({ profile });
      w.line(`Perfil ativo: ${profile.displayName} (${profile.profileId})`);
    });

  program
    .command("start")
    .description("Alias: ctf challenge start")
    .argument("<challengeId>", "ID do challenge")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      w.line(deprecated("ctf challenge start"));
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil ativo. Rode: ctf profile set <nome>");
      const res = await startChallenge({ profileId: profile.profileId, challengeId });
      w.emitJson({ workspacePath: res.workspacePath });
      w.line(`Workspace preparado: ${res.workspacePath}`);
    });

  program
    .command("validate")
    .description("Alias: ctf challenge validate")
    .argument("<challengeId>", "ID do challenge")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      w.line(deprecated("ctf challenge validate"));
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil ativo.");
      const res = await validateChallenge({ profileId: profile.profileId, challengeId });
      w.emitJson({ report: res.report, points: res.points });
      w.line(`Validation: ${res.report.finalDecision} | points=${res.points}`);
      if (res.report.finalDecision !== "pass") {
        for (const f of res.report.feedback) {
          w.line(`- ${f.code} (${f.phase}, ${f.severity}): ${f.message}`);
        }
      }
    });

  program
    .command("submit")
    .description("Alias: ctf challenge submit")
    .argument("<challengeId>", "ID do challenge")
    .requiredOption("--evidence <path>", "Caminho do evidence bundle JSON")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      w.line(deprecated("ctf challenge submit"));
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil ativo.");
      const evidencePath = (this.opts() as { evidence: string }).evidence;
      try {
        await fs.stat(evidencePath);
      } catch {
        return cliExitFail(this, `Evidence bundle não encontrado: ${evidencePath}`);
      }
      const res = await submitEvidence({
        profileId: profile.profileId,
        challengeId,
        evidenceBundlePath: evidencePath,
      });
      w.emitJson({ points: res.points });
      w.line(`Submission registrada. points=${res.points}`);
    });
}
