import { expect, test, type Page } from "@playwright/test";

import { completeSubmitResponse, mockProgression, progressionFixture } from "./progressionFixtures";

const PAYLOAD = '<img src=x onerror="window.__xss=1">';

async function expectNoInjection(page: Page, scope: string) {
  await expect(page.locator(`${scope} img[onerror]`)).toHaveCount(0);
  expect(await page.evaluate(() => (window as Window & { __xss?: number }).__xss)).toBeUndefined();
}

// Error text from the API is untrusted: the UI must show it as text, never as markup.

test("view errors render untrusted HTML as text", async ({ page }) => {
  await page.route("**/api/**", (route) => route.fulfill({
    status: 500, contentType: "application/json", body: JSON.stringify({ error: '<img src=x onerror="window.__xss=1">' }),
  }));
  await page.goto("/#/projects");
  await expect(page.getByRole("alert")).toContainText("<img");
  await expect(page.locator("#app img[onerror]")).toHaveCount(0);
  expect(await page.evaluate(() => (window as Window & { __xss?: number }).__xss)).toBeUndefined();
});

test("submission errors render untrusted HTML as text", async ({ page }) => {
  await page.goto("/#/submission");
  await page.route("**/api/submission/validate", (route) => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ ok: false, errors: ['<img src=x onerror="window.__xss=1">'] }),
  }));
  await page.getByLabel("Bundle path", { exact: true }).fill("/lab/local-evidence.json");
  await page.getByRole("button", { name: "Validate schema" }).click();
  await expect(page.locator("#submissionBanner")).toContainText("<img");
  await expect(page.locator("#submissionBanner img[onerror]")).toHaveCount(0);
  expect(await page.evaluate(() => (window as Window & { __xss?: number }).__xss)).toBeUndefined();
});

// Progression strings (display name, badge name and description) are player- or
// catalog-controlled text; the progress page and home must render them as text.
test("progression strings render as text on the progress page and home", async ({ page }) => {
  await mockProgression(
    page,
    progressionFixture({
      xp: 120,
      unlocked: ["first-blood"],
      displayName: PAYLOAD,
      badgeOverride: { name: PAYLOAD, description: PAYLOAD },
    }),
  );
  await page.goto("/#/progress");
  await expect(page.locator(".badge-tile").first()).toContainText("<img");
  await expect(page.locator("#lvlHead")).toContainText("<img");
  await expectNoInjection(page, "#app");

  await page.goto("/#/home");
  await expect(page.locator(".operator__name")).toContainText("<img");
  await expectNoInjection(page, "#app");
});

// Score codes, reasons and new-badge text come back from the submit route and
// end up on the mission-complete screen.
test("mission-complete strings render as text", async ({ page }) => {
  const body = completeSubmitResponse({ bonusCode: PAYLOAD, bonusReason: PAYLOAD, badgeName: PAYLOAD, badgeDescription: PAYLOAD });
  await page.route("**/api/challenges/*/submit", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }),
  );
  await page.goto("/#/submission?id=fix-path-traversal-01");
  await page.getByLabel("Bundle path", { exact: true }).fill("submissions/e2e.json");
  await page.getByRole("button", { name: /Submit evidence/ }).click();
  await expect(page.getByRole("heading", { name: "Mission complete" })).toBeVisible();
  await expect(page.locator(".score-table").first()).toContainText("<img");
  await expect(page.getByRole("list", { name: "Unlocked" })).toContainText("<img");
  await expectNoInjection(page, "#app");
});

test("submit errors render untrusted HTML as text", async ({ page }) => {
  await page.route("**/api/challenges/*/submit", (route) =>
    route.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify({ error: PAYLOAD }) }),
  );
  await page.goto("/#/submission?id=fix-path-traversal-01");
  await page.getByLabel("Bundle path", { exact: true }).fill("submissions/e2e.json");
  await page.getByRole("button", { name: /Submit evidence/ }).click();
  await expect(page.locator("#submissionBanner")).toContainText("<img");
  await expectNoInjection(page, "#submissionBanner");
});
