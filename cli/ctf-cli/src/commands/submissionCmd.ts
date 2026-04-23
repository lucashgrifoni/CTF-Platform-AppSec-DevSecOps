import fs from "node:fs/promises";
import path from "node:path";

import { Command } from "commander";

import {
  generateEvidenceBundleTemplate,
  getActiveProfile,
  scoreSubmissionBundle,
  validateSubmissionBundle,
  validateSubmissionFileAllLayers,
} from "@appsec/platform-core";

import { createWriter } from "../output";

function printFeedbackSummary(
  w: ReturnType<typeof createWriter>,
  feedback: Array<{ code: string; phase: string; severity: string; message: string }>,
) {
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

export function registerSubmission(parent: Command) {
  const sub = parent.command("submission").description("Validar e pontuar bundles sem gravar leaderboard");

  sub
    .command("init")
    .description("Gera um evidence bundle template a partir da última validação do desafio (hash correto)")
    .requiredOption("--challenge <id>", "ChallengeId")
    .requiredOption("--out <path>", "Ficheiro JSON de saída")
    .option("--submission-id <id>", "submissionId (opcional)")
    .option("--created-at <iso>", "createdAt ISO8601 (opcional; útil para determinismo)")
    .option("--local-alias <alias>", "Alias local (opcional)")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{ challenge: string; out: string; submissionId?: string; createdAt?: string; localAlias?: string }>();
      const profile = await getActiveProfile();
      if (!profile) {
        w.emitJson({ ok: false, error: 'Nenhum perfil ativo. Use: ctf profile set "Nome"' });
        process.exit(2);
      }
      const bundle = await generateEvidenceBundleTemplate({
        challengeId: o.challenge,
        profile,
        createdAt: o.createdAt,
        submissionId: o.submissionId,
        localAlias: o.localAlias,
      });
      await fs.mkdir(path.dirname(path.resolve(o.out)), { recursive: true });
      await fs.writeFile(o.out, `${JSON.stringify(bundle, null, 2)}\n`, "utf8");
      w.emitJson({ ok: true, out: o.out, submissionId: bundle.submissionId, challengeId: bundle.challengeId });
      w.line(`Bundle template escrito em: ${o.out}`);
      w.line(`submissionId=${bundle.submissionId} challengeId=${bundle.challengeId}`);
    });

  sub
    .command("validate")
    .description("Valida schema do evidence bundle + hash determinístico de validationResult")
    .requiredOption("--bundle <path>", "Ficheiro JSON do bundle")
    .addHelpText(
      "after",
      `
Validação rápida, APENAS estrutural:
  - Schema JSON do bundle (campos obrigatórios, tipos)
  - Hash determinístico de validationResult

Para validação completa em 4 camadas (estrutural + challenge + policy + lab-tests),
use: ctf submission validate-full --bundle <path>
`,
    )
    .action(async function (this: Command) {
      const w = createWriter(this);
      const { bundle } = this.opts<{ bundle: string }>();
      const r = await validateSubmissionBundle({ bundlePath: bundle });
      if (!r.ok) {
        w.emitJson({ ok: false, errors: r.errors });
        for (const e of r.errors) w.line(`erro: ${e}`);
        process.exit(1);
      }
      w.emitJson({ ok: true, challengeId: r.bundle.challengeId, submissionId: r.bundle.submissionId });
      w.line(`Bundle válido (${r.bundle.submissionId}) para desafio ${r.bundle.challengeId}.`);
    });

  sub
    .command("validate-full")
    .description("Validação em camadas (structural + challenge-specific + policy + lab-tests)")
    .requiredOption("--bundle <path>", "Ficheiro JSON do bundle")
    .option("--workspace <path>", "Workspace do desafio (opcional; para policy/lab-tests)")
    .addHelpText(
      "after",
      `
Validação completa em 4 camadas sequenciais (fail-fast):
  1. structural — schema JSON do bundle (igual a "submission validate")
  2. challenge  — qualidade da evidência (root cause, remediation, referências)
  3. policy     — conformidade com policy packs associados ao desafio, se aplicável
  4. lab-tests  — execução dos testes automáticos do desafio, se aplicável

Use "submission validate" para verificação rápida apenas do schema.
`,
    )
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{ bundle: string; workspace?: string }>();
      const out = await validateSubmissionFileAllLayers({ bundlePath: o.bundle, workspacePath: o.workspace });
      w.emitJson(out);
      w.line(`finalDecision=${out.result?.finalDecision ?? "n/a"}`);
      if (!out.ok) w.line(`erro=${out.error}`);
      if (out.result?.feedback?.length) {
        printFeedbackSummary(w, out.result.feedback);
        for (const f of out.result.feedback) w.line(`- ${f.code} (${f.phase}, ${f.severity}): ${f.message}`);
      }
      if (!out.ok) process.exit(1);
    });

  sub
    .command("score")
    .description("Calcula ScoreResult a partir do bundle (sem persistência)")
    .requiredOption("--bundle <path>", "Ficheiro JSON do bundle")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const { bundle } = this.opts<{ bundle: string }>();
      const r = await scoreSubmissionBundle({ bundlePath: bundle });
      if (!r.ok) {
        w.emitJson({ ok: false, errors: r.errors });
        for (const e of r.errors) w.line(`erro: ${e}`);
        process.exit(1);
      }
      w.emitJson({ ok: true, score: r.score, challengeId: r.bundle.challengeId });
      w.line(`ok=${r.score.ok} totalPoints=${r.score.totalPoints}`);
    });
}
