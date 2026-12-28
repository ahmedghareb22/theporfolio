import { PARTICLES_CONFIG } from '../particles.config';
import { bustTarget } from './bustTarget';
import {
  isSafePortraitSrc,
  parsePortraitPointsBinary,
  resamplePortraitPoints,
  type ParsedPortraitPoints,
  type PortraitTargetBuffers,
} from './portraitBinary';
import type { TargetGenerationContext } from '../particles.types';

export interface BuildPortraitTargetConfig {
  src: string;
  context: TargetGenerationContext;
}

export interface BuildPortraitTargetResult extends PortraitTargetBuffers {
  /** 'points' when loaded from binary asset; 'procedural' on fallback. */
  source: 'points' | 'procedural';
}

const parsedCache = new Map<string, ParsedPortraitPoints>();
const inflightRequests = new Map<string, Promise<ParsedPortraitPoints>>();
let loggedFailure = false;

async function readBoundedArrayBuffer(response: Response, maxBytes: number): Promise<ArrayBuffer> {
  const headerLen = response.headers.get('content-length');
  if (headerLen !== null) {
    const declared = Number(headerLen);
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new Error('Portrait asset exceeds maximum allowed size.');
    }
  }

  if (!response.body) {
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > maxBytes) {
      throw new Error('Portrait asset exceeds maximum allowed size.');
    }
    return buffer;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error('Portrait asset exceeds maximum allowed size.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged.buffer;
}

/** Fetches, bounds-checks, parses, and caches the portrait binary (never caches failures). */
export function loadPortraitPoints(src: string): Promise<ParsedPortraitPoints> {
  if (!isSafePortraitSrc(src)) {
    return Promise.reject(new Error('Portrait asset path must be same-origin relative.'));
  }

  const cached = parsedCache.get(src);
  if (cached) return Promise.resolve(cached);

  const existing = inflightRequests.get(src);
  if (existing) return existing;

  const maxBytes = PARTICLES_CONFIG.portrait.maxBytes;
  const request = (async () => {
    const response = await fetch(src, {
      cache: 'force-cache',
      credentials: 'same-origin',
    });
    if (!response.ok) {
      throw new Error('Portrait asset request failed.');
    }
    const buffer = await readBoundedArrayBuffer(response, maxBytes);
    const parsed = parsePortraitPointsBinary(buffer, maxBytes);
    parsedCache.set(src, parsed);
    return parsed;
  })().finally(() => {
    inflightRequests.delete(src);
  });

  inflightRequests.set(src, request);
  return request;
}

/** Warms the portrait cache during idle time without surfacing network errors. */
export function prefetchPortraitPoints(src: string): void {
  if (!isSafePortraitSrc(src) || parsedCache.has(src)) return;
  void loadPortraitPoints(src).catch(() => {
    // Silent prefetch failure; actual fallback runs if About scene requests it.
  });
}

/**
 * Builds the photo-based particle portrait resampled to `count` points,
 * silently falling back to the procedural `bustTarget` if loading/validation fails.
 */
export async function buildPortraitTarget(
  count: number,
  config: BuildPortraitTargetConfig
): Promise<BuildPortraitTargetResult> {
  try {
    const parsed = await loadPortraitPoints(config.src);
    const resampled = resamplePortraitPoints(parsed, count, {
      seed: config.context.seed,
      bounds: config.context.bounds,
      aspect: config.context.aspect,
    });
    return { ...resampled, source: 'points' };
  } catch {
    if (!loggedFailure) {
      loggedFailure = true;
      console.error('Portrait points asset unavailable; falling back to procedural bust.');
    }
    const positions = bustTarget({ ...config.context, count });
    const tones = new Float32Array(Math.max(0, Math.floor(count)));
    tones.fill(1);
    return { positions, tones, source: 'procedural' };
  }
}

export function clearPortraitCache(): void {
  parsedCache.clear();
  inflightRequests.clear();
  loggedFailure = false;
}
