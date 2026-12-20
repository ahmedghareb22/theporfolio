import { PARTICLES_CONFIG } from '../particles.config';
import {
  classifyMaskPixels,
  SvgPathTargetError,
  type SvgPathMask,
  type SvgPathRasterSurface,
} from './svgPathTarget';

function fitBadgeFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontFamily: string,
  weight: number,
  targetCapHeight: number,
  maxWidth: number
): number {
  let low = Math.max(16, Math.floor(targetCapHeight * 0.5));
  let high = Math.floor(targetCapHeight * 2.2);
  let best = Math.round(targetCapHeight * 1.35);

  for (let step = 0; step < 12; step += 1) {
    const candidate = Math.floor((low + high) / 2);
    ctx.font = `${weight} ${candidate}px ${fontFamily}`;
    const metrics = ctx.measureText(text);
    const measuredH =
      (metrics.actualBoundingBoxAscent || 0) + (metrics.actualBoundingBoxDescent || 0);
    const glyphH = measuredH > 0 ? measuredH : candidate * 0.72;
    if (glyphH <= targetCapHeight && metrics.width <= maxWidth) {
      best = candidate;
      low = candidate + 1;
    } else {
      high = candidate - 1;
    }
  }
  return best;
}

/**
 * Rasterizes a filled rounded-square badge with knocked-out centered glyphs
 * (`globalCompositeOperation = 'destination-out'`) at >= 512px, then classifies
 * outer and inner letter edges via the same 4-neighbor contour splitter.
 */
export function rasterizeBadgeMask(
  surface: SvgPathRasterSurface,
  badgeText: string,
  iconId: string,
  fontFamily: string
): SvgPathMask {
  const trimmed = badgeText.trim();
  if (trimmed.length === 0) {
    throw new SvgPathTargetError('EMPTY_SAMPLE', `Badge text is empty for "${iconId}".`);
  }

  const { ctx, size } = surface;
  const logoCfg = PARTICLES_CONFIG.svgLogo;
  const badgeCfg = PARTICLES_CONFIG.badge;
  const pad = size * logoCfg.paddingRatio;
  const squareSize = size - pad * 2;
  const radius = squareSize * badgeCfg.cornerRadiusRatio;
  const center = size * 0.5;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(pad, pad, squareSize, squareSize, radius);
  ctx.fill();

  const fontSize = fitBadgeFontSize(
    ctx,
    trimmed,
    fontFamily,
    badgeCfg.fontWeight,
    squareSize * badgeCfg.letterHeightRatio,
    squareSize * badgeCfg.maxWidthRatio
  );

  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000000';
  ctx.font = `${badgeCfg.fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'ltr';

  const metrics = ctx.measureText(trimmed);
  const visualOffsetY =
    ((metrics.actualBoundingBoxAscent || 0) - (metrics.actualBoundingBoxDescent || 0)) * 0.5;
  ctx.fillText(trimmed, center, visualOffsetY > 0 ? center + visualOffsetY : center);
  ctx.restore();

  const pixels = ctx.getImageData(0, 0, size, size).data;
  return classifyMaskPixels(pixels, size, logoCfg.alphaThreshold, iconId);
}
