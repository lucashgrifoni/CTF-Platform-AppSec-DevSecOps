import { ChallengeManifestSchema, type LeaderboardView } from "@appsec/contracts";

import { getStateDir } from "../infrastructure/state/statePaths";

import { buildLeaderboardViewFromSubmissions } from "../domain/leaderboardAggregate";
import { loadCatalog } from "./internal/catalogService";
import { readValidatedSubmissions } from "./internal/readSubmissions";

/** Deterministic local leaderboard, derived from submissions + catalog. */
export async function buildLocalLeaderboardView(params?: { stateDir?: string }): Promise<LeaderboardView> {
  const stateDir = params?.stateDir ?? getStateDir();
  const catalog = await loadCatalog();
  const submissions = await readValidatedSubmissions(stateDir);
  return buildLeaderboardViewFromSubmissions({
    submissions: submissions.map((b) => ({ bundle: b })),
    manifests: catalog.challenges.map((c) => ChallengeManifestSchema.parse(c)),
    catalogVersion: catalog.version,
  });
}

