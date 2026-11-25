/**
 * Dependency-free colour science for the CTF Platform design system.
 *
 * Implements:
 *  - sRGB <-> linear sRGB <-> OKLab <-> OKLCH  (Bjorn Ottosson, 2020)
 *  - sRGB gamut mapping by chroma reduction
 *  - WCAG 2.x relative luminance + contrast ratio
 *  - APCA-W3 0.1.9 lightness contrast (Lc)
 *
 * Why OKLCH: lightness is perceptually uniform, so a fixed lightness target
 * produces the same *perceived* step across every hue in the palette. HSL does
 * not do this - an HSL 50% yellow reads far lighter than an HSL 50% blue.
 *
 * References:
 *  - https://bottosson.github.io/posts/oklab/
 *  - https://www.w3.org/TR/WCAG22/#contrast-minimum
 *  - https://github.com/Myndex/apca-w3
 */

/* -------------------------------------------------------------------------- */
/* Parsing / formatting                                                       */
/* -------------------------------------------------------------------------- */

/** @param {string} hex - "#rgb" | "#rrggbb" @returns {[number,number,number]} 0..255 */
export function hexToRgb(hex) {
  const h = String(hex).trim().replace(/^#/, '');
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Invalid hex colour: ${hex}`);
  }
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

/** @param {[number,number,number]} rgb - 0..255 @returns {string} */
export function rgbToHex([r, g, b]) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('')}`;
}

/* -------------------------------------------------------------------------- */
/* Transfer functions                                                          */
/* -------------------------------------------------------------------------- */

/** sRGB 0..255 channel -> linear-light 0..1 */
function srgbToLinearChannel(c8) {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** linear-light 0..1 -> sRGB 0..255 channel */
function linearToSrgbChannel(c) {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return v * 255;
}

/** @param {[number,number,number]} rgb 0..255 @returns {[number,number,number]} linear 0..1 */
export function srgbToLinear(rgb) {
  return /** @type {[number,number,number]} */ (rgb.map(srgbToLinearChannel));
}

/** @param {[number,number,number]} lin 0..1 @returns {[number,number,number]} 0..255 (unclamped) */
export function linearToSrgb(lin) {
  return /** @type {[number,number,number]} */ (lin.map(linearToSrgbChannel));
}

/* -------------------------------------------------------------------------- */
/* OKLab / OKLCH                                                               */
/* -------------------------------------------------------------------------- */

/** @param {[number,number,number]} lin linear sRGB 0..1 @returns {[number,number,number]} OKLab */
export function linearToOklab([r, g, b]) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return [
    0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  ];
}

/** @param {[number,number,number]} lab OKLab @returns {[number,number,number]} linear sRGB 0..1 */
export function oklabToLinear([L, a, b]) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** @param {string} hex @returns {{L:number,C:number,H:number}} L 0..1, C 0..~0.4, H 0..360 */
export function hexToOklch(hex) {
  const [L, a, b] = linearToOklab(srgbToLinear(hexToRgb(hex)));
  const C = Math.sqrt(a * a + b * b);
  let H = (Math.atan2(b, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H };
}

/** @returns {[number,number,number]} linear sRGB, possibly out of 0..1 gamut */
function oklchToLinearRaw({ L, C, H }) {
  const hRad = (H * Math.PI) / 180;
  return oklabToLinear([L, C * Math.cos(hRad), C * Math.sin(hRad)]);
}

/** True when every linear channel sits inside the sRGB gamut (small epsilon for float noise). */
function inGamut(lin) {
  return lin.every((c) => c >= -0.00001 && c <= 1.00001);
}

/**
 * OKLCH -> hex, gamut-mapped by reducing chroma while holding lightness and hue.
 * Holding L is deliberate: lightness carries the contrast guarantee, so it must
 * never drift during gamut mapping. Chroma is the negotiable axis.
 */
export function oklchToHex({ L, C, H }) {
  let lin = oklchToLinearRaw({ L, C, H });
  if (!inGamut(lin)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 48; i += 1) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinearRaw({ L, C: mid, H }))) lo = mid;
      else hi = mid;
    }
    lin = oklchToLinearRaw({ L, C: lo, H });
  }
  return rgbToHex(/** @type {[number,number,number]} */ (linearToSrgb(lin).map((c) => Math.max(0, Math.min(255, c)))));
}

/* -------------------------------------------------------------------------- */
/* WCAG 2.x contrast                                                           */
/* -------------------------------------------------------------------------- */

/** WCAG relative luminance (WCAG 2.2 definition). @param {string} hex */
export function relativeLuminance(hex) {
  const [r, g, b] = srgbToLinear(hexToRgb(hex));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG 2.x contrast ratio, 1..21.
 * AA: 4.5 normal text, 3.0 large text (>=18.66px bold or >=24px), 3.0 non-text.
 * AAA: 7.0 normal text, 4.5 large text.
 */
export function contrastRatio(fgHex, bgHex) {
  const a = relativeLuminance(fgHex);
  const b = relativeLuminance(bgHex);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/* -------------------------------------------------------------------------- */
/* APCA-W3 0.1.9                                                               */
/* -------------------------------------------------------------------------- */

const APCA = {
  mainTRC: 2.4,
  Rco: 0.2126729,
  Gco: 0.7151522,
  Bco: 0.072175,
  normBG: 0.56,
  normTXT: 0.57,
  revTXT: 0.62,
  revBG: 0.65,
  blkThrs: 0.022,
  blkClmp: 1.414,
  loClip: 0.1,
  deltaYmin: 0.0005,
  scaleBoW: 1.14,
  scaleWoB: 1.14,
  loBoWoffset: 0.027,
  loWoBoffset: 0.027,
};

/** APCA screen luminance (not WCAG luminance - different exponent and no linearisation kink). */
function apcaLuminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (
    Math.pow(r / 255, APCA.mainTRC) * APCA.Rco +
    Math.pow(g / 255, APCA.mainTRC) * APCA.Gco +
    Math.pow(b / 255, APCA.mainTRC) * APCA.Bco
  );
}

/**
 * APCA lightness contrast Lc, roughly -108..106.
 * Sign encodes polarity: positive = dark text on light bg, negative = light on dark.
 * Rough guidance: |Lc| >= 75 body text, >= 60 large/medium text, >= 45 large headings,
 * >= 30 non-text/disabled. Reported alongside WCAG because APCA models thin light
 * text on dark backgrounds far better - which is exactly this palette's dark theme.
 */
export function apcaContrast(fgHex, bgHex) {
  let Ytxt = apcaLuminance(fgHex);
  let Ybg = apcaLuminance(bgHex);

  if (Ytxt < APCA.blkThrs) Ytxt += Math.pow(APCA.blkThrs - Ytxt, APCA.blkClmp);
  if (Ybg < APCA.blkThrs) Ybg += Math.pow(APCA.blkThrs - Ybg, APCA.blkClmp);

  if (Math.abs(Ybg - Ytxt) < APCA.deltaYmin) return 0;

  let outputContrast;
  if (Ybg > Ytxt) {
    const SAPC = (Math.pow(Ybg, APCA.normBG) - Math.pow(Ytxt, APCA.normTXT)) * APCA.scaleBoW;
    outputContrast = SAPC < APCA.loClip ? 0 : SAPC - APCA.loBoWoffset;
  } else {
    const SAPC = (Math.pow(Ybg, APCA.revBG) - Math.pow(Ytxt, APCA.revTXT)) * APCA.scaleWoB;
    outputContrast = SAPC > -APCA.loClip ? 0 : SAPC + APCA.loWoBoffset;
  }
  return outputContrast * 100;
}

/* -------------------------------------------------------------------------- */
/* Contrast solving                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Find the OKLCH lightness that satisfies contrast targets against `bgHex`.
 *
 * This is the mechanism that makes the text steps *guaranteed* rather than
 * eyeballed: instead of picking a lightness and hoping it passes, we solve for
 * the lightness that passes. Monotonicity of contrast in L (on each side of the
 * background) makes a bisection safe.
 *
 * Both WCAG 2.x and APCA are enforced. WCAG alone is not enough here: solving
 * for the *minimum* passing WCAG ratio on a dark background yields text that is
 * technically compliant but perceptually dim, because WCAG 2.x systematically
 * over-rates light-on-dark pairs. Radix pins its step 11/12 to APCA Lc 60/90 for
 * exactly this reason, and this system follows that.
 *
 * @param {{C:number,H:number}} base            chroma + hue to hold
 * @param {string} bgHex                        background to contrast against
 * @param {{wcag:number, apca?:number}} targets contrast floors that must both hold
 * @param {'darker'|'lighter'} direction        search below or above the background
 * @returns {{hex:string, L:number, ratio:number, lc:number, achieved:boolean}}
 */
export function solveLightnessForContrast(base, bgHex, targets, direction) {
  const bgL = hexToOklch(bgHex).L;
  const at = (L) => oklchToHex({ L, C: base.C, H: base.H });
  const meetsAt = (L) => {
    const hex = at(L);
    if (contrastRatio(hex, bgHex) < targets.wcag) return false;
    if (targets.apca && Math.abs(apcaContrast(hex, bgHex)) < targets.apca) return false;
    return true;
  };
  const describe = (L) => {
    const hex = at(L);
    return { hex, L, ratio: contrastRatio(hex, bgHex), lc: apcaContrast(hex, bgHex) };
  };

  // Extreme end of the search range - the best this hue can possibly do.
  const extreme = direction === 'darker' ? 0 : 1;
  if (!meetsAt(extreme)) {
    return { ...describe(extreme), achieved: false };
  }

  let lo = direction === 'darker' ? 0 : bgL;
  let hi = direction === 'darker' ? bgL : 1;

  for (let i = 0; i < 64; i += 1) {
    const mid = (lo + hi) / 2;
    // Walk toward the background while still meeting the targets, so we land on
    // the *least extreme* colour that passes - preserves as much hue identity
    // as possible instead of defaulting to near-black or near-white.
    if (direction === 'darker') {
      if (meetsAt(mid)) lo = mid;
      else hi = mid;
    } else if (meetsAt(mid)) hi = mid;
    else lo = mid;
  }

  return { ...describe(direction === 'darker' ? lo : hi), achieved: true };
}

/** Format an OKLCH triple as a CSS `oklch()` value. */
export function formatOklch({ L, C, H }) {
  return `oklch(${(L * 100).toFixed(2)}% ${C.toFixed(4)} ${H.toFixed(2)})`;
}
