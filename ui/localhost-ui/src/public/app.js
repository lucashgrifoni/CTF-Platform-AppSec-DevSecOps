const DOC_TITLE_BASE = "AppSec & DevSecOps CTF — Local UI";

const ROUTE_DOC_TITLE = {
  home: "Home",
  projects: "Projects catalog",
  challenges: "Mission board",
  challenge: "Briefing",
  submission: "Submit evidence",
  progress: "Progress",
  complete: "Submission result",
  dashboard: "Progress dashboard",
  leaderboard: "High scores",
  workshop: "Workshop",
  health: "System status",
};

/*
 * Navigation. `primary` tabs stay on the mobile bottom bar; the others move
 * into its MORE menu, so every route stays reachable at every width.
 * `routes` lists the route names a tab is current for.
 */
const tabs = [
  { path: "#/home", label: "Home", primary: true, routes: ["home"] },
  { path: "#/challenges", label: "Missions", primary: true, routes: ["challenges", "projects"] },
  { path: "#/challenge", label: "Briefing", routes: ["challenge"] },
  { path: "#/submission", label: "Submit", routes: ["submission", "complete"] },
  { path: "#/progress", label: "Progress", routes: ["progress", "dashboard"] },
  { path: "#/leaderboard", label: "Ranking", primary: true, routes: ["leaderboard"] },
  { path: "#/workshop", label: "Workshop", routes: ["workshop"] },
  { path: "#/health", label: "System", primary: true, routes: ["health"] },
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
        throw new Error("API client not initialized.");
      };

const router =
  typeof globalThis.appsecRouter?.parseRoute === "function" && typeof globalThis.appsecRouter?.isKnownRoute === "function"
    ? globalThis.appsecRouter
    : {
        parseRoute: () => ({ name: "home", params: {} }),
        isKnownRoute: (name) => name === "home",
      };

function renderTabs() {
  const nav = $("tabs");
  const current = router.parseRoute().name;
  nav.setAttribute("aria-label", "Main navigation");
  const link = (t, extraClass = "") => {
    const on = t.routes.includes(current);
    const aria = on ? ' aria-current="page"' : "";
    return `<a class="tab${on ? " active" : ""}${extraClass}" href="${t.path}"${aria}>${esc(t.label)}</a>`;
  };
  const inline = tabs.map((t) => link(t, t.primary ? "" : " tab--secondary")).join("");
  const more = tabs.filter((t) => !t.primary).map((t) => link(t)).join("");
  nav.innerHTML = `${inline}<details class="tabs__more"><summary class="tab">More</summary><div class="tabs__more-panel">${more}</div></details>`;
}

/**
 * @param {string} title
 * @param {string} bodyHtml HTML pre-escaped or static produced by the renderer
 * @param {{ className?: string, titleTag?: "h2"|"h3", sectionAttrs?: string }=} options
 */
function card(title, bodyHtml, options = {}) {
  const { className = "", titleTag = "h3", sectionAttrs = "" } = options;
  const safeTag = titleTag === "h2" ? "h2" : "h3";
  const cls = className.trim() ? `card ${className.trim()}` : "card";
  return `<section class="${cls}"${sectionAttrs}><${safeTag} class="card__title">${esc(title)}</${safeTag}><div class="card__body">${bodyHtml}</div></section>`;
}

const pixel = globalThis.appsecPixel;

// Set once the progression views exist; the submit wiring hands results to it.
let rememberSubmission = () => {};

const formWiring =
  typeof globalThis.appsecFormWiring?.createFormWiring === "function"
    ? globalThis.appsecFormWiring.createFormWiring({
        $,
        esc,
        api,
        onSubmitted: (id, payload) => rememberSubmission(id, payload),
        afterMutation: () => {
          void render();
        },
      })
    : {
        challengeFiltersUi: () => '<section class="card"><p class="muted">Filters not initialized.</p></section>',
        wireChallengeFilters: () => {},
        wireChallengeActions: () => {},
        submissionForm: () => '<section class="card"><p class="muted">Submission not initialized.</p></section>',
        wireSubmission: () => {},
      };

const { challengeFiltersUi, wireChallengeFilters, wireChallengeActions, submissionForm, wireSubmission } = formWiring;

const notReady = async () => `<section class="card"><p class="muted">Views not initialized.</p></section>`;

const views =
  typeof globalThis.appsecViews?.createViews === "function" && pixel
    ? globalThis.appsecViews.createViews({ api, esc, card, challengeFiltersUi, pixel })
    : {
        renderHome: notReady,
        renderHealth: notReady,
        renderProjects: notReady,
        renderChallengeDetails: notReady,
        renderLeaderboard: notReady,
        renderChallenges: notReady,
        renderDashboard: notReady,
        renderWorkshop: notReady,
        helpers: null,
      };

const progressionViews =
  typeof globalThis.appsecProgressionViews?.createProgressionViews === "function" && views.helpers
    ? globalThis.appsecProgressionViews.createProgressionViews({ api, esc, pixel, helpers: views.helpers })
    : { renderProgress: notReady, renderComplete: notReady, rememberSubmission: () => {} };

rememberSubmission = progressionViews.rememberSubmission;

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
  return `<section class="card card--emphasis" role="alert"><h3 class="card__title">Failed to load view</h3><div class="card__body"><p class="error">${esc(e.message || e)}</p><p class="muted" style="margin-top:8px;">Check the lab status at <a class="link-inline" href="#/health">System Health</a> and try again.</p></div></section>`;
}

function setDocumentTitleForRoute(routeName, isKnown) {
  if (!isKnown) {
    document.title = `Unknown route · ${DOC_TITLE_BASE}`;
    return;
  }
  const part = ROUTE_DOC_TITLE[routeName] || routeName;
  document.title = `${part} · ${DOC_TITLE_BASE}`;
}

// Each navigation gets a number; a view that finishes loading after the user has already moved
// on is discarded, so a slow page can never overwrite the page the user asked for next.
let renderSeq = 0;

async function viewHtml(route) {
  if (route.name === "home") return views.renderHome();
  if (route.name === "projects") return views.renderProjects();
  if (route.name === "challenges") return views.renderChallenges(route.params);
  if (route.name === "challenge") return views.renderChallengeDetails(route.params);
  if (route.name === "submission") return submissionForm(route.params);
  if (route.name === "progress") return progressionViews.renderProgress(route.params);
  if (route.name === "complete") return progressionViews.renderComplete(route.params);
  if (route.name === "dashboard") return views.renderDashboard();
  if (route.name === "leaderboard") return views.renderLeaderboard();
  if (route.name === "workshop") return views.renderWorkshop();
  if (route.name === "health") return views.renderHealth();
  if (!router.isKnownRoute(route.name)) return `<section class="card"><p class="muted">Unknown route.</p></section>`;
  return null;
}

async function render() {
  const seq = ++renderSeq;
  renderTabs();
  const app = $("app");
  app.setAttribute("aria-busy", "true");
  app.innerHTML = $("loadingTpl").innerHTML;
  const route = router.parseRoute();
  try {
    const html = await viewHtml(route);
    if (seq !== renderSeq) return;
    if (html !== null) app.innerHTML = html;
    if (route.name === "challenges") wireChallengeFilters();
    if (route.name === "challenge") wireChallengeActions();
    if (route.name === "submission") wireSubmission();
    if (route.name === "workshop") workshopWiring.wireWorkshopActions();
    setDocumentTitleForRoute(route.name, router.isKnownRoute(route.name));
  } catch (e) {
    if (seq !== renderSeq) return;
    app.innerHTML = viewError(e);
    document.title = `Error · ${DOC_TITLE_BASE}`;
  } finally {
    if (seq === renderSeq) app.setAttribute("aria-busy", "false");
  }
}

/**
 * Header status: host, version and whether the doctor checks pass. Written
 * with textContent - the version string comes from the API.
 */
async function renderHeaderStatus() {
  const flag = $("brandFlag");
  if (flag && pixel) flag.innerHTML = pixel.icon("flag");
  const sub = $("brandSub");
  const status = $("sysStatus");
  try {
    const health = await api("/api/system/health");
    if (sub) sub.textContent = `${location.host} · local lab only · v${String(health.version ?? "")}`;
    if (status) {
      status.textContent = health.ok ? "System online" : "System check failed";
      status.className = `sys-status ${health.ok ? "sys-status--ok" : "sys-status--fail"}`;
    }
  } catch {
    if (sub) sub.textContent = `${location.host} · local lab only`;
    if (status) {
      status.textContent = "System unreachable";
      status.className = "sys-status sys-status--fail";
    }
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
void renderHeaderStatus();
