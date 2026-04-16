// ─── Viewport ────────────────────────────────────────────────────────────────
/** Three.js viewport width (world units) below which mobile layout is applied. */
export const MOBILE_VIEWPORT_WIDTH = 6.5;

// ─── Semantic nodes ───────────────────────────────────────────────────────────
/** Number of semantic nodes rendered on desktop. */
export const NODE_COUNT_DESKTOP = 12;

/** Number of semantic nodes rendered on mobile. */
export const NODE_COUNT_MOBILE = 8;

/**
 * Orbital radius assigned by (index % 3):
 *   0 → outer (2.8), 1 → inner (2.35), 2 → mid (2.55)
 */
export const NODE_RADII = [2.8, 2.35, 2.55] as const;

/** Vertical oscillation amplitude (world units) on desktop. */
export const NODE_HEIGHT_AMPLITUDE_DESKTOP = 0.62;

/** Vertical oscillation amplitude (world units) on mobile. */
export const NODE_HEIGHT_AMPLITUDE_MOBILE = 0.45;

/** Frequency multiplier for the per-node height sine function. */
export const NODE_HEIGHT_FREQUENCY = 1.25;

/** Rotation speed of the nodes group (rad/s, counter-clockwise). */
export const NODES_ROTATION_SPEED = 0.08;

// ─── Orbital rings ────────────────────────────────────────────────────────────
/** Radii of the three orbital rings (inner, mid, outer). */
export const ORBITAL_RING_RADII = [1.6, 2.25, 2.9] as const;

/** Number of line segments used to approximate each ring circle. */
export const ORBITAL_RING_SEGMENTS = 64;

/** Y position of the first (bottom) ring. Each subsequent ring adds ORBITAL_RING_HEIGHT_STEP. */
export const ORBITAL_RING_START_Y = -0.9;

/** Vertical gap between consecutive rings. */
export const ORBITAL_RING_HEIGHT_STEP = 0.9;

/** Number of radial connector lines drawn from origin outward. */
export const RADIAL_LINK_COUNT = 9;

/** Outer radius for radial connector endpoints. */
export const RADIAL_LINK_OUTER_RADIUS = 3.05;

/** Y of the radial connector base (bottom anchor). */
export const RADIAL_LINK_BOTTOM_Y = -1.1;

/** Y of the radial connector tip (top anchor). */
export const RADIAL_LINK_TOP_Y = 1.1;

/** Rotation speed of the orbital rings group (rad/s, clockwise). */
export const RINGS_ROTATION_SPEED = 0.045;

// ─── Core geometry ────────────────────────────────────────────────────────────
/** Rotation speed of the core icosahedron around Y (rad/s). */
export const CORE_ROTATION_Y_SPEED = 0.15;

/** Rotation speed of the core icosahedron around Z (rad/s). */
export const CORE_ROTATION_Z_SPEED = 0.03;

/** Rotation speed of the trust ring around X (rad/s). */
export const TRUST_RING_ROTATION_X_SPEED = 0.35;

/** Rotation speed of the trust ring around Y (rad/s). */
export const TRUST_RING_ROTATION_Y_SPEED = 0.12;

// ─── HUD labels ───────────────────────────────────────────────────────────────
/** Vertical offset (world units) added above a node's position for its label. */
export const HUD_LABEL_OFFSET_Y = 0.26;

/** Font size (world units) for HUD labels on desktop. */
export const HUD_LABEL_FONT_SIZE_DESKTOP = 0.12;

/** Font size (world units) for HUD labels on mobile. */
export const HUD_LABEL_FONT_SIZE_MOBILE = 0.1;

/** Maximum number of HUD labels shown on mobile. */
export const HUD_LABELS_MOBILE_COUNT = 3;

// ─── Opacity & emissive ───────────────────────────────────────────────────────
/** Emissive intensity for attack-type nodes (higher = more glow). */
export const EMISSIVE_ATTACK = 0.38;

/** Default emissive intensity for non-attack nodes. */
export const EMISSIVE_DEFAULT = 0.25;

/** Line opacity for attack-type connectors. */
export const LINE_OPACITY_ATTACK = 0.42;

/** Default line opacity for non-attack connectors. */
export const LINE_OPACITY_DEFAULT = 0.34;
