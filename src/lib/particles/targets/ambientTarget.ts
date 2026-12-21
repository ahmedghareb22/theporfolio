import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom } from '../seeded-random';
import type { WorldBounds } from '../particles.types';

/**
 * Generates deterministic 3D background positions for the always-on ambient
 * particle layer. Particles stay inside this wide volume and drift via curl
 * noise in the vertex shader without joining shape targets.
 */
export function ambientTarget(
  count: number,
  seed: number,
  bounds: WorldBounds
): Float32Array {
  const safeCount = Math.max(0, Math.floor(count));
  const output = new Float32Array(safeCount * 3);
  if (safeCount === 0) return output;

  const cfg = PARTICLES_CONFIG.ambient;
  const rand = createSeededRandom(seed ^ 0x51a7b3c9);
  const halfW = bounds.width * cfg.spreadX * 0.5;
  const halfH = bounds.height * cfg.spreadY * 0.5;
  const halfD = bounds.depth * cfg.spreadZ * 0.5;

  for (let i = 0; i < safeCount; i += 1) {
    const outIdx = i * 3;
    output[outIdx] = (rand() * 2 - 1) * halfW;
    output[outIdx + 1] = (rand() * 2 - 1) * halfH;
    output[outIdx + 2] = (rand() * 2 - 1) * halfD - 0.35;
  }

  return output;
}
