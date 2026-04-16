import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import * as THREE from 'three';
import {
  ORBITAL_RING_HEIGHT_STEP,
  ORBITAL_RING_RADII,
  ORBITAL_RING_SEGMENTS,
  ORBITAL_RING_START_Y,
  RADIAL_LINK_BOTTOM_Y,
  RADIAL_LINK_COUNT,
  RADIAL_LINK_OUTER_RADIUS,
  RADIAL_LINK_TOP_Y,
  RINGS_ROTATION_SPEED,
} from './constants';
import { CONTROL_PLANE_PALETTE } from './palette';

type OrbitalRingsProps = Readonly<{
  paused: boolean;
}>;

export function OrbitalRings({ paused }: OrbitalRingsProps) {
  const ringsRef = useRef<Group>(null);

  const layers = useMemo(() => {
    return ORBITAL_RING_RADII.map((radius, index) => {
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= ORBITAL_RING_SEGMENTS; i++) {
        const angle = (i / ORBITAL_RING_SEGMENTS) * Math.PI * 2;
        const y = ORBITAL_RING_START_Y + index * ORBITAL_RING_HEIGHT_STEP;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
      }
      return { id: `layer-${index}`, points };
    });
  }, []);

  const radialLinks = useMemo(() => {
    return Array.from({ length: RADIAL_LINK_COUNT }, (_, index) => {
      const angle = (index / RADIAL_LINK_COUNT) * Math.PI * 2;
      const x = Math.cos(angle) * RADIAL_LINK_OUTER_RADIUS;
      const z = Math.sin(angle) * RADIAL_LINK_OUTER_RADIUS;
      return {
        id: `radial-${index}`,
        points: [new THREE.Vector3(0, RADIAL_LINK_BOTTOM_Y, 0), new THREE.Vector3(x, RADIAL_LINK_TOP_Y, z)],
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (paused || !ringsRef.current) {
      return;
    }
    ringsRef.current.rotation.y += delta * RINGS_ROTATION_SPEED;
  });

  return (
    <group ref={ringsRef}>
      {layers.map((layer, index) => (
        <Line
          key={layer.id}
          points={layer.points}
          color={index === 1 ? CONTROL_PLANE_PALETTE.pipeline : CONTROL_PLANE_PALETTE.neutral}
          lineWidth={1}
          transparent
          opacity={index === 1 ? 0.42 : 0.28}
        />
      ))}
      {radialLinks.map((link) => (
        <Line
          key={link.id}
          points={link.points}
          color={CONTROL_PLANE_PALETTE.neutral}
          lineWidth={1}
          transparent
          opacity={0.24}
        />
      ))}
    </group>
  );
}
