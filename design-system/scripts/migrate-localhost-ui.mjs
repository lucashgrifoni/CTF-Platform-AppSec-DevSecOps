/**
 * One-shot migration of ui/localhost-ui/src/public/styles.css onto the generated
 * token pipeline.
 *
 * Kept in the repo rather than run ad hoc so the rewrite stays reviewable.
 *
 * Why a script and not hand edits: there were 65 hardcoded colour usages across
 * 40 distinct values, plus a name collision (legacy `--color-surface-raised`
 * meant a grey surface, the generated token means a near-white card). Doing that
 * by hand invites exactly one silent mistake.
 *
 * NOT idempotent - it refuses to run twice, by design. The generic sweeps map
 * `var(--color-surface-raised)` to `--color-surface-subtle`, and the migration
 * also *produces* `--color-surface-raised` from the old `--color-surface`. A
 * second run would therefore rewrite the newly-correct tokens into the wrong
 * ones. The guard below is what stops that from being a silent corruption.
 *
 * Run: node design-system/scripts/migrate-localhost-ui.mjs
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');
const TARGET = resolve(REPO, 'ui/localhost-ui/src/public/styles.css');

let css = readFileSync(TARGET, 'utf8');

// Refuse to run against an already-migrated stylesheet. See the header: a second
// pass would rewrite correct tokens into wrong ones with no error.
if (css.includes('Localhost UI - component layer.')) {
  console.error('styles.css is already migrated - refusing to run again.');
  console.error('A second pass would rewrite --color-surface-raised into --color-surface-subtle.');
  console.error('This script is a one-shot historical migration, kept for review.');
  process.exit(1);
}

/* -------------------------------------------------------------------------- */
/* 1. Replace the hand-authored :root block with a pointer to the generated one */
/* -------------------------------------------------------------------------- */

const HEADER = `/**
 * Localhost UI - component layer.
 *
 * Design tokens (colour, space, radius, type, motion, elevation) live in
 * ./tokens.css, generated from design-system/tokens/source.json. This file only
 * styles components, and it names ONLY semantic tokens - which is what makes the
 * whole UI theme-aware without per-component dark-mode rules.
 *
 * Palette: Paleta_Cores_CTF_Plataform.png
 *   ink #001C24   amber #FE9402   flame #FD5602
 *   crimson #ED0106   rust #7A3427   rose #D17A7A
 *
 * Rules for editing:
 *   - never write a hex value here; if a colour is missing, add it to source.json
 *   - never use a raw ramp step (--ctf-amber-9) where a semantic token exists
 *   - run \`npm run design:verify\` after touching colour
 */

/* -------------------------------------------------------------------------- */
/* Lightweight reset                                                          */
/* -------------------------------------------------------------------------- */`;

const rootBlockStart = css.indexOf('/**');
const resetMarker = '/* -------------------------------------------------------------------------- */\n/* Lightweight reset';
const resetIdx = css.indexOf(resetMarker);
if (resetIdx === -1) throw new Error('could not find the reset section marker');

const afterReset = css.indexOf('*,\n*::before', resetIdx);
if (afterReset === -1) throw new Error('could not find the reset rule');

css = `${HEADER}\n${css.slice(afterReset)}`;

/* -------------------------------------------------------------------------- */
/* 2. Ordered replacements                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Order matters. Longer names first, otherwise `var(--color-surface)` would
 * corrupt `var(--color-surface-raised)`. Each entry is [from, to, expectAtLeast].
 * @type {Array<[string,string,number?]>}
 */
const replacements = [
  /* ---- context-specific blocks, done before the generic sweeps ---- */

  // Topbar: an always-dark brand surface in both themes.
  [
    'background: linear-gradient(180deg, var(--palette-ink) 0%, #001019 100%);',
    'background: linear-gradient(180deg, var(--color-surface-inverse-raised) 0%, var(--color-surface-inverse) 100%);',
  ],
  ['border-bottom: 1px solid rgba(254, 148, 2, 0.22);', 'border-bottom: 1px solid var(--color-accent-border);'],
  [
    '  background: rgba(0, 0, 0, 0.35);\n  color: var(--palette-accent);',
    '  background: var(--color-surface-inverse);\n  color: var(--color-accent-solid);',
  ],

  // Active tab: a warm tint instead of an ad-hoc cream gradient.
  [
    'background: linear-gradient(180deg, #fff8ef 0%, #fff 100%);\n  box-shadow: inset 0 0 0 1px rgba(254, 148, 2, 0.12);',
    'background: var(--color-accent-surface);\n  box-shadow: inset 0 0 0 1px var(--color-accent-border);',
  ],
  ['box-shadow: var(--shadow-md), 0 0 0 1px rgba(254, 148, 2, 0.06);', 'box-shadow: var(--shadow-md), 0 0 0 1px var(--color-accent-border);'],

  // Project card: always-dark brand surface.
  [
    'background: linear-gradient(165deg, var(--color-surface-dark-elevated) 0%, var(--color-surface-dark) 55%, #050f14 100%);',
    'background: linear-gradient(165deg, var(--color-surface-inverse-raised) 0%, var(--color-surface-inverse) 100%);',
  ],
  ['border: 1px solid rgba(254, 148, 2, 0.18);', 'border: 1px solid var(--color-accent-border);'],
  [
    'box-shadow: var(--shadow-lg), 0 0 0 1px rgba(0, 0, 0, 0.35) inset, 0 0 32px rgba(254, 148, 2, 0.06);',
    'box-shadow: var(--shadow-lg);',
  ],
  [
    'background: linear-gradient(165deg, #123542 0%, #0a1e26 100%);\n  border: 1px solid rgba(254, 148, 2, 0.35);\n  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.06) inset, 0 2px 10px rgba(0, 0, 0, 0.45);',
    'background: var(--color-surface-inverse-raised);\n  border: 1px solid var(--color-accent-border);\n  box-shadow: var(--shadow-sm);',
  ],
  ['text-shadow: 0 1px 2px rgba(0, 0, 0, 0.55);', 'text-shadow: none;'],
  ['  color: #9db4bd;', '  color: var(--color-content-on-inverse-muted);'],

  // Badges: role border tokens instead of hand-mixed alphas.
  ['border-color: rgba(122, 52, 39, 0.35);', 'border-color: var(--color-earth-border);'],
  ['  border-color: rgba(237, 1, 6, 0.35);\n  background: var(--color-danger-subtle);\n  color: #9a0508;', '  border-color: var(--color-danger-border);\n  background: var(--color-danger-surface);\n  color: var(--color-danger-text);'],
  ['border-color: rgba(209, 122, 122, 0.45);', 'border-color: var(--color-muted-border);'],
  ['  border-color: rgba(15, 107, 92, 0.35);\n  background: var(--color-success-subtle);\n  color: var(--color-success);', '  border-color: var(--color-success-border);\n  background: var(--color-success-surface);\n  color: var(--color-success-text);'],
  ['  border-color: rgba(253, 86, 2, 0.35);\n  background: var(--color-warning-subtle);\n  color: #8a3b06;', '  border-color: var(--color-warning-border);\n  background: var(--color-warning-surface);\n  color: var(--color-warning-text);'],

  // Alerts.
  ['border-color: color-mix(in srgb, var(--palette-ink) 22%, var(--color-border));', 'border-color: var(--color-info-border);'],
  ['  border-color: rgba(15, 107, 92, 0.35);\n  background: var(--color-success-subtle);', '  border-color: var(--color-success-border);\n  background: var(--color-success-surface);'],
  ['  border-color: rgba(253, 86, 2, 0.35);\n  background: var(--color-warning-subtle);', '  border-color: var(--color-warning-border);\n  background: var(--color-warning-surface);'],
  ['  border-color: rgba(237, 1, 6, 0.4);\n  background: var(--color-danger-subtle);\n  color: var(--palette-ink);', '  border-color: var(--color-danger-border);\n  background: var(--color-danger-surface);\n  color: var(--color-danger-text-strong);'],

  // Primary button + inline CTA share the accent gradient.
  [
    'background: linear-gradient(180deg, var(--palette-accent) 0%, #e98202 100%);\n  border-color: color-mix(in srgb, var(--palette-accent-hot) 55%, #8a5200);\n  color: var(--palette-ink);\n  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.25) inset;',
    'background: var(--color-accent-solid);\n  border-color: var(--color-accent-border-hover);\n  color: var(--color-accent-on-solid);\n  box-shadow: var(--shadow-sm);',
  ],
  [
    'background: linear-gradient(180deg, var(--palette-accent-hot) 0%, #d94d02 100%);\n  border-color: var(--palette-accent-hot);\n  color: #fff;',
    'background: var(--color-accent-solid-hover);\n  border-color: var(--color-accent-solid-hover);\n  color: var(--color-accent-on-solid);',
  ],
  [
    'background: linear-gradient(180deg, var(--palette-accent) 0%, #e98202 100%);\n  border: 1px solid color-mix(in srgb, var(--palette-accent-hot) 55%, #8a5200);\n  color: var(--palette-ink);',
    'background: var(--color-accent-solid);\n  border: 1px solid var(--color-accent-border-hover);\n  color: var(--color-accent-on-solid);',
  ],
  [
    'background: linear-gradient(180deg, var(--palette-accent-hot) 0%, #d94d02 100%);\n  color: #fff;\n  border-color: var(--palette-accent-hot);',
    'background: var(--color-accent-solid-hover);\n  color: var(--color-accent-on-solid);\n  border-color: var(--color-accent-solid-hover);',
  ],

  // Danger button.
  ['  background: #fff;\n  border-color: rgba(237, 1, 6, 0.45);\n  color: #a70206;', '  background: var(--color-surface-raised);\n  border-color: var(--color-danger-border);\n  color: var(--color-danger-text);'],

  // Inputs.
  ['border-color: color-mix(in srgb, var(--palette-ink) 25%, var(--color-border-strong));', 'border-color: var(--color-content-tertiary);'],

  // Tables.
  ['background: color-mix(in srgb, var(--palette-ink) 3%, var(--color-surface));', 'background: var(--color-surface-hover);'],

  // Code blocks live on the inverse surface in both themes.
  ['  color: #b0c4cc;', '  color: var(--color-content-on-inverse-muted);'],
  [
    '  border-color: rgba(237, 1, 6, 0.45);\n  background: color-mix(in srgb, var(--palette-danger) 8%, var(--color-surface-dark));\n  color: #ffc9c9;',
    '  border-color: var(--color-danger-border);\n  background: var(--color-surface-inverse);\n  color: var(--color-danger-text);',
  ],

  // Remaining bare error colours.
  ['  color: #9a0508;', '  color: var(--color-danger-text);'],

  /* ---- generic sweeps: legacy token names -> generated semantic tokens ---- */

  ['var(--color-surface-dark-elevated)', 'var(--color-surface-inverse-raised)'],
  ['var(--color-surface-dark)', 'var(--color-surface-inverse)'],
  ['var(--color-surface-raised)', 'var(--color-surface-subtle)'],
  ['var(--color-surface)', 'var(--color-surface-raised)'],
  ['var(--color-bg-subtle)', 'var(--color-surface-subtle)'],
  ['var(--color-bg)', 'var(--color-surface-canvas)'],

  ['var(--color-text-inverse-muted)', 'var(--color-content-on-inverse-muted)'],
  ['var(--color-text-inverse)', 'var(--color-content-on-inverse)'],
  ['var(--color-text-muted)', 'var(--color-content-secondary)'],
  ['var(--color-text)', 'var(--color-content-primary)'],

  ['var(--color-accent-hover)', 'var(--color-accent-solid-hover)'],
  ['var(--color-accent-subtle)', 'var(--color-accent-surface)'],
  ['var(--color-accent)', 'var(--color-accent-solid)'],
  ['var(--color-danger-subtle)', 'var(--color-danger-surface)'],
  ['var(--color-danger)', 'var(--color-danger-solid)'],
  ['var(--color-warning-subtle)', 'var(--color-warning-surface)'],
  ['var(--color-warning)', 'var(--color-warning-solid)'],
  ['var(--color-success-subtle)', 'var(--color-success-surface)'],
  ['var(--color-success)', 'var(--color-success-text)'],
  ['var(--color-info-subtle)', 'var(--color-info-surface)'],
  ['var(--color-border-strong)', 'var(--color-border-strong)'],
  ['var(--color-border)', 'var(--color-border-default)'],

  // Palette anchors that survive as literal brand colours.
  ['var(--palette-accent-hot)', 'var(--color-warning-solid)'],
  ['var(--palette-accent)', 'var(--color-accent-solid)'],
  ['var(--palette-danger)', 'var(--color-danger-solid)'],
  ['var(--palette-earth)', 'var(--color-earth-text)'],
  ['var(--palette-rose)', 'var(--color-muted-text)'],
  ['color: var(--palette-ink)', 'color: var(--color-content-primary)'],

  // Motion.
  ['transition: var(--transition-color), transform var(--transition-fast);', 'transition: var(--transition-color), transform var(--duration-fast) var(--ease-standard);'],
  ['transition: var(--transition-color), box-shadow var(--transition-fast);', 'transition: var(--transition-color), box-shadow var(--duration-fast) var(--ease-standard);'],
  ['transition: border-color var(--transition-fast), box-shadow var(--transition-fast);', 'transition: border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard);'],
];

const unapplied = [];
for (const [from, to] of replacements) {
  if (!css.includes(from)) {
    unapplied.push(from.split('\n')[0].slice(0, 78));
    continue;
  }
  css = css.split(from).join(to);
}

/* -------------------------------------------------------------------------- */
/* 3. Focus: replace ad-hoc outlines with the composite ring token             */
/* -------------------------------------------------------------------------- */

css = css.split('outline: 2px solid var(--color-focus-ring);\n  outline-offset: 2px;').join(
  'outline: none;\n  box-shadow: var(--focus-ring-shadow);',
);

writeFileSync(TARGET, css, 'utf8');

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */

const leftoverHex = [...css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0]);
const leftoverRgba = [...css.matchAll(/rgba?\([^)]*\)/g)].map((m) => m[0]);
const legacyTokens = [...css.matchAll(/var\(--(?:palette-[a-z-]+|transition-[a-z-]+)\)/g)].map((m) => m[0]);

console.log(`migrated ${TARGET.replace(REPO, '.').replace(/\\/g, '/')}`);
console.log(`  ${replacements.length - unapplied.length}/${replacements.length} replacements applied`);
if (unapplied.length) {
  console.log('  not found (already migrated, or the source changed):');
  unapplied.forEach((u) => console.log(`    ${u}`));
}
console.log(`  leftover hex literals: ${leftoverHex.length ? [...new Set(leftoverHex)].join(' ') : 'none'}`);
console.log(`  leftover rgb/rgba:     ${leftoverRgba.length ? [...new Set(leftoverRgba)].join(' ') : 'none'}`);
console.log(`  leftover legacy vars:  ${legacyTokens.length ? [...new Set(legacyTokens)].join(' ') : 'none'}`);
