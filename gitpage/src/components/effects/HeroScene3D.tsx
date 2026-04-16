import { Canvas, useThree } from '@react-three/fiber';
import { Suspense, useState } from 'react';
import { HudLabels } from './hero-control-plane/HudLabels';
import { OrbitalRings } from './hero-control-plane/OrbitalRings';
import { CONTROL_PLANE_PALETTE } from './hero-control-plane/palette';
import { PipelineFlows } from './hero-control-plane/PipelineFlows';
import { SecurityPostProcessing } from './hero-control-plane/SecurityPostProcessing';
import { SecurityControlPlaneCore } from './hero-control-plane/SecurityControlPlaneCore';
import { SemanticNodes } from './hero-control-plane/SemanticNodes';
import type { SemanticNode } from './hero-control-plane/SemanticNodes';

type SceneProps = Readonly<{
  paused: boolean;
}>;

function Scene({ paused }: SceneProps) {
  const { viewport } = useThree();
  const mobile = viewport.width < 6.5;
  const [nodes, setNodes] = useState<SemanticNode[]>([]);

  return (
    <>
      <color attach="background" args={[CONTROL_PLANE_PALETTE.background]} />
      <fog attach="fog" args={[CONTROL_PLANE_PALETTE.backgroundSecondary, 6.2, 14]} />
      <ambientLight intensity={0.34} />
      <pointLight position={[5.5, 4.2, 5.4]} intensity={0.95} color={CONTROL_PLANE_PALETTE.defense} />
      <pointLight position={[-4.8, 1.6, -3.8]} intensity={0.62} color={CONTROL_PLANE_PALETTE.attack} />
      <pointLight position={[0, -2.8, 1]} intensity={0.36} color={CONTROL_PLANE_PALETTE.pipeline} />

      <group position={[0, mobile ? -0.1 : -0.16, 0]}>
        <SecurityControlPlaneCore paused={paused} />
        <OrbitalRings paused={paused} />
        <SemanticNodes paused={paused} onNodesReady={setNodes} />
        <PipelineFlows paused={paused} nodes={nodes} />
        <HudLabels nodes={nodes} />
      </group>

      <SecurityPostProcessing mobile={mobile} />
    </>
  );
}

type HeroScene3DProps = {
  paused?: boolean;
  className?: string;
};

export function HeroScene3D({
  paused = false,
  className = '',
}: Readonly<HeroScene3DProps>) {
  return (
    <div className={`h-full min-h-[280px] w-full ${className}`}>
      <Canvas
        camera={{ position: [0, 0.05, 6.5], fov: 40 }}
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        className="!bg-transparent"
      >
        <Suspense fallback={null}>
          <Scene paused={paused} />
        </Suspense>
      </Canvas>
    </div>
  );
}
