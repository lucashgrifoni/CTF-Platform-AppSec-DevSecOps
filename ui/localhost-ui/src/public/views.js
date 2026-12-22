/**
 * View module: per-route views (static HTML + escaped data).
 *
 * Every value that comes from the API goes through `esc` (or is a number that
 * is formatted locally before being escaped). Class names derived from data
 * are whitelisted (`sevKey`, `badge`), never interpolated raw.
 */
(function exposeViews(globalScope) {
  function createViews(deps) {
    const { api, esc, card, challengeFiltersUi, pixel } = deps;
    const { icon, pad, sevKey, difficulty, xpBar, levelLabel, xpText } = pixel;

    function badge(label, variant) {
      const v = variant && String(variant).match(/^[a-z-]+$/) ? variant : "neutral";
      return `<span class="badge badge--${v}">${esc(label)}</span>`;
    }

    /** Solid severity chip: colour plus the word, never colour alone. */
    function severityChip(sev, prefix = "") {
      const k = sevKey(sev);
      return `<span class="chip chip--${k}">${esc(prefix)}${esc(String(sev || "info"))}</span>`;
    }

    function pageHead(title, lead, { center = false } = {}) {
      return `<header class="page-head${center ? " page-head--center" : ""}"><h2>${esc(title)}</h2>${lead ? `<p class="page-head__lead">${esc(lead)}</p>` : ""}</header>`;
    }

    /* ---------------------------------------------------------------------- */
    /* Shared data helpers                                                    */
    /* ---------------------------------------------------------------------- */

    const PLAYABLE = new Set(["mission", "operation"]);
    const isPlayable = (c) => PLAYABLE.has(String(c?.format || ""));

    /** "S-01" from the project's position in the catalog. */
    function sectorIndex(projects) {
      const map = new Map();
      (projects || []).forEach((p, i) => map.set(p.id, `S-${pad(i + 1, 2)}`));
      return map;
    }

    /** First word of a project title, for the compact "S-01 · WEB" label. */
    function sectorShort(project) {
      const first = String(project?.title || "").trim().split(/\s+/)[0] || "";
      return first.toUpperCase();
    }

    /** Progress rows by challenge id; null when there is no active profile. */
    async function loadProgress() {
      try {
        const data = await api("/api/progress");
        const map = new Map();
        (data.progress || []).forEach((row) => map.set(row.challengeId, row));
        return { profile: data.profile, rows: data.progress || [], byId: map };
      } catch {
        return null;
      }
    }

    /** "cleared" | "progress" | "new", from the stored progress row. */
    function missionState(row) {
      if (!row) return "new";
      if (row.lastValidation?.finalDecision === "pass") return "cleared";
      return "progress";
    }

    function stateWord(state) {
      if (state === "cleared") return `<span class="word-ok">Cleared</span>`;
      if (state === "progress") return `<span class="word-warn">In progress</span>`;
      return `<span class="muted">New</span>`;
    }

    function stateChip(state) {
      if (state === "cleared") return `<span class="chip chip--pass">${icon("check")} Cleared</span>`;
      if (state === "progress") return `<span class="chip chip--progress">&#9654; In progress</span>`;
      return `<span class="chip chip--info">New</span>`;
    }

    const validatedAt = (row) => String(row?.lastValidation?.executedAt || row?.updatedAt || "");

    /** Most recent progress row that has a validation, or undefined. */
    function lastValidated(rows) {
      return (rows || [])
        .filter((r) => r.lastValidation)
        .sort((a, b) => validatedAt(b).localeCompare(validatedAt(a)))[0];
    }

    /** Most recently touched row that is not cleared yet. */
    function lastInProgress(rows) {
      return (rows || [])
        .filter((r) => missionState(r) === "progress")
        .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))[0];
    }

    const PHASES = [
      ["structural", "structural"],
      ["challengeSpecific", "challenge"],
      ["policy", "policy"],
      ["executableTest", "lab-test"],
    ];

    function phaseWord(status) {
      const s = String(status || "").toLowerCase();
      if (s === "passed") return `<span class="word-ok">OK</span>`;
      if (s === "failed") return `<span class="word-fail">FAIL</span>`;
      return `<span class="muted">SKIP</span>`;
    }

    /** Terminal lines for one validation result: phases, then the verdict. */
    function validationLines(v) {
      const lines = PHASES.map(([key, label]) => {
        const dots = ".".repeat(Math.max(3, 13 - label.length));
        return `<li>[${esc(label)}] <span class="muted">${dots}</span> ${phaseWord(v?.[key]?.phaseStatus)}</li>`;
      });
      const pass = v?.finalDecision === "pass";
      lines.push(
        `<li>${pass ? `<span class="word-ok">&#10003; PASS</span>` : `<span class="word-fail">&#10007; FAIL</span>`} <span class="muted">· ${esc(String(v?.executedAt || "").replace("T", " ").slice(0, 16))}</span></li>`,
      );
      return lines.join("");
    }

    function terminal(title, linesHtml, { label } = {}) {
      return `<section class="term" aria-label="${esc(label || title)}">
  <p class="term__bar"><span>${esc(title)}</span><span class="term__dots" aria-hidden="true"><span></span><span></span><span></span></span></p>
  <ul class="term__body">${linesHtml}</ul>
</section>`;
    }

    const prompt = (cmd) => `<li><span class="term__prompt">$</span> ${esc(cmd)}</li>`;
    const cursorLine = `<li><span class="term__prompt">$</span> <span class="cursor" aria-hidden="true"></span></li>`;

    /* ---------------------------------------------------------------------- */
    /* Home                                                                   */
    /* ---------------------------------------------------------------------- */

    async function renderHome() {
      const [overviewR, progressionR, progress, catalogR, healthR] = await Promise.all([
        api("/api/overview").then((v) => ({ ok: true, v }), (e) => ({ ok: false, e })),
        api("/api/progression").then((v) => ({ ok: true, v }), (e) => ({ ok: false, e })),
        loadProgress(),
        api("/api/catalog/challenges").then((v) => ({ ok: true, v }), (e) => ({ ok: false, e })),
        api("/api/system/health").then((v) => ({ ok: true, v }), (e) => ({ ok: false, e })),
      ]);
      if (!overviewR.ok) throw overviewR.e;
      const data = overviewR.v;
      const catalog = catalogR.ok ? catalogR.v : { projects: [], challenges: [] };
      const challenges = catalog.challenges || [];
      const byId = new Map(challenges.map((c) => [c.id, c]));
      const titleOf = (id) => byId.get(id)?.title || id;
      const rows = progress?.rows || [];
      const missions = challenges.filter(isPlayable);
      const nextNew = missions.find((c) => !progress?.byId.has(c.id));
      const inProgress = lastInProgress(rows);
      const recent = lastValidated(rows);

      /* --- operator profile --- */
      let profileCard;
      if (!data.activeProfile) {
        profileCard = `<section class="panel panel--focus" aria-labelledby="opTitle">
  <h3 class="panel__title" id="opTitle">Operator profile</h3>
  <p class="operator__name">No active profile</p>
  <p class="operator__lead">Create one with the CLI: <span class="mono">npm run ctf -- profile set "Name"</span>. Without a profile, progress, ranking and the workshop are limited.</p>
  <div class="actions-row"><a class="btn-outline" href="#/challenges">Browse missions</a></div>
</section>`;
      } else {
        const prog = progressionR.ok ? progressionR.v : null;
        const name = prog?.displayName || data.activeProfile.displayName;
        const levelBlock = prog
          ? `${xpBar(esc, { label: "XP to next rank", valueText: xpText(prog.xp, prog.level), fromRatio: prog.level?.progressToNext ?? 0, toRatio: prog.level?.progressToNext ?? 0 })}`
          : `<p class="muted">Progression unavailable: ${esc(progressionR.e?.message || "no data")}</p>`;
        const levelChip = prog ? ` <span class="chip chip--amber">${esc(levelLabel(prog.level))}</span>` : "";
        let lead;
        if (recent) {
          const passed = recent.lastValidation.finalDecision === "pass";
          lead = `Last mission: <strong>${esc(titleOf(recent.challengeId))}</strong> ${passed ? "passed" : "failed"} validation.`;
        } else {
          lead = "No validation yet. Pick a mission, fix the code and validate it.";
        }
        const openCount = rows.filter((r) => missionState(r) === "progress").length;
        if (openCount) lead += ` ${openCount === 1 ? "One mission is" : `${openCount} missions are`} in progress.`;
        const target = inProgress?.challengeId || nextNew?.id;
        const continueBtn = target
          ? `<a class="btn-link" href="#/challenge?id=${esc(encodeURIComponent(target))}">&#9654; ${inProgress ? "Continue mission" : "Start a mission"}</a>`
          : "";
        profileCard = `<section class="panel panel--focus" aria-labelledby="opTitle">
  <h3 class="panel__title" id="opTitle">Operator profile</h3>
  <p class="operator__name"><span>${esc(name)}</span>${levelChip}</p>
  ${levelBlock}
  <p class="operator__lead">${lead}</p>
  <div class="actions-row">${continueBtn}<a class="btn-outline" href="#/challenges">Browse missions</a></div>
</section>`;
      }

      /* --- terminal: last validation --- */
      let termLines;
      if (recent) {
        termLines = `${prompt(`ctf challenge validate ${recent.challengeId}`)}${validationLines(recent.lastValidation)}${cursorLine}`;
      } else {
        const hintId = inProgress?.challengeId || nextNew?.id;
        termLines = `${hintId ? prompt(`ctf challenge start ${hintId}`) : ""}<li class="muted">no validation recorded yet</li>${cursorLine}`;
      }
      const term = terminal("~/appsec-ctf - ctf-cli", termLines, { label: "Last validation" });

      /* --- stat tiles --- */
      const dash = data.dashboard;
      const prog = progressionR.ok ? progressionR.v : null;
      const missionsTotal = prog?.missions?.total ?? missions.length;
      const clearedCount =
        prog?.missions?.cleared ?? missions.filter((c) => missionState(progress?.byId.get(c.id)) === "cleared").length;
      const started = data.progress?.started ?? 0;
      const passedCount = data.progress?.passed ?? 0;
      const tile = (label, value, hint) => `<section class="panel" aria-label="${esc(label)}">
  <h3 class="panel__title">${esc(label)}</h3>
  <p class="num stat__value">${esc(value)}</p>
  <p class="stat__hint">${esc(hint)}</p>
</section>`;
      const tiles = `<div class="grid grid--stats">
  ${tile("Score", dash ? pad(dash.accumulatedScore) : "----", dash ? "best points per challenge" : "no active profile")}
  ${tile("Cleared", `${clearedCount}/${missionsTotal}`, "playable missions")}
  ${tile("In progress", pad(Math.max(0, started - passedCount), 2), inProgress ? inProgress.challengeId : "none open")}
  ${tile("Hit rate", dash ? `${Math.round((dash.validationSuccessRate || 0) * 100)}%` : "--", `${passedCount} passed of ${started} started`)}
</div>`;

      /* --- sectors --- */
      const projects = catalog.projects || [];
      const codes = sectorIndex(projects);
      const playableTotal = missions.length;
      const conceptTotal = challenges.filter((c) => c.format === "concept").length;
      const sectors = projects
        .map((p) => {
          const playable = challenges.filter((c) => c.projectId === p.id && isPlayable(c)).length;
          const state = playable
            ? `<span class="word-ok">&#9632; ${esc(String(playable))} playable</span>`
            : `<span class="word-locked">Concepts only</span>`;
          return `<a class="panel sector" href="#/challenges?project=${esc(encodeURIComponent(p.id))}">
  <span class="sector__code">${esc(codes.get(p.id) || "")}</span>
  <span class="sector__title">${esc(p.title)}</span>
  <span class="sector__state">${state}</span>
</a>`;
        })
        .join("");

      /* --- doctor --- */
      const checks = healthR.ok ? healthR.v.checks || [] : [];
      const doctor = healthR.ok
        ? checks
            .map(
              (c) =>
                `<li>${esc(String(c.id).toUpperCase())} ${c.ok ? `<span class="word-ok">[OK]</span>` : `<span class="word-fail">[FAIL]</span>`}</li>`,
            )
            .join("")
        : `<li class="word-fail">health check unavailable</li>`;

      return `<h2 class="sr-only">Home</h2>
<div class="grid grid--two">
  ${profileCard}
  ${term}
</div>
<div style="margin-top:var(--space-8)">${tiles}</div>
<div class="section-head"><h3>Sectors</h3><p>${esc(String(projects.length))} projects · ${esc(String(playableTotal))} playable${conceptTotal > 0 ? ` · ${esc(String(conceptTotal))} concept cards` : ""}</p></div>
<div class="sectors">${sectors}</div>
<section aria-label="Doctor checks"><ul class="doctor"><li class="doctor__label" aria-hidden="true">DOCTOR&gt;</li>${doctor}</ul></section>`;
    }

    /* ---------------------------------------------------------------------- */
    /* System health                                                          */
    /* ---------------------------------------------------------------------- */

    async function renderHealth() {
      const data = await api("/api/system/health");
      const overall = data.ok
        ? `<div class="alert alert--success" role="status"><p class="alert__title">System operational</p><p>Mode <span class="mono">${esc(data.mode)}</span> · localhost-only: ${esc(String(data.localhostOnly))}</p></div>`
        : `<div class="alert alert--danger" role="alert"><p class="alert__title">Attention</p><p>One or more checks failed. Fix them before relying on validations or scoring.</p></div>`;

      const profileLine = data.activeProfile
        ? `<p><strong>Profile (doctor):</strong> ${esc(data.activeProfile.displayName)} <span class="mono">(${esc(data.activeProfile.profileId)})</span></p>`
        : `<p class="muted">No active profile per doctor (aligned with the local state).</p>`;

      const checks = (data.checks || [])
        .map((c) => {
          const ok = Boolean(c.ok);
          return `<li class="check-item check-item--${ok ? "ok" : "fail"}" role="listitem">
  <span class="check-item__icon">${ok ? "[OK]" : "[FAIL]"}</span>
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

    /* ---------------------------------------------------------------------- */
    /* Projects                                                               */
    /* ---------------------------------------------------------------------- */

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
  <p class="mono muted">${esc(p.id)}</p>
  <p>${esc(p.description || "")}</p>
  <div class="project-card__meta">
    ${badge(`${chCount} challenges`, "accent")}
    <a class="link-inline" href="#/challenges?project=${esc(encodeURIComponent(p.id))}">Open missions</a>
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

    /* ---------------------------------------------------------------------- */
    /* Mission board (catalog)                                                */
    /* ---------------------------------------------------------------------- */

    // Difficulty, severity and mission status are applied here, on the full list, so every
    // chip can show how many missions it would leave.
    const API_FILTER_KEYS = new Set(["project", "challenge", "status", "tag"]);
    const DIFFICULTIES = ["easy", "medium", "advanced", "expert"];
    const SEVERITIES = ["critical", "high", "medium", "low"];
    const STATES = ["new", "progress", "cleared"];

    function missionCard(c, codes, projectsById, state) {
      const k = sevKey(c.severity);
      const code = codes.get(c.projectId) || "";
      const short = sectorShort(projectsById.get(c.projectId));
      const kind = c.format === "operation" ? " · Operation" : "";
      return `<a class="panel mission-card mission-card--${k}" href="#/challenge?id=${esc(encodeURIComponent(c.id))}">
  <div class="mission-card__top"><span>${esc(code)} ${esc(short)}${esc(kind)}</span>${state ? stateWord(state) : ""}</div>
  <h4 class="mission-card__title">${esc(c.title)}</h4>
  <p class="mission-card__id">${esc(c.id)}</p>
  <div class="mission-card__foot"><span class="sev sev--${k}">${esc(String(c.severity || "info"))}</span>${difficulty(esc, c.difficulty, { showWord: false })}</div>
</a>`;
    }

    function conceptCard(c, codes) {
      return `<a class="panel concept-card" href="#/challenge?id=${esc(encodeURIComponent(c.id))}">
  <p class="concept-card__code">${esc(codes.get(c.projectId) || "")} · Concept · 0 pts</p>
  <h4 class="concept-card__title">${esc(c.title)}</h4>
</a>`;
    }

    async function renderChallenges(params) {
      const q = new URLSearchParams();
      // `tag` is repeatable (docs/UI_GUIDE.md). Appending the array itself let
      // URLSearchParams stringify it, so two tags went out as the single value
      // "appsec,devsecops" — which matches no challenge, and the filter that should have
      // widened the result set silently emptied it. Append one entry per value.
      // Only the keys the API understands are forwarded; search and format are
      // applied here, on the returned list.
      Object.entries(params).forEach(([k, v]) => {
        if (!API_FILTER_KEYS.has(k)) return;
        if (Array.isArray(v)) v.forEach((item) => q.append(k, item));
        else if (v !== undefined && v !== null) q.append(k, v);
      });
      const [data, progress] = await Promise.all([api(`/api/catalog/challenges?${q.toString()}`), loadProgress()]);

      const search = String(params.q || "").trim().toLowerCase();
      const format = ["missions", "concepts"].includes(params.format) ? params.format : "all";
      const matches = (c) =>
        !search ||
        [c.title, c.id, c.projectId, ...(c.technicalTags || [])].some((s) => String(s || "").toLowerCase().includes(search));
      const projects = data.projects || [];
      // Sector order (the projects list keeps the catalog order), then id.
      const sectorRank = new Map(projects.map((p, i) => [p.id, i]));
      const bySector = (a, b) => (sectorRank.get(a.projectId) ?? 99) - (sectorRank.get(b.projectId) ?? 99) || a.id.localeCompare(b.id);
      const searched = (data.challenges || []).filter(matches).sort(bySector);
      const pick = (value, allowed) => (allowed.includes(value) ? value : "");
      const chosen = {
        difficulty: pick(params.difficulty, DIFFICULTIES),
        severity: pick(params.severity, SEVERITIES),
        state: progress ? pick(params.state, STATES) : "",
      };
      const stateOf = (c) => missionState(progress?.byId.get(c.id));
      const facetOk = {
        difficulty: (c) => !chosen.difficulty || c.difficulty === chosen.difficulty,
        severity: (c) => !chosen.severity || c.severity === chosen.severity,
        state: (c) => !chosen.state || (isPlayable(c) && stateOf(c) === chosen.state),
      };
      /** Passes every chosen facet except `skip`, so a row's counts follow the other rows. */
      const passes = (c, skip) => Object.entries(facetOk).every(([key, ok]) => key === skip || ok(c));
      const countBy = (key, values, valueOf) => {
        const counts = Object.fromEntries(values.map((v) => [v, 0]));
        searched.filter((c) => isPlayable(c) && passes(c, key)).forEach((c) => {
          const v = valueOf(c);
          if (v in counts) counts[v] += 1;
        });
        return counts;
      };
      const facets = {
        difficulty: countBy("difficulty", DIFFICULTIES, (c) => c.difficulty),
        severity: countBy("severity", SEVERITIES, (c) => c.severity),
        state: progress ? countBy("state", STATES, stateOf) : null,
      };
      const listed = searched.filter((c) => passes(c));
      const missions = listed.filter(isPlayable);
      const concepts = listed.filter((c) => c.format === "concept");

      const codes = sectorIndex(projects);
      const projectsById = new Map(projects.map((p) => [p.id, p]));

      const current = {
        ...params,
        ...chosen,
        facets,
        tags: (Array.isArray(params.tag) ? params.tag : params.tag ? [params.tag] : []).join(", "),
        format,
        counts: { missions: missions.length, concepts: concepts.length, all: missions.length + concepts.length },
      };

      let body = "";
      if (format !== "concepts") {
        const cards = missions
          .map((c) => missionCard(c, codes, projectsById, progress ? missionState(progress.byId.get(c.id)) : ""))
          .join("");
        body += `<section aria-labelledby="missionsHead">
  <div class="section-head"><h3 id="missionsHead">Missions</h3><p>Lab test · write-up · points</p></div>
  ${cards ? `<div class="grid">${cards}</div>` : `<p class="muted">No mission matches these filters.</p>`}
</section>`;
      }
      // The concept section appears only when there are concept cards, or when it was asked for.
      if (format === "concepts" || (format === "all" && concepts.length > 0)) {
        const FIRST = 8;
        const head = concepts.slice(0, FIRST).map((c) => conceptCard(c, codes)).join("");
        const rest = concepts.slice(FIRST).map((c) => conceptCard(c, codes)).join("");
        body += `<section aria-labelledby="conceptsHead">
  <div class="section-head"><h3 id="conceptsHead">Concept cards</h3><p>Study only · 0 pts · ${esc(String(concepts.length))} cards</p></div>
  ${head ? `<div class="grid grid--dense">${head}</div>` : `<p class="muted">${concepts.length === 0 && !search ? "No concept cards left: every package in the catalog is a mission." : "No concept card matches these filters."}</p>`}
  ${
    rest
      ? `<div id="conceptMore" class="grid grid--dense" style="margin-top:calc(var(--space-4) + 2 * var(--px))" hidden>${rest}</div>
  <div class="concept-more"><button type="button" class="secondary" id="conceptMoreBtn" aria-expanded="false" aria-controls="conceptMore">Show ${esc(String(concepts.length - FIRST))} more concept cards</button></div>`
      : ""
  }
</section>`;
      }

      const lead = concepts.length > 0
        ? "Missions ship vulnerable code, a lab test and a write-up. Concept cards explain a topic and award no points until they become missions."
        : "Missions ship vulnerable code, a lab test and a write-up.";
      return `${pageHead("Mission board", lead)}${challengeFiltersUi(current)}${body}`;
    }

    /* ---------------------------------------------------------------------- */
    /* Challenge detail                                                       */
    /* ---------------------------------------------------------------------- */

    async function renderChallengeDetails(params) {
      const id = params.id || "";
      if (!id) {
        return `${pageHead("Briefing", "Select a mission from the mission board.")}${card("No mission selected", `<p class="muted">Open one from the <a class="link-inline" href="#/challenges">mission board</a>, or use <span class="mono">#/challenge?id=&lt;challengeId&gt;</span>.</p>`)}`;
      }
      const [detail, progress, catalogR, boardR] = await Promise.all([
        api(`/api/challenges/${encodeURIComponent(id)}`),
        loadProgress(),
        api("/api/catalog/projects").then((v) => v, () => null),
        api("/api/leaderboard").then((v) => v, () => null),
      ]);
      const c = detail.challenge;
      const project = detail.project;
      const codes = sectorIndex(catalogR?.projects || []);
      const code = codes.get(c.projectId) || "";
      const row = progress?.byId.get(c.id);
      const state = progress ? missionState(row) : "new";
      const concept = c.format === "concept";

      const formatChip = concept
        ? `<span class="chip chip--concept">Concept · 0 pts</span>`
        : `<span class="chip chip--info">${esc(c.format === "operation" ? "Operation" : "Mission")}</span>`;
      const chips = `<div class="chip-row" aria-label="Classification">
  ${severityChip(c.severity, "Severity ")}
  <span class="chip chip--info">${difficulty(esc, c.difficulty)}</span>
  ${formatChip}
  ${c.labTargetProjectId ? `<span class="chip chip--info">Lab test</span>` : ""}
  ${progress ? stateChip(state) : ""}
</div>`;

      const objectives = (c.learningObjectives || []).map((o) => `<li>${esc(o)}</li>`).join("");
      const briefing = `<section class="panel panel--focus" aria-labelledby="briefHead">
  <h3 class="panel__title" id="briefHead">Briefing</h3>
  ${project?.description ? `<p>${esc(project.description)}</p>` : ""}
  <p class="muted">Category ${esc(c.category || "-")} · validation ${esc(c.validationType || "-")}${(c.technicalTags || []).length ? ` · tags ${esc(c.technicalTags.join(", "))}` : ""}</p>
  <h4 class="kicker" style="margin-top:var(--space-5)">Objectives</h4>
  ${objectives ? `<ul class="objectives">${objectives}</ul>` : `<p class="muted">No objectives listed.</p>`}
</section>`;

      const enc = esc(encodeURIComponent(c.id));
      const actions = concept
        ? `<section class="panel" aria-labelledby="actHead">
  <h3 class="panel__title" id="actHead">Study card</h3>
  <p>Concept cards are study material: no lab test, no write-up gate and 0 points.</p>
  <div class="actions-row"><a class="btn-outline" href="#/challenges">Back to mission board</a></div>
</section>`
        : `<section class="panel" aria-labelledby="actHead">
  <h3 class="panel__title" id="actHead">Actions</h3>
  <p class="muted">${row ? "Your workspace is ready. Fix the code, validate, then submit your evidence bundle." : "Start the mission to create your local workspace."}</p>
  ${row?.workspacePath ? `<p>Edit the files in this folder:</p>
  <pre class="mono code-block" id="workspacePath">${esc(row.workspacePath)}</pre>` : ""}
  <div class="actions-row">
    ${row ? `<button type="button" class="primary" data-challenge-action="validate" data-challenge-id="${esc(c.id)}">&#9654; Validate my fix</button>` : `<button type="button" class="primary" data-challenge-action="start" data-challenge-id="${esc(c.id)}">&#9654; Start mission</button>`}
    <a class="btn-outline" href="#/submission?id=${enc}">Submit evidence</a>
  </div>
  <div id="challengeActionResult" class="submission-result__banner" role="status" aria-live="polite" style="margin-top:var(--space-4)"></div>
</section>`;

      const v = row?.lastValidation;
      const feedback = (v?.feedback || [])
        .slice(0, 12)
        .map((f) => `<li><span class="${f.severity === "low" ? "muted" : "word-warn"}">-</span> ${esc(f.message)}</li>`)
        .join("");
      const lastRun = concept
        ? ""
        : terminal(
            v ? `Last run · ${String(v.executedAt || "").replace("T", " ").slice(0, 16)}` : "Last run",
            v
              ? `${prompt(`ctf challenge validate ${c.id}`)}${validationLines(v)}${feedback}`
              : `<li class="muted">No run recorded yet for this mission.</li>${cursorLine}`,
            { label: "Last validation run" },
          );

      // Best points for the active profile, from the local leaderboard.
      const mine = (boardR?.entries || []).find((e) => e.profileId === progress?.profile?.profileId);
      const best = (mine?.completedChallenges || []).find((x) => x.challengeId === c.id);
      const run = concept
        ? ""
        : `<section class="panel" aria-labelledby="runHead">
  <h3 class="panel__title" id="runHead">Run</h3>
  <div class="run-stats">
    <div><span class="kicker">Attempts</span><span class="num">${esc(pad(row?.attempts ?? 0, 2))}</span></div>
    <div><span class="kicker">Best</span><span class="num">${best ? esc(pad(best.bestPoints)) : "----"}</span></div>
  </div>
</section>`;

      const writeup = concept
        ? ""
        : state === "cleared"
          ? `<section class="panel panel--pass" aria-labelledby="wuHead" id="writeup">
  <h3 class="lock-card__title word-ok" id="wuHead">${icon("unlock")} Write-up open</h3>
  <p>Root cause, the reference fix and common mistakes. Read it in your terminal:</p>
  <code class="cmd">ctf challenge writeup ${esc(c.id)}</code>
</section>`
          : `<section class="panel" aria-labelledby="wuHead" id="writeup">
  <h3 class="lock-card__title word-locked" id="wuHead">${icon("lock")} Write-up locked</h3>
  <p>Root cause, the reference fix and common mistakes open after your first pass.</p>
</section>`;

      return `<nav class="crumbs" aria-label="Breadcrumb"><a href="#/challenges">Missions</a> / ${esc(code)} ${esc(project?.title || c.projectId)} / ${esc(c.id)}</nav>
${pageHead(c.title, "")}
${chips}
<div class="detail-layout">
  <div class="detail-main">${briefing}${actions}${lastRun}</div>
  <div class="detail-side">${run}${writeup}</div>
</div>`;
    }

    /* ---------------------------------------------------------------------- */
    /* High scores                                                            */
    /* ---------------------------------------------------------------------- */

    async function renderLeaderboard() {
      const [data, progress, catalog] = await Promise.all([
        api("/api/leaderboard"),
        loadProgress(),
        api("/api/catalog/challenges").then((v) => v, () => null),
      ]);
      const entries = data.entries || [];
      const playableIds = new Set((catalog?.challenges || []).filter(isPlayable).map((c) => c.id));
      const missionsTotal = playableIds.size;
      const me = progress?.profile?.profileId;

      const rows = entries
        .map((e, idx) => {
          const completed = e.completedChallenges || [];
          const cleared = completed.filter((x) => playableIds.has(x.challengeId)).length;
          const last = [...completed].sort((a, b) => String(b.bestSubmittedAt).localeCompare(String(a.bestSubmittedAt)))[0];
          const you = e.profileId === me;
          return `<tr class="${you ? "hiscore__you" : ""}">
  <td class="hiscore__rank">${esc(pad(idx + 1, 2))}</td>
  <td>${esc(e.displayName)}${you ? ` <span class="chip chip--amber">You</span>` : ""}</td>
  <td class="num-cell hiscore__score">${esc(pad(e.totalScore))}</td>
  <td class="num-cell">${esc(String(cleared))}/${esc(String(missionsTotal))}</td>
  <td class="hide-narrow">${last ? esc(last.challengeId) : "-"}</td>
</tr>`;
        })
        .join("");

      const table = entries.length
        ? `<div class="data-table-wrap" style="box-shadow:none;background:transparent"><table aria-label="Local ranking">
  <thead><tr><th scope="col">Rank</th><th scope="col">Operator</th><th scope="col" class="num-cell">Score</th><th scope="col" class="num-cell">Missions</th><th scope="col" class="hide-narrow">Last clear</th></tr></thead>
  <tbody>${rows}</tbody>
</table></div>`
        : `<p class="muted" style="text-align:center">No scores yet. Clear a mission and submit your evidence to enter the table.</p>`;

      const plural = entries.length === 1 ? "operator" : "operators";
      return `${pageHead("High scores", "", { center: true })}
<p class="crumbs" style="text-align:center">Local machine · ${esc(String(entries.length))} ${plural} · generated ${esc(String(data.generatedAt || "").replace("T", " ").slice(0, 16))}</p>
<section class="panel panel--focus hiscore" aria-label="High scores table">${table}</section>
<div class="grid" style="max-width:1000px;margin:var(--space-8) auto 0">
  ${card("Score rule", "<p>Your score is the sum of your best points per challenge. Concept cards score zero.</p>")}
  ${card("Export", `<p>Print the same table in the terminal:</p><code class="cmd">ctf leaderboard show</code>`)}
</div>`;
    }

    /* ---------------------------------------------------------------------- */
    /* Dashboard (detailed stats)                                             */
    /* ---------------------------------------------------------------------- */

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
  <div class="metric"><div class="metric__label">Passed / scope</div><div class="metric__value">${esc(String(d.overall.passed))}/${esc(String(d.overall.totalInScope))}</div></div>
  <div class="metric"><div class="metric__label">Attempts</div><div class="metric__value">${esc(String(d.overall.attempted))}</div></div>
</div>`
        : "";
      const completed = d.completedChallengesCount !== undefined ? `<p><strong>Completed challenges:</strong> ${esc(String(d.completedChallengesCount))}</p>` : "";

      const topMetrics = `<div class="metrics" role="group" aria-label="Dashboard indicators">
  <div class="metric"><div class="metric__label">Accumulated score</div><div class="metric__value">${esc(String(d.accumulatedScore))}</div></div>
  <div class="metric"><div class="metric__label">Success rate</div><div class="metric__value">${esc((d.validationSuccessRate * 100).toFixed(1))}%</div></div>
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
  ${card("Profile summary", `<p><strong>${esc(data.profile.displayName)}</strong> <span class="mono muted">(${esc(data.profile.profileId)})</span></p>${overall}${completed}${topMetrics}`, { className: "card--emphasis" })}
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

    /* ---------------------------------------------------------------------- */
    /* Workshop                                                               */
    /* ---------------------------------------------------------------------- */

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
      // Shared with the progression views.
      helpers: { loadProgress, missionState, isPlayable, sectorIndex, sectorShort, pageHead },
    };
  }

  globalScope.appsecViews = { createViews };
})(globalThis);
