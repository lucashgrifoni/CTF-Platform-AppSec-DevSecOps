import fs from "node:fs/promises";

import {
  ChallengeManifestSchema,
  type ChallengeManifest,
  type LeaderboardView,
  parseMasterChallengeMatrix,
} from "@appsec/contracts";

import { jsonFileStore } from "../infrastructure/state/jsonFileStore";
import { catalogCachePath, getStateDir } from "../infrastructure/state/statePaths";

import { buildLeaderboardViewFromSubmissions } from "../domain/leaderboardAggregate";
import { getMasterMatrixPath } from "../infrastructure/repo/repoPaths";
import { readValidatedSubmissions } from "./internal/readSubmissions";

async function loadCatalogManifests(stateDir: string): Promise<{ manifests: ChallengeManifest[]; catalogVersion?: number }> {
  const cached = await jsonFileStore.readJsonFile<unknown>(catalogCachePath(stateDir));
  if (cached) {
    const parsed = parseMasterChallengeMatrix(cached);
    return {
      manifests: parsed.challenges.map((c) => ChallengeManifestSchema.parse(c)),
      catalogVersion: parsed.version,
    };
  }
  const raw: unknown = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8"));
  const parsed = parseMasterChallengeMatrix(raw);
  return {
    manifests: parsed.challenges.map((c) => ChallengeManifestSchema.parse(c)),
    catalogVersion: parsed.version,
  };
}

/** Deterministic local leaderboard, derived from submissions + catalog. */
export async function buildLocalLeaderboardView(params?: { stateDir?: string }): Promise<LeaderboardView> {
  const stateDir = params?.stateDir ?? getStateDir();
  const { manifests, catalogVersion } = await loadCatalogManifests(stateDir);
  const submissions = await readValidatedSubmissions(stateDir);
  return buildLeaderboardViewFromSubmissions({
    submissions: submissions.map((b) => ({ bundle: b })),
    manifests,
    catalogVersion,
  });
}

