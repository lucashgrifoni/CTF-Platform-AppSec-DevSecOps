import fs from "node:fs/promises";

import { type LeaderboardView } from "@appsec/contracts";

import { getStateDir } from "../infrastructure/state/statePaths";
import { jsonFileStore } from "../infrastructure/state/jsonFileStore";
import { catalogCachePath } from "../infrastructure/state/statePaths";
import { ChallengeManifestSchema, type ChallengeManifest, parseMasterChallengeMatrix } from "@appsec/contracts";

import { buildLeaderboardViewFromSubmissions } from "../domain/leaderboardAggregate";
import { getMasterMatrixPath } from "../infrastructure/repo/repoPaths";
import { readValidatedSubmissions } from "./internal/readSubmissions";

async function loadCatalogManifests(stateDir: string): Promise<{ manifests: ChallengeManifest[]; catalogVersion?: number }> {
  const cached = await jsonFileStore.readJsonFile<any>(catalogCachePath(stateDir));
  if (cached) {
    const parsed = parseMasterChallengeMatrix(cached);
    return { manifests: parsed.challenges.map((c: any) => ChallengeManifestSchema.parse(c)), catalogVersion: parsed.version };
  }
  const raw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8"));
  const parsed = parseMasterChallengeMatrix(raw);
  return { manifests: parsed.challenges.map((c: any) => ChallengeManifestSchema.parse(c)), catalogVersion: parsed.version };
}

/** Leaderboard local determinístico, derivado de submissões + catálogo. */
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

