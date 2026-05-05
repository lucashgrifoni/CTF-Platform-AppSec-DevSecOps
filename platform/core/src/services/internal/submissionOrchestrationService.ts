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
  if (!parsed.success) throw new Error(`Evidence bundle inválido: ${parsed.error.message}`);
  const evidence: EvidenceBundleT = parsed.data;

  if (evidence.challengeId !== params.challengeId) throw new Error("Evidence bundle challengeId mismatch.");
  if (evidence.participant.profileId !== params.profileId) throw new Error("Evidence bundle profileId mismatch.");

  const computedHash = hashJsonDeterministic(evidence.validationResult);
  if (computedHash !== evidence.validationResultHash) throw new Error("Evidence bundle validationResultHash invalid.");

  const score = calculateScore({ manifest, result: evidence.validationResult, evidence });

  const submissionDir = path.join(params.stateDir, "submissions");
  await fs.mkdir(submissionDir, { recursive: true });
  const storedPath = path.join(submissionDir, `${evidence.submissionId}.json`);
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
