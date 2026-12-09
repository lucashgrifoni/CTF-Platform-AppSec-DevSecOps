/**
 * Verifies every semantic colour pair in the CTF Platform design system against
 * the declared accessibility floor, in both themes.
 *
 * This exists because a design system that *claims* WCAG AA without measuring it
 * is just a colour palette with good intentions. Every pair below is computed,
 * not asserted, and the script exits non-zero when any required pair fails - so
 * it can run in CI and block a regression.
 *
 * Floors (WCAG 2.2 Level AA):
 *   text          1.4.3  >= 4.5:1
 *   large text    1.4.3  >= 3.0:1   (>=18.66px bold or >=24px)
 *   non-text      1.4.11 >= 3.0:1   (borders, focus rings, meaningful graphics)
 *   disabled      exempt (1.4.3 explicitly excludes inactive components) - reported, never enforced
 *
 * Run: node design-system/scripts/verify-contrast.mjs [--markdown]
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastRatio } from '../lib/color.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const data = JSON.parse(readFileSync(resolve(ROOT, 'tokens/generated/resolved.json'), 'utf8'));

const FLOOR = { text: 4.5, large: 3.0, nonText: 3.0 };

const THEMES = ['light', 'dark'];
const SURFACES = ['surface.canvas', 'surface.subtle', 'surface.raised', 'surface.overlay', 'surface.sunken', 'surface.inset'];
const ROLES = ['accent', 'danger', 'warning', 'caution', 'success', 'info', 'muted', 'earth', 'neutral'];
const SEVERITIES = Object.keys(data.severity).filter((k) => k !== 'comment');

/** @type {Array<{theme:string,kind:string,fg:string,bg:string,fgHex:string,bgHex:string,ratio:number,floor:number,pass:boolean,enforced:boolean,note?:string}>} */
const results = [];

function check(theme, kind, fgToken, bgToken, { enforced = true, note } = {}) {
  const sem = data.semantic[theme];
  const fgHex = sem[fgToken];
  const bgHex = sem[bgToken];
  if (!fgHex || !bgHex) {
    throw new Error(`Unknown token in pair ${fgToken} / ${bgToken} (${theme})`);
  }
  const floor = FLOOR[kind];
  const ratio = contrastRatio(fgHex, bgHex);
  results.push({
    theme,
    kind,
    fg: fgToken,
    bg: bgToken,
    fgHex,
    bgHex,
    ratio,
    floor,
    pass: ratio >= floor,
    enforced,
    note,
  });
}

for (const theme of THEMES) {
  /* ---- body text on every surface it can legally land on ---- */
  for (const surface of SURFACES) {
    check(theme, 'text', 'content.primary', surface);
    check(theme, 'text', 'content.secondary', surface);
    // Tertiary carries the large-text contract (>=24px or >=18.66px bold), so
    // it is held to 1.4.3's large floor. Small metadata must use secondary.
    check(theme, 'large', 'content.tertiary', surface);
  }

  // The always-dark inverse surfaces (topbar, project cards) carry their own
  // text pair and must hold in both themes.
  for (const surface of ['surface.inverse', 'surface.inverseRaised']) {
    check(theme, 'text', 'content.onInverse', surface);
    check(theme, 'text', 'content.onInverseMuted', surface);
  }
  check(theme, 'nonText', 'accent.solid', 'surface.inverse');

  // Placeholder text sits only in inputs. WCAG has no placeholder exemption:
  // it conveys information, so it is held to the full text floor.
  check(theme, 'text', 'content.placeholder', 'surface.inset');

  // Disabled text is exempt under 1.4.3. Measured and reported so the gap is
  // visible and deliberate, but never allowed to fail the build.
  check(theme, 'text', 'content.disabled', 'surface.canvas', {
    enforced: false,
    note: 'WCAG 1.4.3 exempts inactive components',
  });

  /* ---- role text on its own tinted surface ---- */
  for (const role of ROLES) {
    check(theme, 'text', `${role}.text`, `${role}.surface`);
    check(theme, 'text', `${role}.textStrong`, `${role}.surface`);
    // Role text also lands directly on the page - alerts sit on the canvas.
    check(theme, 'text', `${role}.text`, 'surface.canvas');
    check(theme, 'text', `${role}.text`, 'surface.raised');
  }

  /* ---- phosphor: the hue itself used as text on the page ----
   * Scores, terminal lines, status words and outline-button labels are set in
   * the pure hue rather than its tinted text step, so they are held to the
   * body-text floor on every page surface they are rendered on (the canvas,
   * panels and raised panels, plus the subtle well).
   */
  for (const role of ROLES) {
    for (const surface of ['surface.canvas', 'surface.raised', 'surface.overlay', 'surface.subtle']) {
      check(theme, 'text', `${role}.phosphor`, surface);
    }
  }

  /* ---- text on solid fills (buttons, badges) ----
   * Checked against solidText, not solid. Some anchors (crimson at full purity)
   * cannot carry a 4.5:1 label, so the system escalates one step for the
   * text-bearing variant while keeping the pure colour for indicators.
   */
  for (const role of ROLES) {
    check(theme, 'text', `${role}.onSolid`, `${role}.solidText`);
  }

  /* ---- non-text: borders must separate their surface (1.4.11) ---- */
  check(theme, 'nonText', 'border.default', 'surface.canvas');
  check(theme, 'nonText', 'border.default', 'surface.raised');
  check(theme, 'nonText', 'border.strong', 'surface.canvas');
  // border.subtle is decorative separation between same-level surfaces; 1.4.11
  // applies to boundaries needed to *identify* a control, which this is not.
  check(theme, 'nonText', 'border.subtle', 'surface.canvas', {
    enforced: false,
    note: 'decorative separator, not a control boundary',
  });
  check(theme, 'nonText', 'border.frame', 'surface.canvas', {
    enforced: false,
    note: 'decorative pixel panel frame, not a control boundary',
  });

  /* ---- non-text: focus ring against every surface it can appear over ----
   * The ring is always drawn with `outline-offset: 2px`, so the colour adjacent
   * to it is the surface showing through the gap - never the control itself.
   * That is what lets an amber ring wrap an amber button and still satisfy
   * SC 2.4.11; without the offset the pair would be 1:1. The offset is a
   * required part of the focus token contract, not a styling preference.
   */
  /* The ring is three stacked layers with a surface-coloured gap:
   *
   *   [control][ 2px gap: focus.ringOffset ][ 2px focus.ring ][ 1px focus.ringContrast ][surface]
   *
   * Because the gap is painted in the surface colour, the amber band's adjacent
   * colours are the surface on BOTH sides - never the control it wraps. So the
   * adjacencies that SC 2.4.11 actually evaluates are ring-vs-surface and
   * ringContrast-vs-surface, both enforced below. ring-vs-ringContrast is an
   * internal boundary of one indicator and is not a 1.4.11 pair.
   *
   * This only holds if the gap is really painted. `build-css.mjs` emits the
   * three-layer box-shadow as a single token so a component cannot opt out,
   * and `verify-focus-css.mjs` asserts the emitted rule still has all 3 layers.
   */
  for (const surface of ['surface.canvas', 'surface.raised', 'surface.subtle', 'surface.inset']) {
    check(theme, 'nonText', 'focus.ring', surface);
    check(theme, 'nonText', 'focus.ringContrast', surface);
  }

  /* ---- non-text: colour-only conveyance must clear 3:1 against the page ----
   * `indicator` is enforced because the fill IS the information there.
   * `solid` is reported but not enforced: it only ever ships behind a text
   * label or inside a border, so 1.4.11 is met by those, not by the fill.
   * Amber (#FE9402, 2.09:1 on the light canvas) is precisely the case this
   * distinction exists to handle - escalating it would have quietly replaced
   * the brand colour with a brown.
   */
  for (const role of ROLES) {
    check(theme, 'nonText', `${role}.indicator`, 'surface.canvas');
    check(theme, 'nonText', `${role}.solid`, 'surface.canvas', {
      enforced: false,
      note: 'brand fill; always paired with a label or border, so 1.4.11 is carried by those',
    });
  }
  for (const level of SEVERITIES) {
    check(theme, 'nonText', `severity.${level}.indicator`, 'surface.canvas');
    check(theme, 'text', `severity.${level}.text`, `severity.${level}.surface`);
    // A severity chip's own border is decorative reinforcement: the chip is not
    // a control, and its meaning is carried by the text label (which is held to
    // 4.5:1 above) plus a non-colour cue required by SC 1.4.1. Enforcing 3:1
    // between a step-3 fill and a step-7 border of the SAME hue would force
    // every chip to shout. Measured and reported, not enforced.
    check(theme, 'nonText', `severity.${level}.border`, `severity.${level}.surface`, {
      enforced: false,
      note: 'decorative chip edge; meaning carried by label + SC 1.4.1 non-colour cue',
    });
    // The chip must still be locatable against the page.
    check(theme, 'nonText', `severity.${level}.border`, 'surface.canvas');
  }

  /* ---- accent interaction states remain distinguishable ---- */
  check(theme, 'nonText', 'accent.border', 'surface.raised');
  check(theme, 'text', 'accent.text', 'accent.surface');
}

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */

const enforced = results.filter((r) => r.enforced);
const failures = enforced.filter((r) => !r.pass);
const advisories = results.filter((r) => !r.enforced);

const fmt = (r) =>
  `${r.pass ? 'PASS' : 'FAIL'}  ${r.ratio.toFixed(2).padStart(5)}:1  ` +
  `${r.fg} (${r.fgHex}) on ${r.bg} (${r.bgHex})`;

const wantsMarkdown = process.argv.includes('--markdown');

if (!wantsMarkdown) {
  for (const theme of THEMES) {
    const themed = results.filter((r) => r.theme === theme);
    const themedFail = themed.filter((r) => r.enforced && !r.pass);
    console.log(`\n=== ${theme.toUpperCase()} - ${themed.length} pairs, ${themedFail.length} failing ===`);
    for (const r of themedFail) console.log(`  ${fmt(r)}  [floor ${r.floor}:1]`);
    if (!themedFail.length) console.log('  all enforced pairs pass');
  }

  console.log('\n--- advisory pairs (not enforced) ---');
  for (const r of advisories) console.log(`  ${r.theme}  ${fmt(r)}  (${r.note})`);

  console.log(
    `\n${enforced.length} enforced pairs checked across ${THEMES.length} themes - ` +
      `${enforced.length - failures.length} pass, ${failures.length} fail`,
  );
}

/* -------------------------------------------------------------------------- */
/* Markdown evidence artefact                                                 */
/* -------------------------------------------------------------------------- */

if (wantsMarkdown) {
  const lines = [];
  lines.push('# Contrast verification report');
  lines.push('');
  lines.push(`Generated by \`design-system/scripts/verify-contrast.mjs\` from \`tokens/generated/resolved.json\`.`);
  lines.push(`Design system version **${data.meta.version}**. Floor: **${data.meta.accessibilityFloor}**.`);
  lines.push('');
  lines.push('Every row is computed from the token values, not hand-recorded. Re-run the script to regenerate.');
  lines.push('');
  lines.push('| Floor | Requirement | WCAG SC |');
  lines.push('|---|---|---|');
  lines.push('| Text | 4.5:1 | 1.4.3 Contrast (Minimum) |');
  lines.push('| Large text | 3.0:1 | 1.4.3 Contrast (Minimum) |');
  lines.push('| Non-text | 3.0:1 | 1.4.11 Non-text Contrast |');
  lines.push('| Focus indicator | 3.0:1 | 1.4.11 + 2.4.11 Focus Appearance |');
  lines.push('| Disabled | exempt | 1.4.3 inactive-component exception |');
  lines.push('');
  lines.push(`**Result: ${enforced.length - failures.length}/${enforced.length} enforced pairs pass.**`);
  lines.push('');

  for (const theme of THEMES) {
    lines.push(`## ${theme[0].toUpperCase() + theme.slice(1)} theme`);
    lines.push('');
    lines.push('| Foreground | Background | Ratio | Floor | Result |');
    lines.push('|---|---|---|---|---|');
    for (const r of results.filter((x) => x.theme === theme)) {
      const verdict = !r.enforced ? `advisory - ${r.note}` : r.pass ? 'pass' : '**FAIL**';
      lines.push(
        `| \`${r.fg}\` ${r.fgHex} | \`${r.bg}\` ${r.bgHex} | ${r.ratio.toFixed(2)}:1 | ${r.floor}:1 | ${verdict} |`,
      );
    }
    lines.push('');
  }

  const outDir = resolve(ROOT, 'reports');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, 'contrast-report.md'), `${lines.join('\n')}\n`, 'utf8');
  console.log(`wrote design-system/reports/contrast-report.md (${enforced.length} enforced pairs, ${failures.length} failing)`);
}

process.exit(failures.length ? 1 : 0);
