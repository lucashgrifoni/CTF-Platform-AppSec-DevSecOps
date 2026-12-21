import {
  CONTRACT_SCHEMA_VERSION,
  LEVELS,
  PlayerProgressionSchema,
  SubmissionProgressionDeltaSchema,
  type Badge,
  type ChallengeManifest,
  type LeaderboardParticipantAggregate,
  type PlayerLevel,
  type PlayerProgression,
  type ProgressState,
  type SubmissionProgressionDelta,
} from "@appsec/contracts";

/**
 * Player progression (XP, level, badges), derived only from data the platform already
 * stores. The rules are the owner-approved ones documented in docs/CLI_GUIDE.md.
 */

/** The slice of the catalog progression needs: project order and each challenge's format. */
export type ProgressionCatalogView = {
  /** Project ids in catalog matrix order. */
  projects: string[];
  challenges: Array<{ id: string; projectId: string; format: ChallengeManifest["format"]; hasHunt: boolean }>;
};

type Completion = LeaderboardParticipantAggregate["completedChallenges"][number];

/** Covered by the glass-bank badge, so it gets no sector badge. */
const EXPERT_PROJECT_ID = "expert-operations";

const SECTOR_NAMES: Record<string, string> = {
  "web-monolith-security": "Web Monolith",
  "api-security-fundamentals": "API Security",
  "identity-and-session-basics": "Identity & Session",
  "business-logic-security": "Business Logic",
  "cicd-security": "CI/CD",
  "iac-security": "IaC",
  "logging-monitoring-and-detection": "Logging & Detection",
  "kubernetes-and-container-security": "Kubernetes & Containers",
  "software-supply-chain-security": "Supply Chain",
  "ai-assisted-security-review-and-remediation": "AI Review",
  "cloud-security": "Cloud",
  "llm-application-security": "LLM Security",
};

export function levelForXp(xp: number): PlayerLevel {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].minXp) index = i;
  const current = LEVELS[index];
  const next = index + 1 < LEVELS.length ? LEVELS[index + 1] : null;
  return {
    level: current.level,
    title: current.title,
    minXp: current.minXp,
    nextLevelXp: next ? next.minXp : null,
    nextTitle: next ? next.title : null,
    progressToNext: next ? (xp - current.minXp) / (next.minXp - current.minXp) : 1,
  };
}

function earliest(dates: string[]): string | undefined {
  return dates.length ? [...dates].sort()[0] : undefined;
}

function latest(dates: string[]): string | undefined {
  return dates.length ? [...dates].sort()[dates.length - 1] : undefined;
}

export function buildPlayerProgression(params: {
  profile: { profileId: string; displayName: string };
  /** The profile's leaderboard entries: best points per challenge. */
  completions: Completion[];
  progress: Array<Pick<ProgressState, "challengeId" | "attempts" | "huntCapturedAt">>;
  catalog: ProgressionCatalogView;
}): PlayerProgression {
  const xp = params.completions.reduce((sum, c) => sum + c.bestPoints, 0);

  const missions = params.catalog.challenges.filter((c) => c.format === "mission" || c.format === "operation");
  /** Cleared = a passing submission, i.e. a leaderboard entry worth more than 0 points. */
  const clearedAt = new Map(params.completions.filter((c) => c.bestPoints > 0).map((c) => [c.challengeId, c.bestSubmittedAt]));
  const clearedMissions = missions.filter((m) => clearedAt.has(m.id));

  /** A badge that needs every one of `required` cleared; dated by the last of them. */
  const allCleared = (required: typeof missions): { unlocked: boolean; unlockedAt?: string } => {
    if (required.length === 0 || !required.every((m) => clearedAt.has(m.id))) return { unlocked: false };
    return { unlocked: true, unlockedAt: latest(required.map((m) => clearedAt.get(m.id)!)) };
  };
  const anyOf = (dates: string[]): { unlocked: boolean; unlockedAt?: string } =>
    dates.length ? { unlocked: true, unlockedAt: earliest(dates) } : { unlocked: false };

  const attemptsById = new Map(params.progress.map((p) => [p.challengeId, p.attempts]));
  const cleanRuns = clearedMissions.filter((m) => attemptsById.get(m.id) === 1).map((m) => clearedAt.get(m.id)!);
  const flagCaptures = params.progress.map((p) => p.huntCapturedAt).filter((d): d is string => Boolean(d));

  const badge = (id: string, name: string, description: string, state: { unlocked: boolean; unlockedAt?: string }): Badge => ({
    id,
    name,
    description,
    ...state,
  });

  const badges: Badge[] = [
    badge("first-blood", "First Blood", "Clear your first mission.", anyOf(clearedMissions.map((m) => clearedAt.get(m.id)!))),
    badge("clean-run", "Clean Run", "Clear a mission with a passing submission after exactly one validation attempt.", anyOf(cleanRuns)),
    badge("flag-hunter", "Flag Hunter", "Capture your first Hunt + Fix flag.", anyOf(flagCaptures)),
    badge("hunt-master", "Hunt Master", "Clear every Hunt + Fix mission in the catalog.", allCleared(missions.filter((m) => m.hasHunt))),
    badge("glass-bank", "Glass Bank", "Clear the Expert operation.", allCleared(missions.filter((m) => m.format === "operation"))),
    badge("full-clear", "Full Clear", "Clear every mission and operation in the catalog.", allCleared(missions)),
  ];

  for (const projectId of params.catalog.projects) {
    if (projectId === EXPERT_PROJECT_ID) continue;
    const projectMissions = missions.filter((m) => m.projectId === projectId);
    if (projectMissions.length === 0) continue;
    const sector = SECTOR_NAMES[projectId] ?? projectId;
    badges.push(
      badge(`sector-${projectId}`, `${sector} Warden`.slice(0, 48), `Clear every mission in ${sector}.`, allCleared(projectMissions)),
    );
  }

  return PlayerProgressionSchema.parse({
    contractVersion: CONTRACT_SCHEMA_VERSION,
    profileId: params.profile.profileId,
    displayName: params.profile.displayName,
    xp,
    level: levelForXp(xp),
    missions: { cleared: clearedMissions.length, total: missions.length },
    badges,
  });
}

export function buildSubmissionProgressionDelta(params: {
  before: PlayerProgression;
  after: PlayerProgression;
  rankBefore: number | null;
  rankAfter: number | null;
}): SubmissionProgressionDelta {
  const unlockedBefore = new Set(params.before.badges.filter((b) => b.unlocked).map((b) => b.id));
  return SubmissionProgressionDeltaSchema.parse({
    before: params.before,
    after: params.after,
    newBadges: params.after.badges.filter((b) => b.unlocked && !unlockedBefore.has(b.id)).map((b) => b.id),
    leveledUp: params.after.level.level > params.before.level.level,
    rank: { before: params.rankBefore, after: params.rankAfter },
  });
}
