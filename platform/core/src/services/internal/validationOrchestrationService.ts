import { runChallengeValidator } from "@appsec/validation-runtime";
import { calculateScore } from "@appsec/scoring-engine";
import type { ValidationResult } from "@appsec/contracts";

import { getChallengePackagePath } from "../../infrastructure/repo/repoPaths";
import { getChallengeManifest } from "./catalogService";
import { getProgress, mutateProgressRow } from "./progressService";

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

  // `progress` above was read before the validator ran, which can take seconds. Deriving
  // attempts from that copy meant concurrent validations all wrote the same number and
  // clobbered each other's `lastValidation`. Increment from the freshest row instead.
  const updated = await mutateProgressRow(
    params.stateDir,
    { profileId: params.profileId, challengeId: params.challengeId },
    (current) => ({
      ...current,
      workshopStep: "validate",
      attempts: current.attempts + 1,
      lastValidation: report,
      updatedAt: params.nowIso(),
    }),
  );

  return { report, points: score.totalPoints, attempts: updated.attempts };
}
