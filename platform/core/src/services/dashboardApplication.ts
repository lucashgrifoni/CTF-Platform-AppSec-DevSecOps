import fs from "node:fs/promises";

import { ProfileSchema, type DashboardAggregate, type DashboardCohortView, type Profile, type ProgressState } from "@appsec/contracts";

import { getStateDir, profilesPath } from "../infrastructure/state/statePaths";
import { buildDashboardAggregateFromData, buildDashboardCohortViewFromData } from "../domain/dashboardBuilders";
import { getCatalogMatrix, listAllProgress, listProgressForProfile } from "./appsecCtfPlatform";
import { readValidatedSubmissions } from "./internal/readSubmissions";

async function readProfiles(stateDir: string): Promise<Profile[]> {
  try {
    const raw = JSON.parse(await fs.readFile(profilesPath(stateDir), "utf8"));
    const list = Array.isArray(raw) ? raw : [];
    return list.map((p) => ProfileSchema.parse(p));
  } catch (e: unknown) {
    if ((e as { code?: string } | null | undefined)?.code === "ENOENT") return [];
    throw e;
  }
}

/** Read-model agregado (CLI/UI); determinístico para o mesmo estado + catálogo. */
export async function buildDashboardAggregateForProfile(params: { profileId: string; stateDir?: string }): Promise<DashboardAggregate> {
  const stateDir = params.stateDir ?? getStateDir();
  const generatedAt = new Date().toISOString();
  const catalog = await getCatalogMatrix({ stateDir });
  const progress = await listProgressForProfile({ profileId: params.profileId, stateDir });
  const submissions = await readValidatedSubmissions(stateDir);
  return buildDashboardAggregateFromData({
    profileId: params.profileId,
    projects: catalog.projects.map((p) => ({ id: p.id, challengeIds: p.challengeIds })),
    manifests: catalog.challenges,
    progress,
    submissions,
    generatedAt,
  });
}

/** Visão de coorte (workshop): deriva comparações de todos os perfis locais. */
export async function buildDashboardCohortView(params?: { stateDir?: string }): Promise<DashboardCohortView> {
  const stateDir = params?.stateDir ?? getStateDir();
  const generatedAt = new Date().toISOString();
  const catalog = await getCatalogMatrix({ stateDir });
  const profiles = await readProfiles(stateDir);
  const progress = await listAllProgress({ stateDir });
  const submissions = await readValidatedSubmissions(stateDir);
  return buildDashboardCohortViewFromData({
    profiles,
    projects: catalog.projects.map((p) => ({ id: p.id, challengeIds: p.challengeIds })),
    manifests: catalog.challenges,
    progress: progress as ProgressState[],
    submissions,
    generatedAt,
  });
}
