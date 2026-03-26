import fs from "node:fs/promises";
import path from "node:path";

import type { DashboardCohortView, LeaderboardView, WorkshopExport, WorkshopTrack } from "@appsec/contracts";
import { WorkshopExportSchema } from "@appsec/contracts";

import { getStateDir } from "../infrastructure/state/statePaths";
import { buildDashboardCohortView } from "./dashboardApplication";
import { buildLocalLeaderboardView } from "./leaderboardApplication";
import { queryCatalogList } from "./catalogApplication";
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

