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

const severityValues = ["", "low", "medium", "high", "critical"];
const difficultyValues = ["", "easy", "medium", "advanced"];
const statusValues = ["", "draft", "published", "deprecated"];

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

function renderTabs() {
  const nav = $("tabs");
  const active = location.hash || "#/home";
  nav.innerHTML = tabs
    .map((t) => `<a class="tab ${active.startsWith(t.path) ? "active" : ""}" href="${t.path}">${esc(t.label)}</a>`)
    .join("");
}

function card(title, bodyHtml) {
  return `<section class="card"><h3>${esc(title)}</h3>${bodyHtml}</section>`;
}

const router =
  typeof globalThis.appsecRouter?.parseRoute === "function" && typeof globalThis.appsecRouter?.isKnownRoute === "function"
    ? globalThis.appsecRouter
    : {
        parseRoute: () => ({ name: "home", params: {} }),
        isKnownRoute: (name) => name === "home",
      };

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

function viewError(e) {
  return `<section class="card"><h3>Erro</h3><p class="error">${esc(e.message || e)}</p></section>`;
}

function challengeFiltersUi(current) {
  return `<section class="card">
    <h3>Filtros</h3>
    <div class="filters">
      <div><label>Project</label><input id="fProject" value="${esc(current.project || "")}" /></div>
      <div><label>Challenge</label><input id="fChallenge" value="${esc(current.challenge || "")}" /></div>
      <div><label>Severity</label><select id="fSeverity">${severityValues.map((v) => `<option ${v === (current.severity || "") ? "selected" : ""} value="${v}">${v || "-"}</option>`).join("")}</select></div>
      <div><label>Difficulty</label><select id="fDifficulty">${difficultyValues.map((v) => `<option ${v === (current.difficulty || "") ? "selected" : ""} value="${v}">${v || "-"}</option>`).join("")}</select></div>
      <div><label>Status</label><select id="fStatus">${statusValues.map((v) => `<option ${v === (current.status || "") ? "selected" : ""} value="${v}">${v || "-"}</option>`).join("")}</select></div>
      <div><label>Technical tags (csv)</label><input id="fTags" value="${esc(current.tags || "")}" /></div>
    </div>
    <div class="inline-actions">
      <button class="primary" id="applyFilters">Aplicar filtros</button>
      <button id="clearFilters">Limpar</button>
    </div>
  </section>`;
}

function wireChallengeFilters() {
  $("applyFilters").onclick = () => {
    const q = new URLSearchParams();
    const add = (k, v) => v && q.append(k, v);
    add("project", $("fProject").value.trim());
    add("challenge", $("fChallenge").value.trim());
    add("severity", $("fSeverity").value);
    add("difficulty", $("fDifficulty").value);
    add("status", $("fStatus").value);
    const tags = $("fTags").value.split(",").map((s) => s.trim()).filter(Boolean);
    tags.forEach((t) => q.append("tag", t));
    location.hash = `#/challenges?${q.toString()}`;
  };
  $("clearFilters").onclick = () => {
    location.hash = "#/challenges";
  };
}

function submissionForm() {
  return `<section class="card">
    <h3>Submission Validation Result</h3>
    <p class="muted">Informe caminho local de um evidence bundle JSON.</p>
    <label>Bundle path</label>
    <input id="bundlePath" placeholder="C:\\caminho\\evidence.json" />
    <div class="inline-actions" style="margin-top:10px;">
      <button class="primary" id="btnBundleValidate">Validar schema</button>
      <button id="btnBundleScore">Calcular score</button>
    </div>
    <pre id="bundleResult" class="mono muted"></pre>
  </section>`;
}

function wireSubmission() {
  const run = async (path, endpoint) => {
    const out = $("bundleResult");
    out.textContent = "A processar...";
    try {
      const data = await api(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bundlePath: path }),
      });
      out.textContent = JSON.stringify(data, null, 2);
    } catch (e) {
      out.textContent = String(e.message || e);
      out.className = "mono error";
    }
  };
  $("btnBundleValidate").onclick = () => run($("bundlePath").value.trim(), "/api/submission/validate");
  $("btnBundleScore").onclick = () => run($("bundlePath").value.trim(), "/api/submission/score");
}


function wireWorkshopActions() {
  document.querySelectorAll("[data-start]").forEach((b) => {
    b.onclick = async () => {
      const id = b.getAttribute("data-start");
      await api(`/api/workshop/${encodeURIComponent(id)}/start`, { method: "POST" });
      render();
    };
  });
  document.querySelectorAll("[data-validate]").forEach((b) => {
    b.onclick = async () => {
      const id = b.getAttribute("data-validate");
      await api(`/api/workshop/${encodeURIComponent(id)}/validate`, { method: "POST" });
      render();
    };
  });

  const btn = document.getElementById("wsExportBtn");
  if (btn) {
    btn.onclick = async () => {
      const out = document.getElementById("wsExportOut");
      out.textContent = "A exportar...";
      try {
        const outPath = document.getElementById("wsExportPath").value.trim();
        const r = await api("/api/workshop/export", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ outPath }),
        });
        out.textContent = JSON.stringify(r, null, 2);
      } catch (e) {
        out.textContent = String(e.message || e);
        out.className = "mono error";
      }
    };
  }
}

async function render() {
  renderTabs();
  const app = $("app");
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
    if (route.name === "workshop") wireWorkshopActions();
  } catch (e) {
    app.innerHTML = viewError(e);
  }
}

window.addEventListener("hashchange", render);
if (!location.hash) location.hash = "#/home";
render();
