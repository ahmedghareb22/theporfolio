import { createSeededRandom } from './seeded-random';

export interface ParticlePermutation {
  /** Maps GPU buffer slot index -> original logical particle index [0..totalCount). */
  readonly gpuToLogical: Uint32Array;
  /** Maps original ambient index [0..ambientCount) -> GPU buffer slot index. */
  readonly ambientSlots: Uint32Array;
  /** Maps original shape index [0..shapeCount) -> GPU buffer slot index. */
  readonly shapeSlots: Uint32Array;
}

/**
 * Builds a deterministic Fisher-Yates permutation distributing both ambient dots
 * and every shape/card group uniformly across [0..totalCount) so reduced draw ranges
 * never truncate trailing cards.
 */
export function buildParticlePermutation(
  totalCount: number,
  ambientCount: number,
  seed: number
): ParticlePermutation {
  const safeTotal = Math.max(0, Math.floor(totalCount));
  const safeAmbient = Math.min(safeTotal, Math.max(0, Math.floor(ambientCount)));
  const shapeCount = safeTotal - safeAmbient;
  const gpuToLogical = new Uint32Array(safeTotal);
  for (let i = 0; i < safeTotal; i += 1) {
    gpuToLogical[i] = i;
  }

  const rand = createSeededRandom((seed ^ 0x9e3779b9) >>> 0);
  for (let i = safeTotal - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = gpuToLogical[i] ?? i;
    gpuToLogical[i] = gpuToLogical[j] ?? j;
    gpuToLogical[j] = tmp;
  }

  const ambientSlots = new Uint32Array(safeAmbient);
  const shapeSlots = new Uint32Array(shapeCount);
  for (let gpuIdx = 0; gpuIdx < safeTotal; gpuIdx += 1) {
    const logical = gpuToLogical[gpuIdx] ?? 0;
    if (logical < safeAmbient) {
      ambientSlots[logical] = gpuIdx;
    } else {
      shapeSlots[logical - safeAmbient] = gpuIdx;
    }
  }

  return { gpuToLogical, ambientSlots, shapeSlots };
}

/** Scatters a scalar attribute buffer from logical order into permuted GPU slots. */
export function scatterScalar(
  src: ArrayLike<number>,
  slots: Uint32Array,
  dst: Float32Array
): void {
  const len = slots.length;
  for (let i = 0; i < len; i += 1) {
    const slot = slots[i] ?? 0;
    dst[slot] = src[i] ?? 0;
  }
}

/** Scatters a vec3 attribute buffer from logical order into permuted GPU slots. */
export function scatterVec3(
  src: ArrayLike<number>,
  slots: Uint32Array,
  dst: Float32Array
): void {
  const len = slots.length;
  for (let i = 0; i < len; i += 1) {
    const slot3 = (slots[i] ?? 0) * 3;
    const src3 = i * 3;
    dst[slot3] = src[src3] ?? 0;
    dst[slot3 + 1] = src[src3 + 1] ?? 0;
    dst[slot3 + 2] = src[src3 + 2] ?? 0;
  }
}

/** Reorders a full-length scalar array using `gpuToLogical` (e.g., aGroup). */
export function permuteScalar(
  src: ArrayLike<number>,
  gpuToLogical: Uint32Array
): Float32Array {
  const out = new Float32Array(gpuToLogical.length);
  for (let i = 0; i < gpuToLogical.length; i += 1) {
    out[i] = src[gpuToLogical[i] ?? 0] ?? 0;
  }
  return out;
}

/** Reorders a full-length vec3 array using `gpuToLogical` (e.g., aRandom). */
export function permuteVec3(
  src: ArrayLike<number>,
  gpuToLogical: Uint32Array
): Float32Array {
  const out = new Float32Array(gpuToLogical.length * 3);
  for (let i = 0; i < gpuToLogical.length; i += 1) {
    const src3 = (gpuToLogical[i] ?? 0) * 3;
    const dst3 = i * 3;
    out[dst3] = src[src3] ?? 0;
    out[dst3 + 1] = src[src3 + 1] ?? 0;
    out[dst3 + 2] = src[src3 + 2] ?? 0;
  }
  return out;
}
