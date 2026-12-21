import {
  CONTRACT_SCHEMA_VERSION,
  PlayerActivitySchema,
  type ActivityEvent,
  type Badge,
  type LeaderboardParticipantAggregate,
  type PlayerActivity,
  type ProgressState,
} from "@appsec/contracts";

type Completion = LeaderboardParticipantAggregate["completedChallenges"][number];

function valid(at: string | undefined): at is string {
  return typeof at === "string" && at.length > 0 && !Number.isNaN(Date.parse(at));
}

/**
 * The player's activity, newest first, from the data the platform already stores.
 * Events without a readable timestamp are left out rather than guessed.
 */
export function buildPlayerActivity(params: {
  profileId: string;
  progress: Array<Pick<ProgressState, "challengeId" | "startedAt" | "lastValidation" | "huntCapturedAt" | "operation">>;
  completions: Completion[];
  badges: Badge[];
  titles: Map<string, string>;
}): PlayerActivity {
  const events: ActivityEvent[] = [];
  const title = (challengeId: string) => params.titles.get(challengeId) ?? challengeId;

  for (const row of params.progress) {
    const base = { challengeId: row.challengeId, title: title(row.challengeId) };
    if (valid(row.startedAt)) events.push({ type: "started", at: row.startedAt, ...base });
    const validation = row.lastValidation;
    if (validation && valid(validation.executedAt)) {
      events.push({ type: "validated", at: validation.executedAt, passed: validation.finalDecision === "pass", ...base });
    }
    const flagAt = row.huntCapturedAt ?? row.operation?.flagCapturedAt;
    if (valid(flagAt)) events.push({ type: "flag", at: flagAt, ...base });
  }

  for (const completion of params.completions) {
    if (completion.bestPoints > 0 && valid(completion.bestSubmittedAt)) {
      events.push({
        type: "cleared",
        at: completion.bestSubmittedAt,
        challengeId: completion.challengeId,
        title: title(completion.challengeId),
        points: completion.bestPoints,
      });
    }
  }

  for (const badge of params.badges) {
    if (badge.unlocked && valid(badge.unlockedAt)) {
      events.push({ type: "badge", at: badge.unlockedAt, badgeId: badge.id, badgeName: badge.name });
    }
  }

  // Newest first; ties keep a stable, meaningful order (badge after the clear that earned it).
  const rank: Record<ActivityEvent["type"], number> = { badge: 0, cleared: 1, flag: 2, validated: 3, started: 4 };
  events.sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || rank[a.type] - rank[b.type]);

  return PlayerActivitySchema.parse({ contractVersion: CONTRACT_SCHEMA_VERSION, profileId: params.profileId, events });
}
