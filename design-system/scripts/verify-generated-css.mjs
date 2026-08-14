/**
 * Structural assertions on the generated stylesheets.
 *
 * The contrast report argues that an amber focus ring may legally wrap an amber
 * button because a surface-coloured gap separates them. That argument is only
 * true while the CSS actually paints the gap - so it is asserted here rather
 * than trusted. If someone simplifies the focus token down to a single ring,
 * this fails and the accessibility claim stops being silently false.
 *
 * Also checks that every var() reference resolves and that both surfaces got
 * byte-identical token blocks, since drift between them is invisible until a
 * component looks wrong on one surface only.
 *
 * Run: node design-system/scripts/verify-generated-css.mjs
 */

import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');

const SHEETS = [
  'ui/localhost-ui/src/public/tokens.css',
  'gitpage/src/generated/tokens.css',
];

/** @type {string[]} */
const failures = [];
const pass = (msg) => console.log(`  ok    ${msg}`);
const fail = (msg) => {
  console.log(`  FAIL  ${msg}`);
  failures.push(msg);
};

for (const rel of SHEETS) {
  const path = resolve(REPO, rel);
  console.log(`\n${rel}`);

  if (!existsSync(path)) {
    fail(`missing - run: node design-system/scripts/build-css.mjs`);
    continue;
  }
  const css = readFileSync(path, 'utf8');

  /* --- focus ring must keep all three layers --- */
  const shadow = css.match(/--focus-ring-shadow:\s*([^;]+);/);
  if (!shadow) {
    fail('no --focus-ring-shadow declared');
  } else {
    const decl = shadow[1];
    const layers = decl.split(/,(?![^(]*\))/).length;
    const hasGap = decl.includes('--color-focus-ring-offset');
    const hasBand = decl.includes('--color-focus-ring)');
    const hasEdge = decl.includes('--color-focus-ring-contrast');

    if (layers !== 3) fail(`focus ring has ${layers} layers, expected 3`);
    else pass('focus ring has 3 layers');

    if (!hasGap) fail('focus ring lost the surface-coloured gap - the SC 2.4.11 argument in the contrast report no longer holds');
    else pass('focus ring paints the surface-coloured gap');

    if (!hasBand) fail('focus ring lost the brand band');
    else pass('focus ring keeps the brand band');

    if (!hasEdge) fail('focus ring lost the high-contrast outer edge');
    else pass('focus ring keeps the high-contrast outer edge');
  }

  /* --- forced-colors fallback must exist ---
   * box-shadow is dropped entirely in forced-colors mode, so without an
   * outline fallback keyboard users get no focus indicator at all. */
  if (!/@media\s*\(forced-colors:\s*active\)/.test(css)) {
    fail('no forced-colors block - box-shadow focus rings vanish in Windows High Contrast');
  } else if (!/forced-colors[\s\S]*?outline:\s*\d+px solid Highlight/.test(css)) {
    fail('forced-colors block does not restore an outline-based focus indicator');
  } else {
    pass('forced-colors restores an outline focus indicator');
  }

  /* --- reduced motion --- */
  if (!/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(css)) {
    fail('no prefers-reduced-motion block');
  } else if (/prefers-reduced-motion[\s\S]*?--duration-[a-z]+:\s*0ms/.test(css)) {
    fail('reduced motion sets 0ms - use 1ms so transitionend/animationend still fire');
  } else {
    pass('reduced motion collapses durations without breaking transition events');
  }

  /* --- dark theme reachable both ways --- */
  const hasMediaDark = /@media\s*\(prefers-color-scheme:\s*dark\)/.test(css);
  const hasAttrDark = /\[data-theme=['"]dark['"]\]/.test(css);
  const guardsExplicitLight = /:root:not\(\[data-theme=['"]light['"]\]\)/.test(css);
  if (!hasMediaDark || !hasAttrDark) fail('dark theme must be reachable by both OS preference and explicit attribute');
  else pass('dark theme reachable by OS preference and explicit attribute');
  if (!guardsExplicitLight) fail('prefers-color-scheme block does not exclude an explicit light choice - OS would override the user');
  else pass('explicit light choice survives a dark OS preference');

  /* --- every var() resolves --- */
  const declared = new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gim)].map((m) => m[1]));
  const referenced = [...css.matchAll(/var\((--[a-z0-9-]+)/gi)].map((m) => m[1]);
  const undef = [...new Set(referenced)].filter((v) => !declared.has(v));
  if (undef.length) fail(`undefined custom properties: ${undef.join(', ')}`);
  else pass(`all ${new Set(referenced).size} var() references resolve (${declared.size} declared)`);
}

/* --- both surfaces must carry identical token blocks --- */
console.log('\ncross-surface parity');
const [a, b] = SHEETS.map((rel) => (existsSync(resolve(REPO, rel)) ? readFileSync(resolve(REPO, rel), 'utf8') : null));
if (a && b) {
  if (a === b) pass('localhost-ui and gitpage share byte-identical tokens');
  else fail('token stylesheets differ between surfaces - regenerate with build-css.mjs');
}

console.log(
  failures.length
    ? `\n${failures.length} structural check(s) failed`
    : '\nall structural checks passed',
);
process.exit(failures.length ? 1 : 0);
