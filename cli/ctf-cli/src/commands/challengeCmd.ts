import fs from "node:fs/promises";
import { Command } from "commander";

import {
  getActiveProfile,
  queryChallengeShow,
  resetChallengeProgress,
  scoreSubmissionBundle,
  startChallenge,
  submitEvidence,
  validateChallenge,
} from "@appsec/platform-core";

import { cliExitFail, createWriter } from "../output";
import { fmt } from "../format.js";
import { msg } from "../messages/index.js";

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
      if (!res) return cliExitFail(this, msg.CHALLENGE_NOT_FOUND(challengeId));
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
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId}`);
      let res: Awaited<ReturnType<typeof startChallenge>>;
      try {
        res = await startChallenge({ profileId: profile.profileId, challengeId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({ ok: true, workspacePath: res.workspacePath });
      w.line(`${fmt.success(msg.WORKSPACE_READY(res.workspacePath))}`);
      w.line(fmt.muted(msg.NEXT_EDIT(res.workspacePath)));
      w.line(fmt.muted(msg.NEXT_VALIDATE(challengeId)));
      w.debug(`workspacePath=${res.workspacePath}`);
    });

  ch.command("validate")
    .description("Executa validadores do pacote sobre o workspace (actualiza progresso)")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId}`);
      let res: Awaited<ReturnType<typeof validateChallenge>>;
      try {
        res = await validateChallenge({ profileId: profile.profileId, challengeId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      const attemptStr = res.attempts ? fmt.muted(` | ${msg.ATTEMPTS(res.attempts)}`) : "";
      w.emitJson({ ok: true, finalDecision: res.report.finalDecision, points: res.points, report: res.report });
      w.line(`${fmt.decision(res.report.finalDecision)} | points=${fmt.points(res.points)}${attemptStr}`);
      w.debug(`decision=${res.report.finalDecision} points=${res.points}`);
      if (res.report.finalDecision === "pass") {
        w.line(fmt.muted(msg.NEXT_CREATE_BUNDLE(challengeId)));
        w.line(fmt.muted(msg.NEXT_SUBMIT(challengeId)));
      } else {
        w.line(fmt.muted(msg.NEXT_FIX));
        printFeedbackItems(w, res.report.feedback);
      }
    });

  ch.command("submit")
    .description("Regista evidence bundle JSON ( scoring + leaderboard quando aplicável )")
    .argument("<challengeId>", "ID do desafio")
    .requiredOption("--evidence <path>", "Caminho do evidence bundle JSON")
    .option("--dry-run", "Simular submissão: calcular score sem gravar no leaderboard", false)
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const opts = this.opts<{ evidence: string; dryRun: boolean }>();
      const evidencePath = opts.evidence;
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId} evidence=${evidencePath} dryRun=${opts.dryRun}`);
      try {
        await fs.stat(evidencePath);
      } catch {
        return cliExitFail(this, msg.EVIDENCE_NOT_FOUND(evidencePath));
      }
      if (opts.dryRun) {
        let preview: Awaited<ReturnType<typeof scoreSubmissionBundle>>;
        try {
          preview = await scoreSubmissionBundle({ bundlePath: evidencePath });
        } catch (err) {
          if (err instanceof Error) return cliExitFail(this, err.message, 1);
          throw err;
        }
        if (!preview.ok) {
          w.emitJson({ ok: false, errors: preview.errors });
          for (const e of preview.errors) w.line(fmt.fail(`erro: ${e}`));
          return cliExitFail(this, msg.BUNDLE_INVALID, 1);
        }
        w.emitJson({ ok: true, dryRun: true, points: preview.score.totalPoints });
        w.line(`${fmt.warn(msg.DRY_RUN_SCORE(preview.score.totalPoints))}`);
        w.line(fmt.muted(msg.DRY_RUN_HINT));
        return;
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
      w.emitJson({ ok: true, points: res.points, score: res.score, leaderboardVersion: res.leaderboard.version });
      w.line(`${fmt.success(msg.SUBMISSION_RECORDED)} points=${fmt.points(res.points)}`);
      const base = res.score.breakdown?.basePoints ?? 0;
      w.line(fmt.muted(`  base: ${base}`));
      for (const b of res.score.bonuses) {
        const sign = b.points >= 0 ? "+" : "";
        w.line(fmt.muted(`  ${sign}${b.points}  ${b.code}: ${b.reason}`));
      }
      for (const d of res.score.deductions) {
        w.line(fmt.muted(`  -${Math.abs(d.points)} ${d.code}: ${d.reason}`));
      }
      w.line(fmt.muted(msg.NEXT_LEADERBOARD));
    });

  ch.command("reset")
    .description("Reinicia workspace para o estado inicial do starter (apaga modificações)")
    .argument("<challengeId>", "ID do desafio")
    .option("--keep-progress", "Reiniciar workspace mas manter histórico de progresso")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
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
      w.line(`${fmt.success(msg.WORKSPACE_RESET(res.workspacePath))}`);
      if (keepProgress) {
        w.line(fmt.muted(msg.PROGRESS_KEPT));
      } else {
        w.line(fmt.muted(msg.PROGRESS_RESET));
      }
      w.line(fmt.muted(msg.NEXT_VALIDATE_AFTER_RESET(challengeId)));
    });
}
