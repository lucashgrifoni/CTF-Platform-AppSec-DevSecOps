import { Line } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Group } from 'three';
import * as THREE from 'three';
import {
  EMISSIVE_ATTACK,
  EMISSIVE_DEFAULT,
  LINE_OPACITY_ATTACK,
  LINE_OPACITY_DEFAULT,
  MOBILE_VIEWPORT_WIDTH,
  NODE_COUNT_DESKTOP,
  NODE_COUNT_MOBILE,
  NODE_HEIGHT_AMPLITUDE_DESKTOP,
  NODE_HEIGHT_AMPLITUDE_MOBILE,
  NODE_HEIGHT_FREQUENCY,
  NODE_RADII,
  NODES_ROTATION_SPEED,
} from './constants';
import { CONTROL_PLANE_PALETTE } from './palette';

export type SemanticNodeType = 'attack' | 'defense' | 'pipeline' | 'artifact' | 'policy' | 'runtime';

export type SemanticNode = {
  id: string;
  type: SemanticNodeType;
  position: THREE.Vector3;
};

type SemanticNodesProps = Readonly<{
  paused: boolean;
  onNodesReady?: (nodes: SemanticNode[]) => void;
}>;

/** Maps a semantic node type to its display color from the palette. */
export function colorForType(type: SemanticNodeType): string {
  switch (type) {
    case 'attack':
      return CONTROL_PLANE_PALETTE.attack;
    case 'defense':
      return CONTROL_PLANE_PALETTE.defense;
    case 'pipeline':
      return CONTROL_PLANE_PALETTE.pipeline;
    case 'artifact':
      return CONTROL_PLANE_PALETTE.neutral;
    case 'policy':
      return CONTROL_PLANE_PALETTE.defenseSoft;
    case 'runtime':
      return CONTROL_PLANE_PALETTE.pipeline;
    default:
      return CONTROL_PLANE_PALETTE.neutral;
  }
}

/**
 * Generates the deterministic array of semantic nodes for the control plane.
 * Pure function — no React or Three.js rendering context required.
 */
export function buildSemanticNodes(isMobile: boolean): SemanticNode[] {
  const baseTypes: SemanticNodeType[] = ['attack', 'defense', 'pipeline', 'artifact', 'policy', 'runtime'];
  const count = isMobile ? NODE_COUNT_MOBILE : NODE_COUNT_DESKTOP;
  const heightAmplitude = isMobile ? NODE_HEIGHT_AMPLITUDE_MOBILE : NODE_HEIGHT_AMPLITUDE_DESKTOP;

  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const radius = NODE_RADII[index % NODE_RADII.length];
    const height = Math.sin(index * NODE_HEIGHT_FREQUENCY) * heightAmplitude;
    return {
      id: `node-${index}`,
      type: baseTypes[index % baseTypes.length],
      position: new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius),
    };
  });
}

export function SemanticNodes({ paused, onNodesReady }: SemanticNodesProps) {
  const nodesRef = useRef<Group>(null);
  const { viewport } = useThree();
  const isMobile = viewport.width < MOBILE_VIEWPORT_WIDTH;

  const nodes = useMemo<SemanticNode[]>(() => buildSemanticNodes(isMobile), [isMobile]);

  const center = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  useEffect(() => {
    if (onNodesReady) {
      onNodesReady(nodes);
    }
  }, [nodes, onNodesReady]);

  useFrame((_, delta) => {
    if (paused || !nodesRef.current) {
      return;
    }
    nodesRef.current.rotation.y -= delta * NODES_ROTATION_SPEED;
  });

  return (
    <group ref={nodesRef}>
      {nodes.map((node, index) => {
        const color = colorForType(node.type);
        const baseKey = `${node.type}-${node.id}`;

        return (
          <mesh key={baseKey} position={node.position.toArray()}>
            {node.type === 'attack' ? (
              <octahedronGeometry args={[0.14 + (index % 2) * 0.02, 0]} />
            ) : null}
            {node.type === 'defense' ? (
              <boxGeometry args={[0.24, 0.24, 0.24]} />
            ) : null}
            {node.type === 'pipeline' ? (
              <cylinderGeometry args={[0.08, 0.08, 0.32, 10]} />
            ) : null}
            {node.type === 'artifact' ? (
              <boxGeometry args={[0.3, 0.2, 0.26]} />
            ) : null}
            {node.type === 'policy' ? (
              <tetrahedronGeometry args={[0.11, 0]} />
            ) : null}
            {node.type === 'runtime' ? (
              <sphereGeometry args={[0.1, 14, 14]} />
            ) : null}
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={node.type === 'attack' ? EMISSIVE_ATTACK : EMISSIVE_DEFAULT}
              metalness={0.3}
              roughness={0.35}
            />
          </mesh>
        );
      })}

      {nodes.map((node) => (
        <Line
          key={`core-link-${node.id}`}
          points={[center, node.position]}
          color={colorForType(node.type)}
          lineWidth={1}
          transparent
          opacity={node.type === 'attack' ? LINE_OPACITY_ATTACK : LINE_OPACITY_DEFAULT}
        />
      ))}
    </group>
  );
}
