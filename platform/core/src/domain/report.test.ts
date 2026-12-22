import { describe, expect, it } from "vitest";

import type { Badge } from "@appsec/contracts";

import { buildPlayerReport } from "./report";
import { REPORT_CONTENT_SECURITY_POLICY, renderReportHtml } from "./reportHtml";

const catalog = {
  version: 2,
  projects: [
    { id: "web", title: "Web Monolith Security" },
    { id: "api", title: "API Security Fundamentals" },
    { id: "empty", title: "Concepts Only" },
  ],
  challenges: [
    { id: "web-1", projectId: "web", title: "Path traversal", category: "appsec", difficulty: "easy", severity: "high", format: "mission" },
    { id: "web-2", projectId: "web", title: "Output encoding", category: "appsec", difficulty: "medium", severity: "medium", format: "mission" },
    { id: "api-1", projectId: "api", title: "BOLA", category: "iam", difficulty: "advanced", severity: "critical", format: "mission" },
    { id: "api-c", projectId: "api", title: "Concept", category: "iam", difficulty: "easy", severity: "low", format: "concept" },
    { id: "empty-c", projectId: "empty", title: "Concept", category: "other", difficulty: "easy", severity: "low", format: "concept" },
  ],
} as const;

const level = { level: 2, title: "Trainee", minXp: 100, nextLevelXp: 250, nextTitle: "Analyst", progressToNext: 0.2 };

function badge(id: Badge["id"], name: string, unlockedAt?: string): Badge {
  return { id, name, description: `How to earn ${name}.`, unlocked: Boolean(unlockedAt), unlockedAt };
}

function failing(...titles: string[]) {
  return {
    finalDecision: "fail",
    executedAt: "2026-12-05T10:00:00.000Z",
    executableTest: { phaseStatus: "failed", executedAt: "2026-12-05T10:00:00.000Z", findings: titles.map((t, i) => ({ code: `c${i}`, message: `Lab test failed: ${t}`, severity: "high" })) },
  } as never;
}

function build(displayName = "Ana Souza") {
  return buildPlayerReport({
    profile: { profileId: "p-1", displayName },
    generatedAt: "2026-12-21T18:40:00.000Z",
    catalog: catalog as never,
    level,
    xp: 130,
    badges: [badge("first-blood", "First Blood", "2026-12-01T09:00:00.000Z"), badge("flag-hunter", "Flag Hunter")],
    rank: { position: 2, of: 5 },
    completions: [
      { challengeId: "web-1", bestPoints: 70, bestSubmittedAt: "2026-12-01T09:00:00.000Z" },
      { challengeId: "web-2", bestPoints: 60, bestSubmittedAt: "2026-12-03T09:00:00.000Z" },
      { challengeId: "api-c", bestPoints: 0, bestSubmittedAt: "2026-12-04T09:00:00.000Z" },
    ],
    progress: [
      { challengeId: "web-1", attempts: 1 },
      { challengeId: "web-2", attempts: 4, huntCapturedAt: "2026-12-02T09:00:00.000Z" },
      { challengeId: "api-1", attempts: 3, lastValidation: failing("Refuse other tenants", "Refuse guessed ids") },
    ] as never,
    activity: [
      { type: "started", at: "2026-11-30T08:00:00.000Z", challengeId: "web-1" },
      { type: "cleared", at: "2026-12-03T09:00:00.000Z", challengeId: "web-2", points: 60 },
    ],
  });
}

describe("buildPlayerReport", () => {
  it("counts playable missions only and treats a passing submission as cleared", () => {
    const r = build();
    expect(r.catalog.playable).toBe(3);
    expect(r.missions).toEqual({ cleared: 2, total: 3 });
    expect(r.sectors).toEqual([
      { label: "Web Monolith Security", code: "S-01", done: 2, open: 0, total: 2, mastered: true },
      { label: "API Security Fundamentals", code: "S-02", done: 0, open: 1, total: 1, mastered: false },
    ]);
    expect(r.categories.map((c) => `${c.label}:${c.done}/${c.total}`)).toEqual(["appsec:2/2", "iam:0/1"]);
  });

  it("lists cleared missions newest first, the hardest missions and the lab cases still failing", () => {
    const r = build();
    expect(r.cleared.map((c) => c.challengeId)).toEqual(["web-2", "web-1"]);
    expect(r.cleared[0]).toMatchObject({ sector: "S-01", difficulty: "medium", severity: "medium", points: 60 });
    expect(r.hardest).toEqual([
      { challengeId: "web-2", title: "Output encoding", attempts: 4, cleared: true },
      { challengeId: "api-1", title: "BOLA", attempts: 3, cleared: false },
    ]);
    expect(r.failingCases).toEqual([
      { title: "Refuse guessed ids", missions: 1 },
      { title: "Refuse other tenants", missions: 1 },
    ]);
    expect(r.flags).toBe(1);
    expect(r.firstTryRate).toBe(0.5);
    expect(r.activeFrom).toBe("2026-11-30T08:00:00.000Z");
    expect(r.activeTo).toBe("2026-12-03T09:00:00.000Z");
  });
});

describe("failing lab cases", () => {
  const cases = (...messages: string[]) =>
    buildPlayerReport({
      profile: { profileId: "p-1", displayName: "Ana" },
      generatedAt: "2026-12-21T18:40:00.000Z",
      catalog: catalog as never,
      level,
      xp: 0,
      badges: [],
      rank: { position: null, of: 0 },
      completions: [],
      progress: messages.map((message, i) => ({
        challengeId: ["web-1", "web-2", "api-1"][i],
        attempts: 1,
        lastValidation: { executableTest: { findings: [{ code: "x", message, severity: "medium" }] } },
      })) as never,
      activity: [],
    }).failingCases;

  it("shows the case title and never the text of a runtime error", () => {
    expect(
      cases("Lab test failed: Refuse other tenants", "Cannot find module 'C:\\Users\\ana\\x.cjs'", 'Unexpected token, "const key"... is not valid JSON'),
    ).toEqual([
      { title: "Lab test error (run ctf challenge validate for the details)", missions: 2 },
      { title: "Refuse other tenants", missions: 1 },
    ]);
  });
});

describe("renderReportHtml", () => {
  it("renders every section into one document that loads nothing from anywhere", () => {
    const html = renderReportHtml(build(), { timeZone: "UTC" });
    expect(html).toContain(`content="${REPORT_CONTENT_SECURITY_POLICY.replace(/'/g, "&#39;")}"`);
    expect(html).not.toMatch(/<script|<link|<img|<iframe|@import|url\(|https?:\/\//i);
    for (const heading of ["Mastery by sector", "Mastery by category", "Frequent failures", "Missions cleared (2)", "Badges (1 of 2)"]) {
      expect(html).toContain(heading);
    }
    expect(html).toContain("02 · Trainee");
    expect(html).toContain("#2 of 5");
    expect(html).toContain("web-2 · Output encoding");
    expect(html).toContain('<span class="tag">mastered</span>');
    expect(html).toContain("generated 21 Dec 2026, 18:40");
    expect(html).toContain("50% of cleared missions passed on the first validation");
  });

  it("escapes values that come from the player or the catalog", () => {
    const html = renderReportHtml(build('<img src=x onerror="alert(1)">'), { timeZone: "UTC" });
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });

  it("says so plainly when there is nothing to show yet", () => {
    const empty = buildPlayerReport({
      profile: { profileId: "p-2", displayName: "New" },
      generatedAt: "2026-12-21T18:40:00.000Z",
      catalog: catalog as never,
      level: { ...level, level: 1, title: "Recruit" },
      xp: 0,
      badges: [badge("first-blood", "First Blood")],
      rank: { position: null, of: 0 },
      completions: [],
      progress: [],
      activity: [],
    });
    const html = renderReportHtml(empty, { timeZone: "UTC" });
    expect(empty.firstTryRate).toBeNull();
    expect(html).toContain("No mission cleared yet.");
    expect(html).toContain("No mission has needed more than one validation.");
    expect(html).toContain("No lab case is failing in an open mission.");
    expect(html).toContain("No activity recorded yet");
    expect(html).toContain("unranked");
  });
});
