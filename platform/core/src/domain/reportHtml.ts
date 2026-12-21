import type { MasteryRow, PlayerReport } from "./report";

/**
 * Renders a progress report as one self-contained HTML document: inline styles only, no
 * scripts, fonts, images or links to anywhere, and a Content-Security-Policy that blocks
 * every request, so it opens offline and prints to PDF from the browser. Every value
 * that comes from the catalog or the player is escaped.
 */

/** The policy the document declares; the localhost UI sends the same one as a header. */
export const REPORT_CONTENT_SECURITY_POLICY = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const pad = (n: number) => String(n).padStart(2, "0");

const STYLES = `
:root { --ink: #102a33; --muted: #5f7177; --line: #d3dde0; --paper: #ffffff; --soft: #f4f8f9; --amber: #a25c00; --ok: #247960; }
* { box-sizing: border-box; }
body { margin: 0; background: #e9eef0; color: var(--ink); font: 14px/1.5 ui-monospace, "Cascadia Mono", Consolas, "Liberation Mono", monospace; }
.sheet { max-width: 900px; margin: 24px auto; background: var(--paper); padding: 40px 48px; box-shadow: 0 1px 4px rgba(0,0,0,.12); }
header.top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 3px solid var(--amber); padding-bottom: 14px; }
.brand { font-weight: 700; letter-spacing: .12em; color: var(--amber); }
h1 { font-size: 22px; margin: 6px 0 2px; overflow-wrap: anywhere; }
h2 { font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: var(--amber); margin: 28px 0 10px; border-bottom: 1px solid var(--line); padding-bottom: 4px; }
.muted { color: var(--muted); }
.tiles { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-top: 18px; }
.tile { border: 1px solid var(--line); background: var(--soft); padding: 10px; }
.tile .k { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.tile .v { font-size: 20px; font-weight: 700; }
table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
th, td { text-align: left; padding: 5px 6px; border-bottom: 1px solid var(--line); vertical-align: top; }
th { font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bar { height: 10px; background: var(--soft); border: 1px solid var(--line); display: flex; gap: 2px; min-width: 120px; }
.bar i { display: block; background: var(--amber); }
.bar b { display: block; background: repeating-linear-gradient(135deg, var(--amber) 0 2px, transparent 2px 5px); }
.tag { display: inline-block; border: 1px solid var(--ok); color: var(--ok); padding: 0 6px; font-size: 11px; margin-left: 4px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.badges { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; list-style: none; padding: 0; margin: 0; }
.badges li::before { content: "\\2605  "; color: var(--amber); }
.badges li.locked { color: var(--muted); }
.badges li.locked::before { content: "\\2610  "; color: var(--muted); }
.empty { color: var(--muted); font-style: italic; }
footer { margin-top: 32px; border-top: 1px solid var(--line); padding-top: 10px; font-size: 11px; color: var(--muted); }
.print-hint { white-space: nowrap; }
@media (max-width: 720px) { .sheet { padding: 20px; margin: 0; } .tiles { grid-template-columns: repeat(2, 1fr); } .two { grid-template-columns: 1fr; } header.top { flex-direction: column; } }
@media print {
  body { background: #fff; }
  .sheet { box-shadow: none; margin: 0; padding: 0; max-width: none; }
  .print-hint { display: none; }
  h2 { break-after: avoid; }
  tr, .tile, .badges li { break-inside: avoid; }
  .bar i, .bar b, .tile { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  @page { size: A4; margin: 14mm 12mm 16mm; }
}
`;

export function renderReportHtml(report: PlayerReport, options: { timeZone?: string } = {}): string {
  const tz = options.timeZone;
  const day = (iso: string, withYear = false) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: tz });
  const stamp = (iso: string) =>
    `${day(iso, true)}, ${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz })}`;
  const share = (n: number, total: number) => (total > 0 ? `${((100 * n) / total).toFixed(2)}%` : "0%");

  const masteryTable = (title: string, column: string, rows: MasteryRow[]) => `<section>
  <h2>${esc(title)}</h2>
  <table>
    <thead><tr><th>${esc(column)}</th><th aria-hidden="true"></th><th class="num">Cleared</th></tr></thead>
    <tbody>${rows
      .map(
        (row) => `<tr><td>${row.code ? `${esc(row.code)} ` : ""}${esc(row.label)}</td><td aria-hidden="true"><div class="bar"><i style="width:${share(row.done, row.total)}"></i><b style="width:${share(row.open, row.total)}"></b></div></td><td class="num">${row.done}/${row.total}${row.mastered ? '<span class="tag">mastered</span>' : ""}</td></tr>`,
      )
      .join("")}</tbody>
  </table>
</section>`;

  const r = report;
  const rate = r.firstTryRate === null ? "no cleared missions yet" : `${Math.round(r.firstTryRate * 100)}% of cleared missions passed on the first validation`;
  const active = r.activeFrom && r.activeTo ? `Active from ${esc(day(r.activeFrom, true))} to ${esc(day(r.activeTo, true))}` : "No activity recorded yet";
  const flags = `${r.flags} Hunt + Fix flag${r.flags === 1 ? "" : "s"}`;

  const hardest = r.hardest.length
    ? `<table><thead><tr><th>Mission</th><th class="num">Attempts</th><th>State</th></tr></thead><tbody>${r.hardest
        .map((h) => `<tr><td>${esc(h.challengeId)} · ${esc(h.title)}</td><td class="num">${h.attempts}</td><td>${h.cleared ? "cleared" : "in progress"}</td></tr>`)
        .join("")}</tbody></table>`
    : `<p class="empty">No mission has needed more than one validation.</p>`;
  const failing = r.failingCases.length
    ? `<table><thead><tr><th>Failing case</th><th class="num">Missions</th></tr></thead><tbody>${r.failingCases
        .map((f) => `<tr><td>${esc(f.title)}</td><td class="num">${f.missions}</td></tr>`)
        .join("")}</tbody></table>`
    : `<p class="empty">No lab case is failing in an open mission.</p>`;
  const cleared = r.cleared.length
    ? `<table><thead><tr><th>Date</th><th>Mission</th><th>Sector</th><th>Difficulty</th><th>Severity</th><th class="num">Points</th></tr></thead><tbody>${r.cleared
        .map(
          (c) => `<tr><td class="num">${esc(day(c.at))}</td><td>${esc(c.challengeId)} · ${esc(c.title)}</td><td>${esc(c.sector)}</td><td>${esc(c.difficulty)}</td><td>${esc(c.severity)}</td><td class="num">${c.points}</td></tr>`,
        )
        .join("")}</tbody></table>`
    : `<p class="empty">No mission cleared yet. A mission counts once a passing submission is recorded.</p>`;
  const badges = `<ul class="badges">${r.badges.unlocked
    .map((b) => `<li>${esc(b.name)}${b.unlockedAt ? ` · ${esc(day(b.unlockedAt))}` : ""}</li>`)
    .join("")}${r.badges.locked.map((b) => `<li class="locked">${esc(b.name)} · ${esc(b.description)}</li>`).join("")}</ul>`;
  const rank = r.rank.position === null ? "unranked" : `#${r.rank.position} of ${r.rank.of}`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta http-equiv="Content-Security-Policy" content="${esc(REPORT_CONTENT_SECURITY_POLICY)}" />
<meta name="referrer" content="no-referrer" />
<title>Progress report · ${esc(r.profile.displayName)} · ${esc(day(r.generatedAt, true))}</title>
<style>${STYLES}</style>
</head>
<body>
<main class="sheet">
  <header class="top">
    <div>
      <div class="brand">CTF//LAB · PROGRESS REPORT</div>
      <h1>${esc(r.profile.displayName)}</h1>
      <div class="muted">Profile ${esc(r.profile.profileId)} · generated ${esc(stamp(r.generatedAt))} · catalog v${r.catalog.version}, ${r.catalog.playable} playable packages</div>
    </div>
    <div class="print-hint muted">To save as PDF: Print (Ctrl+P) → Save as PDF</div>
  </header>

  <section class="tiles" aria-label="Summary">
    <div class="tile"><div class="k">Level</div><div class="v">${pad(r.level.level)} · ${esc(r.level.title)}</div></div>
    <div class="tile"><div class="k">XP</div><div class="v">${r.xp}</div></div>
    <div class="tile"><div class="k">Missions</div><div class="v">${r.missions.cleared}/${r.missions.total}</div></div>
    <div class="tile"><div class="k">Badges</div><div class="v">${r.badges.unlocked.length}/${r.badges.unlocked.length + r.badges.locked.length}</div></div>
    <div class="tile"><div class="k">Rank</div><div class="v">${esc(rank)}</div></div>
  </section>
  <p class="muted">${active} · ${esc(flags)} · ${esc(rate)}.</p>

  <div class="two">
    ${masteryTable("Mastery by sector", "Sector", r.sectors)}
    ${masteryTable("Mastery by category", "Category", r.categories)}
  </div>

  <h2>Frequent failures</h2>
  <div class="two">
    <section><p class="muted">Missions that took the most validations</p>${hardest}</section>
    <section><p class="muted">Lab cases still failing in open missions</p>${failing}</section>
  </div>

  <h2>Missions cleared (${r.cleared.length})</h2>
  ${cleared}

  <h2>Badges (${r.badges.unlocked.length} of ${r.badges.unlocked.length + r.badges.locked.length})</h2>
  ${badges}

  <footer>Generated locally by <code>ctf report</code> from this machine's lab state. A mission counts as cleared once a passing submission is recorded; one with progress but no passing submission is in progress. Lab-only platform: the report contains no flags, hunt inputs, workspace paths or submitted code.</footer>
</main>
</body>
</html>
`;
}
