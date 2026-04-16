import { Text } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import {
  HUD_LABEL_FONT_SIZE_DESKTOP,
  HUD_LABEL_FONT_SIZE_MOBILE,
  HUD_LABEL_OFFSET_Y,
  HUD_LABELS_MOBILE_COUNT,
  MOBILE_VIEWPORT_WIDTH,
} from './constants';
import { CONTROL_PLANE_PALETTE, HUD_LABELS } from './palette';
import type { SemanticNode } from './SemanticNodes';

type HudLabelsProps = Readonly<{
  nodes: SemanticNode[];
}>;

type HudLabelItem = {
  id: (typeof HUD_LABELS)[number];
  text: string;
  position: THREE.Vector3;
};

/**
 * Maps each HUD label to the semantic node type it should anchor to.
 * Labels represent AppSec control domains; types are the visual node categories.
 */
export const LABEL_TO_TYPE: Readonly<Record<(typeof HUD_LABELS)[number], SemanticNode['type']>> = {
  policy: 'policy',
  sca: 'artifact',
  sast: 'attack',
  container: 'pipeline',
  iac: 'defense',
  runtime: 'runtime',
};

/**
 * Resolves the positioned HUD labels for the current node set.
 * Pure function — no React or rendering context required.
 */
export function resolveHudLabels(nodes: SemanticNode[], isMobile: boolean): HudLabelItem[] {
  const resolved: HudLabelItem[] = [];

  HUD_LABELS.forEach((label) => {
    const mappedType = LABEL_TO_TYPE[label];
    const target = nodes.find((node) => node.type === mappedType);
    if (!target) {
      return;
    }
    resolved.push({
      id: label,
      text: label.toUpperCase(),
      position: target.position.clone().add(new THREE.Vector3(0, HUD_LABEL_OFFSET_Y, 0)),
    });
  });

  return isMobile ? resolved.slice(0, HUD_LABELS_MOBILE_COUNT) : resolved;
}

export function HudLabels({ nodes }: HudLabelsProps) {
  const { viewport } = useThree();
  const isMobile = viewport.width < MOBILE_VIEWPORT_WIDTH;

  const labels = useMemo<HudLabelItem[]>(() => resolveHudLabels(nodes, isMobile), [isMobile, nodes]);

  return (
    <>
      {labels.map((label) => (
        <Text
          key={label.id}
          position={label.position.toArray()}
          color={CONTROL_PLANE_PALETTE.neutral}
          fontSize={isMobile ? HUD_LABEL_FONT_SIZE_MOBILE : HUD_LABEL_FONT_SIZE_DESKTOP}
          maxWidth={1}
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.004}
          outlineColor={CONTROL_PLANE_PALETTE.background}
        >
          {label.text}
        </Text>
      ))}
    </>
  );
}
