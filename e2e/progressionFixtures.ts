import type { Page } from "@playwright/test";

/**
 * Fixtures in the shapes of shared/contracts/src/progression.ts and
 * score-result.ts, for mocking the progression API in the UI specs.
 * Values are illustrative; nothing here is a real player.
 */

const BADGES: Array<[string, string, string]> = [
  ["first-blood", "First Blood", "Clear your first mission."],
  ["clean-run", "Clean Run", "Pass a mission on the first validation."],
  ["flag-hunter", "Flag Hunter", "Capture a hunt flag."],
  ["hunt-master", "Hunt Master", "Capture every hunt flag."],
  ["glass-bank", "Glass Bank", "Clear the operation."],
  ["full-clear", "Full Clear", "Clear every mission."],
  ["sector-web", "Sector Web", "Clear every mission in a sector."],
  ["sector-api", "Sector API", "Clear every mission in a sector."],
  ["sector-identity", "Sector Identity", "Clear every mission in a sector."],
  ["sector-business", "Sector Business", "Clear every mission in a sector."],
  ["sector-cicd", "Sector CI/CD", "Clear every mission in a sector."],
  ["sector-iac", "Sector IaC", "Clear every mission in a sector."],
  ["sector-logging", "Sector Logging", "Clear every mission in a sector."],
  ["sector-k8s", "Sector Kubernetes", "Clear every mission in a sector."],
  ["sector-supply-chain", "Sector Supply Chain", "Clear every mission in a sector."],
  ["sector-ai", "Sector AI", "Clear every mission in a sector."],
  ["sector-cloud", "Sector Cloud", "Clear every mission in a sector."],
  ["sector-llm", "Sector LLM", "Clear every mission in a sector."],
];

const LEVELS = [
  { level: 1, title: "Recruit", minXp: 0 },
  { level: 2, title: "Trainee", minXp: 100 },
  { level: 3, title: "Analyst", minXp: 250 },
  { level: 4, title: "Defender", minXp: 500 },
];

export function progressionFixture({
  xp,
  unlocked,
  displayName = "E2E Runner",
  badgeOverride,
}: {
  xp: number;
  unlocked: string[];
  displayName?: string;
  badgeOverride?: { name: string; description: string };
}) {
  const idx = [...LEVELS].reverse().find((l) => xp >= l.minXp)!;
  const next = LEVELS.find((l) => l.level === idx.level + 1) ?? null;
  return {
    contractVersion: 1,
    profileId: "p-e2e",
    displayName,
    xp,
    level: {
      level: idx.level,
      title: idx.title,
      minXp: idx.minXp,
      nextLevelXp: next ? next.minXp : null,
      nextTitle: next ? next.title : null,
      progressToNext: next ? (xp - idx.minXp) / (next.minXp - idx.minXp) : 1,
    },
    missions: { cleared: unlocked.length, total: 34 },
    badges: BADGES.map(([id, name, description], i) => ({
      id,
      name: badgeOverride && i === 0 ? badgeOverride.name : name,
      description: badgeOverride && i === 0 ? badgeOverride.description : description,
      unlocked: unlocked.includes(id),
      ...(unlocked.includes(id) ? { unlockedAt: "2026-12-09T10:00:00.000Z" } : {}),
    })),
  };
}

export function completeSubmitResponse(overrides: { bonusCode?: string; bonusReason?: string; badgeName?: string; badgeDescription?: string } = {}) {
  const before = progressionFixture({ xp: 110, unlocked: ["first-blood"] });
  const after = progressionFixture({ xp: 204, unlocked: ["first-blood", "clean-run"] });
  if (overrides.badgeName || overrides.badgeDescription) {
    const b = after.badges.find((x) => x.id === "clean-run")!;
    if (overrides.badgeName) b.name = overrides.badgeName;
    if (overrides.badgeDescription) b.description = overrides.badgeDescription;
  }
  const bonuses = [
    { code: overrides.bonusCode ?? "bonus-completeness", reason: overrides.bonusReason ?? "Every section present.", points: 10 },
    { code: "bonus-root-cause-specificity", reason: "Root cause names the sink.", points: 8 },
    { code: "bonus-remediation-quality", reason: "Fix resolves then contains.", points: 6 },
  ];
  return {
    ok: true,
    points: 94,
    leaderboardVersion: 3,
    score: {
      contractVersion: 1,
      challengeId: "fix-path-traversal-01",
      ok: true,
      totalPoints: 94,
      pointsByCategory: {},
      deductions: [],
      bonuses,
      breakdown: { basePoints: 70, bonuses, deductions: [] },
      explanation: [],
      completeness: { evidenceNarrative: true, rootCause: true, remediation: true, hardening: true, attachmentsPresent: true },
    },
    progression: { before, after, newBadges: ["clean-run"], leveledUp: false, rank: { before: 5, after: 3 } },
  };
}

export async function mockProgression(page: Page, body: unknown) {
  await page.route("**/api/progression", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }),
  );
}
