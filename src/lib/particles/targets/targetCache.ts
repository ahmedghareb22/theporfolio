import { computerTarget } from './computerTarget';
import { dustTarget } from './dustTarget';
import { textTarget } from './textTarget';
import { PARTICLES_CONFIG } from '../particles.config';
import { getViewportBucket } from '../seeded-random';
import type {
  TargetGenerationContext,
  TargetProviderId,
  WorldBounds,
} from '../particles.types';
import type { Locale } from '@/types';

export interface TargetSetParams {
  locale: Locale;
  text: string;
  fontFamily: string;
  fontVerified: boolean;
  widthPx: number;
  heightPx: number;
  count: number;
  bounds: WorldBounds;
}

const targetCache = new Map<string, Float32Array>();

function buildCacheKey(
  targetId: TargetProviderId,
  params: TargetSetParams,
  aspect: number
): string {
  const bucket = getViewportBucket(params.widthPx);
  const roundedAspect = aspect.toFixed(2);
  const boundsKey = `${params.bounds.width.toFixed(2)}x${params.bounds.height.toFixed(2)}x${params.bounds.depth.toFixed(2)}`;
  const textKey = targetId === 'text' ? `${params.text}|${params.fontFamily}` : 'static';
  return `${targetId}|${params.locale}|${bucket}|${roundedAspect}|${boundsKey}|${params.count}|${textKey}`;
}

export function getOrCreateTarget(
  targetId: TargetProviderId,
  params: TargetSetParams
): Float32Array {
  const aspect = params.heightPx > 0 ? params.widthPx / params.heightPx : 16 / 9;
  const key = buildCacheKey(targetId, params, aspect);
  const canCacheText = targetId !== 'text' || params.fontVerified;

  if (canCacheText) {
    const cached = targetCache.get(key);
    if (cached) return cached;
  }

  const ctx: TargetGenerationContext = {
    count: params.count,
    seed: PARTICLES_CONFIG.seed,
    bounds: params.bounds,
    locale: params.locale,
    text: params.text,
    fontFamily: params.fontFamily,
    aspect,
  };

  let generated: Float32Array;
  switch (targetId) {
    case 'text':
      generated = textTarget(ctx);
      break;
    case 'dust':
      generated = dustTarget(ctx.count, ctx.seed, ctx.bounds);
      break;
    case 'computer':
      generated = computerTarget(ctx);
      break;
  }

  if (canCacheText && generated.length === params.count * 3 && generated.length > 0) {
    targetCache.set(key, generated);
  }
  return generated;
}

export function getOrCreateTargetMap(
  targetIds: readonly TargetProviderId[],
  params: TargetSetParams
): Record<TargetProviderId, Float32Array> {
  const uniqueIds = new Set(targetIds);
  const map = {} as Record<TargetProviderId, Float32Array>;

  for (const id of uniqueIds) {
    map[id] = getOrCreateTarget(id, params);
  }

  return map;
}

export function clearTargetCache(): void {
  targetCache.clear();
}
