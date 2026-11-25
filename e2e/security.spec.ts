import { expect, test } from "@playwright/test";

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
