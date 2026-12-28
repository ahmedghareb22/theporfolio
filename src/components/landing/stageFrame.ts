import {
  PARTICLES_CONFIG,
  resolveSceneMorph,
  resolveStageMorphPair,
  type DirectorState,
  type LandingSceneDefinition,
  type ParticleStageParams,
  type SceneDefinition,
  type TargetProviderId,
} from '@/lib/particles';

function resolveSideOffsetX(
  side: LandingSceneDefinition['side'],
  worldWidth: number,
  isRtl: boolean,
  isMobile: boolean
): number {
  if (isMobile || side === 'center') return 0;
  const sign = side === 'end' ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
  return sign * worldWidth * PARTICLES_CONFIG.portrait.desktopOffsetXRatio;
}

function resolveOffsetY(
  scene: LandingSceneDefinition,
  worldHeight: number,
  isMobile: boolean
): number {
  if (scene.shape === 'bust' && isMobile) {
    return worldHeight * PARTICLES_CONFIG.portrait.mobileCenterYRatio;
  }
  return 0;
}

function resolveShapeAlpha(scene: LandingSceneDefinition, isMobile: boolean): number {
  if (isMobile && scene.mobileShapeOpacity !== undefined) {
    return scene.mobileShapeOpacity;
  }
  return scene.shapeOpacity ?? 1;
}

export interface ComputedStageFrame {
  fromShape: TargetProviderId;
  toShape: TargetProviderId;
  params: ParticleStageParams;
}

/** Pure resolver converting hero progress or director state into GPU target pair + uniforms. */
export function computeStageFrame(input: {
  heroProgress: number;
  heroScenes: readonly SceneDefinition[];
  director: DirectorState | null;
  worldWidth: number;
  worldHeight: number;
  isRtl: boolean;
  isMobile: boolean;
}): ComputedStageFrame {
  const { heroProgress, heroScenes, director, worldWidth, worldHeight, isRtl, isMobile } = input;

  if (!director || !director.pastHero) {
    const resolved = resolveSceneMorph(heroProgress, heroScenes);
    return {
      fromShape: resolved.fromScene.targetProvider,
      toShape: resolved.toScene.targetProvider,
      params: {
        progress: resolved.morphT,
        noiseMultiplier: resolved.noiseMultiplier,
        rotationSpeedY: resolved.rotationSpeedY,
        tiltWeight: resolved.tiltWeight,
        shapeOpacity: 1,
        ambientBoost: 0,
        ambientAlphaMultiplier: 1,
        sizeScale: resolved.sizeScale,
        offsetX: 0,
        offsetY: 0,
        toneWeight: 0,
        anchorFromWeight: 0,
        anchorToWeight: 0,
      },
    };
  }

  const pair = resolveStageMorphPair(director);
  const { fromScene, toScene, t } = director;
  const lerp = (a: number, b: number) => a + (b - a) * t;

  return {
    fromShape: pair.fromShape,
    toShape: pair.toShape,
    params: {
      progress: pair.morphT,
      noiseMultiplier:
        lerp(fromScene.noiseMultiplier ?? 1, toScene.noiseMultiplier ?? 1) + pair.noiseBoost,
      rotationSpeedY: 0,
      tiltWeight: lerp(fromScene.tilt?.weight ?? 0, toScene.tilt?.weight ?? 0),
      tiltConfig: toScene.tilt ?? fromScene.tilt,
      shapeOpacity: lerp(
        resolveShapeAlpha(fromScene, isMobile),
        resolveShapeAlpha(toScene, isMobile)
      ),
      ambientBoost: director.ambientBoost,
      ambientAlphaMultiplier: director.ambientAlphaMultiplier,
      sizeScale: lerp(fromScene.sizeScale ?? 1, toScene.sizeScale ?? 1),
      offsetX: lerp(
        resolveSideOffsetX(fromScene.side, worldWidth, isRtl, isMobile),
        resolveSideOffsetX(toScene.side, worldWidth, isRtl, isMobile)
      ),
      offsetY: lerp(
        resolveOffsetY(fromScene, worldHeight, isMobile),
        resolveOffsetY(toScene, worldHeight, isMobile)
      ),
      toneWeight: lerp(fromScene.shape === 'bust' ? 1 : 0, toScene.shape === 'bust' ? 1 : 0),
      anchorFromWeight: pair.fromShape === 'cards' ? 1 : 0,
      anchorToWeight: pair.toShape === 'cards' ? 1 : 0,
    },
  };
}
