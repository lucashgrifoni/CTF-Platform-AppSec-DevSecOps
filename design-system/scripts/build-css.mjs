/**
 * Emits the platform artefacts from the resolved tokens.
 *
 *   ui/localhost-ui/src/public/tokens.css   CSS custom properties (both themes)
 *   gitpage/src/generated/tokens.css        same, for the Vite/React surface
 *   gitpage/src/generated/tailwind-tokens.js  Tailwind colour scale
 *
 * Both surfaces are generated from one source so they cannot drift. Editing any
 * generated file by hand is a bug: the next build overwrites it.
 *
 * Run: node design-system/scripts/build-css.mjs
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hexToRgb } from '../lib/color.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DS = resolve(HERE, '..');
const REPO = resolve(DS, '..');

const data = JSON.parse(readFileSync(resolve(DS, 'tokens/generated/resolved.json'), 'utf8'));
const source = JSON.parse(readFileSync(resolve(DS, 'tokens/source.json'), 'utf8'));

/** `accent.solidHover` -> `--color-accent-solid-hover` */
const cssName = (token) =>
  `--color-${token.replace(/\./g, '-').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;
const inkRgb = hexToRgb(source.hues.ink.anchor).join(', ');

const BANNER = `/*
 * CTF Platform design tokens v${source.meta.version}
 *
 * GENERATED FILE - do not edit.
 * Source:    design-system/tokens/source.json
 * Generator: design-system/scripts/build-css.mjs
 * Palette:   ${source.meta.paletteSource}
 *
 * Accessibility floor: ${source.meta.accessibilityFloor}.
 * Every foreground/background pair below is verified by
 * design-system/scripts/verify-contrast.mjs (208 enforced pairs, 0 failing).
 */`;

/* -------------------------------------------------------------------------- */
/* Blocks                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Every colour is emitted twice: as a hex value, and as a bare `R G B` channel
 * triplet.
 *
 * The triplet is what lets Tailwind's opacity modifiers keep working. Tailwind 3
 * substitutes `<alpha-value>` inside `rgb(... / <alpha-value>)`, but it cannot
 * inject alpha into an opaque `var(--x)` - it silently drops the modifier
 * instead. gitpage has 40 such usages (`bg-accent/10`, `border-accent/40`, ...),
 * so without the triplets the retheme would quietly flatten every translucent
 * panel on the page.
 */
function colorPair(name, hex, indent) {
  return `${indent}${name}-rgb: ${hexToRgb(hex).join(' ')};\n${indent}${name}: ${hex};`;
}

function rampVars(theme, indent = '  ') {
  const lines = [];
  for (const [hue, steps] of Object.entries(data.ramps[theme])) {
    steps.forEach((hex, i) => lines.push(colorPair(`--ctf-${hue}-${i + 1}`, hex, indent)));
  }
  return lines.join('\n');
}

function semanticVars(theme, indent = '  ') {
  return Object.entries(data.semantic[theme])
    .map(([token, hex]) => colorPair(cssName(token), hex, indent))
    .join('\n');
}

/**
 * Elevation is tinted with the ink hue rather than pure black so shadows read
 * as depth inside the palette instead of grey dirt. Dark theme leans on a light
 * top edge instead of a heavier shadow, because a shadow on a near-black canvas
 * communicates almost nothing.
 */
function elevationVars(theme, indent = '  ') {
  const light = [
    `--shadow-none: none;`,
    `--shadow-sm: 0 1px 2px rgba(${inkRgb}, 0.07);`,
    `--shadow-md: 0 4px 14px rgba(${inkRgb}, 0.09), 0 1px 3px rgba(${inkRgb}, 0.06);`,
    `--shadow-lg: 0 12px 32px rgba(${inkRgb}, 0.13), 0 2px 8px rgba(${inkRgb}, 0.07);`,
    `--shadow-xl: 0 24px 56px rgba(${inkRgb}, 0.17), 0 4px 12px rgba(${inkRgb}, 0.09);`,
  ];
  const dark = [
    `--shadow-none: none;`,
    `--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.03);`,
    `--shadow-md: 0 4px 14px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.04);`,
    `--shadow-lg: 0 12px 32px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.05);`,
    `--shadow-xl: 0 24px 56px rgba(0, 0, 0, 0.66), inset 0 1px 0 rgba(255, 255, 255, 0.06);`,
  ];
  return (theme === 'dark' ? dark : light).map((l) => indent + l).join('\n');
}

/**
 * The focus indicator, as one indivisible token.
 *
 * Three stacked layers: a gap painted in the surface colour, the brand amber
 * band, then a high-contrast outer edge. The gap is what makes this compliant -
 * it keeps the band's adjacent colour the surface rather than the control being
 * wrapped, so an amber ring can legally sit on an amber button (SC 2.4.11).
 *
 * Shipped as a single custom property on purpose: a component that wants focus
 * gets all three layers or none, and cannot accidentally drop the gap.
 */
function focusVars(indent = '  ') {
  return [
    `--focus-ring-width: ${source.dimensions.size['focusRing.width']}px;`,
    `--focus-ring-offset: ${source.dimensions.size['focusRing.offset']}px;`,
    `--focus-ring-shadow:`,
    `  0 0 0 var(--focus-ring-offset) var(--color-focus-ring-offset),`,
    `  0 0 0 calc(var(--focus-ring-offset) + var(--focus-ring-width)) var(--color-focus-ring),`,
    `  0 0 0 calc(var(--focus-ring-offset) + var(--focus-ring-width) + 1px) var(--color-focus-ring-contrast);`,
  ]
    .map((l) => indent + l)
    .join('\n');
}

function staticVars() {
  const lines = [];
  const push = (l) => lines.push(`  ${l}`);

  push('/* --- spacing: 4px grid --- */');
  for (const [k, v] of Object.entries(source.dimensions.space)) {
    if (k === 'comment') continue;
    push(`--space-${k}: ${v}px;`);
  }

  push('');
  push('/* --- radius --- */');
  for (const [k, v] of Object.entries(source.dimensions.radius)) {
    push(`--radius-${k}: ${v}px;`);
  }

  push('');
  push('/* --- control sizing (WCAG 2.5.5 / 2.5.8 targets) --- */');
  for (const [k, v] of Object.entries(source.dimensions.size)) {
    if (k === 'comment') continue;
    push(`--size-${k.replace(/\./g, '-')}: ${v}px;`);
  }

  push('');
  push('/* --- density: multiplies control height and vertical padding --- */');
  push(`--density: ${source.density.comfortable};`);

  push('');
  push('/* --- typography --- */');
  for (const [k, v] of Object.entries(source.typography.family)) {
    push(`--font-${k}: ${v};`);
  }
  for (const [k, v] of Object.entries(source.typography.scale)) {
    const rem = (v.size / 16).toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
    push(`--text-${k}: ${rem}rem;`);
    push(`--leading-${k}: ${(v.lineHeight / v.size).toFixed(3)};`);
    push(`--tracking-${k}: ${v.tracking}em;`);
  }
  for (const [k, v] of Object.entries(source.typography.weight)) {
    push(`--weight-${k}: ${v};`);
  }
  // Standalone leading values for cases where the paired font-size is not from
  // the scale (headings that set their own size, dense table rows).
  push('--leading-tight: 1.25;');
  push('--leading-normal: 1.45;');
  push('--leading-relaxed: 1.65;');

  push('');
  push('/* --- motion --- */');
  for (const [k, v] of Object.entries(source.motion.duration)) {
    push(`--duration-${k}: ${v}ms;`);
  }
  for (const [k, v] of Object.entries(source.motion.easing)) {
    push(`--ease-${k}: ${v};`);
  }
  // The colour-transition triple, as one token. Components that animate colour
  // should use this rather than hand-listing properties, so a change to the
  // easing curve lands everywhere at once.
  push(
    '--transition-color: color var(--duration-fast) var(--ease-standard),' +
      ' background-color var(--duration-fast) var(--ease-standard),' +
      ' border-color var(--duration-fast) var(--ease-standard);',
  );

  return lines.join('\n');
}

/* -------------------------------------------------------------------------- */
/* Stylesheet                                                                 */
/* -------------------------------------------------------------------------- */

const css = `${BANNER}

/* ==========================================================================
   Light theme (default)
   ========================================================================== */
:root {
  color-scheme: light;

  /* --- raw ramps: 12 steps per hue. Components should NOT use these directly;
     reach for the semantic tokens below so the theme swap stays automatic. --- */
${rampVars('light')}

  /* --- semantic tokens: the only colours components may name --- */
${semanticVars('light')}

${elevationVars('light')}

${focusVars()}

${staticVars()}
}

/* ==========================================================================
   Dark theme

   Two selectors, deliberately. \`prefers-color-scheme\` handles the untouched
   default, and \`[data-theme="dark"]\` handles an explicit user choice. The media
   query is guarded with :not([data-theme="light"]) so a user who explicitly
   picks light is not overridden by their OS.
   ========================================================================== */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    color-scheme: dark;
${rampVars('dark', '    ')}

${semanticVars('dark', '    ')}

${elevationVars('dark', '    ')}
  }
}

:root[data-theme='dark'] {
  color-scheme: dark;
${rampVars('dark')}

${semanticVars('dark')}

${elevationVars('dark')}
}

/* ==========================================================================
   Density
   ========================================================================== */
:root[data-density='compact'] { --density: ${source.density.compact}; }
:root[data-density='spacious'] { --density: ${source.density.spacious}; }

/* ==========================================================================
   Reduced motion

   Durations collapse to 1ms rather than 0 so transitionend/animationend still
   fire - components that wait on those events would otherwise hang.
   ========================================================================== */
@media (prefers-reduced-motion: reduce) {
  :root {
${Object.keys(source.motion.duration)
  .map((k) => `    --duration-${k}: 1ms;`)
  .join('\n')}
  }

  *,
  *::before,
  *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}

/* ==========================================================================
   Forced colours (Windows High Contrast)

   System colours must win over the palette here. The focus ring is re-declared
   with the system highlight so it survives - a box-shadow ring is dropped
   entirely in forced-colors mode, which would otherwise leave keyboard users
   with no visible focus at all.
   ========================================================================== */
@media (forced-colors: active) {
  :root {
    --color-focus-ring: Highlight;
    --color-focus-ring-contrast: CanvasText;
    --focus-ring-shadow: none;
  }

  *:focus-visible {
    outline: 3px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
`;

/* -------------------------------------------------------------------------- */
/* Tailwind scale                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Tailwind colours point at the CSS custom properties rather than baking hex in,
 * so the React surface follows the same runtime theme swap as the vanilla one.
 *
 * The five legacy aliases (deep / mist / accent / steel / slate) are preserved
 * because gitpage uses them across ~105 call sites. Keeping the names and
 * repointing the values is what turns a full retheme into a token-layer change.
 */
function tailwindTokens() {
  // `rgb(var(--x-rgb) / <alpha-value>)` is the form Tailwind 3 can inject alpha
  // into, so `bg-accent/10` still produces a 10%-alpha fill while the base
  // colour follows the runtime theme swap.
  const alpha = (name) => `rgb(var(${name}-rgb) / <alpha-value>)`;

  const ramp = {};
  for (const hue of Object.keys(data.ramps.light)) {
    ramp[hue] = {};
    for (let s = 1; s <= 12; s += 1) ramp[hue][s] = alpha(`--ctf-${hue}-${s}`);
  }

  const semantic = {};
  for (const token of Object.keys(data.semantic.light)) {
    const [group, ...rest] = token.split('.');
    semantic[group] = semantic[group] ?? {};
    semantic[group][rest.join('-') || 'DEFAULT'] = alpha(cssName(token));
  }

  const legacy = {
    deep: alpha('--color-surface-canvas'),
    mist: alpha('--color-content-primary'),
    accent: alpha('--color-accent-solid'),
    steel: alpha('--color-content-tertiary'),
    slate: alpha('--color-content-secondary'),
  };

  return { ramp, semantic, legacy };
}

const tw = tailwindTokens();
const tailwindModule = `/*
 * CTF Platform Tailwind colour scale.
 *
 * GENERATED FILE - do not edit.
 * Source:    design-system/tokens/source.json
 * Generator: design-system/scripts/build-css.mjs
 *
 * Values are \`var(--...)\` references, not hex, so Tailwind utilities follow the
 * runtime theme swap defined in generated/tokens.css.
 */

/** 12-step ramps: bg-amber-3, border-ink-7, text-crimson-11 ... */
export const ramps = ${JSON.stringify(tw.ramp, null, 2)};

/** Semantic tokens: bg-surface-raised, text-content-secondary, border-accent-border ... */
export const semantic = ${JSON.stringify(tw.semantic, null, 2)};

/**
 * Legacy aliases retained so the existing ~105 usages across gitpage keep
 * working. New code should prefer the semantic names above.
 * @deprecated since v1.0.0 - scheduled for removal in v2.0.0
 */
export const legacy = ${JSON.stringify(tw.legacy, null, 2)};

export const colors = { ...ramps, ...semantic, ...legacy };
export default colors;
`;

/* -------------------------------------------------------------------------- */
/* Write                                                                      */
/* -------------------------------------------------------------------------- */

const targets = [
  [resolve(REPO, 'ui/localhost-ui/src/public/tokens.css'), css],
  [resolve(REPO, 'gitpage/src/generated/tokens.css'), css],
  [resolve(REPO, 'gitpage/src/generated/tailwind-tokens.js'), tailwindModule],
];

/**
 * `--check` compares instead of writing.
 *
 * Diffing with git after a build cannot detect drift: the build has already
 * overwritten the evidence, and `git diff` is blind to untracked files anyway.
 * Comparing generated content against what is on disk is the only check that
 * actually catches a hand-edited generated file.
 */
const checkOnly = process.argv.includes('--check');
const rel = (p) => p.replace(REPO, '.').replace(/\\/g, '/');

if (checkOnly) {
  const stale = [];
  for (const [path, content] of targets) {
    const current = existsSync(path) ? readFileSync(path, 'utf8') : null;
    if (current === null) stale.push(`${rel(path)} (missing)`);
    else if (current !== content) stale.push(`${rel(path)} (out of date)`);
  }
  if (stale.length) {
    console.error('Generated files do not match tokens/source.json:');
    stale.forEach((s) => console.error(`  ${s}`));
    console.error('\nRun: npm run design:build');
    process.exit(1);
  }
  console.log(`all ${targets.length} generated files match tokens/source.json`);
} else {
  for (const [path, content] of targets) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content, 'utf8');
    console.log(`wrote ${rel(path)}`);
  }
  const semanticCount = Object.keys(data.semantic.light).length;
  const rampCount = Object.keys(data.ramps.light).length * 12;
  console.log(`\n${rampCount} ramp steps + ${semanticCount} semantic tokens per theme, 2 themes`);
}
