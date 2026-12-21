import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom, shufflePointTriplets } from '../seeded-random';
import {
  sampleBustHead,
  sampleBustNeck,
  sampleBustShoulders,
  type SurfacePoint,
} from './bustGeometry';
import type { TargetGenerationContext } from '../particles.types';

const PART_HEAD_WEIGHT = 0.44;
const PART_NECK_WEIGHT = 0.12;
const BUST_NORMALIZED_HEIGHT = 0.77; // approx top (0.43) - cut bottom (-0.34)
const BUST_CENTER_Y_SHIFT = -0.045;

/**
 * Generates a deterministic surface-sampled 3D human bust particle target.
 * Applies normal-based density shading (front-facing bias + silhouette rim boost),
 * slight 3/4 view (mirrored in RTL so the bust faces the text column), tiny jitter,
 * and returns exactly `count * 3` finite floats.
 */
export function bustTarget(ctx: TargetGenerationContext): Float32Array {
  const { count, seed, bounds, aspect, locale } = ctx;
  const safeCount = Math.max(0, Math.floor(count));
  const output = new Float32Array(safeCount * 3);
  if (safeCount === 0) return output;

  const cfg = PARTICLES_CONFIG.bust;
  const rand = createSeededRandom(seed ^ 0x6c8e9cf5);
  const isMobile = aspect < PARTICLES_CONFIG.computerFit.mobileAspectThreshold;
  const heightRatio = isMobile ? cfg.mobileHeightRatio : cfg.desktopHeightRatio;
  const scale = (bounds.height * heightRatio) / BUST_NORMALIZED_HEIGHT;

  // Mirror slight 3/4 yaw in RTL so the bust faces inward toward the text column
  const dirSign = locale === 'ar' ? -1 : 1;
  const baseYaw = (cfg.baseYawDeg * dirSign * Math.PI) / 180;
  const basePitch = (cfg.basePitchDeg * Math.PI) / 180;
  const cosY = Math.cos(baseYaw);
  const sinY = Math.sin(baseYaw);
  const cosX = Math.cos(basePitch);
  const sinX = Math.sin(basePitch);

  const rotatePt = (pt: SurfacePoint) => {
    const ryX = cosY * pt.x + sinY * pt.z;
    const ryZ = -sinY * pt.x + cosY * pt.z;
    const rxY = cosX * pt.y - sinX * ryZ;
    const rxZ = sinX * pt.y + cosX * ryZ;

    const rnyX = cosY * pt.nx + sinY * pt.nz;
    const rnyZ = -sinY * pt.nx + cosY * pt.nz;
    const rnxZ = sinX * pt.ny + cosX * rnyZ;
    return { x: ryX, y: rxY, z: rxZ, rnyX, rnxZ };
  };

  let filled = 0;
  let attempts = 0;
  const maxAttempts = safeCount * 10;

  while (filled < safeCount && attempts < maxAttempts) {
    attempts += 1;
    const pick = rand();
    const u = rand();
    const v = rand();

    const raw =
      pick < PART_HEAD_WEIGHT
        ? sampleBustHead(u, v)
        : pick < PART_HEAD_WEIGHT + PART_NECK_WEIGHT
          ? sampleBustNeck(u, v)
          : sampleBustShoulders(u, v);

    const rot = rotatePt(raw);

    // Density shading: prefer viewer-facing surfaces + strong silhouette rim boost
    const facing = Math.max(0, rot.rnxZ);
    const rim = Math.pow(1 - Math.min(1, Math.abs(rot.rnxZ)), 1.6);
    const keepProb = Math.min(1, 0.22 + facing * cfg.frontBias + rim * cfg.rimBoost);
    if (attempts < maxAttempts * 0.85 && rand() > keepProb) continue;

    const jitter = cfg.jitter;
    const px = (rot.x + (rand() - 0.5) * jitter) * scale;
    const py = (rot.y - BUST_CENTER_Y_SHIFT + (rand() - 0.5) * jitter) * scale;
    const pz = (rot.z + (rand() - 0.5) * jitter) * scale;

    if (!Number.isFinite(px) || !Number.isFinite(py) || !Number.isFinite(pz)) continue;

    const outIdx = filled * 3;
    output[outIdx] = px;
    output[outIdx + 1] = py;
    output[outIdx + 2] = pz;
    filled += 1;
  }

  // Deterministic safety fill if rejection left any trailing slots
  while (filled < safeCount) {
    const raw = sampleBustShoulders(rand(), rand());
    const rot = rotatePt(raw);
    const outIdx = filled * 3;
    output[outIdx] = rot.x * scale;
    output[outIdx + 1] = (rot.y - BUST_CENTER_Y_SHIFT) * scale;
    output[outIdx + 2] = rot.z * scale;
    filled += 1;
  }

  shufflePointTriplets(output, safeCount, seed ^ 0x4b1d5e23);
  return output;
}
