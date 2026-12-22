import { expect, test, type Page } from "@playwright/test";

import { completeSubmitResponse, mockProgression, progressionFixture } from "./progressionFixtures";
import { E2E_STATE_DIR } from "./stateDir";

/**
 * Progress page, mission-complete screen, calm mode and the local-only promise.
 *
 * `/api/progression` and the progression part of the submit response are
 * mocked with `page.route`, using the shapes fixed in
 * shared/contracts/src/progression.ts, so these specs exercise the UI on its
 * own whether or not the backend has landed.
 */

async function submitAndOpenComplete(page: Page, body = completeSubmitResponse()) {
  await page.route("**/api/challenges/*/submit", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }),
  );
  await page.goto("/#/submission?id=fix-path-traversal-01");
  await expect(page.getByLabel("Challenge ID")).toHaveValue("fix-path-traversal-01");
  await page.getByLabel("Bundle path", { exact: true }).fill("submissions/e2e.json");
  await page.getByRole("button", { name: /Submit evidence/ }).click();
  await expect(page).toHaveURL(/#\/complete\/fix-path-traversal-01$/);
}

test.describe("progress page", () => {
  test("shows level, XP and all 18 badges with locked ones marked", async ({ page }) => {
    await mockProgression(page, progressionFixture({ xp: 204, unlocked: ["first-blood", "clean-run"] }));
    await page.goto("/#/progress");
    await expect(page.getByRole("heading", { level: 2, name: "Progress" })).toBeVisible();
    await expect(page.locator(".level-card__title")).toHaveText("LVL 02 · TRAINEE");
    await expect(page.locator(".xp__value").first()).toHaveText("0204 / 0250");
    const badges = page.getByRole("list", { name: "Badges" }).getByRole("listitem");
    await expect(badges).toHaveCount(18);
    await expect(page.locator(".badge-tile--locked")).toHaveCount(16);
    // A locked badge still shows its description, so the player knows how to earn it.
    await expect(page.locator(".badge-tile--locked").first()).toContainText(/Locked/);
    await expect(page.locator(".badge-tile--locked .badge-tile__desc").first()).not.toBeEmpty();
  });

  test("an API error renders as an alert, not an empty page", async ({ page }) => {
    await page.route("**/api/progression", (route) =>
      route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ error: "No active profile." }) }),
    );
    await page.goto("/#/progress");
    await expect(page.getByRole("alert")).toContainText("No active profile.");
  });

  test("home shows the operator level chip and XP bar", async ({ page }) => {
    await mockProgression(page, progressionFixture({ xp: 300, unlocked: ["first-blood"] }));
    await page.goto("/#/home");
    await expect(page.locator(".operator__name")).toContainText("LVL 03 · ANALYST");
    await expect(page.locator(".xp__value").first()).toHaveText("0300 / 0500");
  });
});

test.describe("mission complete", () => {
  test("submit evidence opens the mission-complete screen from the response", async ({ page }) => {
    await submitAndOpenComplete(page);
    await expect(page.getByRole("heading", { level: 2, name: "Mission complete" })).toBeVisible();
    await expect(page.locator(".complete__points")).toContainText("+94");
    const breakdown = page.locator(".score-table").first();
    await expect(breakdown).toContainText("base");
    await expect(breakdown).toContainText("bonus-completeness");
    await expect(breakdown).toContainText("+10");
    await expect(breakdown.locator("tfoot")).toContainText("94");
    const unlocked = page.getByRole("list", { name: "Unlocked" });
    await expect(unlocked).toContainText("New badge");
    await expect(unlocked).toContainText("Clean Run");
    await expect(unlocked).toContainText("Write-up open");
    await expect(unlocked).toContainText("#03");
    await expect(unlocked).toContainText(/Up 2 places/i);
    await expect(page.locator(".xp__value").last()).toContainText("0110 → 0204 / 0250");
    await expect(page.getByRole("link", { name: "View ranking" })).toHaveAttribute("href", "#/leaderboard");
    await expect(page.getByRole("link", { name: "Read write-up" })).toHaveAttribute("href", "#/challenge?id=fix-path-traversal-01");
  });

  test("the submit request carries the evidence path the API expects", async ({ page }) => {
    let sent: unknown;
    await page.route("**/api/challenges/*/submit", (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(completeSubmitResponse()) });
    });
    await page.goto("/#/submission?id=fix-path-traversal-01");
    await page.getByLabel("Bundle path", { exact: true }).fill("submissions/e2e.json");
    await page.getByRole("button", { name: /Submit evidence/ }).click();
    await expect(page).toHaveURL(/#\/complete\//);
    expect(sent).toEqual({ evidenceBundlePath: "submissions/e2e.json" });
  });

  test("a refused submission keeps the typed values and shows the error as text", async ({ page }) => {
    await page.route("**/api/challenges/*/submit", (route) =>
      route.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify({ error: "Validation must pass first." }) }),
    );
    await page.goto("/#/submission?id=fix-path-traversal-01");
    await page.getByLabel("Bundle path", { exact: true }).fill("submissions/e2e.json");
    await page.getByRole("button", { name: /Submit evidence/ }).click();
    await expect(page.locator("#submissionBanner")).toContainText("Validation must pass first.");
    await expect(page.getByLabel("Bundle path", { exact: true })).toHaveValue("submissions/e2e.json");
    await expect(page.getByRole("button", { name: /Submit evidence/ })).toBeEnabled();
  });

  test("a submission whose validation failed is not shown as a cleared mission", async ({ page }) => {
    const body = completeSubmitResponse();
    const failed = {
      ...body,
      points: 0,
      score: { ...body.score, ok: false, totalPoints: 0, bonuses: [], breakdown: { basePoints: 0, bonuses: [], deductions: [] } },
      progression: { ...body.progression, after: body.progression.before, newBadges: [], rank: { before: 1, after: 1 } },
    };
    await submitAndOpenComplete(page, failed);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 2, name: "Submission not counted" })).toBeVisible();
    await expect(main).toContainText("An earlier submission that passed still counts.");
    await expect(main.getByRole("link", { name: "Submit view" })).toHaveAttribute("href", "#/submission?id=fix-path-traversal-01");
    await expect(main).not.toContainText(/Mission complete|is cleared|Write-up open/i);
    await expect(page.locator(".confetti, .complete__trophy")).toHaveCount(0);
    await expect(page).toHaveTitle(/^Submission result/);
    await expect(main.getByRole("link", { name: "Back to mission" })).toHaveAttribute("href", "#/challenge?id=fix-path-traversal-01");
  });

  test("the submit view says how to create the evidence bundle", async ({ page }) => {
    await page.goto("/#/submission?id=fix-path-traversal-01");
    const hint = page.locator("#bundleHowTo");
    await expect(hint).toContainText(`ctf submission init --challenge fix-path-traversal-01 --out "${E2E_STATE_DIR}/bundles/fix-path-traversal-01.json"`);
    await expect(hint).toContainText('enter "bundles/fix-path-traversal-01.json" below');

    // The id comes from the URL: anything but a plain id stays out of the command.
    await page.goto(`/#/submission?id=${encodeURIComponent("x;echo hi")}`);
    await expect(hint).toContainText("--challenge <challengeId> --out");
    await expect(hint).not.toContainText("echo");
  });

  test("a started mission shows the folder to edit, as text", async ({ page }) => {
    const workspacePath = `C:\\Users\\player\\${"long-folder-name".repeat(6)}\\<b>ws</b>\\fix-path-traversal-01`;
    await page.route("**/api/progress", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          profile: { profileId: "p-e2e", displayName: "E2E Runner" },
          progress: [{ profileId: "p-e2e", challengeId: "fix-path-traversal-01", workspacePath, attempts: 0 }],
        }),
      }),
    );
    await page.goto("/#/challenge?id=fix-path-traversal-01");
    await expect(page.locator("#workspacePath")).toHaveText(workspacePath);
    // A long path wraps instead of widening the page on a phone.
    await page.setViewportSize({ width: 375, height: 812 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await expect(page.getByRole("button", { name: /Validate my fix/ })).toBeVisible();
  });

  test("opening the screen without a submission in this tab shows an empty state", async ({ page }) => {
    await page.goto("/#/complete/fix-path-traversal-01");
    await expect(page.getByRole("heading", { name: "No submission in this tab" })).toBeVisible();
  });
});

test.describe("effects: calm mode and reduced motion", () => {
  const effects = (page: Page) =>
    page.evaluate(() => ({
      scanlines: getComputedStyle(document.body, "::after").content,
      grid: getComputedStyle(document.body, "::before").content,
      glow: getComputedStyle(document.documentElement).getPropertyValue("--glow-text").trim(),
    }));

  test("effects are on by default and the calm toggle turns them off, persisting across reloads", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#/home");
    const before = await effects(page);
    expect(before.scanlines).not.toBe("none");
    expect(before.glow).not.toBe("none");

    const calm = page.getByRole("button", { name: "Calm" });
    await expect(calm).toHaveAttribute("aria-pressed", "false");
    await calm.click();
    await expect(calm).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-calm", "on");
    const after = await effects(page);
    expect(after.scanlines).toBe("none");
    expect(after.grid).toBe("none");
    expect(after.glow).toBe("none");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-calm", "on");
    await expect(page.getByRole("button", { name: "Calm" })).toHaveAttribute("aria-pressed", "true");
  });

  test("prefers-reduced-motion switches the effects off without the toggle", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#/home");
    const fx = await effects(page);
    expect(fx.scanlines).toBe("none");
    expect(fx.grid).toBe("none");
    expect(fx.glow).toBe("none");
  });

  test("the calm toggle still works when storage is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("storage disabled");
        },
      });
    });
    await page.goto("/#/home");
    const calm = page.getByRole("button", { name: "Calm" });
    await calm.click();
    await expect(page.locator("html")).toHaveAttribute("data-calm", "on");
  });
});

test.describe("local-only and responsive", () => {
  test("no route requests anything outside localhost", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (req) => {
      const url = new URL(req.url());
      if (url.protocol.startsWith("http") && !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) external.push(req.url());
    });
    await mockProgression(page, progressionFixture({ xp: 120, unlocked: ["first-blood"] }));
    for (const route of ["#/home", "#/challenges", "#/challenge?id=fix-path-traversal-01", "#/progress", "#/leaderboard", "#/health"]) {
      await page.goto(`/${route}`);
      await page.waitForLoadState("networkidle");
    }
    await page.goto("/styleguide.html");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });

  test("375px wide: no horizontal scroll and every route stays reachable", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await mockProgression(page, progressionFixture({ xp: 120, unlocked: ["first-blood"] }));
    for (const route of ["#/home", "#/challenges", "#/challenge?id=fix-path-traversal-01", "#/progress", "#/leaderboard", "#/submission"]) {
      await page.goto(`/${route}`);
      await expect(page.locator("#app")).toHaveAttribute("aria-busy", "false");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(0);
    }
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    await expect(nav.getByRole("link", { name: "Home", exact: true })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Ranking", exact: true })).toBeVisible();
    // Secondary routes move into MORE rather than disappearing.
    await nav.getByText("More", { exact: true }).click();
    await expect(nav.getByRole("link", { name: "Progress", exact: true })).toBeVisible();
    await nav.getByRole("link", { name: "Progress", exact: true }).click();
    await expect(page).toHaveURL(/#\/progress/);
  });
});
