import { test, expect } from "@playwright/test";

test.describe("UI localhost (hash router)", () => {
  test("GET /api/system/health devolve payload esperado", async ({ request }) => {
    const res = await request.get("/api/system/health");
    expect(res.ok(), await res.text()).toBeTruthy();
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.localhostOnly).toBe(true);
    expect(body.mode).toBe("lab-only-localhost");
    expect(Array.isArray(body.checks)).toBe(true);
  });

  test("página inicial: landmark main e cabeçalho Início", async ({ page }) => {
    await page.goto("/#/home");
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: /AppSec.*CTF Platform/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Início" })).toBeVisible();
  });

  test("navegação por hash: Challenges → cabeçalho do catálogo", async ({ page }) => {
    await page.goto("/#/home");
    await page.getByRole("link", { name: "Challenge Catalog" }).click();
    await expect(page).toHaveURL(/#\/challenges/);
    await expect(page.getByRole("heading", { name: "Catálogo de desafios" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Filtros do catálogo" })).toBeVisible();
  });

  test("navegação: Projects → grelha ou estado vazio", async ({ page }) => {
    await page.goto("/#/projects");
    await expect(page.getByRole("heading", { name: "Catálogo de projetos" })).toBeVisible();
    const hasCards = await page.locator(".project-card").count();
    const empty = page.getByText("Nenhum projeto no catálogo local.");
    if (hasCards === 0) {
      await expect(empty).toBeVisible();
    } else {
      expect(hasCards).toBeGreaterThan(0);
    }
  });

  test("submissão: formulário e região de resultado", async ({ page }) => {
    await page.goto("/#/submission");
    await expect(page.getByRole("heading", { name: "Validação e scoring de bundle" })).toBeVisible();
    await expect(page.getByLabel(/Caminho do bundle/i)).toBeVisible();
    await page.getByRole("button", { name: "Validar schema" }).click();
    await expect(page.getByText("Caminho vazio")).toBeVisible();
  });

  test("health: lista de checks", async ({ page }) => {
    await page.goto("/#/health");
    await expect(page.getByRole("heading", { name: "System Health / Setup" })).toBeVisible();
    await expect(page.locator(".check-list")).toBeVisible();
  });

  test("leaderboard: painel com meta ou vazio", async ({ page }) => {
    await page.goto("/#/leaderboard");
    await expect(page.getByRole("heading", { name: "Leaderboard local" })).toBeVisible();
    await expect(page.locator(".leaderboard")).toBeVisible();
  });

  test("dashboard: vista carrega (métricas com perfil ou erro 401 sem perfil)", async ({ page }) => {
    await page.goto("/#/dashboard");
    const okHead = page.getByRole("heading", { name: "Dashboard de progresso" });
    const errAlert = page.getByRole("alert");
    await expect(okHead.or(errAlert)).toBeVisible({ timeout: 30_000 });
    if (await errAlert.isVisible()) {
      await expect(page.getByText(/Nenhum perfil ativo/i)).toBeVisible();
    } else {
      await expect(page.getByRole("heading", { name: "Resumo do perfil" })).toBeVisible();
    }
  });

  test("workshop: vista carrega (track/sessões com perfil ou erro sem perfil)", async ({ page }) => {
    await page.goto("/#/workshop");
    const okHead = page.getByRole("heading", { name: "Workshop" });
    const errAlert = page.getByRole("alert");
    await expect(okHead.or(errAlert)).toBeVisible({ timeout: 30_000 });
    if (await errAlert.isVisible()) {
      await expect(page.getByText(/Nenhum perfil ativo|Erro ao carregar vista/i)).toBeVisible();
    }
  });
});
