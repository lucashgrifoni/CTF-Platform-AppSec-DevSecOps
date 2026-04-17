import fs from "node:fs/promises";
import { Command } from "commander";

import {
  getActiveProfile,
  queryChallengeShow,
  startChallenge,
  submitEvidence,
  validateChallenge,
  resetChallengeProgress,
} from "@appsec/platform-core";

import { cliExitFail, createWriter } from "../output";
import { fmt } from "../format.js";

function printFeedbackItems(
  w: ReturnType<typeof createWriter>,
  feedback: Array<{ code: string; phase: string; severity: string; message: string }>,
) {
  for (const f of feedback) {
    w.line(`  ${fmt.severity(f.severity.padEnd(8))} ${fmt.muted(f.phase.padEnd(12))} ${f.code}: ${f.message}`);
  }
}

export function registerChallenge(parent: Command) {
  const ch = parent.command("challenge").description("Fluxo de desafio (workspace, validação, submissão)");

  ch.command("show")
    .description("Detalhe de um desafio do catálogo")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const res = await queryChallengeShow(challengeId);
      if (!res) return cliExitFail(this, `Desafio não encontrado: ${challengeId}`);
      w.emitJson(res);
      w.line(`${fmt.id(res.challenge.id)}  ${res.challenge.title}`);
      w.line(`  project: ${res.challenge.projectId}`);
      w.line(`  ${fmt.difficulty(res.challenge.difficulty)} / ${fmt.severity(res.challenge.severity)} | ${res.challenge.status}`);
      w.line(`  tags: ${res.challenge.technicalTags.join(", ") || "(nenhuma)"}`);
      for (const o of res.challenge.learningObjectives) w.line(`  - ${o}`);
    });

  ch.command("start")
    .description("Copia starter para o workspace local do perfil activo")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, 'Nenhum perfil activo. Use: ctf profile set "nome"');
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId}`);
      let res: Awaited<ReturnType<typeof startChallenge>>;
      try {
        res = await startChallenge({ profileId: profile.profileId, challengeId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({ ok: true, workspacePath: res.workspacePath });
      w.line(`${fmt.success("Workspace preparado:")} ${fmt.path(res.workspacePath)}`);
      w.line(fmt.muted(`  → Edita os ficheiros no workspace`));
      w.line(fmt.muted(`  → Depois valida: ctf challenge validate ${challengeId}`));
      w.debug(`workspacePath=${res.workspacePath}`);
    });

  ch.command("validate")
    .description("Executa validadores do pacote sobre o workspace (actualiza progresso)")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, 'Nenhum perfil activo. Use: ctf profile set "nome"');
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId}`);
      let res: Awaited<ReturnType<typeof validateChallenge>>;
      try {
        res = await validateChallenge({ profileId: profile.profileId, challengeId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      const attemptStr = res.attempts ? fmt.muted(` | tentativa #${res.attempts}`) : "";
      w.emitJson({ ok: true, finalDecision: res.report.finalDecision, points: res.points, report: res.report });
      w.line(`${fmt.decision(res.report.finalDecision)} | points=${fmt.points(res.points)}${attemptStr}`);
      w.debug(`decision=${res.report.finalDecision} points=${res.points}`);
      if (res.report.finalDecision === "pass") {
        w.line(
          fmt.muted(`  → Cria o bundle: ctf submission init --challenge ${challengeId} --out ~/.appsec-ctf/bundles/${challengeId}.json`),
        );
        w.line(fmt.muted(`  → Submete:       ctf challenge submit ${challengeId} --evidence ~/.appsec-ctf/bundles/${challengeId}.json`));
      } else {
        w.line(fmt.muted(`  → Corrige os problemas abaixo e volta a validar`));
        printFeedbackItems(w, res.report.feedback);
      }
    });

  ch.command("submit")
    .description("Regista evidence bundle JSON ( scoring + leaderboard quando aplicável )")
    .argument("<challengeId>", "ID do desafio")
    .requiredOption("--evidence <path>", "Caminho do evidence bundle JSON")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, 'Nenhum perfil activo. Use: ctf profile set "nome"');
      const evidencePath = this.opts<{ evidence: string }>().evidence;
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId} evidence=${evidencePath}`);
      try {
        await fs.stat(evidencePath);
      } catch {
        return cliExitFail(this, `Evidence bundle não encontrado: ${evidencePath}`);
      }
      let res: Awaited<ReturnType<typeof submitEvidence>>;
      try {
        res = await submitEvidence({
          profileId: profile.profileId,
          challengeId,
          evidenceBundlePath: evidencePath,
        });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({ ok: true, points: res.points, leaderboardVersion: res.leaderboard.version });
      w.line(`${fmt.success("Submissão registada.")} points=${fmt.points(res.points)}`);
      w.line(fmt.muted(`  → Ver ranking: ctf leaderboard show`));
    });

  ch.command("reset")
    .description("Reinicia workspace para o estado inicial do starter (apaga modificações)")
    .argument("<challengeId>", "ID do desafio")
    .option("--keep-progress", "Reiniciar workspace mas manter histórico de progresso")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, 'Nenhum perfil activo. Use: ctf profile set "nome"');
      const keepProgress = this.opts<{ keepProgress?: boolean }>().keepProgress ?? false;
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId} keepProgress=${keepProgress}`);
      let res: Awaited<ReturnType<typeof startChallenge>>;
      try {
        res = await startChallenge({ profileId: profile.profileId, challengeId });
        if (!keepProgress) {
          await resetChallengeProgress({ profileId: profile.profileId, challengeId });
        }
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({ ok: true, workspacePath: res.workspacePath, progressReset: !keepProgress });
      w.line(`${fmt.success("Workspace reiniciado:")} ${fmt.path(res.workspacePath)}`);
      if (keepProgress) {
        w.line(fmt.muted("  → Progresso mantido (--keep-progress activo)"));
      } else {
        w.line(fmt.muted("  → Progresso reiniciado"));
      }
      w.line(fmt.muted(`  → Valida com: ctf challenge validate ${challengeId}`));
    });
}
