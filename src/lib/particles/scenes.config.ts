import { PARTICLES_CONFIG } from './particles.config';
import { smoothstep } from './seeded-random';
import type { ResolvedMorphState, SceneDefinition } from './particles.types';

interface DraftScene
  extends Omit<SceneDefinition, 'enter' | 'settle' | 'exit' | 'captionWindow'> {
  morphFraction: number;
  captionRange?: readonly [number, number, number, number];
}

/**
 * Builds the ordered, normalized [0..1] particle timeline dynamically from
 * per-scene viewport-height budgets: name -> dust -> computer -> dust2 -> stack -> handoff.
 */
export function buildParticleScenes(): readonly SceneDefinition[] {
  const { scroll, motion, stack, handoff } = PARTICLES_CONFIG;

  const drafts: DraftScene[] = [
    {
      id: 'name',
      targetProvider: 'text',
      captionKey: 'nameSceneLabel',
      showIdentity: true,
      noiseMultiplier: 0.72,
      rotationSpeedY: 0,
      tiltByPointer: false,
      scrollVh: scroll.nameVh,
      morphFraction: 0,
    },
    {
      id: 'dust',
      targetProvider: 'dust',
      captionKey: 'dustCaption',
      captionAnchor: 'center',
      noiseMultiplier: motion.dustNoiseBoost,
      rotationSpeedY: 0.015,
      tiltByPointer: false,
      scrollVh: scroll.dustVh,
      morphFraction: 0.68,
      captionRange: [0.46, 0.68, 0.92, 1.08],
    },
    {
      id: 'computer',
      targetProvider: 'computer',
      captionKey: 'sphereCaption',
      captionAnchor: 'bottom',
      noiseMultiplier: 0.88,
      rotationSpeedY: 0,
      tiltByPointer: true,
      scrollVh: scroll.computerVh,
      morphFraction: 0.6,
      captionRange: [0.42, 0.62, 0.92, 1.08],
    },
    {
      id: 'dust2',
      targetProvider: 'dust',
      captionKey: 'dust2Caption',
      captionAnchor: 'center',
      noiseMultiplier: motion.dustNoiseBoost,
      rotationSpeedY: 0.015,
      tiltByPointer: false,
      scrollVh: scroll.dust2Vh,
      morphFraction: 0.62,
      captionRange: [0.34, 0.56, 0.88, 1.04],
    },
    {
      id: 'stack',
      targetProvider: 'skillsConstellation',
      captionKey: 'stackCaption',
      captionAnchor: 'bottom',
      noiseMultiplier: stack.noiseMultiplier,
      rotationSpeedY: 0,
      tiltByPointer: false,
      scrollVh: scroll.stackVh,
      morphFraction: 0.6,
      sizeScale: PARTICLES_CONFIG.skillPointSizeScale,
      captionRange: [0.48, 0.62, 0.94, 1.08],
    },
    {
      id: 'handoff',
      targetProvider: 'dust',
      captionKey: 'handoffLabel',
      noiseMultiplier: handoff.noiseMultiplier,
      rotationSpeedY: 0.02,
      tiltByPointer: false,
      fadeOut: true,
      scrollVh: scroll.handoffVh,
      morphFraction: 0.85,
    },
  ];

  const totalVh = drafts.reduce((sum, s) => sum + s.scrollVh, 0);
  let cursor = 0;

  return drafts.map((draft, index): SceneDefinition => {
    const start = cursor / totalVh;
    const end = (cursor + draft.scrollVh) / totalVh;
    const span = end - start;
    cursor += draft.scrollVh;

    const enter = index === 0 ? 0 : start;
    const settle = index === 0 ? 0 : enter + span * draft.morphFraction;
    const exit = index === drafts.length - 1 ? 1 : end;

    const captionWindow = draft.captionRange
      ? ([
          enter + span * draft.captionRange[0],
          enter + span * draft.captionRange[1],
          enter + span * draft.captionRange[2],
          enter + span * draft.captionRange[3],
        ] as const)
      : undefined;

    const { morphFraction: _mf, captionRange: _cr, ...rest } = draft;
    return {
      ...rest,
      enter,
      settle,
      exit,
      ...(captionWindow ? { captionWindow } : {}),
    };
  });
}

export const PARTICLE_SCENES: readonly SceneDefinition[] = buildParticleScenes();

/** Computes total scroll length in vh from the active scene list (no hardcoded totals). */
export function getTotalScrollVh(
  scenes: readonly SceneDefinition[] = PARTICLE_SCENES
): number {
  return scenes.reduce((sum, scene) => sum + scene.scrollVh, 0);
}

/**
 * Resolves the active scene pair and interpolated morph/noise/rotation/opacity.
 */
export function resolveSceneMorph(
  progress: number,
  scenes: readonly SceneDefinition[] = PARTICLE_SCENES
): ResolvedMorphState {
  const first = scenes[0];
  if (!first) throw new Error('PARTICLE_SCENES must contain at least one scene.');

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
      const opacity = curr.fadeOut
        ? 1 - smoothstep(curr.enter + (curr.exit - curr.enter) * 0.12, curr.exit, progress)
        : 1;
      const prevSize = prev.sizeScale ?? 1;
      const currSize = curr.sizeScale ?? 1;
      const sizeScale = prevSize + (currSize - prevSize) * morphT;
      return {
        fromScene: prev,
        toScene: curr,
        morphT,
        noiseMultiplier,
        rotationSpeedY,
        tiltWeight,
        opacity,
        sizeScale,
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
    opacity: last.fadeOut ? 0 : 1,
    sizeScale: last.sizeScale ?? 1,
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
  return 1 - smoothstep(opening.exit * 0.5, Math.min(1, opening.exit * 1.4), progress);
}
