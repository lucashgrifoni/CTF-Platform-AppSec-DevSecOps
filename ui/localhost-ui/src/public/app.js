const DOC_TITLE_BASE = "AppSec & DevSecOps CTF — Local UI";

const ROUTE_DOC_TITLE = {
  home: "Início",
  projects: "Catálogo de projetos",
  challenges: "Catálogo de desafios",
  challenge: "Detalhe do desafio",
  submission: "Validação de submissão",
  dashboard: "Dashboard de progresso",
  leaderboard: "Leaderboard local",
  workshop: "Workshop",
  health: "Estado do sistema",
};

const tabs = [
  { path: "#/home", label: "Home / Overview" },
  { path: "#/projects", label: "Projects Catalog" },
  { path: "#/challenges", label: "Challenge Catalog" },
  { path: "#/challenge", label: "Challenge Details" },
  { path: "#/submission", label: "Submission Validation Result" },
  { path: "#/dashboard", label: "Progress Dashboard" },
  { path: "#/leaderboard", label: "Local Leaderboard" },
  { path: "#/workshop", label: "Workshop Overview" },
  { path: "#/health", label: "System Health / Setup Status" },
];

function $(id) {
  return document.getElementById(id);
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const api =
  typeof globalThis.appsecApi === "function"
    ? globalThis.appsecApi
    : async () => {
        throw new Error("API client não inicializado.");
      };

function currentHashPath() {
  return (location.hash || "#/home").split("?")[0] || "#/home";
}

function renderTabs() {
  const nav = $("tabs");
  const pathOnly = currentHashPath();
  nav.setAttribute("aria-label", "Navegação principal");
  nav.innerHTML = tabs
    .map((t) => {
      const current = pathOnly === t.path;
      const aria = current ? ' aria-current="page"' : "";
      return `<a class="tab ${current ? "active" : ""}" href="${t.path}"${aria}>${esc(t.label)}</a>`;
    })
    .join("");
}

/**
 * @param {string} title
 * @param {string} bodyHtml HTML já escapado ou estático produzido pelo renderizador
 * @param {{ className?: string, titleTag?: "h2"|"h3", sectionAttrs?: string }=} options
 */
function card(title, bodyHtml, options = {}) {
  const { className = "", titleTag = "h3", sectionAttrs = "" } = options;
  const safeTag = titleTag === "h2" ? "h2" : "h3";
  const cls = className.trim() ? `card ${className.trim()}` : "card";
  return `<section class="${cls}"${sectionAttrs}><${safeTag} class="card__title">${esc(title)}</${safeTag}><div class="card__body">${bodyHtml}</div></section>`;
}

const router =
  typeof globalThis.appsecRouter?.parseRoute === "function" && typeof globalThis.appsecRouter?.isKnownRoute === "function"
    ? globalThis.appsecRouter
    : {
        parseRoute: () => ({ name: "home", params: {} }),
        isKnownRoute: (name) => name === "home",
      };

const formWiring =
  typeof globalThis.appsecFormWiring?.createFormWiring === "function"
    ? globalThis.appsecFormWiring.createFormWiring({ $, esc, api })
    : {
        challengeFiltersUi: () => '<section class="card"><p class="muted">Filtros não inicializados.</p></section>',
        wireChallengeFilters: () => {},
        submissionForm: () => '<section class="card"><p class="muted">Submissão não inicializada.</p></section>',
        wireSubmission: () => {},
      };

const { challengeFiltersUi, wireChallengeFilters, submissionForm, wireSubmission } = formWiring;

const viewsFactory =
  typeof globalThis.appsecViews?.createViews === "function"
    ? globalThis.appsecViews.createViews
    : () => ({
        renderHome: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
        renderHealth: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
        renderProjects: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
        renderChallengeDetails: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
        renderLeaderboard: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
        renderChallenges: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
        renderDashboard: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
        renderWorkshop: async () => `<section class="card"><p class="muted">Views não inicializadas.</p></section>`,
      });

const views = viewsFactory({ api, esc, card, challengeFiltersUi });

const workshopWiring =
  typeof globalThis.appsecWorkshopWiring?.createWorkshopWiring === "function"
    ? globalThis.appsecWorkshopWiring.createWorkshopWiring({
        api,
        afterMutation: () => {
          void render();
        },
      })
    : { wireWorkshopActions: () => {} };

function viewError(e) {
  return `<section class="card card--emphasis" role="alert"><h3 class="card__title">Erro ao carregar vista</h3><div class="card__body"><p class="error">${esc(e.message || e)}</p><p class="muted" style="margin-top:8px;">Verifique o estado do laboratório em <a class="link-inline" href="#/health">System Health</a> e tente novamente.</p></div></section>`;
}

function setDocumentTitleForRoute(routeName, isKnown) {
  if (!isKnown) {
    document.title = `Rota desconhecida · ${DOC_TITLE_BASE}`;
    return;
  }
  const part = ROUTE_DOC_TITLE[routeName] || routeName;
  document.title = `${part} · ${DOC_TITLE_BASE}`;
}

async function render() {
  renderTabs();
  const app = $("app");
  app.setAttribute("aria-busy", "true");
  app.innerHTML = $("loadingTpl").innerHTML;
  const route = router.parseRoute();
  try {
    if (route.name === "home") app.innerHTML = await views.renderHome();
    else if (route.name === "projects") app.innerHTML = await views.renderProjects();
    else if (route.name === "challenges") app.innerHTML = await views.renderChallenges(route.params);
    else if (route.name === "challenge") app.innerHTML = await views.renderChallengeDetails(route.params);
    else if (route.name === "submission") app.innerHTML = submissionForm();
    else if (route.name === "dashboard") app.innerHTML = await views.renderDashboard();
    else if (route.name === "leaderboard") app.innerHTML = await views.renderLeaderboard();
    else if (route.name === "workshop") app.innerHTML = await views.renderWorkshop();
    else if (route.name === "health") app.innerHTML = await views.renderHealth();
    else if (!router.isKnownRoute(route.name)) app.innerHTML = `<section class="card"><p class="muted">Rota desconhecida.</p></section>`;
    if (route.name === "challenges") wireChallengeFilters();
    if (route.name === "submission") wireSubmission();
    if (route.name === "workshop") workshopWiring.wireWorkshopActions();
    setDocumentTitleForRoute(route.name, router.isKnownRoute(route.name));
  } catch (e) {
    app.innerHTML = viewError(e);
    document.title = `Erro · ${DOC_TITLE_BASE}`;
  } finally {
    app.setAttribute("aria-busy", "false");
  }
}

document.querySelector(".skip-link")?.addEventListener("click", () => {
  requestAnimationFrame(() => {
    const el = $("app");
    if (el) el.focus({ preventScroll: false });
  });
});

globalThis.addEventListener("hashchange", render);
if (!location.hash) location.hash = "#/home";
render();
