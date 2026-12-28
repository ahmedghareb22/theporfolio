import { bustTarget } from './bustTarget';
import { cardsTarget } from './cardsTarget';
import { computerTarget } from './computerTarget';
import { dustTarget } from './dustTarget';
import { skillsConstellationTarget } from './skillsConstellationTarget';
import { textTarget } from './textTarget';
import { PARTICLES_CONFIG } from '../particles.config';
import { getViewportBucket } from '../seeded-random';
import { getSkillListSignature, SKILL_LOGOS, type SkillLogoItem } from '../skills.config';
import type {
  TargetGenerationContext,
  TargetProviderId,
  WorldBounds,
} from '../particles.types';
import type { Locale, ParticleIconId } from '@/types';

export interface TargetSetParams {
  locale: Locale;
  text: string;
  fontFamily: string;
  fontVerified: boolean;
  widthPx: number;
  heightPx: number;
  count: number;
  bounds: WorldBounds;
  skills?: readonly SkillLogoItem[];
  cardIcons?: readonly ParticleIconId[];
  headerHeightPx?: number;
  viewportHeightPx?: number;
  badgeFontFamily?: string;
  badgeFontVerified?: boolean;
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
  const headerH = Math.round(params.headerHeightPx ?? PARTICLES_CONFIG.heroHeaderFallbackPx);
  const viewportH = Math.round(params.viewportHeightPx ?? params.heightPx);
  let variantKey = 'static';
  if (targetId === 'text') {
    variantKey = `${params.text}|${params.fontFamily}`;
  } else if (targetId === 'skillsConstellation') {
    const activeSkills = params.skills ?? SKILL_LOGOS;
    const badgeFont = params.badgeFontFamily ?? params.fontFamily;
    variantKey = `skills:${getSkillListSignature(activeSkills)}|${badgeFont}`;
  } else if (targetId === 'cards') {
    variantKey = `cards:${(params.cardIcons ?? []).join(',')}`;
  }
  return `${targetId}|${params.locale}|${bucket}|${roundedAspect}|${boundsKey}|h${headerH}|vh${viewportH}|${params.count}|${variantKey}`;
}

export function getOrCreateTarget(
  targetId: TargetProviderId,
  params: TargetSetParams
): Float32Array {
  const aspect = params.heightPx > 0 ? params.widthPx / params.heightPx : 16 / 9;
  const key = buildCacheKey(targetId, params, aspect);
  const activeSkills = params.skills ?? SKILL_LOGOS;
  const hasBadge = activeSkills.some((s) => s.kind === 'badge');
  const canCache =
    (targetId !== 'text' || params.fontVerified) &&
    (targetId !== 'skillsConstellation' || !hasBadge || Boolean(params.badgeFontVerified));

  if (canCache) {
    const cached = targetCache.get(key);
    if (cached) return cached;
  }

  const headerHeightPx = params.headerHeightPx ?? PARTICLES_CONFIG.heroHeaderFallbackPx;
  const viewportHeightPx = params.viewportHeightPx ?? params.heightPx;
  const ctx: TargetGenerationContext = {
    count: params.count,
    seed: PARTICLES_CONFIG.seed,
    bounds: params.bounds,
    locale: params.locale,
    text: params.text,
    fontFamily: params.fontFamily,
    aspect,
    skills: activeSkills,
    headerHeightPx,
    viewportHeightPx,
    badgeFontFamily: params.badgeFontFamily ?? params.fontFamily,
    badgeFontVerified: Boolean(params.badgeFontVerified),
  };

  let generated: Float32Array;
  switch (targetId) {
    case 'text':
      generated = textTarget(ctx);
      break;
    case 'dust':
    case 'ambient':
      generated = dustTarget(ctx.count, ctx.seed, ctx.bounds, headerHeightPx, viewportHeightPx);
      break;
    case 'computer':
      generated = computerTarget(ctx);
      break;
    case 'skillsConstellation':
      generated = skillsConstellationTarget(ctx);
      break;
    case 'bust':
      generated = bustTarget(ctx);
      break;
    case 'cards':
      generated = cardsTarget({
        count: ctx.count,
        seed: ctx.seed,
        icons: params.cardIcons ?? [],
      }).positions;
      break;
  }

  if (canCache && generated.length === params.count * 3 && generated.length > 0) {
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
