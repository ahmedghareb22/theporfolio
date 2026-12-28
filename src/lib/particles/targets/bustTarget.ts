import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom, shufflePointTriplets } from '../seeded-random';
import {
  sampleCollar,
  sampleDevHead,
  sampleDevNeck,
  sampleDevShoulders,
  sampleGlasses,
  sampleHeadphones,
  type SurfacePoint,
} from './bustGeometry';
import type { TargetGenerationContext } from '../particles.types';

const PART_HEADPHONES_END = 0.24;
const PART_GLASSES_END = 0.34;
const PART_HEAD_END = 0.58;
const PART_COLLAR_END = 0.67;
const PART_NECK_END = 0.72;

const BUST_NORMALIZED_HEIGHT = 0.74;
const BUST_CENTER_Y_SHIFT = 0.025;

/**
 * Generates a deterministic surface-sampled 3D stylized developer bust:
 * smooth head, studio over-ear headphones, crisp glasses, and structured collar.
 * Applies rim-weighted shading for body shells while keeping feature lines sharp.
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

    const rnyZ = -sinY * pt.nx + cosY * pt.nz;
    const rnxZ = sinX * pt.ny + cosX * rnyZ;
    return { x: ryX, y: rxY, z: rxZ, rnxZ };
  };

  let filled = 0;
  let attempts = 0;
  const maxAttempts = safeCount * 10;

  while (filled < safeCount && attempts < maxAttempts) {
    attempts += 1;
    const pick = rand();
    const u = rand();
    const v = rand();

    let raw: SurfacePoint;
    if (pick < PART_HEADPHONES_END) {
      raw = sampleHeadphones(pick / PART_HEADPHONES_END, u, v);
    } else if (pick < PART_GLASSES_END) {
      raw = sampleGlasses((pick - PART_HEADPHONES_END) / (PART_GLASSES_END - PART_HEADPHONES_END), u, v);
    } else if (pick < PART_HEAD_END) {
      raw = sampleDevHead(u, v);
    } else if (pick < PART_COLLAR_END) {
      raw = sampleCollar((pick - PART_HEAD_END) / (PART_COLLAR_END - PART_HEAD_END), u, v);
    } else if (pick < PART_NECK_END) {
      raw = sampleDevNeck(u, v);
    } else {
      raw = sampleDevShoulders(u, v);
    }

    const rot = rotatePt(raw);

    // Keep feature outlines (headphones, glasses, collar) razor sharp; rim-shade body shells
    if (!raw.isFeature && attempts < maxAttempts * 0.85) {
      const facing = Math.max(0, rot.rnxZ);
      const rim = Math.pow(1 - Math.min(1, Math.abs(rot.rnxZ)), 1.75);
      const keepProb = Math.min(1, 0.2 + facing * cfg.frontBias + rim * cfg.rimBoost);
      if (rand() > keepProb) continue;
    }

    const jitter = raw.isFeature ? cfg.jitter * 0.35 : cfg.jitter;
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

  while (filled < safeCount) {
    const raw = sampleDevShoulders(rand(), rand());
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
