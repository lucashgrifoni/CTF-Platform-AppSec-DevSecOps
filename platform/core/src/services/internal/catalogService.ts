import fs from "node:fs/promises";

import { ChallengeManifestSchema, parseMasterChallengeMatrix, type ChallengeManifest, type MasterChallengeMatrix } from "@appsec/contracts";

import { getMasterMatrixPath } from "../../infrastructure/repo/repoPaths";

/**
 * The catalog ships with the code, so it is always read from the repository. A copy in the
 * state directory would outlive an upgrade and hide the missions the new version brings.
 */
export async function loadCatalog(): Promise<MasterChallengeMatrix> {
  const masterMatrixRaw = JSON.parse(await fs.readFile(getMasterMatrixPath(), "utf8"));
  return parseMasterChallengeMatrix(masterMatrixRaw);
}

export async function getChallengeManifest(challengeId: string): Promise<ChallengeManifest> {
  const catalog = await loadCatalog();
  const manifest = catalog.challenges.find((challenge) => challenge.id === challengeId);
  if (!manifest) throw new Error(`Challenge not found: ${challengeId}`);
  return ChallengeManifestSchema.parse(manifest);
}

export async function getCatalogMatrixView(): Promise<{
  projects: MasterChallengeMatrix["projects"];
  challenges: ChallengeManifest[];
}> {
  const catalog = await loadCatalog();
  return {
    projects: catalog.projects,
    challenges: catalog.challenges.map((challenge) => ChallengeManifestSchema.parse(challenge)),
  };
}
