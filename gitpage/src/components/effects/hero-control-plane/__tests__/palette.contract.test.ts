import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { CONTROL_PLANE_PALETTE } from '../palette';

/**
 * The 3D hero is the one place in gitpage that holds literal hex, because
 * Three.js materials need values at construction time and cannot read CSS custom
 * properties. That makes it the one place the design system can silently drift.
 *
 * This test binds each literal back to the generated ramps, so changing the
 * palette source and regenerating will fail here until the scene is updated
 * deliberately - rather than leaving a hero rendered in last season's colours.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const RESOLVED = resolve(HERE, '../../../../../../design-system/tokens/generated/resolved.json');

type Resolved = {
  ramps: Record<'light' | 'dark', Record<string, string[]>>;
  semantic: Record<'light' | 'dark', Record<string, string>>;
};

const tokens = JSON.parse(readFileSync(RESOLVED, 'utf8')) as Resolved;

/** Ramp step (1-indexed) from the dark theme, which is what the hero renders on. */
const step = (hue: string, n: number) => {
  const ramp = tokens.ramps.dark[hue];
  if (!ramp) throw new Error(`unknown hue "${hue}" in generated ramps`);
  return ramp[n - 1];
};

/** Every scene colour, and the token it is required to equal. */
const CONTRACT: Array<[keyof typeof CONTROL_PLANE_PALETTE, string, () => string]> = [
  ['background', 'ink 1', () => step('ink', 1)],
  ['backgroundSecondary', 'ink 3', () => step('ink', 3)],
  ['defense', 'jade 9', () => step('jade', 9)],
  ['defenseSoft', 'jade 11', () => step('jade', 11)],
  ['attack', 'flame 9', () => step('flame', 9)],
  ['pipeline', 'amber 9', () => step('amber', 9)],
  ['neutral', 'ink 11', () => step('ink', 11)],
  ['core', 'ink 1', () => step('ink', 1)],
];

describe('hero control-plane palette', () => {
  it.each(CONTRACT)('%s matches %s from the generated ramps', (key, _label, expected) => {
    expect(CONTROL_PLANE_PALETTE[key].toLowerCase()).toBe(expected().toLowerCase());
  });

  it('covers every colour in the scene palette', () => {
    // Guards against someone adding a colour to the scene without binding it.
    const contracted = new Set(CONTRACT.map(([k]) => k));
    const declared = Object.keys(CONTROL_PLANE_PALETTE);
    expect(declared.filter((k) => !contracted.has(k as never))).toEqual([]);
  });

  it('renders on the same ground as the page background', () => {
    // The hero must not seam against the page; both are the palette's ink floor.
    expect(CONTROL_PLANE_PALETTE.background.toLowerCase()).toBe(
      tokens.semantic.dark['surface.canvas'].toLowerCase(),
    );
  });
});
