import { PARTICLES_CONFIG } from '../particles.config';
import { getCardIconPlacement, type CardFrameStyle } from './cardFrameGeometry';
import { splitCardParticleCounts } from './cardsMath';
import { PARTICLE_ICONS } from './particleIcons.config';
import { rasterizeStrokeIconMask } from './strokePathTarget';
import {
  createSvgPathSurface,
  SvgPathTargetError,
  writeSvgMaskIntoBuffer,
  type SvgPathMask,
} from './svgPathTarget';
import type { ParticleIconId } from '@/types';

export interface CardsTargetBuffers {
  /** Local-to-card-center coordinates (length = shapeCount * 3). */
  positions: Float32Array;
  /** Card anchor group id (1..cardCount) for every shape particle. */
  anchors: Float32Array;
  /** Role marker: 1 = icon particle (scales on hover). */
  iconMask: Float32Array;
}

export interface BuildCardsTargetOptions {
  count: number;
  seed: number;
  icons: readonly ParticleIconId[];
  cardCount?: number;
  /** Card width / height ratio (e.g. 1 on large pinned row, 4/3 on tablet/mobile). */
  aspect?: number;
  /** Shared selectable frame style ('window' | 'chamfer') used for icon placement. */
  frameStyle?: CardFrameStyle;
  /** Kept for API compatibility; frame mirroring is now rendered by the inline DOM SVG. */
  isRtl?: boolean;
  /** Optional injection seam for headless unit tests without DOM canvas. */
  rasterizeIcon?: (iconId: ParticleIconId) => SvgPathMask;
}

/**
 * Generates ONE local-space target buffer containing `cardCount` icon-only card groups.
 * The window/chamfer frame is rendered as a crisp inline SVG in the DOM card so 100%
 * of the card particle budget is dedicated to legible icons.
 */
export function cardsTarget(opts: BuildCardsTargetOptions): CardsTargetBuffers {
  const cfg = PARTICLES_CONFIG.cards;
  const cardCount = Math.max(1, Math.min(4, Math.floor(opts.cardCount ?? cfg.count)));
  const safeCount = Math.max(0, Math.floor(opts.count));
  const frameStyle: CardFrameStyle = opts.frameStyle ?? 'window';
  const positions = new Float32Array(safeCount * 3);
  const anchors = new Float32Array(safeCount);
  const iconMask = new Float32Array(safeCount);
  if (safeCount === 0) return { positions, anchors, iconMask };

  const perCard = splitCardParticleCounts(safeCount, cardCount);
  const cardH = 1;
  const cardW = Math.max(0.25, opts.aspect ?? cfg.desktopAspect);
  const iconPlacement = getCardIconPlacement(frameStyle);
  const iconBoxSize = Math.min(cardW, cardH) * iconPlacement.sizeRatio;
  const iconCenterY = iconPlacement.centerY * cardH;

  let surface: ReturnType<typeof createSvgPathSurface> | null = null;
  const getMask = (iconId: ParticleIconId): SvgPathMask => {
    if (opts.rasterizeIcon) return opts.rasterizeIcon(iconId);
    if (!surface) surface = createSvgPathSurface();
    const def = PARTICLE_ICONS[iconId] ?? PARTICLE_ICONS.generic;
    return rasterizeStrokeIconMask(surface, def, cfg.strokeWidthRatio);
  };

  let pointCursor = 0;
  for (let c = 0; c < cardCount; c += 1) {
    const cardTotal = perCard[c] ?? 0;
    const iconId: ParticleIconId = opts.icons[c] ?? 'generic';
    const mask = getMask(iconId);
    const iconWritten = writeSvgMaskIntoBuffer({
      mask,
      count: cardTotal,
      seed: opts.seed + c * 31,
      centerX: 0,
      centerY: iconCenterY,
      boxSize: iconBoxSize,
      output: positions,
      offset: pointCursor * 3,
      contourRatio: PARTICLES_CONFIG.skillContourRatio,
    });
    iconMask.fill(1, pointCursor, pointCursor + iconWritten);
    anchors.fill(c + 1, pointCursor, pointCursor + cardTotal);
    pointCursor += cardTotal;
  }

  let nonZero = 0;
  for (let i = 0; i < positions.length; i += 3) {
    if (Math.abs(positions[i] ?? 0) > 1e-5 || Math.abs(positions[i + 1] ?? 0) > 1e-5) {
      nonZero += 1;
      break;
    }
  }
  if (nonZero === 0) {
    throw new SvgPathTargetError('EMPTY_SAMPLE', 'Cards target produced all-zero coordinates.');
  }

  return { positions, anchors, iconMask };
}
