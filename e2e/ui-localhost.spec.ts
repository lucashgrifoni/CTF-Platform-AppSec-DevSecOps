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
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Challenge Catalog", exact: true })
      .click();
    await expect(page).toHaveURL(/#\/challenges/);
    await expect(page.getByRole("heading", { name: "Challenge catalog" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Catalog filters" })).toBeVisible();
  });

  test("navigation: Projects → grid renders the seeded catalog", async ({ page }) => {
    await page.goto("/#/projects");
    await expect(page.getByRole("heading", { name: "Project catalog" })).toBeVisible();
    // global-setup bootstraps the official catalog, so the grid is never empty.
    await expect(page.locator(".project-card").first()).toBeVisible();
    expect(await page.locator(".project-card").count()).toBeGreaterThan(0);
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

  // The seeded profile from global-setup makes these deterministic. Previously
  // they branched on whether the developer's machine had an active profile,
  // which meant a green run proved nothing in particular.
  test("dashboard: renders profile metrics for the seeded profile", async ({ page }) => {
    await page.goto("/#/dashboard");
    await expect(page.getByRole("heading", { name: "Progress dashboard" })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Profile summary" })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(0);
  });

  test("workshop: renders the workshop view for the seeded profile", async ({ page }) => {
    await page.goto("/#/workshop");
    // level 2 disambiguates the view title from the "Workshop" card title.
    await expect(page.getByRole("heading", { level: 2, name: "Workshop" })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("alert")).toHaveCount(0);
  });

  test("API: mutating route is reachable and validates its body", async ({ request }) => {
    // Contract check on the error path: a POST without the required field must
    // be rejected with 400 and a JSON error, not a stack trace.
    const res = await request.post("/api/submission/validate", { data: {} });
    expect(res.status()).toBe(400);
    const body = (await res.json()) as { error?: string };
    expect(typeof body.error).toBe("string");
    expect(body.error).not.toMatch(/at Object\.|at async /);
  });

  test("API: unknown /api route returns structured 404", async ({ request }) => {
    const res = await request.get("/api/definitely-not-a-route");
    expect(res.status()).toBe(404);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toMatch(/not found/i);
  });

  test("security: a rebound Host header is rejected", async ({ request }) => {
    // DNS rebinding produces a request that reaches 127.0.0.1 but carries the
    // attacker's name in Host and no cross-origin Origin header, so neither the
    // loopback bind nor the CORS allowlist would stop it.
    const res = await request.get("/api/system/health", { headers: { Host: "attacker.example.com" } });
    expect(res.status()).toBe(403);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toMatch(/localhost/i);
  });

  test("security: responses do not advertise the server framework", async ({ request }) => {
    const res = await request.get("/api/system/health");
    expect(res.headers()["x-powered-by"]).toBeUndefined();
  });

  test("security: bundlePath outside the state directory is refused", async ({ request }) => {
    // Previously this returned the JSON parse error, which embeds the first
    // characters of the file — a read oracle for anything the process can open.
    // A drive-letter path is absolute only on Windows. On Linux "C:\Windows\win.ini" is a
    // file name with backslashes in it, which lives inside the state directory and is
    // correctly accepted, so that probe only means something on Windows.
    const probes = [
      "/etc/passwd",
      "../../../../package.json",
      ...(process.platform === "win32" ? ["C:\\Windows\\win.ini"] : []),
    ];
    for (const bundlePath of probes) {
      const res = await request.post("/api/submission/validate", { data: { bundlePath } });
      expect(res.status(), `probe ${bundlePath}`).toBe(400);
      const body = (await res.json()) as { error?: string };
      expect(body.error).toMatch(/state directory/i);
      // Nothing from the target file may appear in the response.
      expect(JSON.stringify(body)).not.toMatch(/root:|\[fonts\]|"name":/);
    }
  });
});
