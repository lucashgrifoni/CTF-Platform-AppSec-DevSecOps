import { Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import * as THREE from 'three';
import {
  CORE_ROTATION_Y_SPEED,
  CORE_ROTATION_Z_SPEED,
  TRUST_RING_ROTATION_X_SPEED,
  TRUST_RING_ROTATION_Y_SPEED,
} from './constants';
import { CONTROL_PLANE_PALETTE } from './palette';

type SecurityControlPlaneCoreProps = Readonly<{
  paused: boolean;
}>;

export function SecurityControlPlaneCore({ paused }: SecurityControlPlaneCoreProps) {
  const coreRef = useRef<Group>(null);
  const trustRingRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (paused || !coreRef.current) {
      return;
    }

    coreRef.current.rotation.y += delta * CORE_ROTATION_Y_SPEED;
    coreRef.current.rotation.z += delta * CORE_ROTATION_Z_SPEED;

    if (trustRingRef.current) {
      trustRingRef.current.rotation.x -= delta * TRUST_RING_ROTATION_X_SPEED;
      trustRingRef.current.rotation.y += delta * TRUST_RING_ROTATION_Y_SPEED;
    }
  });

  return (
    <group ref={coreRef}>
      <Float speed={paused ? 0 : 1.2} rotationIntensity={0.15} floatIntensity={0.25}>
        <mesh>
          <icosahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color={CONTROL_PLANE_PALETTE.core}
            emissive={CONTROL_PLANE_PALETTE.defense}
            emissiveIntensity={0.78}
            metalness={0.32}
            roughness={0.35}
            wireframe
          />
        </mesh>
      </Float>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.08, 0.03, 16, 128]} />
        <meshStandardMaterial
          color={CONTROL_PLANE_PALETTE.defense}
          emissive={CONTROL_PLANE_PALETTE.defense}
          emissiveIntensity={0.7}
          metalness={0.38}
          roughness={0.2}
          transparent
          opacity={0.4}
        />
      </mesh>

      <group ref={trustRingRef}>
        <mesh rotation={[0.45, 0, 0]}>
          <torusGeometry args={[1.42, 0.018, 14, 96]} />
          <meshStandardMaterial
            color={CONTROL_PLANE_PALETTE.pipeline}
            emissive={CONTROL_PLANE_PALETTE.pipeline}
            emissiveIntensity={0.45}
            metalness={0.22}
            roughness={0.34}
            transparent
            opacity={0.4}
          />
        </mesh>
      </group>

      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 12]} />
        <meshStandardMaterial color={CONTROL_PLANE_PALETTE.neutral} metalness={0.35} roughness={0.4} />
      </mesh>

      <mesh position={[0.19, 0.66, 0]}>
        <planeGeometry args={[0.28, 0.18]} />
        <meshStandardMaterial
          color={CONTROL_PLANE_PALETTE.attack}
          emissive={CONTROL_PLANE_PALETTE.attack}
          emissiveIntensity={0.25}
          side={THREE.DoubleSide}
          transparent
          opacity={0.85}
        />
      </mesh>
    </group>
  );
}
