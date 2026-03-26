import { filterChallengeManifests, filterProjectsByChallengeFilter, type CatalogListFilter } from "../domain/catalogFilter";
import { getCatalogMatrix } from "./appsecCtfPlatform";

export async function queryCatalogList(filter: CatalogListFilter, params?: { stateDir?: string }) {
  const { projects, challenges } = await getCatalogMatrix(params);
  const ch = filterChallengeManifests(challenges, filter);
  const proj = filterProjectsByChallengeFilter(projects, ch);
  return { projects: proj, challenges: ch };
}

export async function queryCatalogShow(id: string, params?: { stateDir?: string }) {
  const { projects, challenges } = await getCatalogMatrix(params);
  const project = projects.find((p) => p.id === id);
  if (project) {
    const ch = challenges.filter((c) => c.projectId === id).sort((a, b) => a.id.localeCompare(b.id));
    return { kind: "project" as const, project, challenges: ch };
  }
  const challenge = challenges.find((c) => c.id === id);
  if (challenge) {
    const proj = projects.find((p) => p.id === challenge.projectId) ?? null;
    return { kind: "challenge" as const, challenge, project: proj };
  }
  return null;
}

export async function queryChallengeShow(challengeId: string, params?: { stateDir?: string }) {
  const { projects, challenges } = await getCatalogMatrix(params);
  const challenge = challenges.find((c) => c.id === challengeId);
  if (!challenge) return null;
  const project = projects.find((p) => p.id === challenge.projectId) ?? null;
  return { challenge, project };
}
