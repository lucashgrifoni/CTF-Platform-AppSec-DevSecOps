import path from "node:path";

import { runChallengeValidator, runDiscoveryHarness } from "@appsec/validation-runtime";
import { calculateScore } from "@appsec/scoring-engine";
import type { ValidationResult } from "@appsec/contracts";

import { getChallengePackagePath } from "../../infrastructure/repo/repoPaths";
import { discoveryFlag, loadInstallKey } from "../../infrastructure/crypto/discovery";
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

  if (manifest.hunt) {
    report.huntCapturedAt = progress.huntCapturedAt;
    // Replay the input that revealed the token against the player's edited workspace.
    const token = progress.huntPayload === undefined
      ? null : discoveryFlag(await loadInstallKey(params.stateDir), progress);
    const replay = token === null || progress.huntPayload === undefined ? null : runDiscoveryHarness({
      harnessPath: path.join(challengePackagePath, manifest.hunt.harness),
      targetDir: progress.workspacePath,
      input: progress.huntPayload,
      token,
    });
    const finding = !replay || token === null ? null : !replay.ok ? {
      code: "hunt-replay-error",
      severity: "high" as const,
      message: "Replaying your discovery input against the workspace failed to run. Check that the module still loads and answers.",
    } : replay.output.includes(token) ? {
      code: "hunt-replay-reveals",
      severity: "high" as const,
      message: "The input that revealed the token in the discovery step still reveals it in your workspace.",
    } : null;
    if (finding) {
      report.finalDecision = "fail";
      report.challengeSpecific.phaseStatus = "failed";
      report.challengeSpecific.executedAt ??= report.executedAt;
      report.challengeSpecific.findings.push(finding);
      report.feedback.push({ ...finding, phase: "challenge_specific" });
    }
  }
  const score = calculateScore({ manifest, result: report });

  // `progress` above was read before the validator ran, which can take seconds. Deriving
  // attempts from that copy meant concurrent validations all wrote the same number and
  // clobbered each other's `lastValidation`. Increment from the freshest row instead.
  const updated = await mutateProgressRow(
    params.stateDir,
    { profileId: params.profileId, challengeId: params.challengeId },
    (current) => {
      if (manifest.hunt && (current.huntNonce !== progress.huntNonce || current.huntCapturedAt !== progress.huntCapturedAt)) {
        throw new Error("Discovery progress changed during validation. Run validation again.");
      }
      return {
        ...current,
        workshopStep: "validate",
        attempts: current.attempts + 1,
        lastValidation: report,
        updatedAt: params.nowIso(),
      };
    },
  );

  return { report, points: score.totalPoints, attempts: updated.attempts };
}
