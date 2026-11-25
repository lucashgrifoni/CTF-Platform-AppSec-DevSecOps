/**
 * Colours for the 3D hero scene.
 *
 * These cannot be CSS custom properties - Three.js materials need literal values
 * at construction time - so this is the one place in gitpage that holds hex.
 * The values are taken from the generated ramps and are covered by
 * `palette.contract.test.ts`, which fails if they drift from
 * design-system/tokens/generated/resolved.json.
 *
 * Semantics follow the platform's severity ladder rather than generic "nice
 * colours": defence reads as the resolved/success hue, attack as the danger
 * hue, so the scene tells the same story as the rest of the product.
 */
export const CONTROL_PLANE_PALETTE = {
  /** ink 1 - the palette's ground, identical to the page background. */
  background: '#001C24',
  /** ink 3 - one step up, for depth without a second hue. */
  backgroundSecondary: '#152b32',
  /** jade 9 - the derived success hue. */
  defense: '#0F8A6B',
  /** jade 11 - bright enough to read as a highlight on the ink ground. */
  defenseSoft: '#7fc3ab',
  /** flame 9 - high severity, the warm counterweight to defence. */
  attack: '#FD5602',
  /** amber 9 - the brand accent, used for the flowing pipeline. */
  pipeline: '#FE9402',
  /** ink 11 - neutral structure lines. */
  neutral: '#acbabe',
  /** ink 1 - core mass, reads as a silhouette against the glow. */
  core: '#001C24',
} as const;

export const HUD_LABELS = ['policy', 'sca', 'sast', 'container', 'iac', 'runtime'] as const;
