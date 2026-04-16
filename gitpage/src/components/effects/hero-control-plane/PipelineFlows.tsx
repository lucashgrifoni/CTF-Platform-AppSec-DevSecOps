import { Line } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import * as THREE from 'three';
import { MOBILE_VIEWPORT_WIDTH } from './constants';
import { CONTROL_PLANE_PALETTE } from './palette';
import type { SemanticNode } from './SemanticNodes';

type PipelineFlowsProps = Readonly<{
  paused: boolean;
  nodes: SemanticNode[];
}>;

type FlowPath = {
  id: string;
  kind: 'primary' | 'secondary';
  curve: THREE.CatmullRomCurve3;
  points: THREE.Vector3[];
  color: string;
};

function firstNodeOfType(nodes: SemanticNode[], type: SemanticNode['type']): SemanticNode | undefined {
  return nodes.find((node) => node.type === type);
}

function buildPipelinePaths(nodes: SemanticNode[]): FlowPath[] {
  const artifact = firstNodeOfType(nodes, 'artifact');
  const pipeline = firstNodeOfType(nodes, 'pipeline');
  const policy = firstNodeOfType(nodes, 'policy');
  const runtime = firstNodeOfType(nodes, 'runtime');
  const defense = firstNodeOfType(nodes, 'defense');
  const attack = firstNodeOfType(nodes, 'attack');

  if (!artifact || !pipeline || !policy || !runtime || !defense || !attack) {
    return [];
  }

  const primaryPoints = [
    artifact.position.clone(),
    new THREE.Vector3(-1.8, 0.45, 1.2),
    pipeline.position.clone(),
    new THREE.Vector3(-0.8, -0.15, 0.25),
    policy.position.clone(),
    new THREE.Vector3(0.9, 0.15, -0.15),
    runtime.position.clone(),
  ];

  const secondaryPoints = [
    attack.position.clone(),
    new THREE.Vector3(-0.65, 0.12, -1.4),
    new THREE.Vector3(0.05, -0.2, -0.3),
    new THREE.Vector3(0.72, 0.22, 0.6),
    defense.position.clone(),
  ];

  const primary = new THREE.CatmullRomCurve3(primaryPoints, false, 'catmullrom', 0.3);
  const secondary = new THREE.CatmullRomCurve3(secondaryPoints, false, 'catmullrom', 0.3);

  return [
    {
      id: 'flow-primary',
      kind: 'primary',
      curve: primary,
      points: primary.getPoints(80),
      color: CONTROL_PLANE_PALETTE.defense,
    },
    {
      id: 'flow-secondary',
      kind: 'secondary',
      curve: secondary,
      points: secondary.getPoints(62),
      color: CONTROL_PLANE_PALETTE.attack,
    },
  ];
}

export function PipelineFlows({ paused, nodes }: PipelineFlowsProps) {
  const pulseRef = useRef<Group>(null);
  const { viewport } = useThree();
  const isMobile = viewport.width < MOBILE_VIEWPORT_WIDTH;

  const paths = useMemo(() => buildPipelinePaths(nodes), [nodes]);

  useFrame((state) => {
    if (paused || !pulseRef.current || paths.length === 0) {
      return;
    }

    const elapsed = state.clock.elapsedTime;

    pulseRef.current.children.forEach((child, index) => {
      const path = paths[index % paths.length];
      const progress = (elapsed * (path.kind === 'primary' ? 0.14 : 0.12) + index * 0.18) % 1;
      const point = path.curve.getPointAt(progress);
      child.position.copy(point);
    });
  });

  if (paths.length === 0) {
    return null;
  }

  return (
    <>
      {paths.map((path) => (
        <Line
          key={path.id}
          points={path.points}
          color={path.color}
          lineWidth={path.kind === 'primary' ? 1.4 : 1}
          transparent
          opacity={path.kind === 'primary' ? 0.54 : 0.34}
        />
      ))}

      <group ref={pulseRef}>
        {paths.map((path) => (
          <mesh key={`pulse-${path.id}`}>
            <sphereGeometry args={[isMobile ? 0.04 : 0.05, 10, 10]} />
            <meshStandardMaterial
              color={path.color}
              emissive={path.color}
              emissiveIntensity={0.92}
              transparent
              opacity={0.95}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}
