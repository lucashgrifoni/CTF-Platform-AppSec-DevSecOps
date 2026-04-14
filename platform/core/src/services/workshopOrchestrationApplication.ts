import fs from "node:fs/promises";
import path from "node:path";

import type { DashboardCohortView, LeaderboardView, WorkshopExport, WorkshopProjectSession, WorkshopTrack } from "@appsec/contracts";
import { WorkshopExportSchema, WorkshopProjectSessionSchema } from "@appsec/contracts";

import { getStateDir, workshopProjectSessionsPath } from "../infrastructure/state/statePaths";
import { jsonFileStore } from "../infrastructure/state/jsonFileStore";
import { buildDashboardCohortView } from "./dashboardApplication";
import { buildLocalLeaderboardView } from "./leaderboardApplication";
import { queryCatalogList, queryCatalogShow } from "./catalogApplication";
import { workshopTrackGetActive } from "./workshopTracksApplication";
import { readValidatedSubmissions } from "./internal/readSubmissions";
import type { CatalogListFilter } from "../domain/catalogFilter";

export async function workshopStatus(): Promise<{
  activeTrack: WorkshopTrack | null;
  selectedChallenges: Array<{ id: string; title: string; projectId: string; severity: string; difficulty: string; technicalTags: string[]; status: string }>;
  cohortDashboard: DashboardCohortView;
  leaderboard: LeaderboardView;
}> {
  const { track } = await workshopTrackGetActive();
  const filter: CatalogListFilter = track?.filter
    ? {
        projectId: track.filter.projectId,
        challengeId: undefined,
        severity: track.filter.severity,
        difficulty: track.filter.difficulty,
        status: track.filter.status,
        technicalTagsAny: track.filter.technicalTagsAny.length ? track.filter.technicalTagsAny : undefined,
      }
    : {};
  const catalog = await queryCatalogList(filter);
  const selected = track?.filter.challengeIds?.length
    ? catalog.challenges.filter((c) => track.filter.challengeIds.includes(c.id))
    : catalog.challenges;
  const selectedChallenges = selected.map((c) => ({
    id: c.id,
    title: c.title,
    projectId: c.projectId,
    severity: c.severity,
    difficulty: c.difficulty,
    technicalTags: c.technicalTags,
    status: c.status,
  }));
  const cohortDashboard = await buildDashboardCohortView();
  const leaderboard = await buildLocalLeaderboardView();
  return { activeTrack: track, selectedChallenges, cohortDashboard, leaderboard };
}

// ---------------------------------------------------------------------------
// Workshop por projecto — progressão checkpoint a checkpoint
// ---------------------------------------------------------------------------

type ProjectSessionsStore = {
  sessions: WorkshopProjectSession[];
};

async function loadProjectSessions(stateDir: string): Promise<ProjectSessionsStore> {
  const raw = await jsonFileStore.readJsonFile<unknown>(workshopProjectSessionsPath(stateDir));
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as { sessions?: unknown }).sessions)) {
    return { sessions: [] };
  }
  return raw as ProjectSessionsStore;
}

async function saveProjectSessions(stateDir: string, store: ProjectSessionsStore): Promise<void> {
  await jsonFileStore.writeJsonAtomic(workshopProjectSessionsPath(stateDir), store);
}

function nowIso(): string {
  return new Date().toISOString();
}

/**
 * Inicia uma sessão de workshop por projecto.
 * Os checkpoints são os challengeIds do projecto, em ordem lexicográfica.
 * Se já existir uma sessão activa para o projecto, ela é reiniciada no checkpoint 0.
 */
export async function workshopProjectStart(params: {
  profileId: string;
  projectId: string;
}): Promise<{ session: WorkshopProjectSession; currentChallengeId: string }> {
  const result = await queryCatalogShow(params.projectId);
  if (!result || result.kind !== "project") {
    throw new Error(`Projecto não encontrado no catálogo: ${params.projectId}`);
  }
  const checkpoints = result.challenges.map((c) => c.id).sort((a, b) => a.localeCompare(b));
  if (!checkpoints.length) {
    throw new Error(`Projecto ${params.projectId} não tem desafios publicados.`);
  }

  const stateDir = getStateDir();
  const store = await loadProjectSessions(stateDir);
  const sessionId = `${params.profileId}::project::${params.projectId}`;
  const now = nowIso();
  const session = WorkshopProjectSessionSchema.parse({
    contractVersion: 1,
    sessionId,
    profileId: params.profileId,
    projectId: params.projectId,
    checkpoints,
    currentIndex: 0,
    startedAt: now,
    updatedAt: now,
  });

  const existing = store.sessions.findIndex((s) => s.sessionId === sessionId);
  if (existing >= 0) {
    store.sessions[existing] = session;
  } else {
    store.sessions.push(session);
  }
  await saveProjectSessions(stateDir, store);

  return { session, currentChallengeId: checkpoints[0]! };
}

/**
 * Avança para o próximo checkpoint do projecto.
 * Retorna o novo challengeId activo ou null se todos os checkpoints estiverem concluídos.
 */
export async function workshopProjectNext(params: {
  profileId: string;
  projectId: string;
}): Promise<{ session: WorkshopProjectSession; currentChallengeId: string | null; completed: boolean }> {
  const stateDir = getStateDir();
  const store = await loadProjectSessions(stateDir);
  const sessionId = `${params.profileId}::project::${params.projectId}`;
  const idx = store.sessions.findIndex((s) => s.sessionId === sessionId);
  if (idx < 0) {
    throw new Error(`Sessão de projecto não encontrada para ${params.projectId}. Use "workshop start ${params.projectId}" primeiro.`);
  }

  const current = store.sessions[idx]!;
  const nextIndex = current.currentIndex + 1;
  const completed = nextIndex >= current.checkpoints.length;
  const updated = WorkshopProjectSessionSchema.parse({
    ...current,
    currentIndex: completed ? current.currentIndex : nextIndex,
    updatedAt: nowIso(),
  });
  store.sessions[idx] = updated;
  await saveProjectSessions(stateDir, store);

  const currentChallengeId = completed ? null : updated.checkpoints[updated.currentIndex]!;
  return { session: updated, currentChallengeId, completed };
}

/**
 * Retorna o estado actual da sessão de projecto para um perfil.
 */
export async function workshopProjectStatus(params: {
  profileId: string;
  projectId: string;
}): Promise<{ session: WorkshopProjectSession | null; currentChallengeId: string | null; completed: boolean }> {
  const stateDir = getStateDir();
  const store = await loadProjectSessions(stateDir);
  const sessionId = `${params.profileId}::project::${params.projectId}`;
  const session = store.sessions.find((s) => s.sessionId === sessionId) ?? null;
  if (!session) return { session: null, currentChallengeId: null, completed: false };
  const completed = session.currentIndex >= session.checkpoints.length;
  const currentChallengeId = completed ? null : session.checkpoints[session.currentIndex]!;
  return { session, currentChallengeId, completed };
}

/**
 * Lista todas as sessões de projecto activas para um perfil.
 */
export async function workshopProjectList(params: {
  profileId: string;
}): Promise<WorkshopProjectSession[]> {
  const stateDir = getStateDir();
  const store = await loadProjectSessions(stateDir);
  return store.sessions.filter((s) => s.profileId === params.profileId);
}

// ---------------------------------------------------------------------------

export async function workshopExport(params: { outPath: string }): Promise<WorkshopExport> {
  const stateDir = getStateDir();
  const exportRoot = path.join(stateDir, "exports");
  await fs.mkdir(exportRoot, { recursive: true });
  const requested = path.isAbsolute(params.outPath) ? params.outPath : path.join(exportRoot, params.outPath);
  const normalized = path.resolve(requested);
  const normalizedRoot = path.resolve(exportRoot);
  if (!(normalized === normalizedRoot || normalized.startsWith(normalizedRoot + path.sep))) {
    throw new Error(`outPath fora da área permitida. Use caminho dentro de: ${normalizedRoot}`);
  }

  const { track } = await workshopTrackGetActive();
  const cohortDashboard = await buildDashboardCohortView({ stateDir });
  const leaderboard = await buildLocalLeaderboardView({ stateDir });
  // Para transparência/traceabilidade, incluímos contagens de submissões (sem replicar dados por defeito).
  const submissions = await readValidatedSubmissions(stateDir);

  const exported: WorkshopExport = WorkshopExportSchema.parse({
    contractVersion: 1,
    exportedAt: new Date().toISOString(),
    track: track ?? undefined,
    cohortDashboard,
    leaderboard,
    submissionsCount: submissions.length,
  });

  await fs.writeFile(normalized, `${JSON.stringify(exported, null, 2)}\n`, "utf8");
  return exported;
}

