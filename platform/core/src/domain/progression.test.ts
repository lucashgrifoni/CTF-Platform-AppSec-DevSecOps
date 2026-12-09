import { describe, expect, it } from "vitest";

import { PlayerProgressionSchema, SubmissionProgressionDeltaSchema } from "@appsec/contracts";

import {
  buildPlayerProgression,
  buildSubmissionProgressionDelta,
  levelForXp,
  type ProgressionCatalogView,
} from "./progression";

const WEB = "web-monolith-security";
const API = "api-security-fundamentals";

/** Two sectors, one Expert operation, 4 missions in total (2 of them Hunt + Fix) and one concept card. */
const catalog: ProgressionCatalogView = {
  projects: [WEB, API, "expert-operations"],
  challenges: [
    { id: "web-hunt", projectId: WEB, format: "mission", hasHunt: true },
    { id: "web-plain", projectId: WEB, format: "mission", hasHunt: false },
    { id: "web-concept", projectId: WEB, format: "concept", hasHunt: false },
    { id: "api-hunt", projectId: API, format: "mission", hasHunt: true },
    { id: "glass-bank", projectId: "expert-operations", format: "operation", hasHunt: false },
  ],
};

const profile = { profileId: "p-test", displayName: "Tester" };

function clear(challengeId: string, bestPoints: number, bestSubmittedAt: string) {
  return { challengeId, bestPoints, bestSubmittedAt };
}

function build(params: {
  completions?: ReturnType<typeof clear>[];
  progress?: Array<{ challengeId: string; attempts: number; huntCapturedAt?: string }>;
}) {
  return buildPlayerProgression({
    profile,
    completions: params.completions ?? [],
    progress: params.progress ?? [],
    catalog,
  });
}

function badge(progression: ReturnType<typeof build>, id: string) {
  const found = progression.badges.find((b) => b.id === id);
  if (!found) throw new Error(`badge ${id} not listed`);
  return found;
}

const ALL_MISSIONS = [
  clear("web-hunt", 60, "2026-01-01T00:00:00.000Z"),
  clear("web-plain", 50, "2026-01-02T00:00:00.000Z"),
  clear("api-hunt", 70, "2026-01-03T00:00:00.000Z"),
  clear("glass-bank", 200, "2026-01-04T00:00:00.000Z"),
];

describe("levelForXp", () => {
  it.each([
    [0, 1, "Recruit", 100, "Trainee", 0],
    [99, 1, "Recruit", 100, "Trainee", 0.99],
    [100, 2, "Trainee", 250, "Analyst", 0],
    [2799, 7, "Architect", 2800, "Warden", 799 / 800],
    [2800, 8, "Warden", null, null, 1],
    [9999, 8, "Warden", null, null, 1],
  ])("xp %i is level %i %s", (xp, level, title, nextLevelXp, nextTitle, progressToNext) => {
    const result = levelForXp(xp);
    expect(result.level).toBe(level);
    expect(result.title).toBe(title);
    expect(result.nextLevelXp).toBe(nextLevelXp);
    expect(result.nextTitle).toBe(nextTitle);
    expect(result.progressToNext).toBeCloseTo(progressToNext, 10);
  });
});

describe("buildPlayerProgression", () => {
  it("gives a fresh profile level 1, 0 XP and every badge locked, in display order", () => {
    const p = build({});
    expect(PlayerProgressionSchema.safeParse(p).success).toBe(true);
    expect(p.xp).toBe(0);
    expect(p.level).toMatchObject({ level: 1, title: "Recruit", minXp: 0, nextLevelXp: 100, progressToNext: 0 });
    expect(p.missions).toEqual({ cleared: 0, total: 4 });
    expect(p.badges.map((b) => b.id)).toEqual([
      "first-blood",
      "clean-run",
      "flag-hunter",
      "hunt-master",
      "glass-bank",
      "full-clear",
      `sector-${WEB}`,
      `sector-${API}`,
    ]);
    expect(p.badges.every((b) => !b.unlocked && b.unlockedAt === undefined)).toBe(true);
    expect(badge(p, `sector-${WEB}`).name).toBe("Web Monolith Warden");
    expect(badge(p, `sector-${API}`).name).toBe("API Security Warden");
  });

  it("XP is the sum of the best points per challenge", () => {
    const p = build({ completions: [clear("web-hunt", 60, "2026-01-01T00:00:00.000Z"), clear("web-plain", 50, "2026-01-02T00:00:00.000Z")] });
    expect(p.xp).toBe(110);
    expect(p.level).toMatchObject({ level: 2, title: "Trainee" });
    expect(p.missions.cleared).toBe(2);
  });

  it("a concept card awards 0 XP and clears nothing", () => {
    const p = build({ completions: [clear("web-concept", 0, "2026-01-01T00:00:00.000Z")] });
    expect(p.xp).toBe(0);
    expect(p.missions.cleared).toBe(0);
    expect(badge(p, "first-blood").unlocked).toBe(false);
  });

  it("first-blood unlocks on the first cleared mission, dated by its submission", () => {
    const p = build({ completions: [clear("api-hunt", 70, "2026-01-03T00:00:00.000Z"), clear("web-plain", 50, "2026-01-02T00:00:00.000Z")] });
    expect(badge(p, "first-blood")).toMatchObject({ unlocked: true, unlockedAt: "2026-01-02T00:00:00.000Z" });
  });

  it("first-blood stays locked when the entry scored 0 (not a passing submission)", () => {
    expect(badge(build({ completions: [clear("web-plain", 0, "2026-01-02T00:00:00.000Z")] }), "first-blood").unlocked).toBe(false);
  });

  it("clean-run unlocks for a cleared mission validated exactly once", () => {
    const p = build({
      completions: [clear("web-plain", 50, "2026-01-02T00:00:00.000Z")],
      progress: [{ challengeId: "web-plain", attempts: 1 }],
    });
    expect(badge(p, "clean-run")).toMatchObject({ unlocked: true, unlockedAt: "2026-01-02T00:00:00.000Z" });
  });

  it("clean-run stays locked after more than one attempt, or when the mission is not cleared", () => {
    const retried = build({
      completions: [clear("web-plain", 50, "2026-01-02T00:00:00.000Z")],
      progress: [{ challengeId: "web-plain", attempts: 2 }],
    });
    expect(badge(retried, "clean-run").unlocked).toBe(false);
    const notCleared = build({ progress: [{ challengeId: "web-plain", attempts: 1 }] });
    expect(badge(notCleared, "clean-run").unlocked).toBe(false);
  });

  it("flag-hunter unlocks when any progress row has a captured Hunt flag", () => {
    const p = build({
      progress: [
        { challengeId: "api-hunt", attempts: 0, huntCapturedAt: "2026-02-02T00:00:00.000Z" },
        { challengeId: "web-hunt", attempts: 0, huntCapturedAt: "2026-02-01T00:00:00.000Z" },
      ],
    });
    expect(badge(p, "flag-hunter")).toMatchObject({ unlocked: true, unlockedAt: "2026-02-01T00:00:00.000Z" });
    expect(badge(build({ progress: [{ challengeId: "web-hunt", attempts: 3 }] }), "flag-hunter").unlocked).toBe(false);
  });

  it("hunt-master needs every Hunt + Fix mission of the catalog cleared", () => {
    const one = build({ completions: [clear("web-hunt", 60, "2026-01-01T00:00:00.000Z")] });
    expect(badge(one, "hunt-master").unlocked).toBe(false);
    const both = build({
      completions: [clear("web-hunt", 60, "2026-01-01T00:00:00.000Z"), clear("api-hunt", 70, "2026-01-03T00:00:00.000Z")],
    });
    expect(badge(both, "hunt-master")).toMatchObject({ unlocked: true, unlockedAt: "2026-01-03T00:00:00.000Z" });
  });

  it("glass-bank unlocks when the Expert operation is cleared", () => {
    expect(badge(build({}), "glass-bank").unlocked).toBe(false);
    const p = build({ completions: [clear("glass-bank", 200, "2026-01-04T00:00:00.000Z")] });
    expect(badge(p, "glass-bank")).toMatchObject({ unlocked: true, unlockedAt: "2026-01-04T00:00:00.000Z" });
  });

  it("full-clear needs every mission and operation, but not concept cards", () => {
    const missingOne = build({ completions: ALL_MISSIONS.slice(0, 3) });
    expect(badge(missingOne, "full-clear").unlocked).toBe(false);
    const p = build({ completions: ALL_MISSIONS });
    expect(badge(p, "full-clear")).toMatchObject({ unlocked: true, unlockedAt: "2026-01-04T00:00:00.000Z" });
    expect(p.missions).toEqual({ cleared: 4, total: 4 });
  });

  it("a sector badge needs every mission of its project, and Expert has no sector badge", () => {
    const p = build({
      completions: [clear("web-hunt", 60, "2026-01-01T00:00:00.000Z"), clear("web-plain", 50, "2026-01-02T00:00:00.000Z")],
    });
    expect(badge(p, `sector-${WEB}`)).toMatchObject({ unlocked: true, unlockedAt: "2026-01-02T00:00:00.000Z" });
    expect(badge(p, `sector-${API}`).unlocked).toBe(false);
    expect(p.badges.some((b) => b.id === "sector-expert-operations")).toBe(false);
    const half = build({ completions: [clear("web-hunt", 60, "2026-01-01T00:00:00.000Z")] });
    expect(badge(half, `sector-${WEB}`).unlocked).toBe(false);
  });
});

describe("buildSubmissionProgressionDelta", () => {
  it("reports new badges, level-up and rank movement", () => {
    const before = build({});
    const after = build({ completions: [clear("web-plain", 150, "2026-01-02T00:00:00.000Z")] });
    const delta = buildSubmissionProgressionDelta({ before, after, rankBefore: null, rankAfter: 1 });
    expect(SubmissionProgressionDeltaSchema.safeParse(delta).success).toBe(true);
    expect(delta.newBadges).toEqual(["first-blood"]);
    expect(delta.leveledUp).toBe(true);
    expect(delta.rank).toEqual({ before: null, after: 1 });
  });

  it("reports nothing new when the submission changed nothing", () => {
    const same = build({ completions: [clear("web-plain", 50, "2026-01-02T00:00:00.000Z")] });
    const delta = buildSubmissionProgressionDelta({ before: same, after: same, rankBefore: 2, rankAfter: 2 });
    expect(delta.newBadges).toEqual([]);
    expect(delta.leveledUp).toBe(false);
  });
});
