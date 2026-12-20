import { PARTICLES_CONFIG } from '../particles.config';
import { shufflePointTriplets } from '../seeded-random';
import { SKILL_LOGOS, type SkillLogoItem } from '../skills.config';
import { rasterizeBadgeMask } from './badgeTarget';
import { computeSkillConstellationLayout } from './layout';
import {
  createSvgPathSurface,
  rasterizeSvgPathMask,
  SvgPathTargetError,
  writeSvgMaskIntoBuffer,
} from './svgPathTarget';
import type { TargetGenerationContext } from '../particles.types';

/**
 * Allocates `total` points across skills proportionally to on-screen filled area
 * (times mild tier multiplier), guaranteeing at least `skillMinPointShare` per
 * logo and summing strictly to `total`.
 */
export function allocateSkillPointCounts(
  total: number,
  skills: readonly SkillLogoItem[],
  onScreenAreas?: readonly number[],
  minShare: number = PARTICLES_CONFIG.skillMinPointShare
): number[] {
  const n = skills.length;
  if (total <= 0 || n === 0) return skills.map(() => 0);

  const weights = skills.map((s, i) => {
    const area = Math.max(1e-6, onScreenAreas?.[i] ?? 1);
    return area * PARTICLES_CONFIG.skillTierWeights[s.tier];
  });

  const floorShare = Math.min(minShare, 1 / n);
  const floorCount = Math.floor(total * floorShare);
  const counts = new Array<number>(n).fill(0);
  const locked = new Array<boolean>(n).fill(false);

  let remainingTotal = total;
  while (true) {
    let unlockedWeight = 0;
    for (let i = 0; i < n; i += 1) {
      if (!locked[i]) unlockedWeight += weights[i] ?? 0;
    }
    if (unlockedWeight <= 0) break;

    let lockedAny = false;
    for (let i = 0; i < n; i += 1) {
      if (locked[i]) continue;
      const share = (remainingTotal * (weights[i] ?? 0)) / unlockedWeight;
      if (share < floorCount) {
        counts[i] = floorCount;
        locked[i] = true;
        remainingTotal -= floorCount;
        lockedAny = true;
      }
    }
    if (!lockedAny) break;
  }

  let unlockedWeight = 0;
  for (let i = 0; i < n; i += 1) {
    if (!locked[i]) unlockedWeight += weights[i] ?? 0;
  }

  const remainders: { idx: number; frac: number }[] = [];
  let assigned = 0;
  for (let i = 0; i < n; i += 1) {
    if (locked[i]) {
      assigned += counts[i] ?? 0;
      continue;
    }
    const exact =
      unlockedWeight > 0
        ? (remainingTotal * (weights[i] ?? 0)) / unlockedWeight
        : remainingTotal / Math.max(1, n);
    const base = Math.floor(exact);
    counts[i] = base;
    assigned += base;
    remainders.push({ idx: i, frac: exact - base });
  }

  remainders.sort((a, b) => b.frac - a.frac);
  let diff = total - assigned;
  for (let k = 0; diff > 0; k = (k + 1) % Math.max(1, remainders.length)) {
    const targetIdx = remainders[k]?.idx ?? k % n;
    counts[targetIdx] = (counts[targetIdx] ?? 0) + 1;
    diff -= 1;
  }
  return counts;
}

/**
 * Generates a single deterministic N*3 Float32Array containing every skill logo
 * rasterized fill-only at high resolution, contour-weighted, and area-balanced
 * inside the jittered staggered-grid safe area.
 */
export function skillsConstellationTarget(
  ctx: TargetGenerationContext
): Float32Array {
  const skills = ctx.skills ?? SKILL_LOGOS;
  if (skills.length === 0) {
    throw new SvgPathTargetError('EMPTY_SAMPLE', 'Skills constellation list is empty.');
  }

  const output = new Float32Array(ctx.count * 3);
  if (ctx.count <= 0) return output;

  const layout = computeSkillConstellationLayout(
    skills,
    ctx.bounds,
    ctx.aspect,
    ctx.seed,
    ctx.headerHeightPx ?? PARTICLES_CONFIG.heroHeaderFallbackPx,
    ctx.viewportHeightPx ?? PARTICLES_CONFIG.defaultViewportHeightPx
  );
  const surface = createSvgPathSurface();
  const badgeFont = ctx.badgeFontFamily ?? ctx.fontFamily;
  const masks = layout.nodes.map((node) =>
    node.skill.kind === 'badge'
      ? rasterizeBadgeMask(
          surface,
          node.skill.badgeText,
          node.skill.simpleIconKey,
          badgeFont
        )
      : rasterizeSvgPathMask(
          surface,
          node.skill.svgPath,
          node.skill.simpleIconKey,
          node.skill.fillRule ?? 'nonzero'
        )
  );
  const onScreenAreas = layout.nodes.map((node, i) => {
    const mask = masks[i];
    if (!mask) return 0;
    const worldScale = node.size / Math.max(mask.spanX, mask.spanY);
    return mask.filledCount * worldScale * worldScale;
  });

  const pointCounts = allocateSkillPointCounts(
    ctx.count,
    layout.nodes.map((n) => n.skill),
    onScreenAreas
  );

  let floatOffset = 0;
  for (let i = 0; i < layout.nodes.length; i += 1) {
    const node = layout.nodes[i];
    const mask = masks[i];
    const logoCount = pointCounts[i] ?? 0;
    if (!node || !mask || logoCount <= 0) continue;

    writeSvgMaskIntoBuffer({
      mask,
      count: logoCount,
      seed: ctx.seed,
      centerX: node.x,
      centerY: node.y,
      boxSize: node.size,
      output,
      offset: floatOffset,
    });
    floatOffset += logoCount * 3;
  }

  shufflePointTriplets(output, ctx.count, ctx.seed ^ 0x3b2c1d0e);
  return output;
}
