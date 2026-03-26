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

async function api(url, options = {}) {
  const token = localStorage.getItem("appsecUiToken");
  const headers = { ...options.headers };
  if (token?.trim()) headers["x-appsec-ui-token"] = token.trim();
  const res = await fetch(url, { ...options, headers });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(payload?.error ?? `${res.status} ${res.statusText}`);
  return payload;
}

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

function parseRoute() {
  const raw = (location.hash || "#/home").slice(2);
  const [name, q = ""] = raw.split("?");
  const params = Object.fromEntries(new URLSearchParams(q).entries());
  return { name: name || "home", params };
}

function viewError(e) {
  return `<section class="card"><h3>Erro</h3><p class="error">${esc(e.message || e)}</p></section>`;
}

async function renderHome() {
  const data = await api("/api/overview");
  const profile = data.activeProfile
    ? `<p><strong>Perfil ativo:</strong> ${esc(data.activeProfile.displayName)} <span class="mono">(${esc(data.activeProfile.profileId)})</span></p>`
    : `<p class="muted">Sem perfil ativo. Defina com CLI: <code>npm run ctf -- profile set "Nome"</code></p>`;
  const progress = data.progress
    ? `<p><strong>Progresso:</strong> iniciados ${data.progress.started}, aprovados ${data.progress.passed}</p>`
    : "";
  const dashboard = data.dashboard
    ? `<p><strong>Score acumulado:</strong> ${data.dashboard.accumulatedScore} | <strong>Taxa de sucesso:</strong> ${(data.dashboard.validationSuccessRate * 100).toFixed(1)}%</p>`
    : "";
  return `<div class="grid">
    ${card("Overview", `<p>Projetos: ${data.projectsCount} | Challenges: ${data.challengesCount} | Entradas leaderboard: ${data.leaderboardEntries}</p>${profile}${progress}${dashboard}`)}
    ${card("Navegação", `<p class="muted">Use as abas para catálogo, detalhes, submissão, dashboard, workshop e health-check.</p>`)}
  </div>`;
}

async function renderProjects() {
  const data = await api("/api/catalog/projects");
  return `<div class="grid">${data.projects
    .map(
      (p) => card(p.title, `<p><span class="mono">${esc(p.id)}</span></p><p class="muted">${esc(p.description || "")}</p><p>Challenges: ${p.challengeIds.length}</p>`),
    )
    .join("")}</div>`;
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

async function renderChallenges(params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => q.append(k, v));
  const data = await api(`/api/catalog/challenges?${q.toString()}`);
  const current = { ...params, tags: (Array.isArray(params.tag) ? params.tag : params.tag ? [params.tag] : []).join(", ") };
  const cards = data.challenges
    .map((c) =>
      card(
        c.title,
        `<p><span class="mono">${esc(c.id)}</span></p>
         <p>${esc(c.projectId)} | ${esc(c.severity)} / ${esc(c.difficulty)} | ${esc(c.status)}</p>
         <p class="muted">${esc(c.technicalTags.join(", "))}</p>
         <p><a href="#/challenge?id=${encodeURIComponent(c.id)}">Abrir detalhes</a></p>`,
      ),
    )
    .join("");
  return `${challengeFiltersUi(current)}<div class="grid">${cards || card("Sem resultados", `<p class="muted">Nenhum challenge encontrado com estes filtros.</p>`)}</div>`;
}

async function renderChallengeDetails(params) {
  const id = params.id || "";
  if (!id) return card("Challenge Details", `<p class="muted">Abra via catálogo ou use #/challenge?id=&lt;challengeId&gt;</p>`);
  const detail = await api(`/api/challenges/${encodeURIComponent(id)}`);
  const c = detail.challenge;
  return `<div class="grid">
    ${card("Metadata", `<p><strong>${esc(c.title)}</strong></p><p class="mono">${esc(c.id)}</p><p>Projeto: ${esc(c.projectId)}</p><p>Categoria: ${esc(c.category)}</p><p>Severidade: ${esc(c.severity)} | Dificuldade: ${esc(c.difficulty)}</p><p>Status: ${esc(c.status)} | Validation: ${esc(c.validationType)}</p><p>Tags: ${esc(c.technicalTags.join(", "))}</p>`)}
    ${card("Learning Objectives", `<ul>${c.learningObjectives.map((o) => `<li>${esc(o)}</li>`).join("") || "<li class='muted'>Sem objetivos</li>"}</ul>`)}
  </div>`;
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

async function renderDashboard() {
  const data = await api("/api/dashboard");
  const d = data.dashboard;
  const cohort = await api("/api/dashboard/cohort").catch(() => null);
  const rows = (obj) => Object.entries(obj).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.attempted}</td><td>${v.passed}</td><td>${v.totalInScope}</td></tr>`).join("");
  const overall = d.overall ? `<p>Overall: ${d.overall.passed}/${d.overall.totalInScope} passed (attempted ${d.overall.attempted})</p>` : "";
  const completed = d.completedChallengesCount !== undefined ? `<p>Completados: ${d.completedChallengesCount}</p>` : "";
  const cohortHtml = cohort
    ? card(
        "Workshop cohort (local)",
        `<p>Cohort size: ${cohort.cohortSize}</p>
         <table><thead><tr><th>Participante</th><th>Total</th><th>Completados</th><th>Success rate</th></tr></thead>
         <tbody>${(cohort.participants || [])
           .map((p) => `<tr><td>${esc(p.displayName)}</td><td>${p.totalScore}</td><td>${p.completedChallengesCount}</td><td>${(p.validationSuccessRate * 100).toFixed(1)}%</td></tr>`)
           .join("")}</tbody></table>`,
      )
    : "";
  return `<div class="grid">
    ${card("Resumo", `<p>Perfil: ${esc(data.profile.displayName)} (${esc(data.profile.profileId)})</p>${overall}${completed}<p>Score acumulado: ${d.accumulatedScore}</p><p>Taxa de sucesso: ${(d.validationSuccessRate * 100).toFixed(1)}%</p>`)}
    ${card("Por Projeto", `<table><thead><tr><th>Projeto</th><th>Tentativas</th><th>Passes</th><th>Scope</th></tr></thead><tbody>${rows(d.byProject)}</tbody></table>`)}
    ${card("Por Severidade", `<table><thead><tr><th>Severidade</th><th>Tentativas</th><th>Passes</th><th>Scope</th></tr></thead><tbody>${rows(d.bySeverity)}</tbody></table>`)}
    ${card("Por Dificuldade", `<table><thead><tr><th>Dificuldade</th><th>Tentativas</th><th>Passes</th><th>Scope</th></tr></thead><tbody>${rows(d.byDifficulty)}</tbody></table>`)}
    ${cohortHtml}
  </div>`;
}

async function renderLeaderboard() {
  const data = await api("/api/leaderboard");
  return card(
    "Leaderboard",
    `<p class="muted">Gerado em: ${esc(data.generatedAt)}</p><div>${(data.entries || [])
      .map(
        (e) =>
          `<p><strong>${esc(e.displayName)}</strong> — total ${e.totalScore} pts · completados ${e.completedChallenges.length} · sucesso ${(e.validationSuccessRate * 100).toFixed(1)}%</p>`,
      )
      .join("") || "<p class='muted'>Sem entradas.</p>"}</div>`,
  );
}

async function renderWorkshop() {
  const data = await api("/api/workshop");
  const status = await api("/api/workshop/status").catch(() => null);
  const header = status
    ? card(
        "Track ativo / seleção",
        `<p>Track: <span class="mono">${esc(status.activeTrack?.trackId || "(nenhum)")}</span> ${status.activeTrack ? `— ${esc(status.activeTrack.title)}` : ""}</p>
         <p class="muted">Desafios selecionados: ${status.selectedChallenges.length}</p>
         <details><summary>Lista de desafios</summary><ul>${status.selectedChallenges
           .map((c) => `<li><span class="mono">${esc(c.id)}</span> — ${esc(c.title)} (${esc(c.severity)}/${esc(c.difficulty)})</li>`)
           .join("")}</ul></details>`,
      )
    : "";

  const exportCard = card(
    "Export",
    `<p class="muted">Escreve um JSON local com track ativo + coorte + leaderboard.</p>
     <label>outPath</label><input id="wsExportPath" placeholder="C:\\temp\\workshop-export.json" />
     <div class="inline-actions" style="margin-top:10px;">
       <button class="primary" id="wsExportBtn">Exportar</button>
     </div>
     <pre id="wsExportOut" class="mono muted"></pre>`,
  );

  const sessionsHtml =
    data.sessions
      .map((s) =>
        card(
          s.challengeId,
          `<p>Step: ${esc(s.currentStep)}</p><p>Tentativas: ${s.attemptCount}</p><p>Atualizado: ${esc(s.updatedAt)}</p><div class="inline-actions"><button data-start="${esc(s.challengeId)}">Start</button><button data-validate="${esc(s.challengeId)}">Validate</button></div>`,
        ),
      )
      .join("") || card("Workshop", "<p class='muted'>Sem sessões ainda.</p>");

  return `<div class="grid">${header}${exportCard}${sessionsHtml}</div>`;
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

async function renderHealth() {
  const data = await api("/api/system/health");
  return `<div class="grid">
    ${card("System Health / Setup Status", `<p>Modo: ${esc(data.mode)}</p><p>localhost-only: ${String(data.localhostOnly)}</p><p>Status geral: ${data.ok ? "OK" : "Com problemas"}</p>`)}
    ${card("Checks", `<ul>${data.checks.map((c) => `<li><strong>${c.ok ? "[OK]" : "[FAIL]"}</strong> ${esc(c.id)} - ${esc(c.detail)}</li>`).join("")}</ul>`)}
  </div>`;
}

async function render() {
  renderTabs();
  const app = $("app");
  app.innerHTML = $("loadingTpl").innerHTML;
  const route = parseRoute();
  try {
    if (route.name === "home") app.innerHTML = await renderHome();
    else if (route.name === "projects") app.innerHTML = await renderProjects();
    else if (route.name === "challenges") app.innerHTML = await renderChallenges(route.params);
    else if (route.name === "challenge") app.innerHTML = await renderChallengeDetails(route.params);
    else if (route.name === "submission") app.innerHTML = submissionForm();
    else if (route.name === "dashboard") app.innerHTML = await renderDashboard();
    else if (route.name === "leaderboard") app.innerHTML = await renderLeaderboard();
    else if (route.name === "workshop") app.innerHTML = await renderWorkshop();
    else if (route.name === "health") app.innerHTML = await renderHealth();
    else app.innerHTML = `<section class="card"><p class="muted">Rota desconhecida.</p></section>`;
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
