import fs from "node:fs/promises";
import path from "node:path";

import {
  validateEvidenceBundle,
  type EvidenceBundle as EvidenceBundleT,
  type Leaderboard,
  type LeaderboardEntry,
  type ScoreResult,
  type SubmissionProgressionDelta,
} from "@appsec/contracts";
import { calculateScore } from "@appsec/scoring-engine";
import { loadLeaderboard, mergeLeaderboardEntry, saveLeaderboard } from "@appsec/leaderboard-store";

import { buildSubmissionProgressionDelta } from "../../domain/progression";
import { hashJsonDeterministic } from "../../infrastructure/crypto/hash";
import { prepareProgressionSnapshot } from "../progressionApplication";
import { getChallengeManifest } from "./catalogService";
import { getProgress, upsertProgress } from "./progressService";

/**
 * A bundle that does not match the schema, with the per-field detail preserved.
 *
 * This used to be `new Error("Invalid evidence bundle: " + zodError.message)`, and that
 * message is a multi-line JSON dump of every issue. Under `--json` it was embedded whole
 * inside the `error` string, which is unreadable for a human and useless to a script.
 * Keeping the issues as a list lets the CLI print one line per field and still honour the
 * documented single-document envelope.
 */
export class InvalidEvidenceBundleError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Invalid evidence bundle: ${issues.join("; ")}`);
    this.name = "InvalidEvidenceBundleError";
    this.issues = issues;
  }

  static fromZod(error: { issues: Array<{ path: PropertyKey[]; message: string }> }): InvalidEvidenceBundleError {
    return new InvalidEvidenceBundleError(
      error.issues.map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`),
    );
  }
}

/**
 * Records an evidence bundle, or — with `dryRun` — runs every check and computes the
 * score without writing anything.
 *
 * `--dry-run` is documented as "simulate submission", but it used to route to
 * `scoreSubmissionBundle`, which checks only the schema and the bundle's self-consistent
 * hash. A bundle with `finalDecision` flipped to "pass" and the keyless hash recomputed —
 * precisely the forgery this service is hardened against — was answered with
 * `points=79, ok=true, exit 0` by the dry run and then rejected by the real submit. The
 * simulation has to run the same gate it is simulating, or it is worse than useless: it
 * gives confidence exactly where the platform means to refuse.
 */
export async function submitEvidence(params: {
  stateDir: string;
  profileId: string;
  challengeId: string;
  evidenceBundlePath: string;
  nowIso: () => string;
  dryRun?: boolean;
}): Promise<{ points: number; leaderboard: Leaderboard; score: ScoreResult; progression?: SubmissionProgressionDelta }> {
  const progress = await getProgress({
    stateDir: params.stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
  });
  if (!progress) throw new Error(`Challenge not started. Run start first: ${params.challengeId}`);

  const manifest = await getChallengeManifest(params.stateDir, params.challengeId);
  const raw = await fs.readFile(params.evidenceBundlePath, "utf8");
  const parsed = validateEvidenceBundle(JSON.parse(raw));
  if (!parsed.success) throw InvalidEvidenceBundleError.fromZod(parsed.error);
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

  // Defence in depth behind SubmissionIdSchema: the id names the file, so confirm the
  // resolved path really is inside submissions/ before writing. The schema is the control;
  // this is what holds if a future edit loosens it. Checked on a dry run too, so the
  // simulation reports the same refusal the real submit would.
  const storedPath = path.join(submissionDir, `${evidence.submissionId}.json`);
  const resolvedDir = path.resolve(submissionDir);
  const resolvedTarget = path.resolve(storedPath);
  if (!resolvedTarget.startsWith(resolvedDir + path.sep)) {
    throw new Error(`Refusing to write a submission outside ${resolvedDir}: submissionId "${evidence.submissionId}"`);
  }

  if (params.dryRun) {
    // Every gate above has passed. Report what a real submit would score, and touch nothing.
    return { points: score.totalPoints, leaderboard: await loadLeaderboard(params.stateDir), score };
  }

  // Progression before the write, so the response can tell what this submission changed.
  // One read of the stored data serves both sides; "after" adds this bundle to it.
  const progressionOf = await prepareProgressionSnapshot({ stateDir: params.stateDir, profileId: params.profileId });
  const before = progressionOf();

  await fs.mkdir(submissionDir, { recursive: true });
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

  const after = progressionOf([evidence]);
  const progression = buildSubmissionProgressionDelta({
    before: before.progression,
    after: after.progression,
    rankBefore: before.rank,
    rankAfter: after.rank,
  });
  return { points: score.totalPoints, leaderboard: merged, score, progression };
}
