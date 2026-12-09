/**
 * Generates the CTF Platform design tokens from design-system/tokens/source.json.
 *
 * Pipeline:
 *   source.json  ->  12-step OKLCH ramps (light + dark)  ->  semantic layer
 *                ->  DTCG 2025.10 token files + a flat resolved.json
 *
 * Ramp semantics follow the Radix 12-step convention, which is the most widely
 * adopted mapping of "which step do I reach for":
 *   1-2   app / subtle background
 *   3-5   component background (rest / hover / active)
 *   6-8   borders (subtle / interactive / hover)
 *   9-10  solid fill (the pure colour) and its hover
 *   11-12 text (AA body / AAA high-contrast)
 *
 * Steps 11 and 12 are SOLVED against step 2 of their own ramp so the contrast
 * guarantee is structural, not aspirational.
 *
 * Run: node design-system/scripts/build-tokens.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  hexToOklch,
  oklchToHex,
  contrastRatio,
  solveLightnessForContrast,
  formatOklch,
} from '../lib/color.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const OUT = resolve(ROOT, 'tokens/generated');

const source = JSON.parse(readFileSync(resolve(ROOT, 'tokens/source.json'), 'utf8'));

const NEUTRAL_SOLID_L = source.neutralSolidLightness;

/* -------------------------------------------------------------------------- */
/* Ramp generation                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Build the 12 lightness targets for one hue in one theme.
 * Steps 11/12 get placeholders - they are solved after the ramp exists,
 * because they are defined relative to step 2.
 */
function lightnessTargets(theme, anchorL, isNeutral) {
  const cfg = source.lightness[theme];
  let base = [...cfg.steps1to8];

  if (isNeutral && theme === 'dark') {
    // Pin the neutral ramp to the palette itself rather than to a generic curve:
    //   light  -> step 12 is #001C24 (body text on light surfaces)
    //   dark   -> step 1  is #001C24 (the app canvas IS the palette's ink)
    // Re-anchoring lifts the whole curve, so the 1-8 deltas are rescaled to land
    // step 8 at its configured lightness and keep the 8/9 boundary readable.
    const deltas = base.map((l) => l - base[0]);
    const maxDelta = deltas[deltas.length - 1];
    const k = maxDelta > 0 ? (source.neutralDarkStep8Lightness.value - anchorL) / maxDelta : 1;
    base = deltas.map((d) => anchorL + d * k);
  }

  const step9 = isNeutral ? NEUTRAL_SOLID_L[theme] : anchorL;
  const step10 = step9 + source.lightness[theme].step10Delta;

  return [...base, step9, step10, null, null];
}

/**
 * Pins approved hex values onto steps 1-10 of a ramp (dark theme only, see
 * source.darkTheme). A step that sits between two pinned steps is interpolated
 * in OKLCH so hover/active surfaces stay on the line between the approved
 * colours instead of jumping back to the generic curve. The result must still
 * get lighter step by step from 1 to 10: an inverted ramp would make "hover"
 * darker than "rest", so the build stops instead of emitting it.
 */
function applySurfacePins(ramp, pins, name, theme) {
  const pinned = Object.keys(pins)
    .map(Number)
    .filter((s) => s >= 1 && s <= 10)
    .sort((x, y) => x - y);
  if (!pinned.length) return;
  for (const s of pinned) ramp[s - 1] = pins[s];
  for (let i = 0; i < pinned.length - 1; i += 1) {
    const lo = pinned[i];
    const hi = pinned[i + 1];
    const from = hexToOklch(pins[lo]);
    const to = hexToOklch(pins[hi]);
    for (let s = lo + 1; s < hi; s += 1) {
      const t = (s - lo) / (hi - lo);
      ramp[s - 1] = oklchToHex({
        L: from.L + (to.L - from.L) * t,
        C: from.C + (to.C - from.C) * t,
        H: from.H + (to.H - from.H) * t,
      });
    }
  }
  const lightness = ramp.slice(0, 10).map((hex) => hexToOklch(hex).L);
  for (let i = 1; i < lightness.length; i += 1) {
    if (lightness[i] <= lightness[i - 1]) {
      throw new Error(
        `${name}/${theme}: pinned ramp is not monotonic at step ${i + 1} ` +
          `(L ${lightness[i - 1].toFixed(3)} -> ${lightness[i].toFixed(3)}). Adjust source.darkTheme.pins.`,
      );
    }
  }
}

function buildRamp({ name, anchor, theme, chromaCeiling, isNeutral, pins = {} }) {
  const a = hexToOklch(anchor);
  const chromaScale = isNeutral ? source.neutralChromaScale[theme] : source.chromaScale[theme];
  const targets = lightnessTargets(theme, a.L, isNeutral);
  const baseChroma = chromaCeiling ?? a.C;
  const darkening = theme === 'light'; // text steps move away from a light background

  const ramp = [];
  for (let i = 0; i < 10; i += 1) {
    const L = targets[i];
    const C = baseChroma * chromaScale[i];
    // Step 9 is the pure anchor, reproduced exactly - never re-derived.
    const pinned = !isNeutral && i === 8;
    // The neutral ramp is pinned to the palette at the end where the ink lives:
    // light theme -> step 12 is #001C24; dark theme -> step 1 is #001C24.
    const pinnedNeutral = isNeutral && theme === 'dark' && i === 0;
    ramp.push(pinned || pinnedNeutral ? anchor : oklchToHex({ L, C, H: a.H }));
  }

  applySurfacePins(ramp, pins, name, theme);

  // Solve the text steps against step 3, not step 2.
  //
  // Radix guarantees its step 11/12 against step 2, but this system's semantic
  // layer puts tinted text on step-3 surfaces (alert bodies, chips, wells).
  // Solving against step 2 left `accent.text` on `accent.surface` at 4.22:1 -
  // a real AA failure that only showed up because the verifier checks the pair
  // that actually ships. Step 3 is the lowest-contrast surface these can land on.
  const bgForText = ramp[2];
  const step9L = hexToOklch(ramp[8]).L;
  const step10L = hexToOklch(ramp[9]).L;

  /**
   * Keep the text steps on the correct side of the solid steps.
   *
   * Dark anchors (rust at L 41.8%) otherwise solve to a step 11 *lighter* than
   * their own step 9, which inverts the ramp and makes "text" lighter than
   * "solid fill". Clamping always moves further from the background, so it can
   * only increase contrast - never break the guarantee we just solved for.
   */
  const clamp = (solved, ceilingL) => {
    const L = darkening ? Math.min(solved.L, ceilingL) : Math.max(solved.L, ceilingL);
    if (L === solved.L) return solved;
    const hex = oklchToHex({ L, C: hexToOklch(solved.hex).C, H: a.H });
    return { hex, L, ratio: contrastRatio(hex, bgForText), achieved: solved.achieved };
  };

  const solveStep = (step, ceilingL) => {
    const solved = solveLightnessForContrast(
      { C: baseChroma * chromaScale[step - 1], H: a.H },
      bgForText,
      source.contrastTargets[`step${step}`][theme],
      darkening ? 'darker' : 'lighter',
    );
    return clamp(solved, ceilingL);
  };

  // Furthest solid step from the background - text must sit at least this far out.
  const solidExtreme = darkening ? Math.min(step9L, step10L) : Math.max(step9L, step10L);

  // The neutral's light-theme step 12 is the ink anchor itself, by definition.
  // A pinned text step is taken as approved, not solved. Its ratio is still
  // measured against step 3 and compared with the same floor the solver aims
  // for, so a pin below that floor surfaces as a build warning.
  const pinnedText = (step) => {
    const hex = pins[step];
    const ratio = contrastRatio(hex, bgForText);
    return {
      hex,
      L: hexToOklch(hex).L,
      ratio,
      achieved: ratio >= source.contrastTargets[`step${step}`][theme].wcag,
      pinned: true,
    };
  };
  const s11 = pins[11] ? pinnedText(11) : solveStep(11, solidExtreme);
  const s12 = pins[12]
    ? pinnedText(12)
    : isNeutral && theme === 'light'
      ? { hex: anchor, L: a.L, ratio: contrastRatio(anchor, bgForText), achieved: true }
      : solveStep(12, s11.L);

  ramp.push(s11.hex, s12.hex);

  return {
    name,
    theme,
    steps: ramp,
    solved: {
      11: { ratio: s11.ratio, achieved: s11.achieved, pinned: Boolean(s11.pinned) },
      12: { ratio: s12.ratio, achieved: s12.achieved, pinned: Boolean(s12.pinned) },
    },
  };
}

const themes = ['light', 'dark'];
/** @type {Record<string, Record<string, string[]>>} */
const ramps = { light: {}, dark: {} };
/** @type {Array<{hue:string,theme:string,step:number,ratio:number}>} */
const solveWarnings = [];

for (const [name, def] of Object.entries(source.hues)) {
  for (const theme of themes) {
    const dark = theme === 'dark' ? source.darkTheme ?? {} : {};
    const built = buildRamp({
      name,
      anchor: dark.anchors?.[name] ?? def.anchor,
      theme,
      chromaCeiling: def.chromaCeiling,
      isNeutral: def.role === 'neutral',
      pins: dark.pins?.[name] ?? {},
    });
    ramps[theme][name] = built.steps;
    for (const step of [11, 12]) {
      if (!built.solved[step].achieved) {
        solveWarnings.push({ hue: name, theme, step, ratio: built.solved[step].ratio, pinned: built.solved[step].pinned });
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Semantic layer                                                             */
/* -------------------------------------------------------------------------- */

const N = 'ink';

/** Universal candidates for text sitting on a solid fill: near-white, or the ink anchor. */
const ON_SOLID_CANDIDATES = () => [ramps.light[N][0], source.hues[N].anchor];

/**
 * Pick the first step at or beyond `from` whose colour satisfies `ok`.
 *
 * This is what makes the system self-correcting. Hardcoding "solid = step 9"
 * is fine until a dark anchor like rust (#7A3427, L 41.8%) is asked to be a
 * solid indicator on a dark canvas, where it lands at 1.97:1 and disappears.
 * Escalating to the first step that provably passes keeps the palette's
 * intent while making the contrast floor structural rather than hoped-for.
 *
 * Returns the requested step unchanged when nothing satisfies `ok`, so the
 * verifier still reports a real failure instead of the build hiding it.
 */
function pickStep(hue, theme, from, ok, direction = 1) {
  const steps = ramps[theme][hue];
  for (let s = from; s >= 1 && s <= 12; s += direction) {
    if (ok(steps[s - 1])) return s;
  }
  return from;
}

/**
 * Semantic tokens are declared once as ramp references. The same reference
 * resolves against the light or dark ramp set, which is what makes the theme
 * swap non-destructive: no component ever names a raw colour.
 */
function semanticMap(theme) {
  const dark = theme === 'dark';

  // In light theme cards sit above the canvas by getting *lighter* (toward white).
  // In dark theme they sit above by getting lighter too, but from the ink floor.
  const surface = dark
    ? {
        canvas: [N, 1],
        subtle: [N, 2],
        raised: [N, 2],
        overlay: [N, 3],
        sunken: [N, 1],
        inset: [N, 2],
        hover: [N, 4],
        active: [N, 5],
        disabled: [N, 3],
      }
    : {
        canvas: [N, 2],
        subtle: [N, 3],
        raised: [N, 1],
        overlay: [N, 1],
        sunken: [N, 3],
        inset: [N, 1],
        hover: [N, 4],
        active: [N, 5],
        disabled: [N, 3],
      };

  const canvasHex = ramps[theme][surface.canvas[0]][surface.canvas[1] - 1];
  const insetHex = ramps[theme][surface.inset[0]][surface.inset[1] - 1];
  // Higher step numbers always move AWAY from the canvas - darker in light
  // theme, lighter in dark theme. Escalation is therefore always +1 in both.
  const OUT = 1;
  // Lowest-contrast surface that body text can land on (alert bodies, wells).
  const textWorstBg = ramps[theme][N][2];

  /**
   * The pure palette colour. Used for fills that are accompanied by a text
   * label or a border, where WCAG 1.4.11 is satisfied by the label and the
   * boundary rather than by the fill itself. Never escalated - this is the
   * token that keeps #FE9402 actually being #FE9402.
   */
  const solidStep = () => 9;

  /**
   * Colour-only conveyance: status dots, chart series, severity bars, progress
   * fills. Here the fill IS the information, so 1.4.11's 3:1 applies and the
   * step escalates until it holds. Amber cannot meet it at full purity on a
   * light canvas (2.09:1), which is exactly why this is a separate token
   * instead of a compromise applied to `solid`.
   */
  const indicatorStep = (hue) =>
    pickStep(hue, theme, 9, (hex) => contrastRatio(hex, canvasHex) >= 3, OUT);

  /** A solid that must carry a text label needs 4.5:1 with its best on-text candidate. */
  const solidTextStep = (hue) =>
    pickStep(
      hue,
      theme,
      9,
      (hex) => Math.max(...ON_SOLID_CANDIDATES().map((c) => contrastRatio(c, hex))) >= 4.5,
      OUT,
    );

  /**
   * Control boundaries need 3:1 (1.4.11). Checked against both the canvas and
   * the raised surface, because a border that clears the darker of the two can
   * still vanish on the lighter one - and inputs live on both.
   */
  const raisedHex = ramps[theme][surface.raised[0]][surface.raised[1] - 1];
  const borderStep = (hue, from) =>
    pickStep(
      hue,
      theme,
      from,
      (hex) => contrastRatio(hex, canvasHex) >= 3 && contrastRatio(hex, raisedHex) >= 3,
      1,
    );

  const map = {
    'surface.canvas': surface.canvas,
    'surface.subtle': surface.subtle,
    'surface.raised': surface.raised,
    'surface.overlay': surface.overlay,
    'surface.sunken': surface.sunken,
    'surface.inset': surface.inset,
    'surface.hover': surface.hover,
    'surface.active': surface.active,
    'surface.disabled': surface.disabled,

    /**
     * Deliberately dark surfaces that stay dark in BOTH themes - the topbar,
     * project cards, code wells. They are a brand device, not an elevation
     * level, so they reference the dark ramp explicitly rather than following
     * the theme. Without this, `--palette-ink` used as a background would
     * invert to near-white in dark mode and the topbar would disappear.
     */
    'surface.inverse': dark ? [N, 3] : [N, 1, 'dark'],
    'surface.inverseRaised': dark ? [N, 4] : [N, 3, 'dark'],

    'content.primary': [N, 12],
    'content.secondary': [N, 11],
    /**
     * LARGE TEXT ONLY - >=24px, or >=18.66px bold (WCAG 1.4.3 large-text floor
     * of 3:1). Held at step 10 rather than escalated to the 4.5:1 body floor,
     * because escalating collapsed it onto `content.secondary` and produced two
     * tokens with identical values. Within an AA floor the neutral ramp yields
     * two compliant *body* text colours, not three; the third level of hierarchy
     * is carried by size and weight, and this token exists for the cases where
     * the type is already large enough to earn the lower floor.
     * For small metadata use `content.secondary`.
     */
    'content.tertiary': [N, 10],
    'content.disabled': [N, 8],
    // Text on the always-dark inverse surfaces above.
    'content.onInverse': [N, 12, 'dark'],
    'content.onInverseMuted': [N, 11, 'dark'],
    // Placeholders convey information and get no WCAG exemption, so this is
    // solved to the text floor rather than left as a decorative grey.
    'content.placeholder': [N, pickStep(N, theme, 9, (hex) => contrastRatio(hex, insetHex) >= 4.5, OUT)],

    'border.subtle': [N, 6],
    'border.default': [N, borderStep(N, 7)],
    'border.strong': [N, borderStep(N, 8)],
    'border.inverse': [N, dark ? 12 : 1],
    /**
     * Pixel panel frame. Decorative like border.subtle - a panel is not a
     * control, so 1.4.11 does not apply - but it has to read as a frame: in the
     * dark theme it is the approved grid colour (step 6, #0E4654); on the much
     * lighter canvas step 6 vanishes, so the light theme takes step 8.
     */
    'border.frame': [N, dark ? 6 : 8],

    'accent.surface': ['amber', 3],
    'accent.surfaceHover': ['amber', 4],
    'accent.surfaceActive': ['amber', 5],
    'accent.border': ['amber', borderStep('amber', 7)],
    'accent.borderHover': ['amber', borderStep('amber', 8)],
    'accent.solid': ['amber', solidStep()],
    'accent.indicator': ['amber', indicatorStep('amber')],
    'accent.solidText': ['amber', solidTextStep('amber')],
    'accent.solidHover': ['flame', solidTextStep('flame')],
    'accent.solidActive': ['flame', solidTextStep('flame') + 1],
    'accent.text': ['amber', 11],
    'accent.textStrong': ['amber', 12],

    /**
     * Focus is a two-layer ring: a brand-amber band with a high-contrast edge
     * outside it, drawn as stacked box-shadows with a surface-coloured gap.
     *
     * A single amber ring cannot work on its own. On a light canvas amber only
     * clears 3:1 at step 11, and an amber ring around an amber button is 1:1
     * against the control it wraps. The outer neutral edge is what actually
     * carries SC 2.4.11 against *any* adjacent colour, which frees the amber
     * band to stay recognisably the brand accent. `ring` is still escalated to
     * pass against the surface on its own, so the pattern is belt and braces.
     */
    'focus.ring': ['amber', pickStep('amber', theme, 9, (hex) => contrastRatio(hex, canvasHex) >= 3, OUT)],
    'focus.ringContrast': [N, 12],
    'focus.ringOffset': surface.canvas,
  };

  // Status + severity share one generator: in this product they are the same ladder.
  const families = {
    danger: 'crimson',
    warning: 'flame',
    caution: 'amber',
    success: 'jade',
    info: N,
    neutral: N,
    muted: 'rose',
    earth: 'rust',
  };
  for (const [role, hue] of Object.entries(families)) {
    map[`${role}.surface`] = [hue, 3];
    map[`${role}.surfaceHover`] = [hue, 4];
    map[`${role}.border`] = [hue, borderStep(hue, 7)];
    map[`${role}.solid`] = [hue, solidStep()];
    map[`${role}.indicator`] = [hue, indicatorStep(hue)];
    map[`${role}.solidText`] = [hue, solidTextStep(hue)];
    map[`${role}.solidHover`] = [hue, solidTextStep(hue) + 1];
    map[`${role}.text`] = [hue, 11];
    map[`${role}.textStrong`] = [hue, 12];
  }

  for (const [level, hue] of Object.entries(source.severity)) {
    if (level === 'comment') continue;
    map[`severity.${level}.surface`] = [hue, 3];
    map[`severity.${level}.border`] = [hue, borderStep(hue, 7)];
    map[`severity.${level}.solid`] = [hue, solidStep()];
    // Severity is almost always rendered as a colour-only dot or bar next to a
    // label, so the indicator variant is the one components should reach for.
    map[`severity.${level}.indicator`] = [hue, indicatorStep(hue)];
    map[`severity.${level}.text`] = [hue, 11];
  }

  /**
   * Phosphor: the hue itself used as text on the page - scores, terminal
   * output, status words, outline buttons. In the dark theme this is the
   * purest step (from 9, the anchor) that still reads at 4.5:1 on the
   * lowest-contrast text surface, so #FE9402 stays #FE9402 where it can. In
   * the light theme it starts at the AA text step, escalated the same way.
   */
  const phosphorStep = (hue) =>
    pickStep(
      hue,
      theme,
      dark ? 9 : 11,
      (hex) => contrastRatio(hex, textWorstBg) >= 4.5 && contrastRatio(hex, canvasHex) >= 4.5,
      OUT,
    );
  map['accent.phosphor'] = ['amber', phosphorStep('amber')];
  for (const [role, hue] of Object.entries(families)) {
    map[`${role}.phosphor`] = [hue, phosphorStep(hue)];
  }

  return map;
}

/**
 * Text that sits on top of a solid fill. Chosen by measurement, not by habit:
 * whichever universal candidate (near-white or the ink anchor) scores higher
 * against that role's text-bearing solid. This is why amber - a very light
 * anchor - correctly receives ink text while crimson receives near-white.
 *
 * The candidates are theme-independent on purpose. Reading them off the current
 * theme's neutral ramp inverted them in dark mode, where neutral step 1 is the
 * near-black ink floor rather than a near-white.
 */
function onSolid(theme, hue, step) {
  const solid = ramps[theme][hue][step - 1];
  const candidates = ON_SOLID_CANDIDATES();
  return candidates.reduce((best, c) =>
    contrastRatio(c, solid) > contrastRatio(best, solid) ? c : best,
  );
}

/* -------------------------------------------------------------------------- */
/* Resolve                                                                    */
/* -------------------------------------------------------------------------- */

const resolved = { light: {}, dark: {} };
const aliases = {};

const ROLE_HUES = {
  accent: 'amber',
  danger: 'crimson',
  warning: 'flame',
  caution: 'amber',
  success: 'jade',
  info: N,
  neutral: N,
  muted: 'rose',
  earth: 'rust',
};

for (const theme of themes) {
  const map = semanticMap(theme);
  for (const [token, [hue, rawStep, themeOverride]] of Object.entries(map)) {
    const step = Math.max(1, Math.min(12, rawStep));
    // A third element pins the token to a specific ramp regardless of the active
    // theme - used by the always-dark inverse surfaces.
    resolved[theme][token] = ramps[themeOverride ?? theme][hue][step - 1];
    aliases[token] = `{color.${hue}.${step}}`;
  }
  // onSolid is measured against the role's *text-bearing* solid, which may have
  // escalated past step 9 for anchors that cannot carry a label at full purity.
  for (const [role, hue] of Object.entries(ROLE_HUES)) {
    const solidTextToken = map[`${role}.solidText`];
    const step = solidTextToken ? Math.max(1, Math.min(12, solidTextToken[1])) : 9;
    resolved[theme][`${role}.onSolid`] = onSolid(theme, hue, step);
  }
}

/* -------------------------------------------------------------------------- */
/* DTCG emit                                                                  */
/* -------------------------------------------------------------------------- */

function dtcgRamps(theme) {
  const color = {};
  for (const [hue, def] of Object.entries(source.hues)) {
    const group = { $type: 'color', $description: def.description };
    ramps[theme][hue].forEach((hex, i) => {
      const step = i + 1;
      group[String(step)] = {
        $value: hex,
        $description: stepPurpose(step),
        $extensions: {
          'org.ctf-platform.oklch': formatOklch(hexToOklch(hex)),
        },
      };
    });
    color[hue] = group;
  }
  return {
    $description: `CTF Platform colour ramps - ${theme} theme. GENERATED by design-system/scripts/build-tokens.mjs from tokens/source.json. Do not edit by hand.`,
    color,
  };
}

function stepPurpose(step) {
  const purposes = {
    1: 'App background',
    2: 'Subtle background',
    3: 'Component background - rest',
    4: 'Component background - hover',
    5: 'Component background - active/selected',
    6: 'Border - subtle, non-interactive',
    7: 'Border - interactive element',
    8: 'Border - interactive hover / strong',
    9: 'Solid fill - the pure anchor colour',
    10: 'Solid fill - hover',
    11: 'Text - AA body (solved >= 4.5:1 on step 2)',
    12: 'Text - AAA high contrast (solved >= 7:1 on step 2)',
  };
  return purposes[step];
}

function dtcgSemantic() {
  const out = { $description: 'Semantic aliases. Components consume ONLY these, never raw ramp steps.' };
  for (const [token, alias] of Object.entries(aliases)) {
    const parts = token.split('.');
    let node = out;
    for (let i = 0; i < parts.length - 1; i += 1) {
      node[parts[i]] = node[parts[i]] ?? {};
      node = node[parts[i]];
    }
    node[parts[parts.length - 1]] = { $type: 'color', $value: alias };
  }
  return out;
}

function dtcgDimension() {
  const space = { $type: 'dimension', $description: '4px base grid.' };
  for (const [k, v] of Object.entries(source.dimensions.space)) {
    if (k === 'comment') continue;
    space[k] = { $value: `${v}px` };
  }
  const radius = { $type: 'dimension' };
  for (const [k, v] of Object.entries(source.dimensions.radius)) {
    radius[k] = { $value: `${v}px` };
  }
  const size = { $type: 'dimension', $description: source.dimensions.size.comment };
  for (const [k, v] of Object.entries(source.dimensions.size)) {
    if (k === 'comment') continue;
    size[k.replace(/\./g, '-')] = { $value: `${v}px` };
  }
  return { space, radius, size };
}

function dtcgTypography() {
  const t = source.typography;
  const family = { $type: 'fontFamily' };
  for (const [k, v] of Object.entries(t.family)) family[k] = { $value: v };

  const scale = { $description: t.comment };
  for (const [k, v] of Object.entries(t.scale)) {
    scale[k] = {
      $type: 'typography',
      $value: {
        fontSize: `${(v.size / 16).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}rem`,
        lineHeight: `${(v.lineHeight / v.size).toFixed(3)}`,
        letterSpacing: `${v.tracking}em`,
      },
      $extensions: { 'org.ctf-platform.px': v.size },
    };
  }
  const weight = { $type: 'fontWeight' };
  for (const [k, v] of Object.entries(t.weight)) weight[k] = { $value: v };

  return { family, scale, weight };
}

function dtcgMotion() {
  const duration = { $type: 'duration', $description: source.motion.comment };
  for (const [k, v] of Object.entries(source.motion.duration)) duration[k] = { $value: `${v}ms` };
  const easing = { $type: 'cubicBezier' };
  for (const [k, v] of Object.entries(source.motion.easing)) easing[k] = { $value: v };
  return { duration, easing };
}

/* -------------------------------------------------------------------------- */
/* Write                                                                      */
/* -------------------------------------------------------------------------- */

mkdirSync(OUT, { recursive: true });

const write = (file, data) => {
  writeFileSync(resolve(OUT, file), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return file;
};

const written = [
  write('ramps.light.tokens.json', dtcgRamps('light')),
  write('ramps.dark.tokens.json', dtcgRamps('dark')),
  write('semantic.tokens.json', dtcgSemantic()),
  write('dimension.tokens.json', dtcgDimension()),
  write('typography.tokens.json', dtcgTypography()),
  write('motion.tokens.json', dtcgMotion()),
  write('resolved.json', {
    $comment:
      'Flat resolved values per theme. Consumed by build-css.mjs and verify-contrast.mjs. GENERATED - do not edit.',
    meta: source.meta,
    severity: source.severity,
    ramps,
    semantic: resolved,
  }),
];

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */

console.log(`CTF Platform design tokens v${source.meta.version}`);
console.log(`palette source: ${source.meta.paletteSource}\n`);

for (const theme of themes) {
  console.log(`--- ${theme} ramps ---`);
  for (const [hue, steps] of Object.entries(ramps[theme])) {
    console.log(`${hue.padEnd(8)} ${steps.join(' ')}`);
  }
  console.log('');
}

if (solveWarnings.length) {
  console.log('--- contrast solve warnings ---');
  for (const w of solveWarnings) {
    console.log(
      w.pinned
        ? `  ${w.hue}/${w.theme} step ${w.step}: pinned by source.darkTheme at ${w.ratio.toFixed(2)}:1 on step 3, below the solver target (WCAG pairs are enforced by verify-contrast.mjs)`
        : `  ${w.hue}/${w.theme} step ${w.step}: could not reach target, best ${w.ratio.toFixed(2)}:1`,
    );
  }
  console.log('');
}

console.log(`wrote ${written.length} files to design-system/tokens/generated/`);
written.forEach((f) => console.log(`  ${f}`));
