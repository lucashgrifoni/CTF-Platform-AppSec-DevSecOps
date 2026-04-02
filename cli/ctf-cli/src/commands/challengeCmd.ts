import fs from "node:fs/promises";
import { Command } from "commander";

import {
  getActiveProfile,
  queryChallengeShow,
  startChallenge,
  submitEvidence,
  validateChallenge,
} from "@appsec/platform-core";

import { cliExitFail, createWriter } from "../output";

function printFeedbackSummary(w: ReturnType<typeof createWriter>, feedback: Array<{ code: string; phase: string; severity: string; message: string }>) {
  if (!feedback.length) return;
  const byPhase = new Map<string, number>();
  const bySeverity = new Map<string, number>();
  for (const item of feedback) {
    byPhase.set(item.phase, (byPhase.get(item.phase) ?? 0) + 1);
    bySeverity.set(item.severity, (bySeverity.get(item.severity) ?? 0) + 1);
  }
  const phases = [...byPhase.entries()].map(([k, v]) => `${k}:${v}`).join(", ");
  const severities = [...bySeverity.entries()].map(([k, v]) => `${k}:${v}`).join(", ");
  w.line(`Resumo feedback -> phases[${phases}] severities[${severities}]`);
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
      w.line(`${res.challenge.title} (${res.challenge.id})`);
      w.line(`  project: ${res.challenge.projectId}`);
      w.line(`  ${res.challenge.difficulty} / ${res.challenge.severity} | ${res.challenge.status}`);
      w.line(`  tags: ${res.challenge.technicalTags.join(", ") || "(nenhuma)"}`);
      for (const o of res.challenge.learningObjectives) w.line(`  - ${o}`);
    });

  ch.command("start")
    .description("Copia starter para o workspace local do perfil activo")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      const res = await startChallenge({ profileId: profile.profileId, challengeId });
      w.emitJson({ ok: true, workspacePath: res.workspacePath });
      w.line(`Workspace preparado: ${res.workspacePath}`);
    });

  ch.command("validate")
    .description("Executa validadores do pacote sobre o workspace (actualiza progresso)")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      const res = await validateChallenge({ profileId: profile.profileId, challengeId });
      w.emitJson({ ok: true, finalDecision: res.report.finalDecision, points: res.points, report: res.report });
      w.line(`Validation: ${res.report.finalDecision} | points=${res.points}`);
      if (res.report.finalDecision !== "pass") {
        printFeedbackSummary(w, res.report.feedback);
        for (const f of res.report.feedback) {
          w.line(`- ${f.code} (${f.phase}, ${f.severity}): ${f.message}`);
        }
      }
    });

  ch.command("submit")
    .description("Regista evidence bundle JSON ( scoring + leaderboard quando aplicável )")
    .argument("<challengeId>", "ID do desafio")
    .requiredOption("--evidence <path>", "Caminho do evidence bundle JSON")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      const evidencePath = this.opts<{ evidence: string }>().evidence;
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
      w.emitJson({ ok: true, points: res.points, leaderboardVersion: res.leaderboard.version });
      w.line(`Submissão registada. points=${res.points}`);
    });
}
