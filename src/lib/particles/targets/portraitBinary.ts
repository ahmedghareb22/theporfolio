import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom } from '../seeded-random';
import type { WorldBounds } from '../particles.types';

const HEADER_BYTES = 12;
const BYTES_PER_POINT = 7; // int16 x, int16 y, int16 z, uint8 tone
const MAGIC_PPT1 = 'PPT1';
const SAFE_SAME_ORIGIN_PATH = /^\/(?!\/)[a-zA-Z0-9._\-/]+$/;

export interface ParsedPortraitPoints {
  count: number;
  scale: number;
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  /** Normalized per-point pixel brightness in [0..1]. */
  tone: Float32Array;
  minY: number;
  maxY: number;
  meanZ: number;
}

export interface ResamplePortraitOptions {
  seed: number;
  bounds: WorldBounds;
  aspect: number;
  depthScale?: number;
  jitter?: number;
  desktopHeightRatio?: number;
  mobileHeightRatio?: number;
}

export interface PortraitTargetBuffers {
  positions: Float32Array;
  tones: Float32Array;
}

/** Validates that a portrait URL is a safe relative same-origin path (CSP-safe). */
export function isSafePortraitSrc(src: string): boolean {
  return SAFE_SAME_ORIGIN_PATH.test(src);
}

/**
 * Parses and strictly validates the little-endian PPT1 binary layout:
 * bytes 0-3: ASCII "PPT1", 4-7: uint32 N, 8-11: float32 S,
 * followed by planar int16 x[N], int16 y[N], int16 z[N], uint8 tone[N].
 */
export function parsePortraitPointsBinary(
  buffer: ArrayBuffer,
  maxBytes: number = PARTICLES_CONFIG.portrait.maxBytes
): ParsedPortraitPoints {
  if (!(buffer instanceof ArrayBuffer)) {
    throw new Error('Portrait buffer must be an ArrayBuffer.');
  }
  if (buffer.byteLength < HEADER_BYTES || buffer.byteLength > maxBytes) {
    throw new Error('Portrait binary byte length is out of allowed bounds.');
  }

  const bytes = new Uint8Array(buffer);
  const magic = String.fromCharCode(
    bytes[0] ?? 0,
    bytes[1] ?? 0,
    bytes[2] ?? 0,
    bytes[3] ?? 0
  );
  if (magic !== MAGIC_PPT1) {
    throw new Error('Portrait binary header magic mismatch.');
  }

  const view = new DataView(buffer);
  const count = view.getUint32(4, true);
  const scale = view.getFloat32(8, true);

  if (count === 0 || !Number.isFinite(scale) || scale <= 0) {
    throw new Error('Portrait binary header count or scale is invalid.');
  }

  const expectedBytes = HEADER_BYTES + count * BYTES_PER_POINT;
  if (buffer.byteLength !== expectedBytes) {
    throw new Error('Portrait binary length does not match header count.');
  }

  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const z = new Float32Array(count);
  const tone = new Float32Array(count);

  const xOffset = HEADER_BYTES;
  const yOffset = xOffset + count * 2;
  const zOffset = yOffset + count * 2;
  const toneOffset = zOffset + count * 2;

  let minY = Infinity;
  let maxY = -Infinity;
  let sumZ = 0;

  for (let i = 0; i < count; i += 1) {
    const px = view.getInt16(xOffset + i * 2, true) / scale;
    const py = view.getInt16(yOffset + i * 2, true) / scale;
    const pz = view.getInt16(zOffset + i * 2, true) / scale;
    const pt = (bytes[toneOffset + i] ?? 0) / 255;

    if (
      !Number.isFinite(px) ||
      !Number.isFinite(py) ||
      !Number.isFinite(pz) ||
      !Number.isFinite(pt)
    ) {
      throw new Error('Portrait binary contains non-finite coordinate data.');
    }

    x[i] = px;
    y[i] = py;
    z[i] = pz;
    tone[i] = pt;

    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
    sumZ += pz;
  }

  const meanZ = sumZ / count;
  if (!Number.isFinite(minY) || !Number.isFinite(maxY) || !Number.isFinite(meanZ)) {
    throw new Error('Portrait binary produced non-finite bounds.');
  }

  return { count, scale, x, y, z, tone, minY, maxY, meanZ };
}

function buildShuffledIndices(length: number, rand: () => number): Int32Array {
  const indices = new Int32Array(length);
  for (let i = 0; i < length; i += 1) indices[i] = i;
  for (let i = length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = indices[i] ?? i;
    indices[i] = indices[j] ?? j;
    indices[j] = tmp;
  }
  return indices;
}

/**
 * Deterministically resamples parsed portrait points to exactly `targetCount`
 * world-scaled points without mirroring for RTL. Centers z before scaling depth.
 */
export function resamplePortraitPoints(
  parsed: ParsedPortraitPoints,
  targetCount: number,
  options: ResamplePortraitOptions
): PortraitTargetBuffers {
  const safeCount = Math.max(0, Math.floor(targetCount));
  const positions = new Float32Array(safeCount * 3);
  const tones = new Float32Array(safeCount);
  if (safeCount === 0) return { positions, tones };

  const pCfg = PARTICLES_CONFIG.portrait;
  const depthScale = options.depthScale ?? pCfg.depthScale;
  const jitter = options.jitter ?? pCfg.jitter;
  const isMobile = options.aspect < PARTICLES_CONFIG.computerFit.mobileAspectThreshold;
  const heightRatio = isMobile
    ? (options.mobileHeightRatio ?? pCfg.mobileHeightRatio)
    : (options.desktopHeightRatio ?? pCfg.desktopHeightRatio);

  const rawHeight = Math.max(1e-4, parsed.maxY - parsed.minY);
  const centerY = (parsed.minY + parsed.maxY) * 0.5;
  const worldScale = (options.bounds.height * heightRatio) / rawHeight;

  const rand = createSeededRandom(options.seed ^ 0x71e3a92d);
  const needsRepeat = safeCount > parsed.count;
  let deck = buildShuffledIndices(parsed.count, rand);
  let cursor = 0;

  for (let i = 0; i < safeCount; i += 1) {
    if (cursor >= deck.length) {
      deck = buildShuffledIndices(parsed.count, rand);
      cursor = 0;
    }
    const srcIdx = deck[cursor] ?? 0;
    const isExtraRepeat = needsRepeat && i >= parsed.count;
    cursor += 1;

    const jx = isExtraRepeat ? (rand() - 0.5) * 2 * jitter : 0;
    const jy = isExtraRepeat ? (rand() - 0.5) * 2 * jitter : 0;
    const jz = isExtraRepeat ? (rand() - 0.5) * 2 * jitter : 0;

    const px = ((parsed.x[srcIdx] ?? 0) + jx) * worldScale;
    const py = ((parsed.y[srcIdx] ?? 0) - centerY + jy) * worldScale;
    const pz = (((parsed.z[srcIdx] ?? 0) - parsed.meanZ) * depthScale + jz) * worldScale;

    const outIdx = i * 3;
    positions[outIdx] = Number.isFinite(px) ? px : 0;
    positions[outIdx + 1] = Number.isFinite(py) ? py : 0;
    positions[outIdx + 2] = Number.isFinite(pz) ? pz : 0;
    tones[i] = parsed.tone[srcIdx] ?? 1;
  }

  return { positions, tones };
}
