import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom } from '../seeded-random';
import { computeHeaderInsetWorld } from './headerInset';
import type { WorldBounds } from '../particles.types';

/**
 * Generates a deterministic deep 3D cloud of scattered particles filling
 * the viewport generously with layered parallax depth.
 */
export function dustTarget(
  count: number,
  seed: number,
  bounds: WorldBounds,
  headerHeightPx?: number,
  viewportHeightPx?: number
): Float32Array {
  const output = new Float32Array(count * 3);
  const cfg = PARTICLES_CONFIG.dust;
  const rand = createSeededRandom(seed ^ 0x9e3779b9);

  const headerInsetWorld =
    headerHeightPx !== undefined && viewportHeightPx !== undefined
      ? computeHeaderInsetWorld(headerHeightPx, viewportHeightPx, bounds.height)
      : 0;
  const centerYOffset = -headerInsetWorld * 0.5;
  const halfW = bounds.width * cfg.spreadX * 0.5;
  const halfH = Math.max(0.5, bounds.height - headerInsetWorld) * cfg.spreadY * 0.5;
  const halfD = cfg.depthRange * cfg.spreadZ * 0.5;

  for (let i = 0; i < count; i += 1) {
    // Slightly concentrate particles toward middle volume while leaving edges atmospheric
    const u = rand() * 2 - 1;
    const v = rand() * 2 - 1;
    const w = rand() * 2 - 1;

    const spreadFactor = 0.72 + Math.pow(rand(), 0.75) * 0.65;
    let x = u * halfW * spreadFactor;
    let y = v * halfH * spreadFactor;
    const z = w * halfD;

    // Keep the immediate center quiet enough for the dust caption to breathe
    const radialSq = x * x + y * y;
    const minSq = cfg.coreVoidRadius * cfg.coreVoidRadius;
    if (radialSq < minSq) {
      const angle = rand() * Math.PI * 2;
      x = Math.cos(angle) * cfg.coreVoidRadius * 2;
      y = Math.sin(angle) * cfg.coreVoidRadius * 2;
    }

    const outIdx = i * 3;
    output[outIdx] = x;
    output[outIdx + 1] = y + centerYOffset;
    output[outIdx + 2] = z;
  }

  return output;
}
