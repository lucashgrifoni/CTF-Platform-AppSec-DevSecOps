/**
 * Forms and DOM wiring for the mission board filters, challenge actions and the
 * submission view (localhost UI).
 *
 * Mutating requests go through `api`, which adds the local UI mutation token
 * (x-appsec-ui-token) when one is stored. API text is always rendered as text.
 */
(function exposeFormWiring(globalScope) {
  const difficultyValues = ["", "easy", "medium", "advanced", "expert"];
  const statusValues = ["", "draft", "published", "deprecated"];

  function createFormWiring(deps) {
    const { $, esc, api, onSubmitted = () => {}, afterMutation = () => {} } = deps;

    /** Hash for the mission board with one parameter changed (or removed). */
    function boardHash(current, changes) {
      const q = new URLSearchParams();
      const keys = ["q", "format", "project", "challenge", "severity", "difficulty", "state", "status"];
      const merged = { ...current, ...changes };
      keys.forEach((k) => {
        const v = merged[k];
        if (v && !(k === "format" && v === "all")) q.append(k, v);
      });
      const tags = changes.tag !== undefined ? changes.tag : current.tag;
      (Array.isArray(tags) ? tags : tags ? [tags] : []).forEach((t) => q.append("tag", t));
      const s = q.toString();
      return s ? `#/challenges?${s}` : "#/challenges";
    }

    /**
     * Mission board filter bar: search, format chips, one row of chips each for
     * difficulty, severity and the player's mission status (rows combine, each chip
     * shows how many missions it would leave), and project, catalog status and tags
     * behind "More filters".
     */
    function challengeFiltersUi(current) {
      const counts = current.counts || { missions: 0, concepts: 0, all: 0 };
      const fmt = current.format || "all";
      const formatChip = (value, label, n) =>
        `<a class="fchip" href="${esc(boardHash(current, { format: value }))}"${fmt === value ? ' aria-current="true"' : ""}>${esc(label)} · ${esc(String(n))}</a>`;
      const facets = current.facets || { difficulty: {}, severity: {}, state: null };
      const count = (n) => `<span class="fchip__count">${esc(String(n ?? 0))}</span>`;
      /** A chip that toggles one value of a facet; every row keeps the other rows' choices. */
      const facetChip = (key, value, label, n, mark = "") => {
        const on = (current[key] || "") === value;
        return `<a class="fchip" href="${esc(boardHash(current, { [key]: on ? "" : value }))}"${on ? ' aria-current="true"' : ""}>${mark}${esc(label)}${count(n)}</a>`;
      };
      const sevMark = (value) => `<span class="sev sev--${esc(value)}" aria-hidden="true"></span>`;
      const anyFacet = Boolean(current.difficulty || current.severity || current.state);
      const stateRow = facets.state
        ? `<div class="filter-row"><span class="filter-row__label" id="fl-state">Status</span><nav class="fchips" aria-labelledby="fl-state">${[
            ["new", "not started"],
            ["progress", "in progress"],
            ["cleared", "cleared"],
          ].map(([v, l]) => facetChip("state", v, l, facets.state[v])).join("")}</nav></div>`
        : "";
      const moreOpen = Boolean(current.project || current.challenge || current.status || current.tags);

      return `<section class="panel board-filters" aria-labelledby="filters-heading">
  <h3 id="filters-heading" class="sr-only">Catalog filters</h3>
  <form class="board-filters__search" id="boardSearch" role="search">
    <label for="fSearch">Search</label>
    <input id="fSearch" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="sqli, bola, terraform..." value="${esc(current.q || "")}" />
    <button type="submit" class="secondary">Search</button>
  </form>
  <nav class="fchips" aria-label="Format">${formatChip("missions", "Missions", counts.missions)}${counts.concepts > 0 || fmt === "concepts" ? formatChip("concepts", "Concept", counts.concepts) : ""}${formatChip("all", "All", counts.all)}</nav>
  <div class="filter-row"><span class="filter-row__label" id="fl-difficulty">Difficulty</span><nav class="fchips" aria-labelledby="fl-difficulty">${difficultyValues.filter(Boolean).map((v) => facetChip("difficulty", v, v, facets.difficulty[v])).join("")}</nav></div>
  <div class="filter-row"><span class="filter-row__label" id="fl-severity">Severity</span><nav class="fchips" aria-labelledby="fl-severity">${["critical", "high", "medium", "low"].map((v) => facetChip("severity", v, v, facets.severity[v], sevMark(v))).join("")}</nav></div>
  ${stateRow}
  ${anyFacet ? `<p class="filter-clear"><a class="link-inline" href="${esc(boardHash(current, { difficulty: "", severity: "", state: "" }))}">Clear difficulty, severity and status</a></p>` : ""}
  <details class="more-filters"${moreOpen ? " open" : ""}>
    <summary>More filters</summary>
    <fieldset class="filters-fieldset">
      <legend class="sr-only">Filter criteria</legend>
      <div class="filters">
        <div><label class="field-label" for="fProject">Project</label><input id="fProject" name="fProject" type="text" autocomplete="off" value="${esc(current.project || "")}" /></div>
        <div><label class="field-label" for="fChallenge">Challenge</label><input id="fChallenge" name="fChallenge" type="text" autocomplete="off" value="${esc(current.challenge || "")}" /></div>
        <div><label class="field-label" for="fStatus">Status</label><select id="fStatus" name="fStatus">${statusValues.map((v) => `<option ${v === (current.status || "") ? "selected" : ""} value="${esc(v)}">${esc(v || "-")}</option>`).join("")}</select></div>
        <div><label class="field-label" for="fTags">Technical tags (csv)</label><input id="fTags" name="fTags" type="text" autocomplete="off" value="${esc(current.tags || "")}" /></div>
      </div>
    </fieldset>
    <div class="inline-actions">
      <button type="button" class="primary" id="applyFilters">Apply filters</button>
      <button type="button" class="secondary" id="clearFilters">Clear</button>
    </div>
  </details>
</section>`;
    }

    function currentBoardParams() {
      const route = globalScope.appsecRouter?.parseRoute?.() || { params: {} };
      return route.params || {};
    }

    function wireChallengeFilters() {
      const search = $("boardSearch");
      if (search) {
        search.onsubmit = (ev) => {
          ev.preventDefault();
          location.hash = boardHash(currentBoardParams(), { q: $("fSearch").value.trim() });
        };
      }
      const apply = $("applyFilters");
      const clear = $("clearFilters");
      if (apply && clear) {
        apply.onclick = () => {
          const tags = $("fTags").value
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          location.hash = boardHash(currentBoardParams(), {
            project: $("fProject").value.trim(),
            challenge: $("fChallenge").value.trim(),
            status: $("fStatus").value,
            tag: tags,
          });
        };
        clear.onclick = () => {
          location.hash = "#/challenges";
        };
      }
      const more = $("conceptMoreBtn");
      const panel = $("conceptMore");
      if (more && panel) {
        const label = more.textContent;
        more.onclick = () => {
          const open = panel.hasAttribute("hidden");
          if (open) panel.removeAttribute("hidden");
          else panel.setAttribute("hidden", "");
          more.setAttribute("aria-expanded", open ? "true" : "false");
          more.textContent = open ? "Show fewer concept cards" : label;
        };
      }
    }

    function renderSubmissionBanner(el, kind, title, detail) {
      const variants = { ok: "success", fail: "danger", warn: "warning", info: "info" };
      const v = variants[kind] || "info";
      const detailHtml = detail ? `<p>${esc(detail)}</p>` : "";
      el.innerHTML = `<div class="alert alert--${v}" role="${kind === "fail" ? "alert" : "status"}"><p class="alert__title">${esc(title)}</p>${detailHtml}</div>`;
    }

    /**
     * Start / validate buttons on the challenge detail view. Both call the
     * existing REST routes; a double click cannot fire twice because the
     * button stays disabled until the request settles.
     */
    function wireChallengeActions() {
      const out = $("challengeActionResult");
      document.querySelectorAll("[data-challenge-action]").forEach((btn) => {
        btn.onclick = async () => {
          const action = btn.getAttribute("data-challenge-action");
          const id = btn.getAttribute("data-challenge-id") || "";
          if (!id || (action !== "start" && action !== "validate")) return;
          btn.disabled = true;
          if (out) renderSubmissionBanner(out, "info", action === "start" ? "Starting mission" : "Validating", "Running locally...");
          try {
            const data = await api(`/api/challenges/${encodeURIComponent(id)}/${action}`, { method: "POST" });
            if (action === "validate" && out) {
              const pass = data?.report?.finalDecision === "pass";
              renderSubmissionBanner(out, pass ? "ok" : "fail", pass ? "Validation passed" : "Validation failed", "See the last run below.");
            }
            afterMutation();
          } catch (e) {
            if (out) renderSubmissionBanner(out, "fail", "Request failed", e instanceof Error ? e.message : String(e));
            btn.disabled = false;
          }
        };
      });
    }

    function submissionSummaryValidate(data) {
      if (data && data.ok === true) return { kind: "ok", title: "Validation completed", detail: "Bundle schema and hash are consistent. See the payload below for metadata." };
      const err0 = Array.isArray(data?.errors) && data.errors.length ? String(data.errors[0]) : "";
      return {
        kind: "fail",
        title: "Validation failed",
        detail: err0 || "See the error list in the JSON below.",
      };
    }

    function submissionSummaryScore(data) {
      if (data && data.ok === true)
        return {
          kind: "ok",
          title: "Score calculated",
          detail: `Challenge ${data.bundle?.challengeId ? String(data.bundle.challengeId) : ""} - preview only. Use "Submit evidence" to record it.`,
        };
      const err0 = Array.isArray(data?.errors) && data.errors.length ? String(data.errors[0]) : "";
      return { kind: "fail", title: "Score not calculated", detail: err0 || "Invalid bundle or unknown challenge in the catalog." };
    }

    async function submissionForm(params = {}) {
      // The id comes from the URL and goes into a command to copy, so only a plain id is used.
      const bundleId = esc(/^[a-z0-9-]+$/.test(params.id || "") ? params.id : "<challengeId>");
      const stateDir = await api("/api/system/health").then((h) => h.stateDir, () => null);
      const bundleFile = `${esc(stateDir || "~/.appsec-ctf")}/bundles/${bundleId}.json`;
      return `<header class="page-head"><h2>Submit evidence</h2><p class="page-head__lead">Check your evidence bundle, preview its score, then submit it to record the points and open the write-up.</p></header>
<section class="panel" aria-labelledby="submission-heading">
    <h3 id="submission-heading" class="panel__title">Bundle validation and scoring</h3>
    <p>Enter the path of an evidence bundle JSON inside the lab state directory. The server only reads the file; there is no upload.</p>
    <div id="bundleHowTo">
      <p class="muted">No bundle yet? After a passing validation, create one, fill in your analysis, then enter "bundles/${bundleId}.json" below:</p>
      <pre class="mono code-block">ctf submission init --challenge ${bundleId} --out "${bundleFile}"</pre>
    </div>
    <div id="submissionBanner" class="submission-result__banner" role="region" aria-label="Result summary"></div>
    <div class="form-grid">
      <div>
        <label class="field-label" for="submitChallengeId">Challenge ID</label>
        <input id="submitChallengeId" name="submitChallengeId" type="text" autocomplete="off" spellcheck="false" placeholder="fix-path-traversal-01" value="${esc(params.id || "")}" aria-describedby="submitChallengeHint" />
        <p id="submitChallengeHint" class="field-hint">Needed for "Submit evidence" only.</p>
      </div>
      <div>
        <label class="field-label" for="bundlePath">Bundle path</label>
        <input id="bundlePath" name="bundlePath" type="text" autocomplete="off" spellcheck="false" placeholder="submissions/evidence.json" aria-describedby="bundlePathHint" />
        <p id="bundlePathHint" class="field-hint">Relative to the lab state directory, or absolute inside it.</p>
      </div>
    </div>
    <div class="actions-row">
      <button type="button" class="primary" id="btnSubmitEvidence">&#9654; Submit evidence</button>
      <button type="button" class="secondary" id="btnBundleValidate">Validate schema</button>
      <button type="button" class="secondary" id="btnBundleScore">Calculate score</button>
    </div>
    <p id="bundleResultLabel" class="field-label" style="margin-top:var(--space-6)">Response (JSON)</p>
    <pre id="bundleResult" class="mono muted code-block" role="region" aria-labelledby="bundleResultLabel"></pre>
</section>`;
    }

    function wireSubmission() {
      const banner = $("submissionBanner");
      const out = $("bundleResult");
      const run = async (path, endpoint, summarize) => {
        if (banner) banner.innerHTML = "";
        out.textContent = "Processing...";
        out.className = "mono muted code-block";
        try {
          const data = await api(endpoint, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ bundlePath: path }),
          });
          const summary = summarize(data);
          if (banner) renderSubmissionBanner(banner, summary.kind, summary.title, summary.detail);
          out.textContent = JSON.stringify(data, null, 2);
          out.className = "mono muted code-block";
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          if (banner) renderSubmissionBanner(banner, "fail", "Request failed", msg);
          out.textContent = msg;
          out.className = "mono error code-block";
        }
      };
      const pathOrEmpty = () => $("bundlePath").value.trim();
      const requirePath = (path) => {
        if (path) return true;
        if (banner) renderSubmissionBanner(banner, "warn", "Empty path", "Provide the path to the JSON bundle.");
        out.textContent = "";
        out.className = "mono muted code-block";
        return false;
      };
      $("btnBundleValidate").onclick = () => {
        const p = pathOrEmpty();
        if (!requirePath(p)) return;
        void run(p, "/api/submission/validate", submissionSummaryValidate);
      };
      $("btnBundleScore").onclick = () => {
        const p = pathOrEmpty();
        if (!requirePath(p)) return;
        void run(p, "/api/submission/score", submissionSummaryScore);
      };

      const submitBtn = $("btnSubmitEvidence");
      submitBtn.onclick = async () => {
        const id = $("submitChallengeId").value.trim();
        const p = pathOrEmpty();
        if (!id) {
          if (banner) renderSubmissionBanner(banner, "warn", "Missing challenge ID", "Enter the ID of the mission this evidence is for.");
          return;
        }
        if (!requirePath(p)) return;
        // Disabled while in flight: a second click must not record a second submission.
        submitBtn.disabled = true;
        if (banner) banner.innerHTML = "";
        out.textContent = "Submitting...";
        out.className = "mono muted code-block";
        try {
          const data = await api(`/api/challenges/${encodeURIComponent(id)}/submit`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ evidenceBundlePath: p }),
          });
          if (data && data.ok === true) {
            onSubmitted(id, data);
            location.hash = `#/complete/${encodeURIComponent(id)}`;
            return;
          }
          if (banner) renderSubmissionBanner(banner, "fail", "Submission not recorded", String(data?.error || "Unexpected response."));
          out.textContent = JSON.stringify(data, null, 2);
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          // The values typed stay in the fields, so fixing the path and retrying is one click.
          if (banner) renderSubmissionBanner(banner, "fail", "Submission failed", msg);
          out.textContent = msg;
          out.className = "mono error code-block";
        }
        submitBtn.disabled = false;
      };
    }

    return {
      challengeFiltersUi,
      wireChallengeFilters,
      wireChallengeActions,
      submissionForm,
      wireSubmission,
    };
  }

  globalScope.appsecFormWiring = { createFormWiring };
})(globalThis);
