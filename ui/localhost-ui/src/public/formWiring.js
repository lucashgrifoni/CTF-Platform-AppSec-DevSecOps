/**
 * Forms and DOM wiring for catalog filters and submission validation (localhost UI).
 */
(function exposeFormWiring(globalScope) {
  const severityValues = ["", "low", "medium", "high", "critical"];
  const difficultyValues = ["", "easy", "medium", "advanced"];
  const statusValues = ["", "draft", "published", "deprecated"];

  function createFormWiring(deps) {
    const { $, esc, api } = deps;

    function challengeFiltersUi(current) {
      return `<section class="card" aria-labelledby="filters-heading">
    <h3 id="filters-heading">Catalog filters</h3>
    <div class="card__body">
    <fieldset class="filters-fieldset">
      <legend class="sr-only">Filter criteria</legend>
    <div class="filters">
      <div><label class="field-label" for="fProject">Project</label><input id="fProject" name="fProject" type="text" autocomplete="off" value="${esc(current.project || "")}" /></div>
      <div><label class="field-label" for="fChallenge">Challenge</label><input id="fChallenge" name="fChallenge" type="text" autocomplete="off" value="${esc(current.challenge || "")}" /></div>
      <div><label class="field-label" for="fSeverity">Severity</label><select id="fSeverity" name="fSeverity">${severityValues.map((v) => `<option ${v === (current.severity || "") ? "selected" : ""} value="${esc(v)}">${esc(v || "-")}</option>`).join("")}</select></div>
      <div><label class="field-label" for="fDifficulty">Difficulty</label><select id="fDifficulty" name="fDifficulty">${difficultyValues.map((v) => `<option ${v === (current.difficulty || "") ? "selected" : ""} value="${esc(v)}">${esc(v || "-")}</option>`).join("")}</select></div>
      <div><label class="field-label" for="fStatus">Status</label><select id="fStatus" name="fStatus">${statusValues.map((v) => `<option ${v === (current.status || "") ? "selected" : ""} value="${esc(v)}">${esc(v || "-")}</option>`).join("")}</select></div>
      <div><label class="field-label" for="fTags">Technical tags (csv)</label><input id="fTags" name="fTags" type="text" autocomplete="off" value="${esc(current.tags || "")}" /></div>
    </div>
    </fieldset>
    <div class="inline-actions">
      <button type="button" class="primary" id="applyFilters">Apply filters</button>
      <button type="button" class="secondary" id="clearFilters">Clear</button>
    </div>
    </div>
  </section>`;
    }

    function wireChallengeFilters() {
      const apply = $("applyFilters");
      const clear = $("clearFilters");
      if (!apply || !clear) return;
      apply.onclick = () => {
        const q = new URLSearchParams();
        const add = (k, v) => v && q.append(k, v);
        add("project", $("fProject").value.trim());
        add("challenge", $("fChallenge").value.trim());
        add("severity", $("fSeverity").value);
        add("difficulty", $("fDifficulty").value);
        add("status", $("fStatus").value);
        const tags = $("fTags").value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        tags.forEach((t) => q.append("tag", t));
        location.hash = `#/challenges?${q.toString()}`;
      };
      clear.onclick = () => {
        location.hash = "#/challenges";
      };
    }

    function renderSubmissionBanner(el, kind, title, detail) {
      const variants = { ok: "success", fail: "danger", warn: "warning", info: "info" };
      const v = variants[kind] || "info";
      const detailHtml = detail ? `<p>${esc(detail)}</p>` : "";
      el.innerHTML = `<div class="alert alert--${v}" role="${kind === "fail" ? "alert" : "status"}"><p class="alert__title">${esc(title)}</p>${detailHtml}</div>`;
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
          detail: `Challenge ${data.bundle?.challengeId ? String(data.bundle.challengeId) : ""} - see score in the JSON. Next step: persist the submission via the platform flow (CLI) if applicable.`,
        };
      const err0 = Array.isArray(data?.errors) && data.errors.length ? String(data.errors[0]) : "";
      return { kind: "fail", title: "Score not calculated", detail: err0 || "Invalid bundle or unknown challenge in the catalog." };
    }

    function submissionForm() {
      return `<section class="card" aria-labelledby="submission-heading">
    <h3 id="submission-heading">Bundle validation and scoring</h3>
    <div class="card__body">
    <p class="muted">Enter the local absolute path of an evidence bundle JSON. The server only reads the file; there is no multipart upload.</p>
    <div id="submissionBanner" class="submission-result__banner" role="region" aria-label="Result summary"></div>
    <label class="field-label" for="bundlePath">Bundle path</label>
    <input id="bundlePath" name="bundlePath" type="text" autocomplete="off" spellcheck="false" placeholder="C:\\path\\evidence.json" aria-describedby="bundlePathHint" />
    <p id="bundlePathHint" class="field-hint">Use an absolute path to avoid ambiguity across shells (Windows / Linux).</p>
    <div class="inline-actions" style="margin-top:var(--space-3)">
      <button type="button" class="primary" id="btnBundleValidate">Validate schema</button>
      <button type="button" class="secondary" id="btnBundleScore">Calculate score</button>
    </div>
    <p id="bundleResultLabel" class="field-label" style="margin-top:var(--space-4)">Response (JSON)</p>
    <pre id="bundleResult" class="mono muted code-block" role="region" aria-labelledby="bundleResultLabel"></pre>
    </div>
  </section>`;
    }

    function wireSubmission() {
      const banner = $("submissionBanner");
      const run = async (path, endpoint, summarize) => {
        const out = $("bundleResult");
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
        const out = $("bundleResult");
        if (banner) renderSubmissionBanner(banner, "warn", "Empty path", "Provide the absolute path to the JSON bundle.");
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
    }

    return {
      challengeFiltersUi,
      wireChallengeFilters,
      submissionForm,
      wireSubmission,
    };
  }

  globalScope.appsecFormWiring = { createFormWiring };
})(globalThis);
