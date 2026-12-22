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

  test("GET /api/catalog/challenges filters by the expert difficulty", async ({ request }) => {
    const res = await request.get("/api/catalog/challenges?difficulty=expert");
    const { challenges } = (await res.json()) as { challenges: { difficulty: string }[] };
    expect(challenges.length).toBeGreaterThan(0);
    expect(challenges.every((c) => c.difficulty === "expert")).toBe(true);
  });

  test("home page: main landmark and Home heading", async ({ page }) => {
    await page.goto("/#/home");
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: /AppSec.*CTF Platform/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
  });

  test("hash navigation: Missions → mission board", async ({ page }) => {
    await page.goto("/#/home");
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Missions", exact: true })
      .click();
    await expect(page).toHaveURL(/#\/challenges/);
    await expect(page.getByRole("heading", { level: 2, name: "Mission board" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Catalog filters" })).toBeAttached();
    // Every package in the catalog is a mission now, so the board shows no concept section.
    await expect(page.locator(".mission-card").first()).toBeVisible();
    await expect(page.locator(".concept-card")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Concept cards" })).toHaveCount(0);
  });

  test("mission board: format chips filter the list; with no concept cards the concepts view says so", async ({ page }) => {
    await page.goto("/#/challenges?format=missions");
    await expect(page.locator(".mission-card").first()).toBeVisible();
    await expect(page.locator(".concept-card")).toHaveCount(0);
    await expect(page.locator('.fchip[aria-current="true"]')).toContainText(/Missions/i);
    await expect(page.locator(".fchip", { hasText: /Concept/i })).toHaveCount(0);

    await page.goto("/#/challenges?format=concepts");
    await expect(page.locator(".mission-card")).toHaveCount(0);
    await expect(page.getByText(/every package in the catalog is a mission/i)).toBeVisible();
  });

  test("mission board: search narrows the list by title, id or tag", async ({ page }) => {
    await page.goto("/#/challenges");
    await page.getByRole("searchbox", { name: "Search" }).fill("path-traversal");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/q=path-traversal/);
    await expect(page.locator(".mission-card")).toHaveCount(1);
    await expect(page.locator(".mission-card")).toContainText("fix-path-traversal-01");
  });

  test("briefing: objectives, run panel and a locked write-up before the first pass", async ({ page }) => {
    await page.goto("/#/challenge?id=fix-path-traversal-01");
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("fix-path-traversal-01");
    await expect(page.getByRole("heading", { name: "Briefing" })).toBeVisible();
    await expect(page.locator(".objectives li").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Write-up locked" })).toBeVisible();
    // Severity is a word as well as a colour.
    await expect(page.locator(".chip-row")).toContainText(/Severity high/i);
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

  test("leaderboard: high scores panel with table or empty state", async ({ page }) => {
    await page.goto("/#/leaderboard");
    await expect(page.getByRole("heading", { name: "High scores" })).toBeVisible();
    await expect(page.locator(".hiscore")).toBeVisible();
  });

  test("leaderboard: arcade table renders entries and marks the active operator", async ({ page }) => {
    await page.route("**/api/leaderboard", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          contractVersion: 1,
          generatedAt: "2026-12-09T10:00:00.000Z",
          entries: [
            { profileId: "p-other", displayName: "Other Operator", totalScore: 410, submissionsCount: 3, passedSubmissionsCount: 3, validationSuccessRate: 1,
              completedChallenges: [{ challengeId: "fix-path-traversal-01", bestPoints: 94, bestSubmittedAt: "2026-12-08T10:00:00.000Z" }] },
          ],
        }),
      }),
    );
    await page.goto("/#/leaderboard");
    const table = page.getByRole("table", { name: "Local ranking" });
    await expect(table).toBeVisible();
    await expect(table).toContainText("Other Operator");
    await expect(table).toContainText("0410");
    await expect(table).toContainText("01");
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
