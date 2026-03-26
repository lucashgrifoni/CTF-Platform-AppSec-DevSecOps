import type {
  ChallengeManifest,
  DashboardAggregate,
  DashboardCohortView,
  EvidenceBundle,
  Profile,
  ProgressState,
} from "@appsec/contracts";
import { CONTRACT_SCHEMA_VERSION, DashboardAggregateSchema, DashboardCohortViewSchema } from "@appsec/contracts";
import { calculateScore } from "@appsec/scoring-engine";

type Counts = { attempted: number; passed: number; totalInScope: number };

function aggregateForChallengeSet(progress: ProgressState[], idSet: Set<string>): Counts {
  const totalInScope = idSet.size;
  let attempted = 0;
  let passed = 0;
  for (const p of progress) {
    if (!idSet.has(p.challengeId)) continue;
    attempted += 1;
    if (p.lastValidation?.finalDecision === "pass") passed += 1;
  }
  return { attempted, passed, totalInScope };
}

function bestScoresFromSubmissions(params: { profileId: string; submissions: EvidenceBundle[]; manifestsById: Map<string, ChallengeManifest> }) {
  const best = new Map<string, { points: number; createdAt: string }>(); // by challengeId
  for (const b of params.submissions) {
    if (b.participant.profileId !== params.profileId) continue;
    const m = params.manifestsById.get(b.challengeId);
    if (!m) continue;
    const sc = calculateScore({ manifest: m, result: b.validationResult, evidence: b });
    if (!sc.ok) continue;
    const cur = best.get(b.challengeId);
    const better = !cur || sc.totalPoints > cur.points || (sc.totalPoints === cur.points && b.createdAt < cur.createdAt);
    if (better) best.set(b.challengeId, { points: sc.totalPoints, createdAt: b.createdAt });
  }
  return best;
}

export function buildDashboardAggregateFromData(params: {
  profileId: string;
  projects: Array<{ id: string; challengeIds: string[] }>;
  manifests: ChallengeManifest[];
  progress: ProgressState[];
  submissions: EvidenceBundle[];
  generatedAt: string;
}): DashboardAggregate {
  const manifestsById = new Map(params.manifests.map((m) => [m.id, m]));

  // Overall (scope = catálogo inteiro).
  const overall: Counts = {
    attempted: params.progress.length,
    passed: params.progress.filter((p) => p.lastValidation?.finalDecision === "pass").length,
    totalInScope: params.manifests.length,
  };

  // Score e completados: por submissões (melhor por desafio).
  const best = bestScoresFromSubmissions({ profileId: params.profileId, submissions: params.submissions, manifestsById });
  const completedChallengeIds = [...best.keys()].sort((a, b) => a.localeCompare(b));
  const accumulatedScore = [...best.values()].reduce((a, v) => a + v.points, 0);

  let validationAttempts = 0;
  let validationPasses = 0;
  for (const pr of params.progress) {
    if (!pr.lastValidation) continue;
    validationAttempts += 1;
    if (pr.lastValidation.finalDecision === "pass") validationPasses += 1;
  }
  const validationSuccessRate = validationAttempts === 0 ? 0 : validationPasses / validationAttempts;

  const byProject: DashboardAggregate["byProject"] = {};
  for (const proj of params.projects) {
    byProject[proj.id] = aggregateForChallengeSet(params.progress, new Set(proj.challengeIds));
  }

  const bySeverity: DashboardAggregate["bySeverity"] = {};
  const sevBuckets = new Map<string, Set<string>>();
  for (const m of params.manifests) {
    if (!sevBuckets.has(m.severity)) sevBuckets.set(m.severity, new Set());
    sevBuckets.get(m.severity)!.add(m.id);
  }
  for (const [sev, ids] of [...sevBuckets.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    bySeverity[sev as ChallengeManifest["severity"]] = aggregateForChallengeSet(params.progress, ids);
  }

  const byDifficulty: DashboardAggregate["byDifficulty"] = {};
  const diffBuckets = new Map<string, Set<string>>();
  for (const m of params.manifests) {
    if (!diffBuckets.has(m.difficulty)) diffBuckets.set(m.difficulty, new Set());
    diffBuckets.get(m.difficulty)!.add(m.id);
  }
  for (const [diff, ids] of [...diffBuckets.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    byDifficulty[diff as ChallengeManifest["difficulty"]] = aggregateForChallengeSet(params.progress, ids);
  }

  const byTechnicalTag: DashboardAggregate["byTechnicalTag"] = {};
  const tagBuckets = new Map<string, Set<string>>();
  for (const m of params.manifests) {
    for (const tag of m.technicalTags) {
      if (!tagBuckets.has(tag)) tagBuckets.set(tag, new Set());
      tagBuckets.get(tag)!.add(m.id);
    }
  }
  for (const [tag, ids] of [...tagBuckets.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    byTechnicalTag[tag] = aggregateForChallengeSet(params.progress, ids);
  }

  return DashboardAggregateSchema.parse({
    contractVersion: CONTRACT_SCHEMA_VERSION,
    profileId: params.profileId,
    generatedAt: params.generatedAt,
    overall,
    byProject,
    bySeverity,
    byDifficulty,
    byTechnicalTag,
    validationSuccessRate,
    accumulatedScore,
    completedChallengesCount: completedChallengeIds.length,
    completedChallengeIds,
  });
}

export function buildDashboardCohortViewFromData(params: {
  profiles: Profile[];
  projects: Array<{ id: string; challengeIds: string[] }>;
  manifests: ChallengeManifest[];
  progress: ProgressState[];
  submissions: EvidenceBundle[];
  generatedAt: string;
}): DashboardCohortView {
  const manifestsById = new Map(params.manifests.map((m) => [m.id, m]));
  const cohortSize = params.profiles.length;

  const participants = params.profiles
    .map((p) => {
      const prog = params.progress.filter((r) => r.profileId === p.profileId);
      let attempts = 0;
      let passes = 0;
      for (const r of prog) {
        if (!r.lastValidation) continue;
        attempts += 1;
        if (r.lastValidation.finalDecision === "pass") passes += 1;
      }
      const best = bestScoresFromSubmissions({ profileId: p.profileId, submissions: params.submissions, manifestsById });
      const totalScore = [...best.values()].reduce((a, v) => a + v.points, 0);
      return {
        profileId: p.profileId,
        displayName: p.displayName,
        totalScore,
        completedChallengesCount: best.size,
        validationSuccessRate: attempts === 0 ? 0 : passes / attempts,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore || a.displayName.localeCompare(b.displayName));

  // Coorte: totalInScope escala por cohortSize (para tornar a cobertura comparável).
  function cohortAggregateForChallengeSet(idSet: Set<string>): Counts {
    const totalInScope = idSet.size * cohortSize;
    let attempted = 0;
    let passed = 0;
    for (const r of params.progress) {
      if (!idSet.has(r.challengeId)) continue;
      attempted += 1;
      if (r.lastValidation?.finalDecision === "pass") passed += 1;
    }
    return { attempted, passed, totalInScope };
  }

  const byProject: DashboardCohortView["byProject"] = {};
  for (const proj of params.projects) {
    byProject[proj.id] = cohortAggregateForChallengeSet(new Set(proj.challengeIds));
  }

  const bySeverity: DashboardCohortView["bySeverity"] = {};
  const sevBuckets = new Map<string, Set<string>>();
  for (const m of params.manifests) {
    if (!sevBuckets.has(m.severity)) sevBuckets.set(m.severity, new Set());
    sevBuckets.get(m.severity)!.add(m.id);
  }
  for (const [sev, ids] of [...sevBuckets.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    bySeverity[sev as ChallengeManifest["severity"]] = cohortAggregateForChallengeSet(ids);
  }

  const byDifficulty: DashboardCohortView["byDifficulty"] = {};
  const diffBuckets = new Map<string, Set<string>>();
  for (const m of params.manifests) {
    if (!diffBuckets.has(m.difficulty)) diffBuckets.set(m.difficulty, new Set());
    diffBuckets.get(m.difficulty)!.add(m.id);
  }
  for (const [diff, ids] of [...diffBuckets.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    byDifficulty[diff as ChallengeManifest["difficulty"]] = cohortAggregateForChallengeSet(ids);
  }

  const byTechnicalTag: DashboardCohortView["byTechnicalTag"] = {};
  const tagBuckets = new Map<string, Set<string>>();
  for (const m of params.manifests) {
    for (const tag of m.technicalTags) {
      if (!tagBuckets.has(tag)) tagBuckets.set(tag, new Set());
      tagBuckets.get(tag)!.add(m.id);
    }
  }
  for (const [tag, ids] of [...tagBuckets.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    byTechnicalTag[tag] = cohortAggregateForChallengeSet(ids);
  }

  return DashboardCohortViewSchema.parse({
    contractVersion: CONTRACT_SCHEMA_VERSION,
    generatedAt: params.generatedAt,
    cohortSize,
    participants,
    byProject,
    bySeverity,
    byDifficulty,
    byTechnicalTag,
  });
}

