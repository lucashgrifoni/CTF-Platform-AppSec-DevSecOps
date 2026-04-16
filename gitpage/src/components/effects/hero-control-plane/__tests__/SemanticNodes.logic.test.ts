import { describe, expect, it } from 'vitest';
import {
  NODE_COUNT_DESKTOP,
  NODE_COUNT_MOBILE,
  NODE_HEIGHT_AMPLITUDE_DESKTOP,
  NODE_HEIGHT_AMPLITUDE_MOBILE,
  NODE_HEIGHT_FREQUENCY,
  NODE_RADII,
} from '../constants';
import { CONTROL_PLANE_PALETTE } from '../palette';
import { buildSemanticNodes, colorForType } from '../SemanticNodes';
import type { SemanticNodeType } from '../SemanticNodes';

// ─── colorForType ─────────────────────────────────────────────────────────────

describe('colorForType', () => {
  it('returns attack color for attack type', () => {
    expect(colorForType('attack')).toBe(CONTROL_PLANE_PALETTE.attack);
  });

  it('returns defense color for defense type', () => {
    expect(colorForType('defense')).toBe(CONTROL_PLANE_PALETTE.defense);
  });

  it('returns pipeline color for pipeline type', () => {
    expect(colorForType('pipeline')).toBe(CONTROL_PLANE_PALETTE.pipeline);
  });

  it('returns neutral color for artifact type', () => {
    expect(colorForType('artifact')).toBe(CONTROL_PLANE_PALETTE.neutral);
  });

  it('returns defenseSoft color for policy type', () => {
    expect(colorForType('policy')).toBe(CONTROL_PLANE_PALETTE.defenseSoft);
  });

  it('returns pipeline color for runtime type', () => {
    // runtime shares the pipeline color intentionally (blue = active process)
    expect(colorForType('runtime')).toBe(CONTROL_PLANE_PALETTE.pipeline);
  });
});

// ─── buildSemanticNodes — node count ─────────────────────────────────────────

describe('buildSemanticNodes — node count', () => {
  it(`produces ${NODE_COUNT_DESKTOP} nodes on desktop`, () => {
    const nodes = buildSemanticNodes(false);
    expect(nodes).toHaveLength(NODE_COUNT_DESKTOP);
  });

  it(`produces ${NODE_COUNT_MOBILE} nodes on mobile`, () => {
    const nodes = buildSemanticNodes(true);
    expect(nodes).toHaveLength(NODE_COUNT_MOBILE);
  });
});

// ─── buildSemanticNodes — unique ids ─────────────────────────────────────────

describe('buildSemanticNodes — node ids', () => {
  it('assigns a unique id to every node on desktop', () => {
    const nodes = buildSemanticNodes(false);
    const ids = nodes.map((n) => n.id);
    expect(new Set(ids).size).toBe(NODE_COUNT_DESKTOP);
  });

  it('assigns a unique id to every node on mobile', () => {
    const nodes = buildSemanticNodes(true);
    const ids = nodes.map((n) => n.id);
    expect(new Set(ids).size).toBe(NODE_COUNT_MOBILE);
  });

  it('ids follow the node-{index} pattern', () => {
    const nodes = buildSemanticNodes(false);
    nodes.forEach((node, index) => {
      expect(node.id).toBe(`node-${index}`);
    });
  });
});

// ─── buildSemanticNodes — semantic types ─────────────────────────────────────

const ALL_TYPES: SemanticNodeType[] = ['attack', 'defense', 'pipeline', 'artifact', 'policy', 'runtime'];

describe('buildSemanticNodes — semantic types', () => {
  it('only produces nodes with valid semantic types on desktop', () => {
    const nodes = buildSemanticNodes(false);
    nodes.forEach((node) => {
      expect(ALL_TYPES).toContain(node.type);
    });
  });

  it('only produces nodes with valid semantic types on mobile', () => {
    const nodes = buildSemanticNodes(true);
    nodes.forEach((node) => {
      expect(ALL_TYPES).toContain(node.type);
    });
  });

  it('cycles through all 6 base types in order', () => {
    // With 12 desktop nodes and 6 base types, each type appears exactly twice.
    const nodes = buildSemanticNodes(false);
    const typeCounts = Object.fromEntries(ALL_TYPES.map((t) => [t, 0]));
    nodes.forEach((n) => typeCounts[n.type]++);
    ALL_TYPES.forEach((type) => {
      expect(typeCounts[type]).toBe(NODE_COUNT_DESKTOP / ALL_TYPES.length);
    });
  });

  it('covers all 6 base types on mobile (8 nodes → first 2 types appear twice)', () => {
    // 8 nodes mod 6 → attack appears at index 0,6 and defense at 1,7 (2× each).
    const nodes = buildSemanticNodes(true);
    const typeCounts = Object.fromEntries(ALL_TYPES.map((t) => [t, 0]));
    nodes.forEach((n) => typeCounts[n.type]++);

    // All 6 types must appear at least once.
    ALL_TYPES.forEach((type) => {
      expect(typeCounts[type]).toBeGreaterThanOrEqual(1);
    });

    // attack and defense appear twice (indices 0,6 and 1,7).
    expect(typeCounts['attack']).toBe(2);
    expect(typeCounts['defense']).toBe(2);
  });
});

// ─── buildSemanticNodes — radius assignment ───────────────────────────────────

describe('buildSemanticNodes — orbital radius', () => {
  it('assigns radius by (index % 3) from NODE_RADII on desktop', () => {
    const nodes = buildSemanticNodes(false);
    nodes.forEach((node, index) => {
      const expectedRadius = NODE_RADII[index % NODE_RADII.length];
      const actualRadius = Math.sqrt(node.position.x ** 2 + node.position.z ** 2);
      expect(actualRadius).toBeCloseTo(expectedRadius, 5);
    });
  });

  it('assigns radius by (index % 3) from NODE_RADII on mobile', () => {
    const nodes = buildSemanticNodes(true);
    nodes.forEach((node, index) => {
      const expectedRadius = NODE_RADII[index % NODE_RADII.length];
      const actualRadius = Math.sqrt(node.position.x ** 2 + node.position.z ** 2);
      expect(actualRadius).toBeCloseTo(expectedRadius, 5);
    });
  });
});

// ─── buildSemanticNodes — angular distribution ───────────────────────────────

describe('buildSemanticNodes — angular distribution', () => {
  it('distributes nodes evenly around the full 2π circle on desktop', () => {
    const nodes = buildSemanticNodes(false);
    const expectedAngleStep = (Math.PI * 2) / NODE_COUNT_DESKTOP;

    nodes.forEach((node, index) => {
      const expectedAngle = index * expectedAngleStep;
      const actualAngle = Math.atan2(node.position.z, node.position.x);
      // atan2 returns [-π, π]; normalise to [0, 2π]
      const normAngle = actualAngle < 0 ? actualAngle + Math.PI * 2 : actualAngle;
      expect(normAngle).toBeCloseTo(expectedAngle, 5);
    });
  });

  it('distributes nodes evenly around the full 2π circle on mobile', () => {
    const nodes = buildSemanticNodes(true);
    const expectedAngleStep = (Math.PI * 2) / NODE_COUNT_MOBILE;

    nodes.forEach((node, index) => {
      const expectedAngle = index * expectedAngleStep;
      const actualAngle = Math.atan2(node.position.z, node.position.x);
      const normAngle = actualAngle < 0 ? actualAngle + Math.PI * 2 : actualAngle;
      expect(normAngle).toBeCloseTo(expectedAngle, 5);
    });
  });
});

// ─── buildSemanticNodes — height (Y axis) ────────────────────────────────────

describe('buildSemanticNodes — height oscillation', () => {
  it('computes Y from sin(index * NODE_HEIGHT_FREQUENCY) * amplitude on desktop', () => {
    const nodes = buildSemanticNodes(false);
    nodes.forEach((node, index) => {
      const expectedY = Math.sin(index * NODE_HEIGHT_FREQUENCY) * NODE_HEIGHT_AMPLITUDE_DESKTOP;
      expect(node.position.y).toBeCloseTo(expectedY, 10);
    });
  });

  it('computes Y from sin(index * NODE_HEIGHT_FREQUENCY) * amplitude on mobile', () => {
    const nodes = buildSemanticNodes(true);
    nodes.forEach((node, index) => {
      const expectedY = Math.sin(index * NODE_HEIGHT_FREQUENCY) * NODE_HEIGHT_AMPLITUDE_MOBILE;
      expect(node.position.y).toBeCloseTo(expectedY, 10);
    });
  });

  it('mobile amplitude is smaller than desktop amplitude', () => {
    expect(NODE_HEIGHT_AMPLITUDE_MOBILE).toBeLessThan(NODE_HEIGHT_AMPLITUDE_DESKTOP);
  });
});

// ─── buildSemanticNodes — determinism ────────────────────────────────────────

describe('buildSemanticNodes — determinism', () => {
  it('returns identical nodes on repeated calls with the same isMobile flag', () => {
    const first = buildSemanticNodes(false);
    const second = buildSemanticNodes(false);

    first.forEach((node, i) => {
      expect(node.id).toBe(second[i].id);
      expect(node.type).toBe(second[i].type);
      expect(node.position.x).toBeCloseTo(second[i].position.x, 10);
      expect(node.position.y).toBeCloseTo(second[i].position.y, 10);
      expect(node.position.z).toBeCloseTo(second[i].position.z, 10);
    });
  });

  it('returns different counts for desktop vs mobile', () => {
    const desktop = buildSemanticNodes(false);
    const mobile = buildSemanticNodes(true);
    expect(desktop.length).not.toBe(mobile.length);
  });
});
