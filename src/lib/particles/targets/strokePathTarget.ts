import { PARTICLES_CONFIG } from '../particles.config';
import {
  classifyMaskPixels,
  SvgPathTargetError,
  type SvgPathMask,
  type SvgPathRasterSurface,
} from './svgPathTarget';
import type { ParticleIconDefinition } from './particleIcons.config';

const VIEWBOX_SIZE = 24;

/**
 * Rasterizes a 24x24 stroke icon (plus optional filled sparkle accents) onto
 * an offscreen canvas >= 512px with round caps/joins, then splits alpha pixels
 * into contour edge and interior pools for crisp contour-weighted sampling.
 * Throws `SvgPathTargetError` if canvas/paths are empty or yield too few pixels.
 */
export function rasterizeStrokeIconMask(
  surface: SvgPathRasterSurface,
  icon: ParticleIconDefinition,
  strokeWidthRatio: number = PARTICLES_CONFIG.cards.strokeWidthRatio
): SvgPathMask {
  const hasStroke = icon.strokePaths.length > 0;
  const hasFill = Boolean(icon.fillPaths && icon.fillPaths.length > 0);
  if (!hasStroke && !hasFill) {
    throw new SvgPathTargetError(
      'EMPTY_SAMPLE',
      `Stroke icon "${icon.id}" defines no drawable paths.`
    );
  }

  const cfg = PARTICLES_CONFIG.svgLogo;
  const { ctx, size } = surface;
  const pad = size * cfg.paddingRatio;
  const scale = (size - pad * 2) / VIEWBOX_SIZE;
  const strokeWidth = Math.max(0.75, VIEWBOX_SIZE * strokeWidthRatio);

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(pad, pad);
  ctx.scale(scale, scale);

  if (hasStroke) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    for (const d of icon.strokePaths) {
      if (!d || d.trim().length === 0) continue;
      ctx.stroke(new Path2D(d));
    }
  }

  if (icon.fillPaths && icon.fillPaths.length > 0) {
    ctx.fillStyle = '#ffffff';
    for (const d of icon.fillPaths) {
      if (!d || d.trim().length === 0) continue;
      ctx.fill(new Path2D(d), 'nonzero');
    }
  }

  ctx.restore();

  const pixels = ctx.getImageData(0, 0, size, size).data;
  return classifyMaskPixels(pixels, size, cfg.alphaThreshold, `stroke:${icon.id}`);
}
