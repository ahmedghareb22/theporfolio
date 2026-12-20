import { Color, NormalBlending, ShaderMaterial, type Vector2 } from 'three';
import { PARTICLES_CONFIG } from './particles.config';
import { createSeededRandom } from './seeded-random';
import { PARTICLE_FRAGMENT_SHADER } from './shaders/fragment.glsl';
import { PARTICLE_VERTEX_SHADER } from './shaders/vertex.glsl';

export interface ParticleMaterialOptions {
  isDark: boolean;
  dpr: number;
  width: number;
  pointer: Vector2;
}

export function resolvePointSize(widthPx: number): number {
  const { appearance, tiers } = PARTICLES_CONFIG;
  return widthPx < tiers.tabletMinWidthPx
    ? appearance.mobilePointSize
    : appearance.basePointSize;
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
  const { appearance: aCfg, motion: mCfg } = PARTICLES_CONFIG;
  const currentColor = new Color(
    options.isDark ? aCfg.colorDarkHex : aCfg.colorLightHex
  );
  const opacity = options.isDark ? aCfg.baseOpacityDark : aCfg.baseOpacityLight;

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
      uColor: { value: currentColor },
      uOpacity: { value: opacity },
      uSoftnessEdge: { value: aCfg.softnessEdge },
    },
  });

  return { material, currentColor };
}
