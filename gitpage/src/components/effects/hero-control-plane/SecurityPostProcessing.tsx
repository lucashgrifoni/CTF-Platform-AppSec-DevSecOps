import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';

type SecurityPostProcessingProps = Readonly<{
  mobile: boolean;
}>;

export function SecurityPostProcessing({ mobile }: SecurityPostProcessingProps) {
  return (
    <EffectComposer multisampling={mobile ? 0 : 2}>
      <Bloom
        mipmapBlur
        intensity={mobile ? 0.2 : 0.34}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.35}
      />
      <Vignette eskil={false} offset={0.08} darkness={0.55} />
    </EffectComposer>
  );
}
