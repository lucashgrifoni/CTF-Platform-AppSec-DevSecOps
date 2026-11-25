import path from "node:path";

import { runChallengeValidator, runDiscoveryHarness, runStageChecker } from "@appsec/validation-runtime";
import { calculateScore } from "@appsec/scoring-engine";
import type { ValidationResult } from "@appsec/contracts";

import { getChallengePackagePath } from "../../infrastructure/repo/repoPaths";
import { discoveryFlag, loadInstallKey, operationFlag } from "../../infrastructure/crypto/discovery";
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
  if (manifest.operation) {
    report.operationSolvedStages = manifest.operation.stages.filter(s => Object.hasOwn(progress.operation?.records ?? {}, s.id)).length;
  }
  if (manifest.operation && progress.operation && report.operationSolvedStages) {
    // Replay every recorded stage input against the student's workspace, with the stored
    // scenario and previous stamps; any stage that still solves fails the validation.
    const state = progress.operation;
    const stages = manifest.operation.stages;
    const key = await loadInstallKey(params.stateDir);
    const findings: { code: string; severity: "high"; message: string }[] = [];
    stages.forEach((stage, index) => {
      const record = state.records[stage.id];
      if (!record) return;
      const prev = index > 0 ? state.records[stages[index - 1].id] : undefined;
      const replay = runStageChecker({
        checkerPath: path.join(challengePackagePath, stage.checker),
        targetDir: progress.workspacePath,
        input: record.input,
        scenario: state.scenario,
        previous: prev ? { stamps: prev.stamps, solvedAt: prev.solvedAt } : null,
        token: index === stages.length - 1 && prev ? operationFlag(key, progress, state, prev.receipt) : undefined,
      });
      if (!replay.ok) {
        findings.push({ code: "operation-replay-error", severity: "high",
          message: `Stage ${index + 1} (${stage.title}): replaying your recorded input against the workspace failed to run.` });
      } else if (replay.solved) {
        findings.push({ code: "operation-replay-solves", severity: "high",
          message: `Stage ${index + 1} (${stage.title}): the input you used still works against your workspace.` });
      }
    });
    if (findings.length > 0) {
      report.finalDecision = "fail";
      report.challengeSpecific.phaseStatus = "failed";
      report.challengeSpecific.executedAt ??= report.executedAt;
      for (const finding of findings) {
        report.challengeSpecific.findings.push(finding);
        report.feedback.push({ ...finding, phase: "challenge_specific" });
      }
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
      if (manifest.operation && JSON.stringify(current.operation) !== JSON.stringify(progress.operation)) {
        throw new Error("Operation progress changed during validation. Run validation again.");
      }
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
