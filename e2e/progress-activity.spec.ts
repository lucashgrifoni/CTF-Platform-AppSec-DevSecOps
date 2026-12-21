import { expect, test, type Page } from "@playwright/test";

import { mockProgression, progressionFixture } from "./progressionFixtures";

/**
 * Progress by sector, the activity panel and the mission board's facet chips.
 *
 * `/api/progress` and `/api/activity` are mocked with `page.route`, using the shapes in
 * shared/contracts, so the specs do not depend on what the local state holds. The
 * catalog itself is the real one served by the e2e server.
 */

const PROGRESS = {
  profile: { profileId: "p-e2e", displayName: "E2E Runner" },
  progress: [
    { challengeId: "web-monolith-02", lastValidation: { finalDecision: "pass", executedAt: "2026-12-01T10:00:00.000Z" } },
    { challengeId: "fix-path-traversal-01", lastValidation: { finalDecision: "fail", executedAt: "2026-12-01T09:00:00.000Z" } },
  ],
};

async function mockProgress(page: Page) {
  await page.route("**/api/progress", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PROGRESS) }),
  );
}

/** `count` events, one hour apart, the newest one hour ago, alternating types. */
function activity(count: number) {
  const now = Date.now();
  const types = ["validated", "started", "flag", "cleared", "badge"] as const;
  const events = Array.from({ length: count }, (_, i) => {
    const type = types[i % types.length];
    const at = new Date(now - (i + 1) * 60 * 60 * 1000).toISOString();
    if (type === "badge") return { type, at, badgeId: "first-blood", badgeName: "First Blood" };
    return {
      type,
      at,
      challengeId: "web-monolith-02",
      title: "Output encoding and templating baseline",
      ...(type === "validated" ? { passed: i % 2 === 0 } : {}),
      ...(type === "cleared" ? { points: 55 } : {}),
    };
  });
  return { contractVersion: 1, profileId: "p-e2e", events };
}

async function mockActivity(page: Page, body: unknown) {
  await page.route("**/api/activity", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }),
  );
}

test.describe("progress by sector", () => {
  test.beforeEach(async ({ page }) => {
    await mockProgression(page, progressionFixture({ xp: 55, unlocked: ["first-blood"] }));
    await mockProgress(page);
    await mockActivity(page, activity(0));
  });

  test("one bar per sector, with cleared and in-progress counts in its accessible name", async ({ page }) => {
    await page.goto("/#/progress");
    await expect(page.getByRole("heading", { level: 3, name: "Progress by sector" })).toBeVisible();
    const rows = page.getByRole("list", { name: "Missions cleared per group" }).getByRole("listitem");
    await expect(rows).toHaveCount(13);
    await expect(rows.first()).toHaveAttribute("aria-label", /^S-01 .*: 1 of 16 cleared, 1 in progress, 14 not started$/);
    await expect(rows.first().locator(".bar__done")).toHaveAttribute("style", /width:6\.25%/);
  });

  test("the difficulty and severity tabs regroup the bars, and the table view shows the same numbers", async ({ page }) => {
    await page.goto("/#/progress");
    await page.getByRole("navigation", { name: "Group progress by" }).getByRole("link", { name: "Difficulty" }).click();
    await expect(page).toHaveURL(/#\/progress\?by=difficulty$/);
    await expect(page.getByRole("heading", { level: 3, name: "Progress by difficulty" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Missions cleared per group" }).getByRole("listitem")).toHaveCount(4);

    await page.getByRole("link", { name: "View as table" }).click();
    await expect(page).toHaveURL(/by=difficulty&view=table$/);
    const table = page.locator(".progress-table");
    await expect(table.getByRole("columnheader", { name: "Difficulty" })).toBeVisible();
    await expect(table.locator("tbody tr")).toHaveCount(4);

    await page.getByRole("navigation", { name: "Group progress by" }).getByRole("link", { name: "Severity" }).click();
    await expect(page).toHaveURL(/by=severity&view=table$/);
    await expect(table.locator("tbody tr").first()).toContainText(/critical/i);
    await page.getByRole("link", { name: "View as chart" }).click();
    await expect(page.getByRole("list", { name: "Missions cleared per group" })).toBeVisible();
  });
});

test.describe("activity panel", () => {
  test.beforeEach(async ({ page }) => {
    await mockProgression(page, progressionFixture({ xp: 55, unlocked: ["first-blood"] }));
    await mockProgress(page);
  });

  test("shows a 30-day strip and the latest 20 events, with the rest behind Show more", async ({ page }) => {
    await mockActivity(page, activity(23));
    await page.goto("/#/progress");
    await expect(page.getByRole("heading", { level: 3, name: "Activity · last 30 days" })).toBeVisible();
    await expect(page.locator(".heat__day")).toHaveCount(30);
    await expect(page.getByRole("img", { name: /Events per day over the last 30 days: [12] active days?, 23 events/ })).toBeVisible();
    const recent = page.getByRole("list", { name: "Recent activity" });
    await expect(recent.locator(".timeline__event")).toHaveCount(20);
    await expect(recent).toContainText("Validation passed on web-monolith-02");
    await expect(recent).toContainText("Cleared web-monolith-02 · Output encoding and templating baseline · +55 pts");
    await expect(recent).toContainText("Badge unlocked: First Blood");
    await page.getByText("Show 3 more").click();
    await expect(page.getByRole("list", { name: "Older activity" }).locator(".timeline__event")).toHaveCount(3);
  });

  test("with no activity it points to the mission board", async ({ page }) => {
    await mockActivity(page, activity(0));
    await page.goto("/#/progress");
    await expect(page.getByText(/No activity yet/)).toBeVisible();
    await expect(page.getByRole("link", { name: "mission board" })).toHaveAttribute("href", "#/challenges");
  });
});

test.describe("mission board facet chips", () => {
  test("difficulty and severity chips combine, show their counts and clear together", async ({ page }) => {
    await page.goto("/#/challenges");
    const severity = page.getByRole("navigation", { name: "Severity" });
    const high = severity.getByRole("link", { name: /high/i });
    const highCount = Number(await high.locator(".fchip__count").textContent());
    await high.click();
    await expect(page).toHaveURL(/severity=high/);
    await expect(high).toHaveAttribute("aria-current", "true");
    await expect(page.locator(".mission-card")).toHaveCount(highCount);
    await expect(page.locator(".mission-card .sev").first()).toHaveText(/high/i);

    const easy = page.getByRole("navigation", { name: "Difficulty" }).getByRole("link", { name: /easy/i });
    const easyHighCount = Number(await easy.locator(".fchip__count").textContent());
    await easy.click();
    await expect(page).toHaveURL(/severity=high/);
    await expect(page).toHaveURL(/difficulty=easy/);
    await expect(page.locator(".mission-card")).toHaveCount(easyHighCount);

    await page.getByRole("link", { name: "Clear difficulty, severity and status" }).click();
    await expect(page).toHaveURL(/#\/challenges$/);
  });

  test("the status row filters by the player's own progress", async ({ page }) => {
    await mockProgress(page);
    await page.goto("/#/challenges");
    const status = page.getByRole("navigation", { name: "Status" });
    await expect(status.getByRole("link", { name: /cleared/i }).locator(".fchip__count")).toHaveText("1");
    await expect(status.getByRole("link", { name: /in progress/i }).locator(".fchip__count")).toHaveText("1");
    await status.getByRole("link", { name: /cleared/i }).click();
    await expect(page).toHaveURL(/state=cleared/);
    await expect(page.locator(".mission-card")).toHaveCount(1);
    await expect(page.locator(".mission-card")).toContainText("web-monolith-02");
  });
});

test.describe("progress report", () => {
  test("the Progress page links to the report, which is one page that loads nothing else", async ({ page }) => {
    await page.goto("/#/progress");
    const link = page.getByRole("link", { name: "Open report" });
    await expect(link).toHaveAttribute("href", "/report");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);

    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    const response = await page.goto("/report");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("default-src 'none'");
    expect(response?.headers()["cache-control"]).toBe("no-store");
    await expect(page.getByText("CTF//LAB · PROGRESS REPORT")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "E2E Runner" })).toBeVisible();
    for (const heading of ["Mastery by sector", "Mastery by category", "Frequent failures", "Badges (0 of 18)"]) {
      await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
    }
    expect(requests.filter((url) => !url.endsWith("/report"))).toEqual([]);
  });
});
