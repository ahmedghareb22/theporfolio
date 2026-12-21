'use client';

import dynamic from 'next/dynamic';
import type { ParticleStageProps } from './ParticleStage';

const ParticleStage = dynamic(() => import('./ParticleStage'), {
  ssr: false,
});

/** Thin client boundary loading the landing-only WebGL stage with `ssr: false`. */
export function ParticleStageLoader(props: ParticleStageProps) {
  return <ParticleStage {...props} />;
}
