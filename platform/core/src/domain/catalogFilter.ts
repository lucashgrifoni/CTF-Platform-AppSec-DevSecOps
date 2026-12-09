import type { ChallengeManifest, ChallengeStatus, Difficulty, ProjectManifest, Severity } from "@appsec/contracts";

export type CatalogListFilter = {
  projectId?: string;
  challengeId?: string;
  severity?: Severity;
  difficulty?: Difficulty;
  status?: ChallengeStatus;
  /** Matches if the challenge has any of these tags. */
  technicalTagsAny?: string[];
};

function norm(s: string): string {
  return s.trim().toLowerCase();
}

/** Deterministic, reusable filter (CLI, UI, services). */
export function filterChallengeManifests(challenges: ChallengeManifest[], f: CatalogListFilter): ChallengeManifest[] {
  let out = challenges;
  if (f.challengeId) {
    out = out.filter((c) => c.id === f.challengeId);
  }
  if (f.projectId) {
    out = out.filter((c) => c.projectId === f.projectId);
  }
  if (f.severity) {
    out = out.filter((c) => c.severity === f.severity);
  }
  if (f.difficulty) {
    out = out.filter((c) => c.difficulty === f.difficulty);
  }
  if (f.status) {
    out = out.filter((c) => c.status === f.status);
  }
  if (f.technicalTagsAny && f.technicalTagsAny.length > 0) {
    const tags = f.technicalTagsAny.map(norm);
    out = out.filter((c) => c.technicalTags.some((t) => tags.includes(norm(t))));
  }
  return [...out].sort((a, b) => a.id.localeCompare(b.id));
}

/** Keeps the catalog matrix order, so sectors read Web first and Expert last. */
export function filterProjectsByChallengeFilter(projects: ProjectManifest[], filteredChallenges: ChallengeManifest[]): ProjectManifest[] {
  const idSet = new Set(filteredChallenges.map((c) => c.id));
  return projects.filter((p) => p.challengeIds.some((cid) => idSet.has(cid)));
}
