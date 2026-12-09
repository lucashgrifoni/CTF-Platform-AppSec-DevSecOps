/**
 * Generates the living style guide at ui/localhost-ui/src/public/styleguide.html.
 *
 * "Living" is load-bearing: the page links the SAME tokens.css and styles.css the
 * product uses, so every swatch and component is the real thing rather than a
 * screenshot of it. A component that breaks in the app breaks here too.
 *
 * Contrast figures are computed at build time from the resolved tokens, so the
 * page cannot claim a ratio the system does not actually deliver.
 *
 * Run: node design-system/scripts/build-styleguide.mjs
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastRatio, hexToOklch } from '../lib/color.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DS = resolve(HERE, '..');
const REPO = resolve(DS, '..');

const data = JSON.parse(readFileSync(resolve(DS, 'tokens/generated/resolved.json'), 'utf8'));
const source = JSON.parse(readFileSync(resolve(DS, 'tokens/source.json'), 'utf8'));

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STEP_PURPOSE = {
  1: 'app bg', 2: 'subtle bg', 3: 'component', 4: 'hover', 5: 'active', 6: 'border subtle',
  7: 'border', 8: 'border hover', 9: 'SOLID', 10: 'solid hover', 11: 'text AA', 12: 'text AAA',
};

/* -------------------------------------------------------------------------- */
/* Sections                                                                   */
/* -------------------------------------------------------------------------- */

function ramps() {
  let html = '';
  for (const [hue, def] of Object.entries(source.hues)) {
    const light = data.ramps.light[hue];
    const dark = data.ramps.dark[hue];
    const anchor = def.anchor;
    html += `
<article class="sg-ramp">
  <header class="sg-ramp__head">
    <h3>${esc(hue)}${def.derived ? ' <span class="badge badge--warn">derived</span>' : ''}</h3>
    <p class="sg-ramp__anchor"><span class="sg-chip" style="background:${anchor}"></span><code>${anchor}</code></p>
  </header>
  <p class="sg-note">${esc(def.description)}</p>
  <div class="sg-steps" role="list" aria-label="${esc(hue)} ramp, light theme">
    ${light
      .map((hex, i) => {
        const step = i + 1;
        const o = hexToOklch(hex);
        return `<div class="sg-step" role="listitem" style="--sw:${hex}" title="${esc(hue)} ${step} - ${STEP_PURPOSE[step]} - ${hex} - L ${(o.L * 100).toFixed(0)}% C ${o.C.toFixed(3)}">
        <span class="sg-step__sw"></span>
        <span class="sg-step__n">${step}</span>
        <code class="sg-step__hex">${hex}</code>
        <span class="sg-step__use">${STEP_PURPOSE[step]}</span>
      </div>`;
      })
      .join('')}
  </div>
  <div class="sg-steps sg-steps--dark" role="list" aria-label="${esc(hue)} ramp, dark theme">
    ${dark
      .map((hex, i) => {
        const step = i + 1;
        return `<div class="sg-step" role="listitem" style="--sw:${hex}" title="${esc(hue)} ${step} dark - ${hex}">
        <span class="sg-step__sw"></span>
        <span class="sg-step__n">${step}</span>
        <code class="sg-step__hex">${hex}</code>
      </div>`;
      })
      .join('')}
  </div>
</article>`;
  }
  return html;
}

/**
 * The "amber on ink" visual guide (owner-approved 24/11/2026). Every swatch is
 * read from the resolved dark-theme tokens, so the guide cannot drift from what
 * the product ships.
 */
const IDENTITY_SWATCHES = [
  ['Void', 'surface.canvas', 'page ground'],
  ['Ink', 'surface.raised', 'panels'],
  ['Ink+', 'surface.overlay', 'raised, bars'],
  ['Grid', 'border.frame', 'frames, off cells'],
  ['Phosphor', 'accent.solid', 'primary, glow'],
  ['Flame', 'warning.solid', 'high'],
  ['Signal red', 'danger.solid', 'critical, fail'],
  ['Rose', 'muted.solid', 'low, locked'],
  ['Rust', 'earth.solid', 'button shadow'],
  ['Jade', 'success.solid', 'pass, online'],
  ['Text', 'content.primary', 'reading'],
  ['Dim', 'content.secondary', 'labels'],
];

const PX_FLAG = '<svg class="px-icon" viewBox="0 0 10 9" aria-hidden="true"><rect x="0" y="0" width="2" height="9"/><rect x="2" y="1" width="6" height="1"/><rect x="2" y="2" width="5" height="1"/><rect x="2" y="3" width="6" height="1"/></svg>';
const PX_LOCK = '<svg class="px-icon" viewBox="0 0 10 8" aria-hidden="true"><rect x="3" y="0" width="4" height="1"/><rect x="2" y="1" width="1" height="2"/><rect x="7" y="1" width="1" height="2"/><rect x="1" y="3" width="8" height="1"/><rect x="1" y="4" width="3" height="2"/><rect x="6" y="4" width="3" height="2"/><rect x="1" y="6" width="8" height="2"/></svg>';
const PX_CHECK = '<svg class="px-icon" viewBox="0 0 10 8" aria-hidden="true"><rect x="9" y="0" width="1" height="1"/><rect x="8" y="1" width="2" height="1"/><rect x="7" y="2" width="2" height="1"/><rect x="0" y="3" width="1" height="1"/><rect x="6" y="3" width="2" height="1"/><rect x="0" y="4" width="2" height="1"/><rect x="5" y="4" width="2" height="1"/><rect x="1" y="5" width="2" height="1"/><rect x="4" y="5" width="2" height="1"/><rect x="2" y="6" width="3" height="1"/><rect x="3" y="7" width="1" height="1"/></svg>';

function identity() {
  const swatches = IDENTITY_SWATCHES.map(([name, token, use]) => {
    const hex = data.semantic.dark[token];
    return `<div class="sg-id-swatch">
      <span class="sg-id-swatch__chip" style="background:${hex}"></span>
      <p class="kicker" style="margin:var(--space-2) 0 0">${esc(name)}</p>
      <p class="sg-note" style="margin:0"><code>${hex}</code> · ${esc(use)}</p>
    </div>`;
  }).join('');
  const segs = Array.from({ length: 20 }, (_, i) => `<span class="xp__seg${i < 8 ? ' xp__seg--on' : ''}"></span>`).join('');
  return `<div class="sg-grid sg-grid--wide">
  <div>
    <h3 class="kicker">Colour (dark theme values)</h3>
    <div class="sg-id-swatches">${swatches}</div>
  </div>
  <div>
    <h3 class="kicker">Type</h3>
    <p class="px-title" style="font-size:var(--text-2xl);margin:0">Mission board</p>
    <p class="sg-note">Press Start 2P · titles only, never body</p>
    <p style="font-family:var(--font-label);letter-spacing:0.16em;text-transform:uppercase;margin:var(--space-4) 0 0">Severity high · in progress</p>
    <p class="sg-note">Silkscreen · labels, buttons, tabs</p>
    <p class="num" style="font-size:2rem;margin:var(--space-4) 0 0"><span class="word-ok">&#10003; PASS · points=70</span> · 0094</p>
    <p class="sg-note">VT323 · terminal output, scores, numbers</p>
    <p style="margin:var(--space-4) 0 0">Keep every download inside the reports folder without breaking normal requests.</p>
    <p class="sg-note">JetBrains Mono · reading text, briefings, write-ups, 15px or more</p>
  </div>
  <div>
    <h3 class="kicker">Buttons &amp; badges</h3>
    <div class="sg-row">
      <button class="primary">&#9654; Validate my fix</button>
      <button class="secondary">Browse missions</button>
      <button class="danger">Reset</button>
    </div>
    <div class="sg-row" style="margin-top:var(--space-4)">
      <span class="chip chip--critical">Critical</span>
      <span class="chip chip--high">High</span>
      <span class="chip chip--medium">Medium</span>
      <span class="chip chip--low">Low</span>
      <span class="chip chip--pass">Cleared</span>
      <span class="chip chip--concept">Concept · 0 pts</span>
    </div>
  </div>
  <div>
    <h3 class="kicker">Panels, progress &amp; icons</h3>
    <div class="sg-row" style="align-items:stretch">
      <div class="panel panel--focus" style="flex:1 1 200px">Focus panel · amber pixel frame + glow. One per screen.</div>
      <div class="panel" style="flex:1 1 200px">Standard panel · stepped ink frame, no radius.</div>
    </div>
    <div class="xp" style="margin-top:var(--space-4)"><div class="xp__bar" aria-hidden="true">${segs}</div></div>
    <div class="sg-row" style="font-size:2rem;gap:var(--space-5)">
      <span class="word-amber">${PX_FLAG}</span><span class="word-locked">${PX_LOCK}</span><span class="word-ok">${PX_CHECK}</span>
    </div>
  </div>
</div>
<h3 class="kicker" style="margin-top:var(--space-8)">Rules that keep it readable</h3>
<div class="sg-grid">
  <div class="panel">Pixel fonts only for titles, labels and terminal text. Briefings and write-ups stay in JetBrains Mono at 15px or more.</div>
  <div class="panel">Scanlines and glow sit behind content at low strength and switch off with prefers-reduced-motion and the "calm" setting.</div>
  <div class="panel">Severity always pairs colour with a word. Colour-blind players read CRITICAL, not red.</div>
  <div class="panel">Every colour pair still runs through the design:check contrast gate (WCAG 2.x) before it ships.</div>
</div>`;
}

function severityLadder() {
  const rows = Object.entries(source.severity)
    .filter(([k]) => k !== 'comment')
    .map(([level, hue]) => {
      const solid = data.semantic.light[`severity.${level}.indicator`];
      const text = data.semantic.light[`severity.${level}.text`];
      const surface = data.semantic.light[`severity.${level}.surface`];
      const r = contrastRatio(text, surface);
      return `<tr>
      <td><span class="sev-dot" style="background:var(--color-severity-${level}-indicator)"></span> <strong>${esc(level)}</strong></td>
      <td><code>${esc(hue)}</code></td>
      <td><span class="badge" style="background:var(--color-severity-${level}-surface);border-color:var(--color-severity-${level}-border);color:var(--color-severity-${level}-text)">${esc(level)}</span></td>
      <td><code>${solid}</code></td>
      <td>${r.toFixed(2)}:1</td>
    </tr>`;
    })
    .join('');
  return `<table class="data-table">
  <thead><tr><th>Level</th><th>Hue</th><th>Chip</th><th>Indicator</th><th>Label contrast</th></tr></thead>
  <tbody>${rows}</tbody>
</table>`;
}

function semanticTable() {
  const groups = {};
  for (const token of Object.keys(data.semantic.light)) {
    const g = token.split('.')[0];
    (groups[g] = groups[g] ?? []).push(token);
  }
  return Object.entries(groups)
    .map(
      ([group, tokens]) => `
<details class="sg-group"${group === 'surface' || group === 'content' ? ' open' : ''}>
  <summary><strong>${esc(group)}</strong> <span class="muted">(${tokens.length} tokens)</span></summary>
  <table class="data-table">
    <thead><tr><th>Token</th><th>CSS variable</th><th>Light</th><th>Dark</th></tr></thead>
    <tbody>
      ${tokens
        .map((t) => {
          const v = `--color-${t.replace(/\./g, '-').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;
          return `<tr>
          <td><code>${esc(t)}</code></td>
          <td><code class="muted">${esc(v)}</code></td>
          <td><span class="sg-chip" style="background:${data.semantic.light[t]}"></span><code>${data.semantic.light[t]}</code></td>
          <td><span class="sg-chip" style="background:${data.semantic.dark[t]}"></span><code>${data.semantic.dark[t]}</code></td>
        </tr>`;
        })
        .join('')}
    </tbody>
  </table>
</details>`,
    )
    .join('');
}

function contrastEvidence() {
  const pairs = [
    ['content.primary', 'surface.canvas', 4.5],
    ['content.secondary', 'surface.canvas', 4.5],
    ['content.tertiary', 'surface.canvas', 3.0],
    ['accent.on-solid', 'accent.solid-text', 4.5],
    ['danger.on-solid', 'danger.solid-text', 4.5],
    ['accent.text', 'accent.surface', 4.5],
    ['border.default', 'surface.canvas', 3.0],
    ['focus.ring', 'surface.canvas', 3.0],
  ];
  const key = (t) => t.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const rows = pairs
    .map(([fgRaw, bgRaw, floor]) => {
      const fg = key(fgRaw);
      const bg = key(bgRaw);
      const cells = ['light', 'dark']
        .map((theme) => {
          const f = data.semantic[theme][fg];
          const b = data.semantic[theme][bg];
          if (!f || !b) return '<td class="muted">n/a</td>';
          const r = contrastRatio(f, b);
          return `<td><strong>${r.toFixed(2)}:1</strong> ${r >= floor ? '<span class="ok">pass</span>' : '<span class="fail">FAIL</span>'}</td>`;
        })
        .join('');
      return `<tr><td><code>${esc(fgRaw)}</code> on <code>${esc(bgRaw)}</code></td><td>${floor}:1</td>${cells}</tr>`;
    })
    .join('');
  return `<table class="data-table">
  <thead><tr><th>Pair</th><th>Floor</th><th>Light</th><th>Dark</th></tr></thead>
  <tbody>${rows}</tbody>
</table>`;
}

function typography() {
  return Object.entries(source.typography.scale)
    .reverse()
    .map(
      ([name, v]) => `<div class="sg-type-row">
    <code class="sg-type-row__name">${esc(name)}</code>
    <span class="muted sg-type-row__meta">${v.size}px / ${v.lineHeight} / ${v.tracking}em</span>
    <p style="font-size:var(--text-${name});line-height:var(--leading-${name});letter-spacing:var(--tracking-${name});margin:0">
      Injection sinks reachable from untrusted input
    </p>
  </div>`,
    )
    .join('');
}

function scales() {
  const space = Object.entries(source.dimensions.space)
    .filter(([k]) => k !== 'comment')
    .map(
      ([k, v]) =>
        `<div class="sg-scale-row"><code>--space-${k}</code><span class="sg-bar" style="width:${v}px"></span><span class="muted">${v}px</span></div>`,
    )
    .join('');
  const radius = Object.entries(source.dimensions.radius)
    .map(
      ([k, v]) =>
        `<div class="sg-scale-row"><code>--radius-${k}</code><span class="sg-radius" style="border-radius:${v}px"></span><span class="muted">${v}px</span></div>`,
    )
    .join('');
  const elevation = ['none', 'sm', 'md', 'lg', 'xl']
    .map(
      (k) =>
        `<div class="sg-elev" style="box-shadow:var(--shadow-${k})"><code>--shadow-${k}</code></div>`,
    )
    .join('');
  return { space, radius, elevation };
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

const { space, radius, elevation } = scales();
const totalTokens = Object.keys(data.semantic.light).length;
const totalSteps = Object.keys(data.ramps.light).length * 12;

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>Design System - CTF Platform</title>
    <!--
      GENERATED by design-system/scripts/build-styleguide.mjs - do not edit.

      This page links the product's real tokens.css and styles.css, so every
      swatch and component below is the shipping artefact rather than a copy.
    -->
    <script>
      (function () {
        try {
          var s = localStorage.getItem('ctf-theme');
          if (s === 'light' || s === 'dark') document.documentElement.setAttribute('data-theme', s);
          var d = localStorage.getItem('ctf-density');
          if (d) document.documentElement.setAttribute('data-density', d);
        } catch (e) {}
      })();
    </script>
    <link rel="stylesheet" href="./fonts/fonts.css" />
    <link rel="stylesheet" href="./tokens.css" />
    <link rel="stylesheet" href="./styles.css" />
    <style>
      .sg-grid--wide { grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: var(--space-8); }
      .sg-id-swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: var(--space-4); }
      .sg-id-swatch__chip { display: block; height: 52px; box-shadow: 0 0 0 3px var(--color-border-frame); }
      .sg-wrap { max-width: 1180px; margin: 0 auto; padding: var(--space-6) var(--space-5) var(--space-16); }
      .sg-head { position: sticky; top: 0; z-index: 50; background: var(--color-surface-canvas);
        border-bottom: 1px solid var(--color-border-default); padding: var(--space-4) var(--space-5);
        display: flex; gap: var(--space-4); align-items: center; justify-content: space-between; flex-wrap: wrap; }
      .sg-head h1 { margin: 0; font-size: var(--text-xl); letter-spacing: -0.02em; }
      .sg-controls { display: flex; gap: var(--space-2); }
      .sg-controls button { width: auto; min-height: var(--size-control-lg); }
      .sg-section { margin-top: var(--space-12); scroll-margin-top: 84px; }
      .sg-section > h2 { font-size: var(--text-2xl); margin: 0 0 var(--space-2);
        color: var(--color-content-primary); letter-spacing: -0.02em; }
      .sg-section > .sg-lede { margin: 0 0 var(--space-5); max-width: 68ch; color: var(--color-content-secondary); }
      .sg-note { color: var(--color-content-secondary); font-size: var(--text-sm); max-width: 74ch; margin: 0 0 var(--space-3); }
      .sg-ramp { margin-bottom: var(--space-8); }
      .sg-ramp__head { display: flex; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
      .sg-ramp__head h3 { margin: 0 0 var(--space-1); font-size: var(--text-lg); text-transform: capitalize; }
      .sg-ramp__anchor { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); }
      .sg-steps { display: grid; grid-template-columns: repeat(12, 1fr); gap: 2px; margin-bottom: 2px; }
      .sg-steps--dark { opacity: 0.95; }
      @media (max-width: 900px) { .sg-steps { grid-template-columns: repeat(6, 1fr); } }
      .sg-step { display: flex; flex-direction: column; gap: 2px; font-size: 10px; min-width: 0; }
      .sg-step__sw { display: block; height: 44px; background: var(--sw); border: 1px solid var(--color-border-subtle); border-radius: var(--radius-sm); }
      .sg-step__n { font-weight: 700; color: var(--color-content-primary); }
      .sg-step__hex { font-size: 9px; color: var(--color-content-secondary); overflow: hidden; text-overflow: ellipsis; }
      .sg-step__use { font-size: 9px; color: var(--color-content-tertiary); }
      .sg-chip { display: inline-block; width: 14px; height: 14px; border-radius: 3px; border: 1px solid var(--color-border-subtle); vertical-align: -2px; margin-right: 6px; }
      .sev-dot { display: inline-block; width: 10px; height: 10px; border-radius: 999px; margin-right: 6px; }
      .sg-group { margin-bottom: var(--space-3); border: 1px solid var(--color-border-subtle); border-radius: var(--radius-md); padding: var(--space-3); }
      .sg-group summary { cursor: pointer; }
      .sg-grid { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); }
      .sg-demo { border: 1px solid var(--color-border-subtle); border-radius: var(--radius-md); padding: var(--space-4); background: var(--color-surface-raised); }
      .sg-demo h4 { margin: 0 0 var(--space-3); font-size: var(--text-sm); text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-content-secondary); }
      .sg-row { display: flex; gap: var(--space-2); flex-wrap: wrap; align-items: center; }
      .sg-row button, .sg-row a.btn-link { width: auto; }
      .sg-type-row { display: grid; grid-template-columns: 90px 190px 1fr; gap: var(--space-3); align-items: baseline; padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border-subtle); }
      @media (max-width: 760px) { .sg-type-row { grid-template-columns: 1fr; } }
      .sg-type-row__meta { font-size: var(--text-xs); }
      .sg-scale-row { display: flex; align-items: center; gap: var(--space-3); padding: 3px 0; font-size: var(--text-xs); }
      .sg-scale-row code { min-width: 130px; }
      .sg-bar { height: 14px; background: var(--color-accent-solid); border-radius: 3px; }
      .sg-radius { width: 46px; height: 30px; background: var(--color-accent-surface); border: 1px solid var(--color-accent-border); }
      .sg-elev { padding: var(--space-4); border-radius: var(--radius-md); background: var(--color-surface-raised); text-align: center; }
      .ok { color: var(--color-success-text); font-weight: 600; }
      .fail { color: var(--color-danger-text); font-weight: 700; }
      .sg-toc { display: flex; gap: var(--space-2); flex-wrap: wrap; margin-bottom: var(--space-6); }
      .sg-toc a { font-size: var(--text-sm); }
      .sg-focus-demo:focus-visible { outline: none; box-shadow: var(--focus-ring-shadow); }
    </style>
  </head>
  <body>
    <header class="sg-head">
      <div>
        <h1>CTF Platform Design System</h1>
        <p class="muted" style="margin:2px 0 0;font-size:var(--text-sm)">
          v${source.meta.version} &middot; ${totalSteps} ramp steps &middot; ${totalTokens} semantic tokens &middot; ${source.meta.accessibilityFloor}
        </p>
      </div>
      <div class="sg-controls">
        <button type="button" id="sgTheme">Theme: system</button>
        <button type="button" id="sgDensity">Density: comfortable</button>
      </div>
    </header>

    <div class="sg-wrap">
      <nav class="sg-toc" aria-label="Sections">
        <a class="tab" href="#identity">Amber on ink</a>
        <a class="tab" href="#ramps">Ramps</a>
        <a class="tab" href="#severity">Severity</a>
        <a class="tab" href="#semantic">Semantic tokens</a>
        <a class="tab" href="#contrast">Contrast evidence</a>
        <a class="tab" href="#components">Components</a>
        <a class="tab" href="#type">Typography</a>
        <a class="tab" href="#scales">Space, radius, elevation</a>
      </nav>

      <section class="sg-section" id="identity">
        <h2>Amber on ink</h2>
        <p class="sg-lede">
          The same six palette anchors, pushed to a CRT terminal: in the dark theme the ink
          becomes the void, amber the phosphor, the warm fan the severity ladder, and jade stays
          the only pass colour. The light theme keeps the same pixel layout in light colours.
        </p>
        ${identity()}
      </section>

      <section class="sg-section" id="ramps">
        <h2>Colour ramps</h2>
        <p class="sg-lede">
          Twelve steps per hue, generated in OKLCH so each step is a uniform perceptual
          distance from the last. Step 9 is the exact palette anchor. Steps 11 and 12 are
          <em>solved</em> against step 3 to guarantee 4.5:1 and 7:1, rather than chosen by eye.
        </p>
        ${ramps()}
      </section>

      <section class="sg-section" id="severity">
        <h2>Severity ladder</h2>
        <p class="sg-lede">
          The palette's warm fan is already ordered by heat, so severity maps onto it directly
          rather than being invented separately. Severity must never be conveyed by colour alone
          (WCAG 1.4.1) - every chip below carries a text label.
        </p>
        ${severityLadder()}
      </section>

      <section class="sg-section" id="semantic">
        <h2>Semantic tokens</h2>
        <p class="sg-lede">
          Components name only these. Raw ramp steps (<code>--ctf-amber-9</code>) are for the
          token layer itself; using one in a component is what breaks theming.
        </p>
        ${semanticTable()}
      </section>

      <section class="sg-section" id="contrast">
        <h2>Contrast evidence</h2>
        <p class="sg-lede">
          Computed from the token values at build time, not asserted. The full report covers
          every enforced pair - see <code>design-system/reports/contrast-report.md</code>.
        </p>
        ${contrastEvidence()}
      </section>

      <section class="sg-section" id="components">
        <h2>Components</h2>
        <p class="sg-lede">
          Rendered with the product's own stylesheet. Tab to any control to see the three-layer
          focus ring; switch theme above to check both.
        </p>
        <div class="sg-grid">
          <div class="sg-demo">
            <h4>Buttons</h4>
            <div class="sg-row">
              <button class="primary">Primary</button>
              <button class="secondary">Secondary</button>
              <button class="ghost">Ghost</button>
              <button class="danger">Danger</button>
            </div>
            <div class="sg-row" style="margin-top:var(--space-3)">
              <button class="primary" disabled>Disabled</button>
              <a class="btn-link" href="#components">Link CTA</a>
            </div>
          </div>

          <div class="sg-demo">
            <h4>Badges</h4>
            <div class="sg-row">
              <span class="badge">neutral</span>
              <span class="badge badge--accent">accent</span>
              <span class="badge badge--earth">earth</span>
              <span class="badge badge--danger">critical</span>
              <span class="badge badge--rose">rose</span>
              <span class="badge badge--ok">passed</span>
              <span class="badge badge--warn">warning</span>
            </div>
          </div>

          <div class="sg-demo">
            <h4>Alerts</h4>
            <div class="alert alert--info"><p class="alert__title">Info</p><p>Lab runs on 127.0.0.1 only.</p></div>
            <div class="alert alert--success" style="margin-top:var(--space-2)"><p class="alert__title">Passed</p><p>All checks green.</p></div>
            <div class="alert alert--warning" style="margin-top:var(--space-2)"><p class="alert__title">Warning</p><p>Baseline expires in 7 days.</p></div>
            <div class="alert alert--danger" style="margin-top:var(--space-2)"><p class="alert__title">Failed</p><p>Flag rejected.</p></div>
          </div>

          <div class="sg-demo">
            <h4>Form controls</h4>
            <label class="field-label" for="sg-in">Flag</label>
            <input id="sg-in" type="text" placeholder="CTF{...}" />
            <p class="field-hint">Placeholder is held to 4.5:1 - it gets no WCAG exemption.</p>
            <label class="field-label" for="sg-sel" style="margin-top:var(--space-3)">Difficulty</label>
            <select id="sg-sel"><option>easy</option><option>medium</option><option>hard</option></select>
            <p class="field-error">Validation error text</p>
          </div>

          <div class="sg-demo">
            <h4>Focus ring</h4>
            <p class="sg-note">
              Gap in the surface colour, brand amber band, then a high-contrast edge. The gap is
              what lets an amber ring sit on an amber button and still satisfy SC 2.4.11.
            </p>
            <div class="sg-row">
              <button class="primary sg-focus-demo">Tab to me</button>
              <button class="secondary sg-focus-demo">And me</button>
            </div>
          </div>

          <div class="sg-demo">
            <h4>Project card</h4>
            <div class="card project-card">
              <div class="project-card__header">
                <span class="project-card__logo-shell"><span class="project-card__glyph">K8</span></span>
                <h3 class="project-card__title">Kubernetes Security</h3>
              </div>
              <p class="muted">Pixel panel with the glyph in a phosphor frame.</p>
              <div class="project-card__meta"><span class="badge badge--accent">12 challenges</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="sg-section" id="type">
        <h2>Typography</h2>
        <p class="sg-lede">Modular scale, minor third (1.2) from a 16px base.</p>
        ${typography()}
      </section>

      <section class="sg-section" id="scales">
        <h2>Space, radius, elevation</h2>
        <div class="sg-grid">
          <div class="sg-demo"><h4>Space (4px grid)</h4>${space}</div>
          <div class="sg-demo"><h4>Radius</h4>${radius}</div>
          <div class="sg-demo"><h4>Elevation</h4><div style="display:grid;gap:var(--space-4)">${elevation}</div></div>
        </div>
      </section>
    </div>

    <script>
      (function () {
        var themes = ['system', 'light', 'dark'];
        var densities = ['comfortable', 'compact', 'spacious'];
        function cycle(list, current) { return list[(list.indexOf(current) + 1) % list.length]; }

        var tBtn = document.getElementById('sgTheme');
        var dBtn = document.getElementById('sgDensity');
        var theme = localStorage.getItem('ctf-theme') || 'system';
        var density = localStorage.getItem('ctf-density') || 'comfortable';

        function applyTheme() {
          if (theme === 'system') document.documentElement.removeAttribute('data-theme');
          else document.documentElement.setAttribute('data-theme', theme);
          tBtn.textContent = 'Theme: ' + theme;
          try { theme === 'system' ? localStorage.removeItem('ctf-theme') : localStorage.setItem('ctf-theme', theme); } catch (e) {}
        }
        function applyDensity() {
          if (density === 'comfortable') document.documentElement.removeAttribute('data-density');
          else document.documentElement.setAttribute('data-density', density);
          dBtn.textContent = 'Density: ' + density;
          try { density === 'comfortable' ? localStorage.removeItem('ctf-density') : localStorage.setItem('ctf-density', density); } catch (e) {}
        }
        tBtn.addEventListener('click', function () { theme = cycle(themes, theme); applyTheme(); });
        dBtn.addEventListener('click', function () { density = cycle(densities, density); applyDensity(); });
        applyTheme(); applyDensity();
      })();
    </script>
  </body>
</html>
`;

const OUT = resolve(REPO, 'ui/localhost-ui/src/public/styleguide.html');
writeFileSync(OUT, html, 'utf8');
console.log(`wrote ${OUT.replace(REPO, '.').replace(/\\/g, '/')}`);
console.log(`  ${totalSteps} ramp steps, ${totalTokens} semantic tokens, both themes`);
console.log('  serve with `npm run ui`, then open http://127.0.0.1:3000/styleguide.html');
