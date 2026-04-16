import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { HUD_LABEL_OFFSET_Y, HUD_LABELS_MOBILE_COUNT } from '../constants';
import { LABEL_TO_TYPE, resolveHudLabels } from '../HudLabels';
import { HUD_LABELS } from '../palette';
import type { SemanticNode } from '../SemanticNodes';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Creates a minimal SemanticNode at the given position for test use. */
function makeNode(type: SemanticNode['type'], x = 1, y = 0, z = 0): SemanticNode {
  return { id: `test-${type}`, type, position: new THREE.Vector3(x, y, z) };
}

/** One node of every semantic type, each at a distinct X position for easy identity checks. */
const ALL_NODES: SemanticNode[] = [
  makeNode('policy', 1, 0, 0),
  makeNode('artifact', 2, 0, 0),
  makeNode('attack', 3, 0, 0),
  makeNode('pipeline', 4, 0, 0),
  makeNode('defense', 5, 0, 0),
  makeNode('runtime', 6, 0, 0),
];

// ─── LABEL_TO_TYPE mapping ────────────────────────────────────────────────────

describe('LABEL_TO_TYPE', () => {
  it('maps every HUD label to a valid semantic node type', () => {
    const validTypes: SemanticNode['type'][] = ['attack', 'defense', 'pipeline', 'artifact', 'policy', 'runtime'];
    HUD_LABELS.forEach((label) => {
      expect(validTypes).toContain(LABEL_TO_TYPE[label]);
    });
  });

  it('covers all 6 HUD labels', () => {
    expect(Object.keys(LABEL_TO_TYPE)).toHaveLength(HUD_LABELS.length);
  });

  it('maps sast → attack (SAST finds attack patterns)', () => {
    expect(LABEL_TO_TYPE['sast']).toBe('attack');
  });

  it('maps iac → defense (IaC enforces defensive controls)', () => {
    expect(LABEL_TO_TYPE['iac']).toBe('defense');
  });

  it('maps sca → artifact (SCA scans build artifacts)', () => {
    expect(LABEL_TO_TYPE['sca']).toBe('artifact');
  });

  it('maps container → pipeline (containers flow through the pipeline)', () => {
    expect(LABEL_TO_TYPE['container']).toBe('pipeline');
  });

  it('maps policy → policy', () => {
    expect(LABEL_TO_TYPE['policy']).toBe('policy');
  });

  it('maps runtime → runtime', () => {
    expect(LABEL_TO_TYPE['runtime']).toBe('runtime');
  });
});

// ─── resolveHudLabels — desktop ───────────────────────────────────────────────

describe('resolveHudLabels — desktop', () => {
  it('returns all 6 labels when every node type is present', () => {
    const labels = resolveHudLabels(ALL_NODES, false);
    expect(labels).toHaveLength(HUD_LABELS.length);
  });

  it('label text is the label id uppercased', () => {
    const labels = resolveHudLabels(ALL_NODES, false);
    labels.forEach((label) => {
      expect(label.text).toBe(label.id.toUpperCase());
    });
  });

  it('label position is HUD_LABEL_OFFSET_Y above its target node', () => {
    const labels = resolveHudLabels(ALL_NODES, false);
    labels.forEach((label) => {
      const nodeType = LABEL_TO_TYPE[label.id];
      const sourceNode = ALL_NODES.find((n) => n.type === nodeType)!;
      expect(label.position.y).toBeCloseTo(sourceNode.position.y + HUD_LABEL_OFFSET_Y, 10);
    });
  });

  it('label X and Z match the target node (not shifted horizontally)', () => {
    const labels = resolveHudLabels(ALL_NODES, false);
    labels.forEach((label) => {
      const nodeType = LABEL_TO_TYPE[label.id];
      const sourceNode = ALL_NODES.find((n) => n.type === nodeType)!;
      expect(label.position.x).toBeCloseTo(sourceNode.position.x, 10);
      expect(label.position.z).toBeCloseTo(sourceNode.position.z, 10);
    });
  });

  it('does not mutate the original node position', () => {
    const nodeY = ALL_NODES[0].position.y;
    resolveHudLabels(ALL_NODES, false);
    expect(ALL_NODES[0].position.y).toBe(nodeY);
  });
});

// ─── resolveHudLabels — mobile ────────────────────────────────────────────────

describe('resolveHudLabels — mobile', () => {
  it(`returns at most ${HUD_LABELS_MOBILE_COUNT} labels on mobile`, () => {
    const labels = resolveHudLabels(ALL_NODES, true);
    expect(labels.length).toBeLessThanOrEqual(HUD_LABELS_MOBILE_COUNT);
  });

  it(`returns exactly ${HUD_LABELS_MOBILE_COUNT} labels when all types are present`, () => {
    const labels = resolveHudLabels(ALL_NODES, true);
    expect(labels).toHaveLength(HUD_LABELS_MOBILE_COUNT);
  });

  it('mobile labels are the first N labels from the full resolved list', () => {
    const desktopLabels = resolveHudLabels(ALL_NODES, false);
    const mobileLabels = resolveHudLabels(ALL_NODES, true);
    mobileLabels.forEach((label, i) => {
      expect(label.id).toBe(desktopLabels[i].id);
    });
  });
});

// ─── resolveHudLabels — partial node set ─────────────────────────────────────

describe('resolveHudLabels — missing node types', () => {
  it('skips labels whose target node type is absent', () => {
    // Provide only attack + defense nodes — sast and iac will resolve, others will be skipped.
    const partialNodes: SemanticNode[] = [makeNode('attack', 1, 0, 0), makeNode('defense', 2, 0, 0)];
    const labels = resolveHudLabels(partialNodes, false);

    const ids = labels.map((l) => l.id);
    expect(ids).toContain('sast');
    expect(ids).toContain('iac');
    expect(labels.length).toBe(2);
  });

  it('returns an empty array when no nodes are provided', () => {
    const labels = resolveHudLabels([], false);
    expect(labels).toHaveLength(0);
  });

  it('returns an empty array on mobile when no nodes are provided', () => {
    const labels = resolveHudLabels([], true);
    expect(labels).toHaveLength(0);
  });
});
