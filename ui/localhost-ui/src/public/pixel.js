/**
 * Shared pixel-UI helpers for the localhost views.
 *
 * Everything here returns static markup or markup built from numbers and from
 * strings passed through `esc`. Icons are fixed bitmaps defined in this file,
 * never derived from API data.
 */
(function exposePixel(globalScope) {
  /*
   * Bitmaps: "#" = currentColor, "o" = rust accent, anything else = empty.
   * Runs of the same colour on a row become one <rect>, so a 12x12 icon is a
   * handful of elements.
   */
  const BITMAPS = {
    flag: ["##........", "########..", "#######...", "########..", "##........", "##........", "##........", "##........", "##........"],
    trophy: [
      "..########..",
      "###.####o###",
      "#.#.####o#.#",
      "#.#.####o#.#",
      "###.####o###",
      "..########..",
      "...######...",
      "....####....",
      ".....##.....",
      ".....##.....",
      "...######o..",
      "...#######..",
    ],
    lock: ["...####...", "..#....#..", "..#....#..", ".########.", ".###..###.", ".###..###.", ".########.", ".########."],
    unlock: ["...####...", "..#....#..", "..#.......", ".########.", ".###..###.", ".###..###.", ".########.", ".########."],
    badge: [".########.", "##########", "###.##.###", "##########", ".###..###.", ".########.", "..######..", "...####...", "....##...."],
    check: [".........#", "........##", ".......##.", "#.....##..", "##...##...", ".##.##....", "..###.....", "...#......"],
  };

  function icon(name) {
    const rows = BITMAPS[name];
    if (!rows) return "";
    const w = rows[0].length;
    const h = rows.length;
    let rects = "";
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const c = row[x];
        if (c !== "#" && c !== "o") {
          x += 1;
          continue;
        }
        let end = x;
        while (end < row.length && row[end] === c) end += 1;
        rects += `<rect x="${x}" y="${y}" width="${end - x}" height="1"${c === "o" ? ' class="px-2"' : ""}/>`;
        x = end;
      }
    });
    return `<svg class="px-icon" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${rects}</svg>`;
  }

  /** Zero-padded integer, as score counters show it: 94 -> "0094". */
  function pad(n, width = 4) {
    const v = Math.max(0, Math.round(Number(n) || 0));
    return String(v).padStart(width, "0");
  }

  const SEVERITIES = ["critical", "high", "medium", "low"];
  /** Whitelists a severity for use in a class name; anything unknown is "info". */
  function sevKey(sev) {
    const s = String(sev || "").toLowerCase();
    return SEVERITIES.includes(s) ? s : "info";
  }

  const DIFFICULTY_LEVEL = { easy: 1, medium: 2, advanced: 3, expert: 4 };

  /**
   * Difficulty pips. The word is rendered as text next to the pips so the
   * level is never conveyed by the filled squares alone.
   */
  function difficulty(esc, diff, { showWord = true } = {}) {
    const d = String(diff || "").toLowerCase();
    const n = DIFFICULTY_LEVEL[d] || 0;
    const pips = [1, 2, 3, 4].map((i) => `<span class="diff__pip${i <= n ? " diff__pip--on" : ""}"></span>`).join("");
    return `<span class="diff"><span class="sr-only">Difficulty:</span><span aria-hidden="true">DIFF</span> <span class="diff__pips" aria-hidden="true">${pips}</span>${showWord ? ` ${esc(d || "-")}` : `<span class="sr-only"> ${esc(d || "-")}</span>`}</span>`;
  }

  /**
   * Segmented XP bar (20 segments). `fromRatio` and `toRatio` are 0..1; the
   * segments between them render as "gain" (used on the mission-complete
   * screen to show this submission's XP). The values themselves are always
   * written out as text in the header, so the bar is a redundant visual.
   */
  function xpBar(esc, { label, valueText, fromRatio = 0, toRatio = 0, animate = false }) {
    const clamp = (r) => Math.max(0, Math.min(1, Number(r) || 0));
    const a = Math.round(clamp(fromRatio) * 20);
    const b = Math.max(a, Math.round(clamp(toRatio) * 20));
    const segs = Array.from({ length: 20 }, (_, i) => {
      const cls = i < a ? " xp__seg--on" : i < b ? " xp__seg--gain" : "";
      return `<span class="xp__seg${cls}"></span>`;
    }).join("");
    return `<div class="xp${animate ? " xp--animate" : ""}">
  <div class="xp__head"><span>${esc(label)}</span><span class="xp__value">${esc(valueText)}</span></div>
  <div class="xp__bar" aria-hidden="true">${segs}</div>
</div>`;
  }

  /** "LVL 03 · ANALYST" */
  function levelLabel(level) {
    if (!level) return "LVL --";
    return `LVL ${pad(level.level, 2)} · ${String(level.title || "").toUpperCase()}`;
  }

  /** Text for the XP header: "0094 / 0250", or "0094 · MAX" at the top level. */
  function xpText(xp, level) {
    if (!level || level.nextLevelXp === null || level.nextLevelXp === undefined) return `${pad(xp)} · MAX`;
    return `${pad(xp)} / ${pad(level.nextLevelXp)}`;
  }

  globalScope.appsecPixel = { icon, pad, sevKey, difficulty, xpBar, levelLabel, xpText };
})(globalThis);
