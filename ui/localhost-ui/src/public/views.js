/**
 * View module: per-route views (static HTML + escaped data).
 */
(function exposeViews(globalScope) {
  function createViews(deps) {
    const { api, esc, card, challengeFiltersUi } = deps;

    function badge(label, variant) {
      const v = variant && String(variant).match(/^[a-z-]+$/) ? variant : "neutral";
      return `<span class="badge badge--${v}">${esc(label)}</span>`;
    }

    function severityBadge(sev) {
      const s = String(sev || "").toLowerCase();
      if (s === "critical") return badge(s, "danger");
      if (s === "high") return badge(s, "warn");
      if (s === "medium") return badge(s, "earth");
      if (s === "low") return badge(s, "accent");
      return badge(sev || "-", "rose");
    }

    function statusBadge(st) {
      const s = String(st || "").toLowerCase();
      if (s === "published") return badge(s, "ok");
      if (s === "draft") return badge(s, "warn");
      if (s === "deprecated") return badge(s, "danger");
      return badge(st || "-", "neutral");
    }

    function pageHead(title, lead) {
      return `<header class="page-head"><h2>${esc(title)}</h2><p class="page-head__lead">${esc(lead)}</p></header>`;
    }

    async function renderHome() {
      const data = await api("/api/overview");
      const profile = data.activeProfile
        ? `<div class="alert alert--info"><p class="alert__title">Active profile</p><p><strong>${esc(data.activeProfile.displayName)}</strong> <span class="mono">(${esc(data.activeProfile.profileId)})</span></p></div>`
        : `<div class="alert alert--warning"><p class="alert__title">No active profile</p><p>Set one with the CLI: <span class="mono">npm run ctf -- profile set "Name"</span>. Without a profile, dashboard and workshop are limited.</p></div>`;

      const metrics = `<div class="metrics" role="group" aria-label="Catalog summary">
  <div class="metric"><div class="metric__label">Projects</div><div class="metric__value">${esc(String(data.projectsCount))}</div></div>
  <div class="metric"><div class="metric__label">Challenges</div><div class="metric__value">${esc(String(data.challengesCount))}</div></div>
  <div class="metric"><div class="metric__label">Leaderboard</div><div class="metric__value">${esc(String(data.leaderboardEntries))}</div><div class="metric__hint">local entries</div></div>
</div>`;

      const progress =
        data.progress &&
        `<div class="metrics" role="group" aria-label="Profile progress">
  <div class="metric"><div class="metric__label">Progress (profile)</div><div class="metric__value">${esc(String(data.progress.passed))}<span class="muted" style="font-size:1rem;font-weight:500"> / ${esc(String(data.progress.started))}</span></div><div class="metric__hint">passed · started</div></div>
</div>`;

      const dashSnippet =
        data.dashboard &&
        `<div class="metrics" role="group" aria-label="Profile indicators">
  <div class="metric"><div class="metric__label">Accumulated score</div><div class="metric__value">${esc(String(data.dashboard.accumulatedScore))}</div></div>
  <div class="metric"><div class="metric__label">Success rate</div><div class="metric__value">${esc((data.dashboard.validationSuccessRate * 100).toFixed(1))}<span class="muted" style="font-size:1rem;font-weight:500">%</span></div></div>
</div>`;

      const quick = `<div class="quick-actions" role="navigation" aria-label="Shortcuts">
  <a class="tab" href="#/projects">Project catalog</a>
  <a class="tab" href="#/challenges">Challenge catalog</a>
  <a class="tab" href="#/submission">Bundle validation</a>
  <a class="tab" href="#/dashboard">Dashboard</a>
  <a class="tab" href="#/workshop">Workshop</a>
  <a class="tab" href="#/health">Health / Setup</a>
</div>`;

      return `${pageHead("Home", "Local lab overview: catalog, progress and operational shortcuts.")}
<div class="grid grid--stack">
  ${card("Environment status", `${profile}${metrics}${progress || ""}${dashSnippet || ""}${quick}`, { className: "card--emphasis" })}
  ${card("Operation", `<p class="muted">This UI is a thin panel over the same services as the CLI. Use the top tabs to navigate; POST mutations may require a local token (<span class="mono">APPSEC_CTF_UI_TOKEN</span> + <span class="mono">localStorage.appsecUiToken</span>).</p>`, { className: "card--muted" })}
</div>`;
    }

    async function renderHealth() {
      const data = await api("/api/system/health");
      const overall = data.ok
        ? `<div class="alert alert--success" role="status"><p class="alert__title">System operational</p><p>Mode <span class="mono">${esc(data.mode)}</span> · localhost-only: ${String(data.localhostOnly)}</p></div>`
        : `<div class="alert alert--danger" role="alert"><p class="alert__title">Attention</p><p>One or more checks failed. Fix them before relying on validations or scoring.</p></div>`;

      const profileLine = data.activeProfile
        ? `<p><strong>Profile (doctor):</strong> ${esc(data.activeProfile.displayName)} <span class="mono">(${esc(data.activeProfile.profileId)})</span></p>`
        : `<p class="muted">No active profile per doctor (aligned with the local state).</p>`;

      const checks = (data.checks || [])
        .map((c) => {
          const ok = Boolean(c.ok);
          return `<li class="check-item check-item--${ok ? "ok" : "fail"}" role="listitem">
  <span class="check-item__icon" aria-hidden="true">${ok ? "OK" : "X"}</span>
  <div class="check-item__body">
    <div class="check-item__id">${esc(c.id)}</div>
    <p class="check-item__detail">${esc(c.detail)}</p>
  </div>
</li>`;
        })
        .join("");

      return `${pageHead("System Health / Setup", "Local lab diagnostic: profile, doctor and readiness checks.")}
<div class="grid grid--stack">
  ${card("Summary", `${overall}${profileLine}`, { className: "card--emphasis" })}
  ${card("Checks", `<ul class="check-list" role="list">${checks}</ul>`, { titleTag: "h3" })}
</div>`;
    }

    function projectGlyph(p) {
      const title = String(p.title || "").trim();
      const words = title.split(/\s+/).filter(Boolean);
      let g = "";
      if (words.length >= 2) {
        g = (words[0][0] + words[words.length - 1][0]).toUpperCase();
      } else if (title.length >= 2) {
        g = title.slice(0, 2).toUpperCase();
      } else {
        g = String(p.id || "PR").slice(0, 2).toUpperCase();
      }
      return g.slice(0, 2);
    }

    function projectCard(p) {
      const glyph = esc(projectGlyph(p));
      const label = esc(p.title);
      const chCount = esc(String(Array.isArray(p.challengeIds) ? p.challengeIds.length : 0));
      return `<section class="card project-card">
  <div class="project-card__header">
    <div class="project-card__logo-shell" role="img" aria-label="Visual identity of project ${label}">
      <span class="project-card__glyph">${glyph}</span>
    </div>
    <h3 class="project-card__title">${label}</h3>
  </div>
  <p class="mono">${esc(p.id)}</p>
  <p class="muted">${esc(p.description || "")}</p>
  <div class="project-card__meta">
    ${badge(`${chCount} challenges`, "accent")}
  </div>
</section>`;
    }

    async function renderProjects() {
      const data = await api("/api/catalog/projects");
      const body =
        data.projects && data.projects.length
          ? `<div class="grid grid--projects">${data.projects.map((p) => projectCard(p)).join("")}</div>`
          : `<div class="alert alert--info" role="status"><p class="alert__title">Empty</p><p>No projects in the local catalog.</p></div>`;
      return `${pageHead("Project catalog", "AppSec / DevSecOps training packs and their challenges.")}${body}`;
    }

    async function renderChallengeDetails(params) {
      const id = params.id || "";
      if (!id) {
        return `${pageHead("Challenge detail", "Select a challenge from the catalog.")}${card("No identifier", `<p class="muted">Open via the catalog or use <span class="mono">#/challenge?id=&lt;challengeId&gt;</span>.</p>`)}`;
      }
      const detail = await api(`/api/challenges/${encodeURIComponent(id)}`);
      const c = detail.challenge;
      const badges = `<div class="challenge-card__badges" aria-label="Classification">${severityBadge(c.severity)} ${badge(String(c.difficulty || ""), "earth")} ${statusBadge(c.status)} ${badge(String(c.category || ""), "rose")}</div>`;

      const metaCard = card(
        "Context",
        `${badges}
<p><strong>${esc(c.title)}</strong></p>
<p><span class="muted">ID</span> <span class="mono">${esc(c.id)}</span></p>
<p><span class="muted">Project</span> <span class="mono">${esc(c.projectId)}</span></p>
<p><span class="muted">Validation</span> ${esc(c.validationType)} · <span class="muted">Tags</span> ${esc((c.technicalTags || []).join(", "))}</p>`,
        { className: "card--emphasis" },
      );

      const objectivesFixed = card(
        "Learning objectives",
        `<ul class="detail-list">${(c.learningObjectives || []).map((o) => `<li>${esc(o)}</li>`).join("") || "<li class='muted'>No objectives listed.</li>"}</ul>`,
      );

      const cta = `<div class="challenge-card__actions"><a class="btn-link" href="#/submission">Validate evidence bundle</a> <a class="link-inline" href="#/challenges">Back to catalog</a></div>`;

      return `${pageHead(c.title, "Metadata, objectives and actions for this challenge in the local lab.")}
<div class="grid grid--challenge-detail">
  ${metaCard}
  ${objectivesFixed}
</div>
${card("Submission / evidence", `<p class="muted">In the lab, validation operates over a local JSON bundle. Use the <strong>Submission</strong> tab or the button below.</p>${cta}`, { className: "card--muted" })}`;
    }

    async function renderLeaderboard() {
      const data = await api("/api/leaderboard");
      const entries = data.entries || [];
      const rows = entries
        .map((e, idx) => {
          const rank = idx + 1;
          const top = rank <= 3 ? " leaderboard__row--top" : "";
          return `<li class="leaderboard__row${top}">
  <div class="leaderboard__rank" aria-label="Position ${rank}">#${rank}</div>
  <div class="leaderboard__name">${esc(e.displayName)}</div>
  <div class="metric__hint leaderboard__stats" style="margin:0;text-align:inherit">${esc(String(e.totalScore))} pts · ${esc(String(e.completedChallenges.length))} completed · success ${esc((e.validationSuccessRate * 100).toFixed(1))}%</div>
</li>`;
        })
        .join("");

      const panel =
        entries.length === 0
          ? `<div class="leaderboard__empty muted">No entries in the local leaderboard.</div>`
          : `<ol class="leaderboard__list" aria-label="Local ranking">${rows}</ol>`;

      return `${pageHead("Local leaderboard", "Read-model of ranking and aggregated progress (same contract documented for the API).")}
<section class="leaderboard card card--flush">
  <div class="leaderboard__meta"><span class="muted">Generated at</span> <span class="mono">${esc(data.generatedAt)}</span></div>
  ${panel}
</section>`;
    }

    async function renderChallenges(params) {
      const q = new URLSearchParams();
      // `tag` is repeatable (docs/UI_GUIDE.md). Appending the array itself let
      // URLSearchParams stringify it, so two tags went out as the single value
      // "appsec,devsecops" — which matches no challenge, and the filter that should have
      // widened the result set silently emptied it. Append one entry per value.
      Object.entries(params).forEach(([k, v]) => {
        if (Array.isArray(v)) v.forEach((item) => q.append(k, item));
        else if (v !== undefined && v !== null) q.append(k, v);
      });
      const data = await api(`/api/catalog/challenges?${q.toString()}`);
      const current = { ...params, tags: (Array.isArray(params.tag) ? params.tag : params.tag ? [params.tag] : []).join(", ") };
      const cards = data.challenges
        .map((c) =>
          card(
            c.title,
            `<p class="mono">${esc(c.id)}</p>
         <div class="challenge-card__badges">${severityBadge(c.severity)} ${badge(String(c.difficulty || ""), "earth")} ${statusBadge(c.status)}</div>
         <p><span class="muted">${esc(c.projectId)}</span></p>
         <p class="muted">${esc((c.technicalTags || []).join(", "))}</p>
         <div class="challenge-card__actions"><a class="btn-link" href="#/challenge?id=${encodeURIComponent(c.id)}">Open details</a></div>`,
            { className: "challenge-card" },
          ),
        )
        .join("");
      const body =
        cards || card("No results", `<p class="muted">No challenge found with these filters.</p>`, { className: "card--muted" });
      return `${pageHead("Challenge catalog", "Filter by project, severity, difficulty, status and technical tags.")}${challengeFiltersUi(current)}<div class="grid">${body}</div>`;
    }

    async function renderDashboard() {
      const data = await api("/api/dashboard");
      const d = data.dashboard;
      const cohort = await api("/api/dashboard/cohort").catch(() => null);
      const rows = (obj) =>
        Object.entries(obj || {})
          .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(String(v.attempted))}</td><td>${esc(String(v.passed))}</td><td>${esc(String(v.totalInScope))}</td></tr>`)
          .join("");
      const overall = d.overall
        ? `<div class="metrics" role="group" aria-label="Overall summary">
  <div class="metric"><div class="metric__label">Passed / scope</div><div class="metric__value">${esc(String(d.overall.passed))}<span class="muted">/${esc(String(d.overall.totalInScope))}</span></div></div>
  <div class="metric"><div class="metric__label">Attempts</div><div class="metric__value">${esc(String(d.overall.attempted))}</div></div>
</div>`
        : "";
      const completed = d.completedChallengesCount !== undefined ? `<p><strong>Completed challenges:</strong> ${esc(String(d.completedChallengesCount))}</p>` : "";

      const topMetrics = `<div class="metrics" role="group" aria-label="Dashboard indicators">
  <div class="metric"><div class="metric__label">Accumulated score</div><div class="metric__value">${esc(String(d.accumulatedScore))}</div></div>
  <div class="metric"><div class="metric__label">Success rate</div><div class="metric__value">${esc((d.validationSuccessRate * 100).toFixed(1))}<span class="muted" style="font-size:1rem">%</span></div></div>
</div>`;

      const cohortHtml = cohort
        ? card(
            "Workshop cohort (local)",
            `<p><strong>Cohort size:</strong> ${esc(String(cohort.cohortSize))}</p>
         <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Participant</th><th>Total</th><th>Completed</th><th>Success rate</th></tr></thead>
         <tbody>${(cohort.participants || [])
           .map(
             (p) =>
               `<tr><td>${esc(p.displayName)}</td><td>${esc(String(p.totalScore))}</td><td>${esc(String(p.completedChallengesCount))}</td><td>${esc((p.validationSuccessRate * 100).toFixed(1))}%</td></tr>`,
           )
           .join("")}</tbody></table></div>`,
          )
        : "";

      return `${pageHead("Progress dashboard", "Metrics by project, severity and difficulty for the active profile.")}
<div class="grid grid--stack">
  ${card("Profile summary", `<p><strong>${esc(data.profile.displayName)}</strong> <span class="mono">(${esc(data.profile.profileId)})</span></p>${overall}${completed}${topMetrics}`, { className: "card--emphasis" })}
  ${card(
    "By project",
    `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Project</th><th>Attempts</th><th>Passes</th><th>Scope</th></tr></thead><tbody>${rows(d.byProject)}</tbody></table></div>`,
  )}
  ${card(
    "By severity",
    `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Severity</th><th>Attempts</th><th>Passes</th><th>Scope</th></tr></thead><tbody>${rows(d.bySeverity)}</tbody></table></div>`,
  )}
  ${card(
    "By difficulty",
    `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Difficulty</th><th>Attempts</th><th>Passes</th><th>Scope</th></tr></thead><tbody>${rows(d.byDifficulty)}</tbody></table></div>`,
  )}
  ${cohortHtml}
</div>`;
    }

    async function renderWorkshop() {
      const data = await api("/api/workshop");
      const status = await api("/api/workshop/status").catch(() => null);
      const header = status
        ? card(
            "Active track / selection",
            `<p><span class="muted">Track</span> <span class="mono">${esc(status.activeTrack?.trackId || "(none)")}</span> ${status.activeTrack ? `- ${esc(status.activeTrack.title)}` : ""}</p>
         <p class="muted">Selected challenges: ${esc(String(status.selectedChallenges.length))}</p>
         <details class="workshop-details"><summary>Challenge list</summary><ul class="detail-list">${status.selectedChallenges
           .map((c) => `<li><span class="mono">${esc(c.id)}</span> - ${esc(c.title)} (${esc(c.severity)}/${esc(c.difficulty)})</li>`)
           .join("")}</ul></details>`,
            { className: "card--emphasis" },
          )
        : "";

      const exportCard = card(
        "Export",
        `<p class="muted">Writes a local JSON with the active track, cohort and leaderboard.</p>
     <label class="field-label" for="wsExportPath">Output path (outPath)</label>
     <!-- The server confines the export to <stateDir>/exports, so a placeholder pointing
          anywhere else (it used to suggest C:\temp\...) only teaches a path that is refused. -->
     <input id="wsExportPath" name="wsExportPath" type="text" autocomplete="off" placeholder="workshop-export.json" />
     <p class="muted">Relative names land in the lab state directory's <span class="mono">exports/</span> folder.</p>
     <div class="inline-actions" style="margin-top:var(--space-3)">
       <button type="button" class="primary" id="wsExportBtn">Export</button>
     </div>
     <pre id="wsExportOut" class="mono muted code-block" aria-live="polite"></pre>`,
      );

      const sessionsHtml =
        data.sessions
          .map((s) =>
            card(
              `Session · ${esc(s.challengeId)}`,
              `<p><span class="muted">Step</span> ${esc(s.currentStep)}</p><p><span class="muted">Attempts</span> ${esc(String(s.attemptCount))}</p><p class="muted">Updated: ${esc(s.updatedAt)}</p>
         <div class="inline-actions" style="margin-top:var(--space-3)">
           <button type="button" class="primary" data-start="${esc(s.challengeId)}">Start</button>
           <button type="button" class="secondary" data-validate="${esc(s.challengeId)}">Validate</button>
         </div>`,
            ),
          )
          .join("") || card("Workshop", "<p class='muted'>No sessions yet. Start challenges from this view once a profile is active.</p>", { className: "card--muted" });

      return `${pageHead("Workshop", "Local session orchestration: controlled start, validate and export.")}
<div class="grid grid--stack">${header}${exportCard}${sessionsHtml}</div>`;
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
