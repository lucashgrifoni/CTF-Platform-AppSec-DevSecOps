import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Icosahedron, Line, OrbitControls } from '@react-three/drei';
import { Suspense, useMemo, useRef } from 'react';
import type { Group } from 'three';
import * as THREE from 'three';

function CoreLattice({ paused }: { paused: boolean }) {
  const group = useRef<Group>(null);

  useFrame((_, delta) => {
    if (paused || !group.current) return;
    group.current.rotation.y += delta * 0.12;
    group.current.rotation.x += delta * 0.04;
  });

  const points = useMemo(() => {
    const p: THREE.Vector3[] = [];
    const r = 2.2;
    for (let i = 0; i < 48; i++) {
      const t = (i / 48) * Math.PI * 2;
      const y = (i % 8) * 0.35 - 1.2;
      p.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
    }
    return p;
  }, []);

  return (
    <group ref={group}>
      <Icosahedron args={[1.05, 0]} castShadow>
        <meshStandardMaterial
          color="#0c124c"
          emissive="#08b98b"
          emissiveIntensity={0.85}
          metalness={0.4}
          roughness={0.35}
          wireframe
        />
      </Icosahedron>
      <Icosahedron args={[1.12, 1]}>
        <meshStandardMaterial
          color="#08b98b"
          emissive="#08b98b"
          emissiveIntensity={0.15}
          metalness={0.2}
          roughness={0.6}
          transparent
          opacity={0.08}
        />
      </Icosahedron>
      <Line
        points={points}
        color="#7c8394"
        lineWidth={1}
        transparent
        opacity={0.45}
      />
    </group>
  );
}

function OrbitingNodes({ paused }: { paused: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (paused || !ref.current) return;
    ref.current.rotation.z += delta * 0.08;
  });

  const nodes = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return { x: Math.cos(a) * 2.8, z: Math.sin(a) * 2.8, s: 0.12 + (i % 3) * 0.04 };
      }),
    [],
  );

  return (
    <group ref={ref}>
      {nodes.map((n, i) => (
        <mesh key={i} position={[n.x, Math.sin(i) * 0.4, n.z]}>
          <octahedronGeometry args={[n.s, 0]} />
          <meshStandardMaterial
            color="#08b98b"
            emissive="#08b98b"
            emissiveIntensity={0.6}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

type SceneProps = {
  paused: boolean;
};

function Scene({ paused }: SceneProps) {
  return (
    <>
      <color attach="background" args={['transparent']} />
      <ambientLight intensity={0.35} />
      <pointLight position={[6, 6, 6]} intensity={1.1} color="#08b98b" />
      <pointLight position={[-5, -2, -4]} intensity={0.4} color="#7c8394" />
      <Suspense fallback={null}>
        <Float speed={paused ? 0 : 1.6} rotationIntensity={0.35} floatIntensity={0.6}>
          <CoreLattice paused={paused} />
        </Float>
        <OrbitingNodes paused={paused} />
      </Suspense>
      {!paused ? (
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.35} />
      ) : null}
    </>
  );
}

type HeroScene3DProps = {
  paused?: boolean;
  className?: string;
};

export function HeroScene3D({ paused = false, className = '' }: HeroScene3DProps) {
  return (
    <div className={`h-full min-h-[280px] w-full ${className}`}>
      <Canvas
        camera={{ position: [0, 0.2, 6.2], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        className="!bg-transparent"
      >
        <Scene paused={paused} />
      </Canvas>
    </div>
  );
}
