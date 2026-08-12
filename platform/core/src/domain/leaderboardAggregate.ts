import type { ChallengeManifest, EvidenceBundle, LeaderboardParticipantAggregate, LeaderboardView } from "@appsec/contracts";
import { CONTRACT_SCHEMA_VERSION, LeaderboardViewSchema } from "@appsec/contracts";
import { calculateScore } from "@appsec/scoring-engine";

type SubmissionRow = {
  bundle: EvidenceBundle;
};

function safeKey(s: string): string {
  return s;
}

function add(map: Record<string, number>, key: string, delta: number) {
  map[key] = (map[key] ?? 0) + delta;
}

export function buildLeaderboardViewFromSubmissions(params: {
  submissions: SubmissionRow[];
  manifests: ChallengeManifest[];
  catalogVersion?: number;
}): LeaderboardView {
  const byChallenge = new Map(params.manifests.map((m: ChallengeManifest) => [m.id, m]));

  const byParticipant = new Map<string, LeaderboardParticipantAggregate & { _bestByChallenge: Map<string, { points: number; submittedAt: string }> }>();

  /**
   * Timestamp the data is current through: the newest submission that feeds the view.
   *
   * This used to be seeded with the epoch and returned as-is when there was nothing to
   * compare against, so a brand-new user running `ctf leaderboard show` straight after
   * `bootstrap` was shown "1970-01-01T00:00:00.000Z" on their very first command. With
   * no submissions there is no data to be current through, so the honest answer is the
   * moment the view was built.
   */
  let newestSubmissionAt: string | null = null;
  for (const s of params.submissions) {
    if (newestSubmissionAt === null || s.bundle.createdAt > newestSubmissionAt) {
      newestSubmissionAt = s.bundle.createdAt;
    }
  }
  const generatedAt = newestSubmissionAt ?? new Date().toISOString();

  for (const s of params.submissions) {
    const b = s.bundle;
    const m = byChallenge.get(b.challengeId);
    if (!m) continue;

    const key = b.participant.profileId;
    const displayName = b.participant.displayName ?? "Participant";

    if (!byParticipant.has(key)) {
      byParticipant.set(key, {
        profileId: key,
        displayName,
        localAlias: b.participant.localAlias,
        totalScore: 0,
        submissionsCount: 0,
        passedSubmissionsCount: 0,
        validationSuccessRate: 0,
        completedChallenges: [],
        scoreByProject: {},
        scoreBySeverity: {},
        scoreByDifficulty: {},
        scoreByTechnicalTag: {},
        _bestByChallenge: new Map(),
      });
    }
    const p = byParticipant.get(key)!;
    p.submissionsCount += 1;

    const pass = b.validationResult.finalDecision === "pass";
    if (pass) p.passedSubmissionsCount += 1;

    const score = calculateScore({ manifest: m, result: b.validationResult, evidence: b });
    if (!score.ok) continue;

    // "Best per challenge" so the score is not double-counted in the total.
    const best = p._bestByChallenge.get(b.challengeId);
    const better = !best || score.totalPoints > best.points || (score.totalPoints === best.points && b.createdAt < best.submittedAt);
    if (!better) continue;

    // If it was replaced, remove the previous contribution.
    if (best) {
      const prevPoints = best.points;
      p.totalScore -= prevPoints;
      const prevM = byChallenge.get(b.challengeId);
      if (prevM) {
        add(p.scoreByProject, safeKey(prevM.projectId), -prevPoints);
        add(p.scoreBySeverity, safeKey(prevM.severity), -prevPoints);
        add(p.scoreByDifficulty, safeKey(prevM.difficulty), -prevPoints);
        for (const t of prevM.technicalTags) add(p.scoreByTechnicalTag, safeKey(t), -prevPoints);
      }
    }

    p._bestByChallenge.set(b.challengeId, { points: score.totalPoints, submittedAt: b.createdAt });
    p.totalScore += score.totalPoints;
    add(p.scoreByProject, safeKey(m.projectId), score.totalPoints);
    add(p.scoreBySeverity, safeKey(m.severity), score.totalPoints);
    add(p.scoreByDifficulty, safeKey(m.difficulty), score.totalPoints);
    for (const t of m.technicalTags) add(p.scoreByTechnicalTag, safeKey(t), score.totalPoints);
  }

  const entries: LeaderboardParticipantAggregate[] = [];
  for (const p of byParticipant.values()) {
    p.validationSuccessRate = p.submissionsCount === 0 ? 0 : p.passedSubmissionsCount / p.submissionsCount;
    p.completedChallenges = [...p._bestByChallenge.entries()]
      .map(([challengeId, v]) => ({ challengeId, bestPoints: v.points, bestSubmittedAt: v.submittedAt }))
      .sort((a, b) => b.bestPoints - a.bestPoints || a.challengeId.localeCompare(b.challengeId));
    // Remove internal field
    // @ts-expect-error internal field
    delete p._bestByChallenge;
    entries.push(p);
  }

  entries.sort((a, b) => b.totalScore - a.totalScore || a.displayName.localeCompare(b.displayName) || a.profileId.localeCompare(b.profileId));

  return LeaderboardViewSchema.parse({
    contractVersion: CONTRACT_SCHEMA_VERSION,
    generatedAt,
    catalogVersion: params.catalogVersion,
    entries,
  });
}

