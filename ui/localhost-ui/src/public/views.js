/**
 * View module (phase 2): incremental views extracted from app.js.
 */
(function exposeViews(globalScope) {
  function createViews(deps) {
    const { api, esc, card, challengeFiltersUi } = deps;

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

    async function renderHealth() {
      const data = await api("/api/system/health");
      return `<div class="grid">
    ${card("System Health / Setup Status", `<p>Modo: ${esc(data.mode)}</p><p>localhost-only: ${String(data.localhostOnly)}</p><p>Status geral: ${data.ok ? "OK" : "Com problemas"}</p>`)}
    ${card("Checks", `<ul>${data.checks.map((c) => `<li><strong>${c.ok ? "[OK]" : "[FAIL]"}</strong> ${esc(c.id)} - ${esc(c.detail)}</li>`).join("")}</ul>`)}
  </div>`;
    }

    async function renderProjects() {
      const data = await api("/api/catalog/projects");
      return `<div class="grid">${data.projects
        .map(
          (p) =>
            card(
              p.title,
              `<p><span class="mono">${esc(p.id)}</span></p><p class="muted">${esc(p.description || "")}</p><p>Challenges: ${p.challengeIds.length}</p>`,
            ),
        )
        .join("")}</div>`;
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

    return {
      renderHome,
      renderHealth,
      renderProjects,
      renderChallengeDetails,
      renderLeaderboard,
      renderChallenges,
      renderDashboard,
      renderWorkshop,
    };
  }

  globalScope.appsecViews = { createViews };
})(globalThis);
