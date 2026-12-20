import { PARTICLES_CONFIG } from './particles.config';
import type { DeviceTier, ViewportBucket } from './particles.types';

/** Deterministic Mulberry32 PRNG returning floats in [0, 1). */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/**
 * Deterministically shuffles XYZ point triplets in-place so partial GPU draw
 * ranges thin every shape part evenly instead of slicing off trailing geometry.
 */
export function shufflePointTriplets(
  buffer: Float32Array,
  count: number,
  seed: number
): void {
  const n = Math.min(count, Math.floor(buffer.length / 3));
  if (n <= 1) return;
  const rand = createSeededRandom(seed);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    if (i === j) continue;
    const ai = i * 3;
    const bj = j * 3;
    const tx = buffer[ai] ?? 0;
    const ty = buffer[ai + 1] ?? 0;
    const tz = buffer[ai + 2] ?? 0;
    buffer[ai] = buffer[bj] ?? 0;
    buffer[ai + 1] = buffer[bj + 1] ?? 0;
    buffer[ai + 2] = buffer[bj + 2] ?? 0;
    buffer[bj] = tx;
    buffer[bj + 1] = ty;
    buffer[bj + 2] = tz;
  }
}

export function getViewportBucket(widthPx: number): ViewportBucket {
  const { smMinPx, mdMinPx, lgMinPx, xlMinPx } = PARTICLES_CONFIG.viewportBuckets;
  if (widthPx >= xlMinPx) return 'xl';
  if (widthPx >= lgMinPx) return 'lg';
  if (widthPx >= mdMinPx) return 'md';
  if (widthPx >= smMinPx) return 'sm';
  return 'xs';
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/** Classifies hardware/viewport tier to select particle buffer count safely. */
export function getDeviceTier(widthPx: number): DeviceTier {
  const { tiers } = PARTICLES_CONFIG;
  const nav =
    typeof navigator !== 'undefined' ? (navigator as NavigatorWithMemory) : undefined;
  const cores = nav?.hardwareConcurrency;
  const memory = nav?.deviceMemory;

  const hasVeryLowCores = typeof cores === 'number' && cores <= tiers.veryLowCores;
  const hasVeryLowMemory =
    typeof memory === 'number' && memory <= tiers.veryLowMemoryGb;
  if (hasVeryLowCores && hasVeryLowMemory) {
    return 'low';
  }

  if (widthPx < tiers.tabletMinWidthPx) {
    return 'mobile';
  }

  if (widthPx < tiers.desktopMinWidthPx) {
    return 'tablet';
  }

  const weakDesktop =
    (typeof cores === 'number' && cores < tiers.minDesktopCores) ||
    (typeof memory === 'number' && memory < tiers.minDesktopMemoryGb);

  return weakDesktop ? 'tablet' : 'desktop';
}

export function getParticleCountForTier(tier: Exclude<DeviceTier, 'low'>): number {
  return PARTICLES_CONFIG.counts[tier];
}

export interface WebGLProbeResult {
  supported: boolean;
  isSoftwareGl: boolean;
}

/** Probes WebGL2/WebGL1 support and detects software rasterizers without leaking contexts. */
export function probeWebGL(): WebGLProbeResult {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererParam = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererName = String(gl.getParameter(rendererParam) ?? '');
    const isSoftwareGl = PARTICLES_CONFIG.softwareGl.rendererPattern.test(rendererName);

    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export function hashString(value: string): number {
  let hash = 2_166_136_261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16_777_619);
  }
  return hash >>> 0;
}

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}
