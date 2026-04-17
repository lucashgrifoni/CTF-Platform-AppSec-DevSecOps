import { runChallengeValidator } from "@appsec/validation-runtime";
import { calculateScore } from "@appsec/scoring-engine";
import type { ValidationResult } from "@appsec/contracts";

import { getChallengePackagePath } from "../../infrastructure/repo/repoPaths";
import { getChallengeManifest } from "./catalogService";
import { getProgress, upsertProgress } from "./progressService";

export async function validateChallenge(params: {
  stateDir: string;
  profileId: string;
  challengeId: string;
  nowIso: () => string;
}): Promise<{ report: ValidationResult; points: number; attempts: number }> {
  const progress = await getProgress({
    stateDir: params.stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
  });
  if (!progress) throw new Error(`Challenge not started. Run start first: ${params.challengeId}`);

  const manifest = await getChallengeManifest(params.stateDir, params.challengeId);
  const challengePackagePath = getChallengePackagePath(manifest.id);

  const report = await runChallengeValidator({
    workspacePath: progress.workspacePath,
    manifest,
    challengePackagePath,
  });

  const score = calculateScore({ manifest, result: report });

  const newAttempts = progress.attempts + 1;
  await upsertProgress(params.stateDir, {
    ...progress,
    workshopStep: "validate",
    attempts: newAttempts,
    lastValidation: report,
    updatedAt: params.nowIso(),
  });

  return { report, points: score.totalPoints, attempts: newAttempts };
}
