import { test, expect } from "@playwright/test";

test.describe("UI localhost (hash router)", () => {
  test("GET /api/system/health returns expected payload", async ({ request }) => {
    const res = await request.get("/api/system/health");
    expect(res.ok(), await res.text()).toBeTruthy();
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.localhostOnly).toBe(true);
    expect(body.mode).toBe("lab-only-localhost");
    expect(Array.isArray(body.checks)).toBe(true);
  });

  test("home page: main landmark and Home heading", async ({ page }) => {
    await page.goto("/#/home");
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: /AppSec.*CTF Platform/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
  });

  test("hash navigation: Challenges → catalog heading", async ({ page }) => {
    await page.goto("/#/home");
    await page.getByRole("link", { name: "Challenge Catalog" }).click();
    await expect(page).toHaveURL(/#\/challenges/);
    await expect(page.getByRole("heading", { name: "Challenges catalog" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Catalog filters" })).toBeVisible();
  });

  test("navigation: Projects → grid or empty state", async ({ page }) => {
    await page.goto("/#/projects");
    await expect(page.getByRole("heading", { name: "Projects catalog" })).toBeVisible();
    const hasCards = await page.locator(".project-card").count();
    const empty = page.getByText("No projects in the local catalog.");
    if (hasCards === 0) {
      await expect(empty).toBeVisible();
    } else {
      expect(hasCards).toBeGreaterThan(0);
    }
  });

  test("submission: form and result region", async ({ page }) => {
    await page.goto("/#/submission");
    await expect(page.getByRole("heading", { name: "Bundle validation and scoring" })).toBeVisible();
    await expect(page.getByLabel(/Bundle path/i)).toBeVisible();
    await page.getByRole("button", { name: "Validate schema" }).click();
    await expect(page.getByText("Empty path")).toBeVisible();
  });

  test("health: check list", async ({ page }) => {
    await page.goto("/#/health");
    await expect(page.getByRole("heading", { name: "System Health / Setup" })).toBeVisible();
    await expect(page.locator(".check-list")).toBeVisible();
  });

  test("leaderboard: panel with meta or empty", async ({ page }) => {
    await page.goto("/#/leaderboard");
    await expect(page.getByRole("heading", { name: "Local leaderboard" })).toBeVisible();
    await expect(page.locator(".leaderboard")).toBeVisible();
  });

  test("dashboard: view loads (metrics with profile or 401 error without profile)", async ({ page }) => {
    await page.goto("/#/dashboard");
    const okHead = page.getByRole("heading", { name: "Progress dashboard" });
    const errAlert = page.getByRole("alert");
    await expect(okHead.or(errAlert)).toBeVisible({ timeout: 30_000 });
    if (await errAlert.isVisible()) {
      await expect(page.getByText(/No active profile/i)).toBeVisible();
    } else {
      await expect(page.getByRole("heading", { name: "Profile summary" })).toBeVisible();
    }
  });

  test("workshop: view loads (track/sessions with profile or error without profile)", async ({ page }) => {
    await page.goto("/#/workshop");
    const okHead = page.getByRole("heading", { name: "Workshop" });
    const errAlert = page.getByRole("alert");
    await expect(okHead.or(errAlert)).toBeVisible({ timeout: 30_000 });
    if (await errAlert.isVisible()) {
      await expect(page.getByText(/No active profile|Failed to load view/i)).toBeVisible();
    }
  });
});
