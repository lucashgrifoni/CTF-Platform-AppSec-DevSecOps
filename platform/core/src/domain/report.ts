import type {
  ActivityEvent,
  Badge,
  ChallengeManifest,
  LeaderboardParticipantAggregate,
  PlayerLevel,
  ProgressState,
} from "@appsec/contracts";

/**
 * Data for a player's progress report, derived only from what the platform stores.
 *
 * A mission counts as cleared once a passing submission is recorded (the same rule as
 * XP and badges); a mission with progress but no passing submission is in progress.
 * The report never carries flags, hunt inputs, workspace paths or submitted code.
 */

type Completion = LeaderboardParticipantAggregate["completedChallenges"][number];
type ReportProgress = Pick<ProgressState, "challengeId" | "attempts" | "lastValidation" | "huntCapturedAt" | "operation">;
type ReportChallenge = Pick<ChallengeManifest, "id" | "projectId" | "title" | "category" | "difficulty" | "severity" | "format">;

export type MasteryRow = { label: string; code: string; done: number; open: number; total: number; mastered: boolean };

export type PlayerReport = {
  profile: { profileId: string; displayName: string };
  generatedAt: string;
  catalog: { version: number; playable: number };
  level: PlayerLevel;
  xp: number;
  missions: { cleared: number; total: number };
  rank: { position: number | null; of: number };
  activeFrom: string | null;
  activeTo: string | null;
  flags: number;
  /** Share of cleared missions that passed on their first validation; null when none is cleared. */
  firstTryRate: number | null;
  badges: { unlocked: Badge[]; locked: Badge[] };
  sectors: MasteryRow[];
  categories: MasteryRow[];
  /** Missions that took two or more validations, most first. */
  hardest: Array<{ challengeId: string; title: string; attempts: number; cleared: boolean }>;
  /** Lab cases that still fail in missions not cleared yet, by how many missions show them. */
  failingCases: Array<{ title: string; missions: number }>;
  cleared: Array<{ at: string; challengeId: string; title: string; sector: string; difficulty: string; severity: string; points: number }>;
};

const PLAYABLE = new Set(["mission", "operation"]);
/** The form the validation runtime gives a failed case: the title its author wrote. */
const LAB_CASE_FAILURE = /^Lab test failed:\s*(\S.*)$/s;
/** Stands in for any other message: a runtime error can quote local paths or the player's code. */
const LAB_ERROR = "Lab test error (run ctf challenge validate for the details)";

function mastery(label: string, code: string, ids: string[], cleared: Set<string>, started: Set<string>): MasteryRow {
  const done = ids.filter((id) => cleared.has(id)).length;
  const open = ids.filter((id) => !cleared.has(id) && started.has(id)).length;
  return { label, code, done, open, total: ids.length, mastered: ids.length > 0 && done === ids.length };
}

export function buildPlayerReport(params: {
  profile: { profileId: string; displayName: string };
  generatedAt: string;
  catalog: { version: number; projects: Array<{ id: string; title: string }>; challenges: ReportChallenge[] };
  level: PlayerLevel;
  xp: number;
  badges: Badge[];
  rank: { position: number | null; of: number };
  completions: Completion[];
  progress: ReportProgress[];
  activity: ActivityEvent[];
}): PlayerReport {
  const playable = params.catalog.challenges.filter((c) => PLAYABLE.has(c.format));
  const byId = new Map(playable.map((c) => [c.id, c]));
  const passing = params.completions.filter((c) => c.bestPoints > 0 && byId.has(c.challengeId));
  const cleared = new Set(passing.map((c) => c.challengeId));
  const started = new Set(params.progress.map((p) => p.challengeId));
  const progressById = new Map(params.progress.map((p) => [p.challengeId, p]));
  const codes = new Map(params.catalog.projects.map((p, i) => [p.id, `S-${String(i + 1).padStart(2, "0")}`]));

  const sectors = params.catalog.projects
    .map((p) => mastery(p.title, codes.get(p.id) ?? "", playable.filter((c) => c.projectId === p.id).map((c) => c.id), cleared, started))
    .filter((row) => row.total > 0);

  const categoryNames = [...new Set(playable.map((c) => c.category))];
  const categories = categoryNames
    .map((name) => mastery(name, "", playable.filter((c) => c.category === name).map((c) => c.id), cleared, started))
    .sort((a, b) => b.done / b.total - a.done / a.total || b.total - a.total || a.label.localeCompare(b.label));

  const hardest = params.progress
    .filter((p) => byId.has(p.challengeId) && p.attempts >= 2)
    .map((p) => ({ challengeId: p.challengeId, title: byId.get(p.challengeId)!.title, attempts: p.attempts, cleared: cleared.has(p.challengeId) }))
    .sort((a, b) => b.attempts - a.attempts || a.challengeId.localeCompare(b.challengeId))
    .slice(0, 5);

  const failing = new Map<string, Set<string>>();
  for (const p of params.progress) {
    if (cleared.has(p.challengeId) || !byId.has(p.challengeId)) continue;
    for (const finding of p.lastValidation?.executableTest?.findings ?? []) {
      const title = LAB_CASE_FAILURE.exec(finding.message)?.[1].trim() ?? LAB_ERROR;
      if (!failing.has(title)) failing.set(title, new Set());
      failing.get(title)!.add(p.challengeId);
    }
  }
  const failingCases = [...failing.entries()]
    .map(([title, missions]) => ({ title, missions: missions.size }))
    .sort((a, b) => b.missions - a.missions || a.title.localeCompare(b.title))
    .slice(0, 8);

  const clearedRows = passing
    .map((c) => {
      const m = byId.get(c.challengeId)!;
      return {
        at: c.bestSubmittedAt,
        challengeId: c.challengeId,
        title: m.title,
        sector: codes.get(m.projectId) ?? "",
        difficulty: m.difficulty,
        severity: m.severity,
        points: c.bestPoints,
      };
    })
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || a.challengeId.localeCompare(b.challengeId));

  const firstTry = passing.filter((c) => progressById.get(c.challengeId)?.attempts === 1).length;
  const times = params.activity.map((e) => Date.parse(e.at)).filter((t) => !Number.isNaN(t));

  return {
    profile: params.profile,
    generatedAt: params.generatedAt,
    catalog: { version: params.catalog.version, playable: playable.length },
    level: params.level,
    xp: params.xp,
    missions: { cleared: cleared.size, total: playable.length },
    rank: params.rank,
    activeFrom: times.length ? new Date(Math.min(...times)).toISOString() : null,
    activeTo: times.length ? new Date(Math.max(...times)).toISOString() : null,
    flags: params.progress.filter((p) => p.huntCapturedAt || p.operation?.flagCapturedAt).length,
    firstTryRate: passing.length ? firstTry / passing.length : null,
    badges: { unlocked: params.badges.filter((b) => b.unlocked), locked: params.badges.filter((b) => !b.unlocked) },
    sectors,
    categories,
    hardest,
    failingCases,
    cleared: clearedRows,
  };
}
