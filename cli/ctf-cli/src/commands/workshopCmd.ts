import fs from "node:fs/promises";
import path from "node:path";

import { Command } from "commander";

import {
  getActiveProfile,
  listProgressForProfile,
  startChallenge,
  workshopSessionFromProgress,
  workshopStatus,
  workshopExport,
  workshopTrackActivate,
  workshopTrackCreate,
  workshopTrackGetActive,
  workshopTrackList,
  workshopProjectStart,
  workshopProjectNext,
  workshopProjectStatus,
  workshopProjectList,
} from "@appsec/platform-core";
import type { CatalogListFilter } from "@appsec/platform-core";

import { catalogFilterFromOptions, collectOption } from "../commandUtils";
import { cliExitFail, createWriter } from "../output";

type WorkshopTrackCreateOptions = {
  id: string;
  title: string;
  project?: string;
  severity?: string;
  difficulty?: string;
  status?: string;
  tag?: string[];
  challenge?: string[];
  notes?: string;
};

export function registerWorkshop(parent: Command) {
  const ws = parent.command("workshop").description("Modo workshop (orquestração sobre o mesmo estado que a UI)");

  const tracks = ws.command("tracks").description("Tracks (subconjuntos de desafios) para orquestração");

  tracks
    .command("list")
    .description("Lista tracks locais")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const list = await workshopTrackList();
      const active = await workshopTrackGetActive();
      w.emitJson({ active, tracks: list });
      w.line(`Tracks: ${list.length} | active=${active.activeTrackId ?? "(nenhum)"}`);
      for (const t of list) w.line(`- ${t.trackId}: ${t.title}`);
    });

  tracks
    .command("create")
    .description("Cria um track por filtros (project/severity/difficulty/tag/status) e/ou ids explícitos")
    .requiredOption("--id <trackId>", "ID do track")
    .requiredOption("--title <title>", "Título")
    .option("--project <id>", "Filtrar por projectId")
    .option("--severity <s>", "Filtrar por severidade")
    .option("--difficulty <d>", "Filtrar por dificuldade")
    .option("--status <st>", "Filtrar por estado")
    .option("--tag <t>", "Tag técnica (repetir)", collectOption, [] as string[])
    .option("--challenge <id>", "ChallengeId explícito (repetir)", collectOption, [] as string[])
    .option("--notes <text>", "Notas (opcional)")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<WorkshopTrackCreateOptions>();
      const filter = catalogFilterFromOptions({
        project: o.project,
        severity: o.severity,
        difficulty: o.difficulty,
        status: o.status,
        tag: o.tag,
      });
      const trackFilter: {
        projectId?: string;
        difficulty?: CatalogListFilter["difficulty"];
        severity?: CatalogListFilter["severity"];
        status?: CatalogListFilter["status"];
        technicalTagsAny: string[];
        challengeIds: string[];
      } = {
        projectId: filter.projectId,
        difficulty: filter.difficulty,
        severity: filter.severity,
        status: filter.status,
        technicalTagsAny: filter.technicalTagsAny ?? [],
        challengeIds: o.challenge ?? [],
      };
      const track = await workshopTrackCreate({
        trackId: String(o.id),
        title: String(o.title),
        filter: trackFilter,
        notes: o.notes,
      });
      w.emitJson({ ok: true, track });
      w.line(`Track criado: ${track.trackId}`);
    });

  tracks
    .command("activate")
    .description("Ativa um track")
    .argument("<trackId>", "ID do track")
    .action(async function (this: Command, trackId: string) {
      const w = createWriter(this);
      const t = await workshopTrackActivate({ trackId });
      w.emitJson({ ok: true, activeTrackId: t.trackId });
      w.line(`Track ativo: ${t.trackId}`);
    });

  ws.command("init")
    .description("Inicia workshop: prepara workspace (equivalente a challenge start)")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      const res = await startChallenge({ profileId: profile.profileId, challengeId });
      w.emitJson({ ok: true, workspacePath: res.workspacePath });
      w.line(`Workshop iniciado. Workspace: ${res.workspacePath}`);
    });

  ws.command("status")
    .description("Estado workshop (ProgressState → WorkshopSession)")
    .argument("[challengeId]", "Opcional: limitar a um desafio")
    .action(async function (this: Command, challengeId?: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      const rows = await listProgressForProfile({ profileId: profile.profileId });
      const filtered = challengeId ? rows.filter((r) => r.challengeId === challengeId) : rows;
      const sessions = filtered.map(workshopSessionFromProgress);
      w.emitJson({ profileId: profile.profileId, sessions });
      if (!sessions.length) {
        w.line(challengeId ? `Sem progresso para ${challengeId}.` : "Sem sessões de workshop registadas.");
        return;
      }
      for (const s of sessions) {
        w.line(`${s.challengeId}: passo=${s.currentStep} tentativas=${s.attemptCount}`);
      }
    });

  ws.command("status-cohort")
    .description("Resumo de coorte + desafios selecionados (usa track ativo se existir)")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const st = await workshopStatus();
      w.emitJson(st);
      w.line(`Track: ${st.activeTrack?.trackId ?? "(nenhum)"} | desafios: ${st.selectedChallenges.length}`);
      const participants = st.cohortDashboard.participants;
      if (participants.length) {
        for (const p of participants.slice(0, 20)) {
          w.line(`- ${p.displayName}: ${p.totalScore} pts | completados ${p.completedChallengesCount} | sucesso ${(p.validationSuccessRate * 100).toFixed(1)}%`);
        }
      }
    });

  ws.command("export")
    .description("Exporta resultados locais do workshop (coorte + leaderboard + track ativo)")
    .requiredOption("--out <path>", "Ficheiro JSON de saída")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{ out: string }>();
      // garantir diretório existe
      await fs.mkdir(path.dirname(o.out), { recursive: true }).catch(() => undefined);
      const ex = await workshopExport({ outPath: o.out });
      w.emitJson({ ok: true, out: o.out, exportedAt: ex.exportedAt });
      w.line(`Export escrito em: ${o.out}`);
    });

  // ---------------------------------------------------------------------------
  // Workshop sequencial por projecto (checkpoints)
  // ---------------------------------------------------------------------------

  ws.command("start")
    .description("Inicia workshop sequencial por projecto (checkpoint 1 de N)")
    .argument("<projectId>", "ID do projecto lógico (ex.: api-security-fundamentals)")
    .action(async function (this: Command, projectId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      const { session, currentChallengeId } = await workshopProjectStart({
        profileId: profile.profileId,
        projectId,
      });
      w.emitJson({ ok: true, session, currentChallengeId });
      w.line(`Workshop iniciado para projecto: ${projectId}`);
      w.line(`Checkpoint 1/${session.checkpoints.length}: ${currentChallengeId}`);
      w.line(`Use "ctf challenge start ${currentChallengeId}" para preparar o workspace.`);
    });

  ws.command("next")
    .description("Avança para o próximo checkpoint do workshop de projecto activo")
    .argument("<projectId>", "ID do projecto lógico")
    .action(async function (this: Command, projectId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      const { session, currentChallengeId, completed } = await workshopProjectNext({
        profileId: profile.profileId,
        projectId,
      });
      if (completed) {
        w.emitJson({ ok: true, completed: true, session });
        w.line(`Projecto concluído: todos os ${session.checkpoints.length} checkpoints completados!`);
        return;
      }
      const position = session.currentIndex + 1;
      w.emitJson({ ok: true, completed: false, session, currentChallengeId });
      w.line(`Checkpoint ${position}/${session.checkpoints.length}: ${currentChallengeId}`);
      w.line(`Use "ctf challenge start ${currentChallengeId}" para preparar o workspace.`);
    });

  ws.command("project-status")
    .description("Estado do workshop sequencial por projecto")
    .argument("[projectId]", "ID do projecto (opcional — lista todos se omitido)")
    .action(async function (this: Command, projectId?: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, "Nenhum perfil activo. Use: ctf profile set \"nome\"");
      if (projectId) {
        const { session, currentChallengeId, completed } = await workshopProjectStatus({
          profileId: profile.profileId,
          projectId,
        });
        if (!session) {
          w.emitJson({ session: null });
          w.line(`Sem sessão activa para ${projectId}. Use "ctf workshop start ${projectId}" para iniciar.`);
          return;
        }
        const position = completed ? session.checkpoints.length : session.currentIndex + 1;
        w.emitJson({ session, currentChallengeId, completed });
        w.line(`Projecto: ${projectId} | ${position}/${session.checkpoints.length} | ${completed ? "concluído" : `actual: ${currentChallengeId}`}`);
      } else {
        const sessions = await workshopProjectList({ profileId: profile.profileId });
        w.emitJson({ sessions });
        if (!sessions.length) {
          w.line("Sem sessões de projecto. Use: ctf workshop start <projectId>");
          return;
        }
        for (const s of sessions) {
          const done = s.currentIndex >= s.checkpoints.length;
          const pos = done ? s.checkpoints.length : s.currentIndex + 1;
          w.line(`${s.projectId}: ${pos}/${s.checkpoints.length} ${done ? "(concluído)" : `→ ${s.checkpoints[s.currentIndex]}`}`);
        }
      }
    });
}
