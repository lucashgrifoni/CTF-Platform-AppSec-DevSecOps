/**
 * Progression views: the Progress page (level, XP, badges) and the Mission
 * Complete screen shown after a successful evidence submission.
 *
 * Contracts (shared/contracts/src/progression.ts):
 *   GET  /api/progression                      -> PlayerProgression
 *   POST /api/challenges/:id/submit (success)  -> { ok, points, leaderboardVersion,
 *        score: ScoreResult, progression: { before, after, newBadges, leveledUp, rank } }
 *
 * Every string from those payloads (names, titles, badge text, bonus codes and
 * reasons) is rendered through `esc`. The submission payload is kept in memory
 * only: reloading the complete screen shows an empty state instead of reading
 * it back from storage.
 */
(function exposeProgressionViews(globalScope) {
  function createProgressionViews(deps) {
    const { api, esc, pixel, helpers } = deps;
    const { icon, pad, xpBar, levelLabel, xpText } = pixel;
    const { loadProgress, missionState, isPlayable, sectorIndex, sectorShort, pageHead } = helpers;

    /** Last successful submission, by challenge id. In memory only. */
    const submissions = new Map();

    function rememberSubmission(challengeId, payload) {
      submissions.set(String(challengeId), payload);
    }

    /* ---------------------------------------------------------------------- */
    /* Progress page                                                          */
    /* ---------------------------------------------------------------------- */

    function badgeTile(b) {
      const unlocked = Boolean(b.unlocked);
      const when = unlocked && b.unlockedAt ? ` · ${esc(String(b.unlockedAt).slice(0, 10))}` : "";
      return `<li class="panel badge-tile${unlocked ? "" : " badge-tile--locked"}">
  <span class="badge-tile__icon">${icon(unlocked ? "badge" : "lock")}</span>
  <div>
    <p class="badge-tile__state ${unlocked ? "word-ok" : "word-locked"}">${unlocked ? "Unlocked" : "Locked"}${when}</p>
    <p class="badge-tile__name">${esc(b.name)}</p>
    <p class="badge-tile__desc">${esc(b.description)}</p>
  </div>
</li>`;
    }

    /* ---------------------------------------------------------------------- */
    /* Progress by sector, difficulty or severity                             */
    /* ---------------------------------------------------------------------- */

    const GROUPINGS = {
      sector: "Sector",
      difficulty: "Difficulty",
      severity: "Severity",
    };
    const DIFFICULTY_ORDER = ["easy", "medium", "advanced", "expert"];
    const SEVERITY_ORDER = ["critical", "high", "medium", "low"];

    /** Rows of { label, code, done, open, total } for the chosen grouping, playable packages only. */
    function progressGroups(by, catalog, progress) {
      const missions = (catalog.challenges || []).filter(isPlayable);
      const stateOf = (c) => missionState(progress?.byId.get(c.id));
      const tally = (list) => ({
        done: list.filter((c) => stateOf(c) === "cleared").length,
        open: list.filter((c) => stateOf(c) === "progress").length,
        total: list.length,
      });
      if (by === "difficulty" || by === "severity") {
        const order = by === "difficulty" ? DIFFICULTY_ORDER : SEVERITY_ORDER;
        return order
          .map((value) => ({ label: value, code: "", ...tally(missions.filter((c) => c[by] === value)) }))
          .filter((row) => row.total > 0);
      }
      const projects = catalog.projects || [];
      const codes = sectorIndex(projects);
      return projects
        .map((p) => ({ label: p.title, code: codes.get(p.id) || "", ...tally(missions.filter((c) => c.projectId === p.id)) }))
        .filter((row) => row.total > 0);
    }

    function share(n, total) {
      return total > 0 ? `${((100 * n) / total).toFixed(2)}%` : "0%";
    }

    function rowSummary(row) {
      return `${row.done} of ${row.total} cleared, ${row.open} in progress, ${row.total - row.done - row.open} not started`;
    }

    function progressChart(rows) {
      return `<ul class="bars" aria-label="Missions cleared per group">${rows
        .map(
          (row) => `<li class="bar-row" tabindex="0" title="${esc(rowSummary(row))}" aria-label="${esc(`${row.code ? row.code + " " : ""}${row.label}: ${rowSummary(row)}`)}">
  <span class="bar-row__label" aria-hidden="true">${row.code ? `<span class="bar-row__code">${esc(row.code)}</span>` : ""}${esc(row.label)}</span>
  <span class="bar" aria-hidden="true"><i class="bar__done" style="width:${share(row.done, row.total)}"></i><i class="bar__open" style="width:${share(row.open, row.total)}"></i></span>
  <span class="bar-row__value" aria-hidden="true">${esc(pad(row.done, 2))}/${esc(pad(row.total, 2))}</span>
</li>`,
        )
        .join("")}</ul>`;
    }

    function progressTable(rows, by) {
      return `<div class="table-wrap"><table class="score-table progress-table">
  <thead><tr><th scope="col">${esc(GROUPINGS[by])}</th><th scope="col">Cleared</th><th scope="col">In progress</th><th scope="col">Not started</th><th scope="col">Total</th></tr></thead>
  <tbody>${rows
    .map((row) => `<tr><th scope="row">${row.code ? `${esc(row.code)} ` : ""}${esc(row.label)}</th><td>${row.done}</td><td>${row.open}</td><td>${row.total - row.done - row.open}</td><td>${row.total}</td></tr>`)
    .join("")}</tbody>
</table></div>`;
    }

    function progressPanel(params, catalog, progress) {
      const by = Object.hasOwn(GROUPINGS, params.by) ? params.by : "sector";
      const table = params.view === "table";
      const rows = progressGroups(by, catalog, progress);
      const href = (changes) => {
        const q = new URLSearchParams();
        const next = { by, view: table ? "table" : "", ...changes };
        if (next.by && next.by !== "sector") q.set("by", next.by);
        if (next.view) q.set("view", next.view);
        const s = q.toString();
        return s ? `#/progress?${s}` : "#/progress";
      };
      const tabs = Object.entries(GROUPINGS)
        .map(([key, label]) => `<a class="fchip" href="${esc(href({ by: key }))}"${key === by ? ' aria-current="true"' : ""}>${esc(label)}</a>`)
        .join("");
      const toggle = `<a class="fchip" href="${esc(href({ view: table ? "" : "table" }))}">${table ? "View as chart" : "View as table"}</a>`;
      const body = rows.length
        ? table
          ? progressTable(rows, by)
          : `<div class="viz-legend" aria-hidden="true"><span><i class="viz-key viz-key--done"></i>Cleared</span><span><i class="viz-key viz-key--open"></i>In progress</span><span><i class="viz-key viz-key--none"></i>Not started</span></div>${progressChart(rows)}`
        : `<p class="muted">The catalog has no missions to show.</p>`;
      return `<section class="panel" aria-labelledby="byHead">
  <div class="viz-head">
    <h3 class="panel__title" id="byHead">Progress by ${esc(GROUPINGS[by].toLowerCase())}</h3>
    <nav class="fchips" aria-label="Group progress by">${tabs}${toggle}</nav>
  </div>
  ${body}
</section>`;
    }

    /* ---------------------------------------------------------------------- */
    /* Activity: the last 30 days and a timeline                              */
    /* ---------------------------------------------------------------------- */

    const DAY_MS = 24 * 60 * 60 * 1000;
    const FIRST_EVENTS = 20;

    /** Local calendar day key, so days follow the player's own clock. */
    function dayKey(date) {
      return `${date.getFullYear()}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
    }

    function dayLabel(date, today) {
      const key = dayKey(date);
      if (key === dayKey(today)) return "Today";
      if (key === dayKey(new Date(today.getTime() - DAY_MS))) return "Yesterday";
      return date.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" });
    }

    function eventLine(e) {
      const mission = e.challengeId ? `<strong>${esc(e.challengeId)}</strong>${e.title && e.title !== e.challengeId ? ` · ${esc(e.title)}` : ""}` : "";
      if (e.type === "started") return { icon: "▶", cls: "", text: `Started ${mission}` };
      if (e.type === "validated") {
        return e.passed
          ? { icon: "✓", cls: "word-ok", text: `Validation passed on ${mission}` }
          : { icon: "✗", cls: "word-fail", text: `Validation failed on ${mission}` };
      }
      if (e.type === "flag") return { icon: "⚑", cls: "word-amber", text: `Flag captured on ${mission}` };
      if (e.type === "cleared") return { icon: "✓", cls: "word-ok", text: `Cleared ${mission} · +${esc(String(e.points ?? 0))} pts` };
      return { icon: "★", cls: "word-amber", text: `Badge unlocked: <strong>${esc(e.badgeName || e.badgeId || "")}</strong>` };
    }

    function timelineItems(events, today) {
      let lastDay = "";
      return events
        .map((e) => {
          const at = new Date(e.at);
          const key = dayKey(at);
          const head = key !== lastDay ? `<li class="timeline__day">${esc(dayLabel(at, today))}</li>` : "";
          lastDay = key;
          const line = eventLine(e);
          const time = at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
          return `${head}<li class="timeline__event"><span class="timeline__icon ${line.cls}" aria-hidden="true">${line.icon}</span><span>${line.text}</span><time class="timeline__time" datetime="${esc(e.at)}">${esc(time)}</time></li>`;
        })
        .join("");
    }

    function activityPanel(activity) {
      const events = (activity?.events || []).filter((e) => !Number.isNaN(Date.parse(e.at)));
      const today = new Date();
      const days = Array.from({ length: 30 }, (_, i) => new Date(today.getTime() - (29 - i) * DAY_MS));
      const perDay = new Map();
      events.forEach((e) => {
        const key = dayKey(new Date(e.at));
        perDay.set(key, (perDay.get(key) || 0) + 1);
      });
      const inWindow = days.map((d) => perDay.get(dayKey(d)) || 0);
      const activeDays = inWindow.filter((n) => n > 0).length;
      const total = inWindow.reduce((a, b) => a + b, 0);
      const level = (n) => (n === 0 ? "" : n <= 2 ? " heat__day--1" : n <= 5 ? " heat__day--2" : " heat__day--3");
      const strip = days
        .map((d, i) => {
          const n = inWindow[i];
          const label = `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}: ${n} event${n === 1 ? "" : "s"}`;
          return `<span class="heat__day${level(n)}" title="${esc(label)}"></span>`;
        })
        .join("");
      const first = events.slice(0, FIRST_EVENTS);
      const rest = events.slice(FIRST_EVENTS);
      const list = events.length
        ? `<ol class="timeline" aria-label="Recent activity">${timelineItems(first, today)}</ol>${
            rest.length
              ? `<details class="timeline-more"><summary>Show ${esc(String(rest.length))} more</summary><ol class="timeline" aria-label="Older activity">${timelineItems(rest, today)}</ol></details>`
              : ""
          }`
        : `<p class="muted">No activity yet. Start a mission from the <a class="link-inline" href="#/challenges">mission board</a>.</p>`;
      return `<section class="panel" aria-labelledby="activityHead">
  <div class="viz-head"><h3 class="panel__title" id="activityHead">Activity · last 30 days</h3><p class="muted">${esc(String(activeDays))} active day${activeDays === 1 ? "" : "s"} · ${esc(String(total))} event${total === 1 ? "" : "s"}</p></div>
  <div class="heat" role="img" aria-label="${esc(`Events per day over the last 30 days: ${activeDays} active days, ${total} events`)}">${strip}</div>
  <div class="heat-axis" aria-hidden="true"><span>${esc(days[0].toLocaleDateString("en-GB", { day: "2-digit", month: "short" }))}</span><span>fewer <i class="viz-key viz-key--none"></i><i class="viz-key heat__day--1"></i><i class="viz-key heat__day--2"></i><i class="viz-key heat__day--3"></i> more</span><span>today</span></div>
  ${list}
</section>`;
    }

    async function renderProgress(params = {}) {
      let prog;
      try {
        prog = await api("/api/progression");
      } catch (e) {
        return `${pageHead("Progress", "Level, XP and badges for the active profile.")}
<section class="panel" role="alert">
  <h3 class="panel__title">Progression unavailable</h3>
  <p class="error">${esc(e?.message || e)}</p>
  <p class="muted">Set a profile with <span class="mono">npm run ctf -- profile set "Name"</span>, or check <a class="link-inline" href="#/health">System health</a>.</p>
</section>`;
      }
      const [catalogR, progress, activityR] = await Promise.all([
        api("/api/catalog/challenges").then((v) => ({ ok: true, v }), (e) => ({ ok: false, e })),
        loadProgress(),
        api("/api/activity").then((v) => ({ ok: true, v }), (e) => ({ ok: false, e })),
      ]);
      const unavailable = (title, e) => `<section class="panel" role="alert"><h3 class="panel__title">${esc(title)}</h3><p class="error">${esc(e?.message || e)}</p></section>`;
      const chartPanel = catalogR.ok ? progressPanel(params, catalogR.v, progress) : unavailable("Progress by sector unavailable", catalogR.e);
      const activity = activityR.ok ? activityPanel(activityR.v) : unavailable("Activity unavailable", activityR.e);
      const badges = Array.isArray(prog.badges) ? prog.badges : [];
      const unlocked = badges.filter((b) => b.unlocked).length;
      const level = prog.level || {};
      const next =
        level.nextLevelXp === null || level.nextLevelXp === undefined
          ? "Top level reached."
          : `${pad(Math.max(0, level.nextLevelXp - prog.xp))} XP to ${String(level.nextTitle || "the next level").toUpperCase()}.`;

      return `${pageHead("Progress", "Level, XP and badges, progress by sector and your recent activity. XP is your score.")}
<div class="grid grid--two">
  <section class="panel panel--focus" aria-labelledby="lvlHead">
    <h3 class="panel__title" id="lvlHead">Operator · ${esc(prog.displayName)}</h3>
    <p class="level-card__title">${esc(levelLabel(level))}</p>
    ${xpBar(esc, { label: "XP to next rank", valueText: xpText(prog.xp, level), fromRatio: level.progressToNext, toRatio: level.progressToNext })}
    <p>${esc(next)}</p>
  </section>
  <section class="panel" aria-labelledby="xpHead">
    <h3 class="panel__title" id="xpHead">Totals</h3>
    <div class="run-stats">
      <div><span class="kicker">XP</span><span class="num level-card__xp">${esc(pad(prog.xp))}</span></div>
      <div><span class="kicker">Missions</span><span class="num level-card__xp">${esc(String(prog.missions?.cleared ?? 0))}/${esc(String(prog.missions?.total ?? 0))}</span></div>
    </div>
    <p class="muted" style="margin-top:var(--space-4)">Per-project tables: <a class="link-inline" href="#/dashboard">detailed stats</a>.</p>
    <div class="actions-row"><a class="btn-outline" href="/report" target="_blank" rel="noopener noreferrer">Open report</a><span class="muted">One HTML page; print it to save as PDF.</span></div>
  </section>
</div>
<div class="stack-panels">${chartPanel}${activity}</div>
<div class="section-head"><h3>Badges</h3><p>${esc(String(unlocked))} of ${esc(String(badges.length))} unlocked</p></div>
<ul class="badge-grid" aria-label="Badges">${badges.map(badgeTile).join("")}</ul>`;
    }

    /* ---------------------------------------------------------------------- */
    /* Mission complete                                                       */
    /* ---------------------------------------------------------------------- */

    function signed(n) {
      const v = Number(n) || 0;
      return v > 0 ? `+${v}` : String(v);
    }

    function breakdownTable(points, score) {
      const b = score?.breakdown;
      const rows = [];
      if (b) {
        rows.push(`<tr><th scope="row">base</th><td>${esc(String(b.basePoints))}</td></tr>`);
        (b.bonuses || []).forEach((x) =>
          rows.push(`<tr><th scope="row" title="${esc(x.reason)}">${esc(x.code)}</th><td class="word-ok">${esc(signed(x.points))}</td></tr>`),
        );
        (b.deductions || []).forEach((x) =>
          rows.push(`<tr><th scope="row" title="${esc(x.reason)}">${esc(x.code)}</th><td class="word-fail">${esc(signed(x.points))}</td></tr>`),
        );
      } else {
        rows.push(`<tr><th scope="row" class="muted">No breakdown returned</th><td>-</td></tr>`);
      }
      return `<table class="score-table">
  <tbody>${rows.join("")}</tbody>
  <tfoot><tr><th scope="row">Total</th><td>${esc(String(points))}</td></tr></tfoot>
</table>`;
    }

    function labTestCard(row) {
      const v = row?.lastValidation;
      const phase = v?.executableTest;
      const status = String(phase?.phaseStatus || "skipped");
      const word = status === "passed" ? "Passed" : status === "failed" ? "Failed" : "Not run";
      const cls = status === "passed" ? "word-ok" : status === "failed" ? "word-fail" : "muted";
      // Findings are what the lab test caught; they only belong on a failed run.
      const findings =
        status === "failed"
          ? (phase?.findings || [])
              .slice(0, 8)
              .map((f) => `<tr><th scope="row">${esc(f.message || f.code)}</th><td class="word-fail">${esc(String(f.severity || ""))}</td></tr>`)
              .join("")
          : "";
      return `<section class="panel${status === "passed" ? " panel--pass" : ""}" aria-labelledby="labHead">
  <h3 class="panel__title" id="labHead">Lab test · <span class="${cls}">${esc(word)}</span></h3>
  <table class="score-table"><tbody>
    ${findings}
    <tr><th scope="row">final decision</th><td class="${v?.finalDecision === "pass" ? "word-ok" : "word-fail"}">${esc(v ? String(v.finalDecision).toUpperCase() : "-")}</td></tr>
    <tr><th scope="row">attempts</th><td>${esc(String(row?.attempts ?? "-"))}</td></tr>
  </tbody></table>
</section>`;
    }

    function unlockRow(id, delta, after) {
      const items = [];
      const byId = new Map((after?.badges || []).map((b) => [b.id, b]));
      (delta?.newBadges || []).forEach((badgeId) => {
        const b = byId.get(badgeId);
        items.push(`<li class="panel panel--focus unlock">
  <span class="unlock__icon">${icon("badge")}</span>
  <div><p class="unlock__kicker word-amber">New badge</p><p class="unlock__name">${esc(b?.name || badgeId)}</p><p class="unlock__desc">${esc(b?.description || "")}</p></div>
</li>`);
      });
      items.push(`<li class="panel unlock">
  <span class="unlock__icon unlock__icon--pass">${icon("unlock")}</span>
  <div><p class="unlock__kicker word-ok">Write-up open</p><p class="unlock__name">Root cause and reference fix</p><p class="unlock__desc">Compare it with your patch: <span class="mono">ctf challenge writeup ${esc(id)}</span></p></div>
</li>`);
      const rank = delta?.rank;
      if (rank && rank.after) {
        let move = "Local ranking";
        if (rank.before === null || rank.before === undefined) move = "New entry";
        else if (rank.before > rank.after) move = `&#9650; Up ${esc(String(rank.before - rank.after))} place${rank.before - rank.after === 1 ? "" : "s"}`;
        else move = "Rank held";
        items.push(`<li class="panel unlock">
  <span class="num unlock__rank">#${esc(pad(rank.after, 2))}</span>
  <div><p class="unlock__kicker word-ok">${move}</p><p class="unlock__name">Local ranking</p><p class="unlock__desc">${esc(pad(after?.xp ?? 0))} pts · ${esc(String(after?.missions?.cleared ?? 0))} of ${esc(String(after?.missions?.total ?? 0))} cleared</p></div>
</li>`);
      }
      return `<ul class="unlocks" aria-label="Unlocked">${items.join("")}</ul>`;
    }

    function confetti() {
      // Decorative and static in position; only the fall-in animation moves, and
      // it runs once, off in calm and reduced-motion modes.
      const spots = [
        [6, 12], [14, 70], [22, 30], [31, 8], [38, 82], [47, 18], [55, 64], [63, 6], [71, 40], [79, 88], [86, 22], [93, 56],
        [10, 46], [27, 92], [44, 50], [58, 28], [68, 74], [90, 10],
      ];
      return `<div class="confetti" aria-hidden="true">${spots
        .map(([x, y], i) => `<span style="left:${x}%;top:${y}%;animation-delay:${(i % 6) * 120}ms"></span>`)
        .join("")}</div>`;
    }

    function notClearedScreen({ id, title, code, short, row }) {
      return `<div class="complete">
  <section class="complete__hero" aria-labelledby="completeTitle">
    <p class="complete__kicker">${esc(code)} ${esc(short)} · ${esc(id)}</p>
    <h2 class="complete__title" id="completeTitle">Submission not counted</h2>
    <p class="complete__lead">The validation in this bundle failed, so it adds no points for ${esc(title)}. An earlier submission that passed still counts.</p>
  </section>
  <div class="grid grid--two">
    ${labTestCard(row)}
    <section class="panel" aria-labelledby="nextHead">
      <h3 class="panel__title" id="nextHead">What to do next</h3>
      <ol>
        <li>Fix the code and validate the mission again until it passes.</li>
        <li>Create a new bundle, because this one carries the failed result. The <a class="link-inline" href="#/submission?id=${esc(encodeURIComponent(id))}">Submit view</a> shows the command. It replaces the file, so copy your analysis first.</li>
        <li>Fill in your analysis and submit it.</li>
      </ol>
    </section>
  </div>
  <div class="actions-row actions-row--center" style="margin-top:var(--space-8)">
    <a class="btn-link" href="#/challenge?id=${esc(encodeURIComponent(id))}">Back to mission</a>
    <a class="btn-outline" href="#/leaderboard">View ranking</a>
  </div>
</div>`;
    }

    async function renderComplete(params) {
      const id = String(params.pathId || "");
      const payload = submissions.get(id);
      if (!id || !payload) {
        return `${pageHead("Mission complete", "")}
<section class="panel">
  <h3 class="panel__title">No submission in this tab</h3>
  <p>This screen shows the result of a submission made from the <a class="link-inline" href="#/submission">Submit</a> view, and it is not kept after a reload.</p>
  <p class="muted">Your score and badges are saved: see <a class="link-inline" href="#/progress">Progress</a> and <a class="link-inline" href="#/leaderboard">High scores</a>.</p>
</section>`;
      }

      const [detail, progress, catalog] = await Promise.all([
        api(`/api/challenges/${encodeURIComponent(id)}`).then((v) => v, () => null),
        loadProgress(),
        api("/api/catalog/challenges").then((v) => v, () => null),
      ]);
      const c = detail?.challenge;
      const projects = catalog?.projects || [];
      const code = sectorIndex(projects).get(c?.projectId) || "";
      const short = sectorShort(projects.find((p) => p.id === c?.projectId));
      const row = progress?.byId.get(id);

      // The server records a submission whose validation failed, but it counts
      // for nothing: no points in the ranking, no badge, and a locked write-up.
      if (payload.score?.ok === false) return notClearedScreen({ id, title: c?.title || id, code, short, row });

      const delta = payload.progression;
      const before = delta?.before;
      const after = delta?.after;
      const points = Number(payload.points) || 0;

      // Next mission: the first playable one that is not cleared and is not
      // this one, in sector order (the projects list keeps the catalog order).
      const sectorRank = new Map((catalog?.projects || []).map((p, i) => [p.id, i]));
      const next = (catalog?.challenges || [])
        .filter((x) => isPlayable(x) && x.id !== id && missionState(progress?.byId.get(x.id)) !== "cleared")
        .sort((a, b) => (sectorRank.get(a.projectId) ?? 99) - (sectorRank.get(b.projectId) ?? 99) || a.id.localeCompare(b.id))[0];

      const level = after?.level;
      const levelBar = after
        ? `<section class="panel" aria-label="Level progress" style="margin-top:calc(var(--space-6) + 2 * var(--px))">
  ${xpBar(esc, {
    label: `${levelLabel(level)}${delta.leveledUp ? " · Level up" : ""}`,
    valueText: `XP ${pad(before?.xp ?? 0)} → ${xpText(after.xp, level)}`,
    // Within the current level only: after a level-up the "before" share
    // belongs to the previous level, so the whole current fill is new.
    fromRatio: delta.leveledUp ? 0 : before?.level?.progressToNext ?? 0,
    toRatio: level?.progressToNext ?? 0,
    animate: true,
  })}
</section>`
        : `<p class="muted" style="margin-top:var(--space-6)">Level data was not returned by the server.</p>`;

      const enc = esc(encodeURIComponent(id));
      return `<div class="complete">
  <section class="complete__hero" aria-labelledby="completeTitle">
    ${confetti()}
    <span class="complete__trophy">${icon("trophy")}</span>
    <p class="complete__kicker">${esc(code)} ${esc(short)} · ${esc(id)}</p>
    <h2 class="complete__title" id="completeTitle">Mission complete</h2>
    <p class="complete__lead">${esc(c?.title || id)} is cleared and your evidence is recorded.</p>
    <p class="num complete__points" aria-label="${esc(signed(points))} points">${esc(signed(points))} <small>pts</small></p>
  </section>
  <div class="grid grid--two">
    <section class="panel" aria-labelledby="scoreHead">
      <h3 class="panel__title" id="scoreHead">Score breakdown</h3>
      ${breakdownTable(points, payload.score)}
    </section>
    ${labTestCard(row)}
  </div>
  <div class="section-head"><h3>Unlocked</h3></div>
  ${unlockRow(id, delta, after)}
  ${levelBar}
  <div class="actions-row actions-row--center" style="margin-top:var(--space-8)">
    ${next ? `<a class="btn-link" href="#/challenge?id=${esc(encodeURIComponent(next.id))}">&#9654; Next mission · ${esc(next.title)}</a>` : ""}
    <a class="btn-outline" href="#/challenge?id=${enc}">Read write-up</a>
    <a class="btn-outline" href="#/leaderboard">View ranking</a>
  </div>
</div>`;
    }

    return { renderProgress, renderComplete, rememberSubmission };
  }

  globalScope.appsecProgressionViews = { createProgressionViews };
})(globalThis);
