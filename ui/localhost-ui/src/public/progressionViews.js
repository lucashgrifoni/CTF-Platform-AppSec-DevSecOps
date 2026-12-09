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

    async function renderProgress() {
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
      const badges = Array.isArray(prog.badges) ? prog.badges : [];
      const unlocked = badges.filter((b) => b.unlocked).length;
      const level = prog.level || {};
      const next =
        level.nextLevelXp === null || level.nextLevelXp === undefined
          ? "Top level reached."
          : `${pad(Math.max(0, level.nextLevelXp - prog.xp))} XP to ${String(level.nextTitle || "the next level").toUpperCase()}.`;

      return `${pageHead("Progress", "Level, XP and badges. XP is your score: concept cards add none.")}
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
  </section>
</div>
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
