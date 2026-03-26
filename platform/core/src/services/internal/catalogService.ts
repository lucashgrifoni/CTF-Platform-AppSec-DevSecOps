import fs from "node:fs/promises";

import { ChallengeManifestSchema, parseMasterChallengeMatrix, type ChallengeManifest, type MasterChallengeMatrix } from "@appsec/contracts";

import { getMasterMatrixPath } from "../../infrastructure/repo/repoPaths";
import { catalogCachePath } from "../../infrastructure/state/statePaths";
import { jsonFileStore } from "../../infrastructure/state/jsonFileStore";

export async function readMasterCatalogMatrix(): Promise<MasterChallengeMatrix> {
  const masterMatrixRaw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8"));
  return parseMasterChallengeMatrix(masterMatrixRaw);
}

export async function loadCatalog(stateDir: string): Promise<MasterChallengeMatrix> {
  const cached = await jsonFileStore.readJsonFile<MasterChallengeMatrix>(catalogCachePath(stateDir));
  if (cached) return parseMasterChallengeMatrix(cached);
  return readMasterCatalogMatrix();
}

export async function getChallengeManifest(stateDir: string, challengeId: string): Promise<ChallengeManifest> {
  const catalog = await loadCatalog(stateDir);
  const manifest = catalog.challenges.find((challenge) => challenge.id === challengeId);
  if (!manifest) throw new Error(`Challenge not found: ${challengeId}`);
  return ChallengeManifestSchema.parse(manifest);
}

export async function getCatalogMatrixView(params: { stateDir: string }): Promise<{
  projects: MasterChallengeMatrix["projects"];
  challenges: ChallengeManifest[];
}> {
  const catalog = await loadCatalog(params.stateDir);
  return {
    projects: catalog.projects,
    challenges: catalog.challenges.map((challenge) => ChallengeManifestSchema.parse(challenge)),
  };
}
