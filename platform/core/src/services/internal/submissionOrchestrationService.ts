import fs from "node:fs/promises";
import path from "node:path";

import { validateEvidenceBundle, type EvidenceBundle as EvidenceBundleT, type Leaderboard, type LeaderboardEntry } from "@appsec/contracts";
import { calculateScore } from "@appsec/scoring-engine";
import { loadLeaderboard, mergeLeaderboardEntry, saveLeaderboard } from "@appsec/leaderboard-store";

import { hashJsonDeterministic } from "../../infrastructure/crypto/hash";
import { getChallengeManifest } from "./catalogService";
import { getProgress, upsertProgress } from "./progressService";

export async function submitEvidence(params: {
  stateDir: string;
  profileId: string;
  challengeId: string;
  evidenceBundlePath: string;
  nowIso: () => string;
}): Promise<{ points: number; leaderboard: Leaderboard; score: import("@appsec/contracts").ScoreResult }> {
  const progress = await getProgress({
    stateDir: params.stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
  });
  if (!progress) throw new Error(`Challenge not started. Run start first: ${params.challengeId}`);

  const manifest = await getChallengeManifest(params.stateDir, params.challengeId);
  const raw = await fs.readFile(params.evidenceBundlePath, "utf8");
  const parsed = validateEvidenceBundle(JSON.parse(raw));
  if (!parsed.success) throw new Error(`Invalid evidence bundle: ${parsed.error.message}`);
  const evidence: EvidenceBundleT = parsed.data;

  if (evidence.challengeId !== params.challengeId) throw new Error("Evidence bundle challengeId mismatch.");
  if (evidence.participant.profileId !== params.profileId) throw new Error("Evidence bundle profileId mismatch.");

  const computedHash = hashJsonDeterministic(evidence.validationResult);
  if (computedHash !== evidence.validationResultHash) throw new Error("Evidence bundle validationResultHash invalid.");

  // The hash above only proves the bundle is internally consistent. It cannot
  // prove the verdict is genuine: the algorithm is public and keyless, so
  // editing `finalDecision` to "pass" and recomputing the hash produced a bundle
  // that scored and reached the leaderboard for a challenge that had never been
  // solved. The scoring input has to come from the platform's own record, not
  // from a document the participant is told to open and edit.
  const recorded = progress.lastValidation;
  if (!recorded) {
    throw new Error(
      `No recorded validation for ${params.challengeId}. Run: ctf challenge validate ${params.challengeId}`,
    );
  }
  if (hashJsonDeterministic(recorded) !== computedHash) {
    throw new Error(
      `Evidence bundle validationResult does not match the validation this platform recorded for ` +
        `${params.challengeId}. Re-run "ctf challenge validate ${params.challengeId}" and regenerate the ` +
        `bundle with "ctf submission init" — the narrative fields are yours to edit, the validation result is not.`,
    );
  }

  const score = calculateScore({ manifest, result: recorded, evidence });

  const submissionDir = path.join(params.stateDir, "submissions");
  await fs.mkdir(submissionDir, { recursive: true });

  // Defence in depth behind SubmissionIdSchema: the id names the file, so confirm the
  // resolved path really is inside submissions/ before writing. The schema is the control;
  // this is what holds if a future edit loosens it.
  const storedPath = path.join(submissionDir, `${evidence.submissionId}.json`);
  const resolvedDir = path.resolve(submissionDir);
  const resolvedTarget = path.resolve(storedPath);
  if (!resolvedTarget.startsWith(resolvedDir + path.sep)) {
    throw new Error(`Refusing to write a submission outside ${resolvedDir}: submissionId "${evidence.submissionId}"`);
  }
  await fs.writeFile(storedPath, JSON.stringify(evidence, null, 2), "utf8");

  await upsertProgress(params.stateDir, {
    ...progress,
    workshopStep: "submit",
    updatedAt: params.nowIso(),
  });

  // Update leaderboard only on pass in this foundation.
  const current = await loadLeaderboard(params.stateDir);
  const nextEntry: Omit<LeaderboardEntry, "bestSubmittedAt" | "bestValidationAt"> & {
    bestValidationAt: string;
    bestSubmittedAt: string;
  } = {
    profileId: params.profileId,
    displayName: evidence.participant.displayName ?? "Participant",
    challengeId: params.challengeId,
    totalPoints: score.totalPoints,
    pointsByCategory: score.pointsByCategory,
    bestValidationAt: evidence.createdAt,
    bestSubmittedAt: params.nowIso(),
  };

  const merged = score.ok
    ? mergeLeaderboardEntry({
        current,
        next: nextEntry,
      })
    : current;

  await saveLeaderboard(params.stateDir, merged);
  return { points: score.totalPoints, leaderboard: merged, score };
}
