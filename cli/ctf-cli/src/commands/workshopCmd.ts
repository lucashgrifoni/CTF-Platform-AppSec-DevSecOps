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
import { fmt } from "../format.js";
import { msg } from "../messages/index.js";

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
      w.line(msg.WORKSHOP_TRACK_HEADER(list.length, active.activeTrackId ?? msg.WORKSHOP_TRACK_NONE));
      for (const t of list) w.line(`- ${fmt.id(t.trackId)}: ${t.title}`);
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
      let track: Awaited<ReturnType<typeof workshopTrackCreate>>;
      try {
        track = await workshopTrackCreate({
          trackId: String(o.id),
          title: String(o.title),
          filter: trackFilter,
          notes: o.notes,
        });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message);
        throw err;
      }
      w.emitJson({ ok: true, track });
      w.line(`${fmt.success(msg.WORKSHOP_TRACK_CREATED)} ${fmt.id(track.trackId)}`);
    });

  tracks
    .command("activate")
    .description("Ativa um track")
    .argument("<trackId>", "ID do track")
    .action(async function (this: Command, trackId: string) {
      const w = createWriter(this);
      let t: Awaited<ReturnType<typeof workshopTrackActivate>>;
      try {
        t = await workshopTrackActivate({ trackId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message);
        throw err;
      }
      w.emitJson({ ok: true, activeTrackId: t.trackId });
      w.line(`${fmt.success(msg.WORKSHOP_TRACK_ACTIVE)} ${fmt.id(t.trackId)}`);
    });

  ws.command("init")
    .description("Inicia workshop: prepara workspace (equivalente a challenge start)")
    .argument("<challengeId>", "ID do desafio")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      let res: Awaited<ReturnType<typeof startChallenge>>;
      try {
        res = await startChallenge({ profileId: profile.profileId, challengeId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message);
        throw err;
      }
      w.emitJson({ ok: true, workspacePath: res.workspacePath });
      w.line(`${fmt.success(msg.WORKSHOP_INIT_OK(res.workspacePath))}`);
    });

  ws.command("status")
    .description("Estado workshop (ProgressState → WorkshopSession)")
    .argument("[challengeId]", "Opcional: limitar a um desafio")
    .action(async function (this: Command, challengeId?: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const rows = await listProgressForProfile({ profileId: profile.profileId });
      const filtered = challengeId ? rows.filter((r) => r.challengeId === challengeId) : rows;
      const sessions = filtered.map(workshopSessionFromProgress);
      w.emitJson({ profileId: profile.profileId, sessions });
      if (!sessions.length) {
        w.line(challengeId ? msg.WORKSHOP_NO_PROGRESS_FOR(challengeId) : msg.WORKSHOP_NO_SESSIONS);
        return;
      }
      for (const s of sessions) {
        w.line(msg.WORKSHOP_SESSION_ROW(s.challengeId, s.currentStep, s.attemptCount));
      }
    });

  ws.command("status-cohort")
    .description("Resumo de coorte + desafios selecionados (usa track ativo se existir)")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const st = await workshopStatus();
      w.emitJson(st);
      w.line(msg.WORKSHOP_COHORT_HEADER(fmt.id(st.activeTrack?.trackId ?? msg.WORKSHOP_TRACK_NONE), st.selectedChallenges.length));
      const participants = st.cohortDashboard.participants;
      if (participants.length) {
        for (const p of participants.slice(0, 20)) {
          w.line(
            `- ${fmt.id(p.displayName)}: ${fmt.points(p.totalScore)} pts | completados ${p.completedChallengesCount} | sucesso ${(p.validationSuccessRate * 100).toFixed(1)}%`,
          );
        }
      }
    });

  ws.command("export")
    .description("Exporta resultados locais do workshop (coorte + leaderboard + track ativo)")
    .requiredOption("--out <path>", "Ficheiro JSON de saída (deve estar dentro de ~/.appsec-ctf/exports/)")
    .addHelpText(
      "after",
      `\nRESTRIÇÃO DE SEGURANÇA:\n  O caminho de saída deve estar dentro de ~/.appsec-ctf/exports/\n  (ou do directório definido em APPSEC_CTF_HOME/exports/)\n\nEXEMPLOS:\n  ctf workshop export --out ~/.appsec-ctf/exports/workshop.json\n  ctf workshop export --out ~/.appsec-ctf/exports/session-$(date +%Y%m%d).json\n`,
    )
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{ out: string }>();
      await fs.mkdir(path.dirname(o.out), { recursive: true }).catch(() => undefined);
      let ex: Awaited<ReturnType<typeof workshopExport>>;
      try {
        ex = await workshopExport({ outPath: o.out });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message);
        throw err;
      }
      w.emitJson({ ok: true, out: o.out, exportedAt: ex.exportedAt });
      w.line(`${fmt.success(msg.WORKSHOP_EXPORT_OK)} ${fmt.path(o.out)}`);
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
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      w.debug(`profileId=${profile.profileId} projectId=${projectId}`);
      let result: Awaited<ReturnType<typeof workshopProjectStart>>;
      try {
        result = await workshopProjectStart({ profileId: profile.profileId, projectId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message);
        throw err;
      }
      const { session, currentChallengeId } = result;
      w.emitJson({ ok: true, session, currentChallengeId });
      w.line(`${fmt.success(msg.WORKSHOP_PROJECT_STARTED(projectId))}`);
      w.line(msg.WORKSHOP_CHECKPOINT(1, session.checkpoints.length, fmt.id(currentChallengeId)));
      w.line(fmt.muted(msg.WORKSHOP_NEXT_HINT(currentChallengeId)));
    });

  ws.command("next")
    .description("Avança para o próximo checkpoint do workshop de projecto activo (projectId opcional: usa a sessão activa)")
    .argument("[projectId]", "ID do projecto lógico (opcional)")
    .action(async function (this: Command, projectId?: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      let resolvedProjectId = projectId;
      if (!resolvedProjectId) {
        const sessions = await workshopProjectList({ profileId: profile.profileId });
        const active = sessions.filter((s) => s.currentIndex < s.checkpoints.length);
        if (active.length === 0) {
          return cliExitFail(this, msg.WORKSHOP_NO_ACTIVE_SESSION);
        }
        if (active.length > 1) {
          const ids = active.map((s) => s.projectId).join(", ");
          return cliExitFail(this, msg.WORKSHOP_MULTI_ACTIVE(ids));
        }
        resolvedProjectId = active[0].projectId;
      }
      w.debug(`profileId=${profile.profileId} projectId=${resolvedProjectId}`);
      let result: Awaited<ReturnType<typeof workshopProjectNext>>;
      try {
        result = await workshopProjectNext({ profileId: profile.profileId, projectId: resolvedProjectId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message);
        throw err;
      }
      const { session, currentChallengeId, completed } = result;
      if (completed) {
        w.emitJson({ ok: true, completed: true, session });
        w.line(fmt.success(msg.WORKSHOP_PROJECT_DONE(session.checkpoints.length)));
        return;
      }
      const position = session.currentIndex + 1;
      const nextChallengeId = currentChallengeId ?? "-";
      w.emitJson({ ok: true, completed: false, session, currentChallengeId });
      w.line(msg.WORKSHOP_CHECKPOINT(position, session.checkpoints.length, fmt.id(nextChallengeId)));
      w.line(fmt.muted(msg.WORKSHOP_NEXT_HINT(nextChallengeId)));
    });

  ws.command("project-status")
    .description("Estado do workshop sequencial por projecto")
    .argument("[projectId]", "ID do projecto (opcional — lista todos se omitido)")
    .action(async function (this: Command, projectId?: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      if (projectId) {
        let result: Awaited<ReturnType<typeof workshopProjectStatus>>;
        try {
          result = await workshopProjectStatus({ profileId: profile.profileId, projectId });
        } catch (err) {
          if (err instanceof Error) return cliExitFail(this, err.message);
          throw err;
        }
        const { session, currentChallengeId, completed } = result;
        if (!session) {
          w.emitJson({ session: null });
          w.line(msg.WORKSHOP_NO_PROJECT_SESSION(projectId));
          return;
        }
        const position = completed ? session.checkpoints.length : session.currentIndex + 1;
        w.emitJson({ session, currentChallengeId, completed });
        w.line(
          msg.WORKSHOP_PROJECT_STATUS_LINE(
            fmt.id(projectId),
            position,
            session.checkpoints.length,
            completed,
            fmt.id(currentChallengeId ?? "-"),
          ),
        );
      } else {
        let sessions: Awaited<ReturnType<typeof workshopProjectList>>;
        try {
          sessions = await workshopProjectList({ profileId: profile.profileId });
        } catch (err) {
          if (err instanceof Error) return cliExitFail(this, err.message);
          throw err;
        }
        w.emitJson({ sessions });
        if (!sessions.length) {
          w.line(msg.WORKSHOP_PROJECT_LIST_EMPTY);
          return;
        }
        for (const s of sessions) {
          const done = s.currentIndex >= s.checkpoints.length;
          const pos = done ? s.checkpoints.length : s.currentIndex + 1;
          w.line(
            `${fmt.id(s.projectId)}: ${pos}/${s.checkpoints.length} ${done ? fmt.success("(✓)") : `→ ${s.checkpoints[s.currentIndex]}`}`,
          );
        }
      }
    });
}
