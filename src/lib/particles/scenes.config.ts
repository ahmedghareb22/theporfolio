import { PARTICLES_CONFIG } from './particles.config';
import { smoothstep } from './seeded-random';
import type { ResolvedMorphState, SceneDefinition } from './particles.types';

/**
 * Data-driven scene timeline for the particle hero.
 * Adding new scenes in subsequent phases only requires appending entries here
 * (and registering any new target provider), without refactoring the engine.
 */
export const PARTICLE_SCENES: readonly SceneDefinition[] = [
  {
    id: 'name',
    targetProvider: 'text',
    captionKey: 'nameSceneLabel',
    enter: 0,
    settle: 0,
    exit: 0.16,
    showIdentity: true,
    noiseMultiplier: 0.72,
    rotationSpeedY: 0,
    tiltByPointer: false,
  },
  {
    id: 'dust',
    targetProvider: 'dust',
    captionKey: 'dustCaption',
    enter: 0.16,
    settle: 0.44,
    exit: 0.56,
    captionWindow: [0.35, 0.43, 0.54, 0.62],
    noiseMultiplier: PARTICLES_CONFIG.motion.dustNoiseBoost,
    rotationSpeedY: 0.015,
    tiltByPointer: false,
  },
  {
    id: 'computer',
    targetProvider: 'computer',
    captionKey: 'sphereCaption',
    enter: 0.56,
    settle: 0.84,
    exit: 1,
    captionWindow: [0.76, 0.84, 1, 1.02],
    captionAnchor: 'bottom',
    noiseMultiplier: 0.88,
    rotationSpeedY: 0,
    tiltByPointer: true,
  },
];

/**
 * Resolves which pair of scenes should be bound to `aFrom`/`aTo` and their
 * normalized local morph progress for a global scroll progress in [0..1].
 */
export function resolveSceneMorph(
  progress: number,
  scenes: readonly SceneDefinition[] = PARTICLE_SCENES
): ResolvedMorphState {
  const first = scenes[0];
  if (!first) {
    throw new Error('PARTICLE_SCENES must contain at least one scene.');
  }

  for (let i = 1; i < scenes.length; i += 1) {
    const prev = scenes[i - 1];
    const curr = scenes[i];
    if (!prev || !curr) continue;

    if (progress <= curr.exit || i === scenes.length - 1) {
      const morphT = smoothstep(curr.enter, curr.settle, progress);
      const noiseMultiplier =
        prev.noiseMultiplier + (curr.noiseMultiplier - prev.noiseMultiplier) * morphT;
      const rotationSpeedY =
        prev.rotationSpeedY + (curr.rotationSpeedY - prev.rotationSpeedY) * morphT;
      const prevTilt = prev.tiltByPointer ? 1 : 0;
      const currTilt = curr.tiltByPointer ? 1 : 0;
      const tiltWeight = prevTilt + (currTilt - prevTilt) * morphT;

      return {
        fromScene: prev,
        toScene: curr,
        morphT,
        noiseMultiplier,
        rotationSpeedY,
        tiltWeight,
      };
    }
  }

  const last = scenes[scenes.length - 1] ?? first;
  return {
    fromScene: last,
    toScene: last,
    morphT: 1,
    noiseMultiplier: last.noiseMultiplier,
    rotationSpeedY: last.rotationSpeedY,
    tiltWeight: last.tiltByPointer ? 1 : 0,
  };
}

/** Computes smooth caption opacity for a scene at normalized scroll progress. */
export function getCaptionOpacity(scene: SceneDefinition, progress: number): number {
  const windowRange = scene.captionWindow;
  if (!windowRange) return 0;

  const [fadeInStart, fullStart, fullEnd, fadeOutEnd] = windowRange;
  if (progress <= fadeInStart || progress >= fadeOutEnd) return 0;
  if (progress < fullStart) return smoothstep(fadeInStart, fullStart, progress);
  if (progress > fullEnd) return 1 - smoothstep(fullEnd, fadeOutEnd, progress);
  return 1;
}

/** Computes fade-out opacity for static identity copy shown during the opening scene. */
export function getIdentityOpacity(
  progress: number,
  scenes: readonly SceneDefinition[] = PARTICLE_SCENES
): number {
  const opening = scenes[0];
  if (!opening) return 0;
  const fadeStart = Math.max(0, opening.exit - 0.08);
  const fadeEnd = Math.min(1, opening.exit + 0.1);
  return 1 - smoothstep(fadeStart, fadeEnd, progress);
}
