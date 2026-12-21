import type { EvidenceBundle, LeaderboardParticipantAggregate, PlayerActivity, PlayerProgression } from "@appsec/contracts";

import { buildPlayerActivity } from "../domain/activity";

import { buildLeaderboardViewFromSubmissions } from "../domain/leaderboardAggregate";
import { buildPlayerProgression } from "../domain/progression";
import { getStateDir } from "../infrastructure/state/statePaths";
import { getCatalogMatrixView } from "./internal/catalogService";
import { listProfiles } from "./internal/profileService";
import { listProgressForProfile } from "./internal/progressService";
import { readValidatedSubmissions } from "./internal/readSubmissions";

export type ProgressionSnapshot = {
  progression: PlayerProgression;
  rank: number | null;
  /** The profile's leaderboard completions: best points per challenge and when. */
  completions: LeaderboardParticipantAggregate["completedChallenges"];
  /** How many profiles the local leaderboard ranks. */
  participants: number;
};

/**
 * Reads the catalog, the stored submissions, the profile's progress rows and its display
 * name once, and returns a function that derives progression plus the 1-based local
 * leaderboard rank (null when unranked) from them. `pending` adds bundles that are not on
 * disk yet, so the submit path can compute "before" and "after" from a single read.
 * Writes nothing.
 */
export async function prepareProgressionSnapshot(params: {
  stateDir: string;
  profileId: string;
}): Promise<(pending?: EvidenceBundle[]) => ProgressionSnapshot> {
  const { stateDir, profileId } = params;
  const catalog = await getCatalogMatrixView({ stateDir });
  const stored = await readValidatedSubmissions(stateDir);
  const progress = await listProgressForProfile({ stateDir, profileId });
  const profile = (await listProfiles(stateDir)).find((p) => p.profileId === profileId);
  const catalogView = {
    projects: catalog.projects.map((p) => p.id),
    challenges: catalog.challenges.map((c) => ({ id: c.id, projectId: c.projectId, format: c.format, hasHunt: Boolean(c.hunt) })),
  };

  return (pending = []) => {
    const pendingIds = new Set(pending.map((b) => b.submissionId));
    const submissions = [...stored.filter((b) => !pendingIds.has(b.submissionId)), ...pending];
    const view = buildLeaderboardViewFromSubmissions({
      submissions: submissions.map((bundle) => ({ bundle })),
      manifests: catalog.challenges,
    });
    const index = view.entries.findIndex((e) => e.profileId === profileId);
    const entry = index >= 0 ? view.entries[index] : undefined;
    const progression = buildPlayerProgression({
      profile: { profileId, displayName: profile?.displayName ?? entry?.displayName ?? profileId },
      completions: entry?.completedChallenges ?? [],
      progress,
      catalog: catalogView,
    });
    return { progression, rank: entry ? index + 1 : null, completions: entry?.completedChallenges ?? [], participants: view.entries.length };
  };
}

/** XP, level and badges for a profile, derived from the data the platform already stores. */
export async function getPlayerProgression(params: { stateDir?: string; profileId: string }): Promise<PlayerProgression> {
  const stateDir = params.stateDir ?? getStateDir();
  const snapshot = await prepareProgressionSnapshot({ stateDir, profileId: params.profileId });
  return snapshot().progression;
}

/** The player's activity timeline, newest first, derived from the same stored data as progression. */
export async function getPlayerActivity(params: { stateDir?: string; profileId: string }): Promise<PlayerActivity> {
  const stateDir = params.stateDir ?? getStateDir();
  const { progression, completions } = (await prepareProgressionSnapshot({ stateDir, profileId: params.profileId }))();
  const catalog = await getCatalogMatrixView({ stateDir });
  const progress = await listProgressForProfile({ stateDir, profileId: params.profileId });
  return buildPlayerActivity({
    profileId: params.profileId,
    progress,
    completions,
    badges: progression.badges,
    titles: new Map(catalog.challenges.map((c) => [c.id, c.title])),
  });
}
