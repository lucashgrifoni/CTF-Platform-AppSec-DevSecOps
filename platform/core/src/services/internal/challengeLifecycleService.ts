import fs from "node:fs/promises";
import path from "node:path";

import { ProgressStateSchema } from "@appsec/contracts";

import { getChallengePackagePath } from "../../infrastructure/repo/repoPaths";
import { workspacePath } from "../../infrastructure/state/statePaths";
import { copyDirRecursive } from "../../infrastructure/fileUtils/copyDir";
import { getChallengeManifest } from "./catalogService";
import { upsertProgress } from "./progressService";

export async function startChallenge(params: {
  stateDir: string;
  profileId: string;
  challengeId: string;
  nowIso: () => string;
}): Promise<{ workspacePath: string }> {
  const manifest = await getChallengeManifest(params.stateDir, params.challengeId);
  const challengePackagePath = getChallengePackagePath(manifest.id);
  const starterDir = path.join(challengePackagePath, "starter");

  const resolvedWorkspacePath = workspacePath(params.stateDir, {
    profileId: params.profileId,
    challengeId: manifest.id,
  });

  await fs.rm(resolvedWorkspacePath, { recursive: true, force: true }).catch(() => undefined);
  await fs.mkdir(resolvedWorkspacePath, { recursive: true });
  await copyDirRecursive({ src: starterDir, dst: resolvedWorkspacePath });

  const startedAt = params.nowIso();
  const record = ProgressStateSchema.parse({
    profileId: params.profileId,
    challengeId: manifest.id,
    workspacePath: resolvedWorkspacePath,
    workshopStep: "workspace",
    attempts: 0,
    startedAt,
    updatedAt: startedAt,
  });

  await upsertProgress(params.stateDir, record);
  return { workspacePath: resolvedWorkspacePath };
}
