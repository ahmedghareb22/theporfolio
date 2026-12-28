import { Color, NormalBlending, ShaderMaterial, Vector3, type Vector2 } from 'three';
import { PARTICLES_CONFIG } from './particles.config';
import { clamp01, createSeededRandom } from './seeded-random';
import { PARTICLE_FRAGMENT_SHADER } from './shaders/fragment.glsl';
import { PARTICLE_VERTEX_SHADER } from './shaders/vertex.glsl';
import type { ParticleBudgetSplit } from './particles.types';

export interface ParticleMaterialOptions {
  isDark: boolean;
  dpr: number;
  width: number;
  pointer: Vector2;
  shapeOffset: Vector2;
}

export function resolvePointSize(widthPx: number): number {
  const { appearance, tiers } = PARTICLES_CONFIG;
  return widthPx < tiers.tabletMinWidthPx
    ? appearance.mobilePointSize
    : appearance.basePointSize;
}

/** Splits the constant GPU particle budget into ambient dots and shape particles. */
export function splitParticleBudget(
  totalCount: number,
  ambientRatio: number = PARTICLES_CONFIG.ambient.ratio
): ParticleBudgetSplit {
  const safeTotal = Math.max(1, Math.floor(totalCount));
  const clampedRatio = clamp01(ambientRatio);
  const ambientCount = Math.min(safeTotal - 1, Math.max(0, Math.floor(safeTotal * clampedRatio)));
  return {
    ambientCount,
    shapeCount: safeTotal - ambientCount,
  };
}

/** Builds per-particle group attribute: 0 = ambient, 1 = shape. */
export function buildGroupAttributeBuffer(
  totalCount: number,
  ambientCount: number
): Float32Array {
  const groups = new Float32Array(totalCount);
  groups.fill(1, Math.min(totalCount, Math.max(0, ambientCount)));
  return groups;
}

export function buildRandomSeedBuffer(count: number): Float32Array {
  const data = new Float32Array(count * 3);
  const rand = createSeededRandom(PARTICLES_CONFIG.seed ^ 0x1337beef);
  for (let i = 0; i < count * 3; i += 1) {
    data[i] = rand();
  }
  return data;
}

/** Creates the custom ShaderMaterial configured from `PARTICLES_CONFIG`. */
export function createParticleMaterial(options: ParticleMaterialOptions): {
  material: ShaderMaterial;
  currentColor: Color;
} {
  const {
    appearance: aCfg,
    motion: mCfg,
    ambient: ambCfg,
    portrait: pCfg,
    cards: cCfg,
  } = PARTICLES_CONFIG;
  const currentColor = new Color(
    options.isDark ? aCfg.colorDarkHex : aCfg.colorLightHex
  );
  const opacity = options.isDark ? aCfg.baseOpacityDark : aCfg.baseOpacityLight;
  const anchorOffsets = Array.from({ length: cCfg.count }, () => new Vector3());
  const anchorScales = Array.from({ length: cCfg.count }, () => 1);
  const anchorHover = Array.from({ length: cCfg.count }, () => 0);
  const anchorProgress = Array.from({ length: cCfg.count }, () => 1);

  const material = new ShaderMaterial({
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uPointer: { value: options.pointer },
      uPointerActive: { value: 0 },
      uPointerSpeed: { value: 0 },
      uPointerRadius: { value: mCfg.pointerRadius },
      uPointerMaxDisplacement: { value: mCfg.pointerMaxDisplacement },
      uPointerStrength: { value: mCfg.pointerStrength },
      uPointerSwirl: { value: mCfg.pointerSwirl },
      uPointerSizeBoost: { value: mCfg.pointerSizeBoost },
      uSize: { value: resolvePointSize(options.width) },
      uSizeVariance: { value: aCfg.sizeRandomVariance },
      uMinPointSize: { value: aCfg.minPointSizePx },
      uMaxPointSize: { value: aCfg.maxPointSizePx },
      uPixelRatio: { value: options.dpr },
      uNoiseAmplitude: { value: mCfg.noiseAmplitude },
      uNoiseFrequency: { value: mCfg.noiseFrequency },
      uNoiseSpeed: { value: mCfg.noiseSpeed },
      uNoiseMultiplier: { value: 0.72 },
      uMorphSpread: { value: mCfg.morphSpread },
      uMorphDepthArc: { value: mCfg.morphDepthArc },
      uDepthFadeNear: { value: aCfg.depthFadeNear },
      uDepthFadeFar: { value: aCfg.depthFadeFar },
      uRotateX: { value: 0 },
      uRotateY: { value: 0 },
      uShapeOffset: { value: options.shapeOffset },
      uShapeOpacity: { value: 1 },
      uAmbientAlpha: { value: ambCfg.alpha },
      uAmbientSize: { value: ambCfg.size },
      uAmbientDrift: { value: ambCfg.driftAmplitude },
      uAmbientDriftSpeed: { value: ambCfg.driftSpeed },
      uAmbientDriftFreq: { value: ambCfg.driftFrequency },
      uAmbientPointerScale: { value: ambCfg.pointerScale },
      uAmbientBoost: { value: 0 },
      uAmbientBoostAlphaScale: { value: ambCfg.boostAlphaScale },
      uAmbientAlphaMultiplier: { value: 1 },
      uToneMin: { value: pCfg.toneMin },
      uToneSizeMin: { value: pCfg.toneSizeMin },
      uToneSizeMax: { value: pCfg.toneSizeMax },
      uToneGammaDark: { value: pCfg.toneGammaDark },
      uToneSizeVarianceScale: { value: pCfg.toneSizeVarianceScale },
      uToneInvert: { value: options.isDark ? 0 : 1 },
      uToneStrength: { value: 0 },
      uAnchorOffset: { value: anchorOffsets },
      uAnchorScale: { value: anchorScales },
      uAnchorHover: { value: anchorHover },
      uAnchorProgress: { value: anchorProgress },
      uAnchorFromWeight: { value: 0 },
      uAnchorToWeight: { value: 0 },
      uAnchorHoverAlpha: { value: cCfg.hoverAlpha },
      uAnchorHoverIconScale: { value: cCfg.hoverIconScale },
      uAnchorHoverDrift: { value: cCfg.hoverDriftAmplitude },
      uColor: { value: currentColor },
      uOpacity: { value: opacity },
      uSoftnessEdge: { value: aCfg.softnessEdge },
    },
  });

  return { material, currentColor };
}
