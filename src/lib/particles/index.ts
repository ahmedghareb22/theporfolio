export { PARTICLES_CONFIG } from './particles.config';
export { ParticleSystem } from './ParticleSystem';
export {
  getCaptionOpacity,
  getIdentityOpacity,
  PARTICLE_SCENES,
  resolveSceneMorph,
} from './scenes.config';
export {
  getDeviceTier,
  getParticleCountForTier,
  getViewportBucket,
  probeWebGL,
} from './seeded-random';
export {
  clearTargetCache,
  getOrCreateTarget,
  getOrCreateTargetMap,
} from './targets/targetCache';
export { resolveLocaleFontFamily, waitForLocaleFont } from './targets/fontLoader';
export type {
  DeviceTier,
  ResolvedMorphState,
  SceneCaptionKey,
  SceneDefinition,
  SceneId,
  TargetProviderId,
  ViewportBucket,
  WorldBounds,
} from './particles.types';
