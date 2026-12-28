import { SECTION_IDS } from '@/lib/constants';
import { PARTICLES_CONFIG } from './particles.config';
import { smoothstep } from './seeded-random';
import type {
  LandingSceneDefinition,
  ResolvedMorphState,
  SceneDefinition,
} from './particles.types';

interface DraftScene
  extends Omit<SceneDefinition, 'enter' | 'settle' | 'exit' | 'captionWindow'> {
  morphFraction: number;
  captionRange?: readonly [number, number, number, number];
}

/**
 * Builds the ordered, normalized [0..1] hero internal timeline dynamically from
 * per-scene viewport-height budgets: name -> dust -> computer -> dust2 -> stack -> handoff (dust).
 * The final handoff disperses to dust at full opacity so the stage flows into #about.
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
      rotationSpeedY: 0.018,
      tiltByPointer: false,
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
    return { ...rest, enter, settle, exit, ...(captionWindow ? { captionWindow } : {}) };
  });
}

export const PARTICLE_SCENES: readonly SceneDefinition[] = buildParticleScenes();

/**
 * Data-driven registry binding landing sections to particle shapes.
 * Adding a new section scene later requires only editing this list + a target.
 */
export const LANDING_SCENES: readonly LandingSceneDefinition[] = [
  {
    id: 'hero',
    anchor: SECTION_IDS.HERO,
    shape: 'dust',
    holdStart: 0,
    holdEnd: 0.98,
    side: 'center',
    ambientBoost: 0,
    shapeOpacity: 1,
    sizeScale: 1,
    noiseMultiplier: PARTICLES_CONFIG.handoff.noiseMultiplier,
  },
  {
    id: 'about',
    anchor: SECTION_IDS.ABOUT,
    shape: 'bust',
    holdStart: 0.16,
    holdEnd: 0.68,
    side: 'end',
    ambientBoost: 0.15,
    shapeOpacity: 0.96,
    mobileShapeOpacity: PARTICLES_CONFIG.bust.mobileAlphaScale,
    sizeScale: PARTICLES_CONFIG.bust.sizeScale,
    noiseMultiplier: PARTICLES_CONFIG.bust.noiseMultiplier,
    tilt: {
      weight: 1,
      swayYawDeg: PARTICLES_CONFIG.bust.swayYawDeg,
      swayPitchDeg: PARTICLES_CONFIG.bust.swayPitchDeg,
      idleDriftDeg: PARTICLES_CONFIG.bust.idleDriftDeg,
      idleDriftPeriodS: PARTICLES_CONFIG.bust.idleDriftPeriodS,
    },
  },
  {
    id: 'projects',
    anchor: SECTION_IDS.PROJECTS,
    shape: 'cards',
    holdStart: 0,
    holdEnd: 0.98,
    side: 'center',
    ambientBoost: 0.25,
    ambientAlphaMultiplier: PARTICLES_CONFIG.cards.ambientAlphaMultiplier,
    shapeOpacity: 1,
    mobileShapeOpacity: 1,
    sizeScale: PARTICLES_CONFIG.cards.sizeScale,
    noiseMultiplier: PARTICLES_CONFIG.cards.noiseMultiplier,
    anchors: {
      selector: '[data-featured-card]',
      count: PARTICLES_CONFIG.cards.count,
    },
  },
  {
    id: 'experience',
    anchor: SECTION_IDS.EXPERIENCE,
    shape: 'ambient',
    holdStart: 0.2,
    holdEnd: 0.8,
    side: 'center',
    ambientBoost: 0.55,
    shapeOpacity: PARTICLES_CONFIG.ambientScene.alpha,
    sizeScale: PARTICLES_CONFIG.ambientScene.sizeScale,
    noiseMultiplier: PARTICLES_CONFIG.ambientScene.noiseMultiplier,
  },
  {
    id: 'services',
    anchor: SECTION_IDS.SERVICES,
    shape: 'ambient',
    holdStart: 0.2,
    holdEnd: 0.8,
    side: 'center',
    ambientBoost: 0.55,
    shapeOpacity: PARTICLES_CONFIG.ambientScene.alpha,
    sizeScale: PARTICLES_CONFIG.ambientScene.sizeScale,
    noiseMultiplier: PARTICLES_CONFIG.ambientScene.noiseMultiplier,
  },
  {
    id: 'testimonials',
    anchor: SECTION_IDS.TESTIMONIALS,
    shape: 'ambient',
    holdStart: 0.2,
    holdEnd: 0.8,
    side: 'center',
    ambientBoost: 0.55,
    shapeOpacity: PARTICLES_CONFIG.ambientScene.alpha,
    sizeScale: PARTICLES_CONFIG.ambientScene.sizeScale,
    noiseMultiplier: PARTICLES_CONFIG.ambientScene.noiseMultiplier,
  },
  {
    id: 'notes',
    anchor: SECTION_IDS.NOTES,
    shape: 'ambient',
    holdStart: 0.2,
    holdEnd: 0.8,
    side: 'center',
    ambientBoost: 0.55,
    shapeOpacity: PARTICLES_CONFIG.ambientScene.alpha,
    sizeScale: PARTICLES_CONFIG.ambientScene.sizeScale,
    noiseMultiplier: PARTICLES_CONFIG.ambientScene.noiseMultiplier,
  },
  {
    id: 'contact',
    anchor: SECTION_IDS.CONTACT,
    shape: 'ambient',
    holdStart: 0.2,
    holdEnd: 0.8,
    side: 'center',
    ambientBoost: 0.65,
    shapeOpacity: PARTICLES_CONFIG.ambientScene.alpha,
    sizeScale: PARTICLES_CONFIG.ambientScene.sizeScale,
    noiseMultiplier: PARTICLES_CONFIG.ambientScene.noiseMultiplier,
  },
];

export function getTotalScrollVh(
  scenes: readonly SceneDefinition[] = PARTICLE_SCENES
): number {
  return scenes.reduce((sum, scene) => sum + scene.scrollVh, 0);
}

/** Resolves the active hero scene pair and interpolated morph/noise/rotation/size. */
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
      const prevTilt = prev.tiltByPointer ? 1 : 0;
      const currTilt = curr.tiltByPointer ? 1 : 0;
      const prevSize = prev.sizeScale ?? 1;
      const currSize = curr.sizeScale ?? 1;
      return {
        fromScene: prev,
        toScene: curr,
        morphT,
        noiseMultiplier:
          prev.noiseMultiplier + (curr.noiseMultiplier - prev.noiseMultiplier) * morphT,
        rotationSpeedY:
          prev.rotationSpeedY + (curr.rotationSpeedY - prev.rotationSpeedY) * morphT,
        tiltWeight: prevTilt + (currTilt - prevTilt) * morphT,
        opacity: 1,
        sizeScale: prevSize + (currSize - prevSize) * morphT,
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
    opacity: 1,
    sizeScale: last.sizeScale ?? 1,
  };
}

export function getCaptionOpacity(scene: SceneDefinition, progress: number): number {
  const windowRange = scene.captionWindow;
  if (!windowRange) return 0;
  const [fadeInStart, fullStart, fullEnd, fadeOutEnd] = windowRange;
  if (progress <= fadeInStart || progress >= fadeOutEnd) return 0;
  if (progress < fullStart) return smoothstep(fadeInStart, fullStart, progress);
  if (progress > fullEnd) return 1 - smoothstep(fullEnd, fadeOutEnd, progress);
  return 1;
}

export function getIdentityOpacity(
  progress: number,
  scenes: readonly SceneDefinition[] = PARTICLE_SCENES
): number {
  const opening = scenes[0];
  if (!opening) return 0;
  return 1 - smoothstep(opening.exit * 0.5, Math.min(1, opening.exit * 1.4), progress);
}
