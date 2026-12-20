import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom, hashString } from '../seeded-random';
import { computeHeaderInsetWorld } from './headerInset';
import type { TargetGenerationContext } from '../particles.types';

export type TextTargetErrorCode = 'CANVAS_UNAVAILABLE' | 'EMPTY_SAMPLE';

export class TextTargetError extends Error {
  readonly code: TextTargetErrorCode;

  constructor(code: TextTargetErrorCode, message: string) {
    super(message);
    this.name = 'TextTargetError';
    this.code = code;
  }
}

function splitLinesForAspect(text: string, aspect: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text.trim()];
  if (aspect >= PARTICLES_CONFIG.text.wrapAspectThreshold) {
    return [words.join(' ')];
  }

  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  lines: readonly string[],
  fontFamily: string,
  weight: number,
  maxWidth: number,
  maxHeight: number,
  lineHeightRatio: number
): number {
  const { minFontSizePx, maxFontSizePx } = PARTICLES_CONFIG.text;
  let low: number = minFontSizePx;
  let high: number = maxFontSizePx;
  let best: number = minFontSizePx;

  for (let step = 0; step < 12; step += 1) {
    const candidate = Math.floor((low + high) / 2);
    ctx.font = `${weight} ${candidate}px ${fontFamily}`;

    let widest = 0;
    for (const line of lines) {
      const measured = ctx.measureText(line).width;
      if (measured > widest) widest = measured;
    }

    const totalHeight = candidate * lineHeightRatio * lines.length;
    if (widest <= maxWidth && totalHeight <= maxHeight) {
      best = candidate;
      low = candidate + 1;
    } else {
      high = candidate - 1;
    }
  }

  return best;
}

/**
 * Generates deterministic 3D particle target coordinates by rasterizing the
 * full text string on an offscreen 2D canvas and sampling filled pixels.
 * Preserves connected Arabic ligatures by drawing each complete line in RTL mode.
 */
export function textTarget(ctxData: TargetGenerationContext): Float32Array {
  const { count, seed, bounds, locale, text, fontFamily, aspect } = ctxData;
  const output = new Float32Array(count * 3);

  if (typeof document === 'undefined' || text.trim().length === 0) {
    return output;
  }

  const cfg = PARTICLES_CONFIG.text;
  const isRtl = locale === 'ar';
  const canvasWidth = cfg.canvasMaxWidth;
  const canvasHeight =
    aspect < cfg.wrapAspectThreshold
      ? Math.round(cfg.canvasHeight * 1.45)
      : cfg.canvasHeight;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new TextTargetError(
      'CANVAS_UNAVAILABLE',
      'Unable to acquire 2D canvas context for text particle sampling.'
    );
  }

  const lines = splitLinesForAspect(text, aspect);
  const weight = isRtl ? cfg.fontWeightAr : cfg.fontWeightEn;
  const lineHeightRatio = isRtl ? cfg.lineHeightRatioAr : cfg.lineHeightRatioEn;

  const fontSize = fitFontSize(
    ctx,
    lines,
    fontFamily,
    weight,
    canvasWidth * 0.9,
    canvasHeight * 0.84,
    lineHeightRatio
  );

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = '#ffffff';
  ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = isRtl ? 'rtl' : 'ltr';

  const lineStep = fontSize * lineHeightRatio;
  const firstY = canvasHeight * 0.5 - ((lines.length - 1) * lineStep) / 2;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    ctx.fillText(line, canvasWidth * 0.5, firstY + i * lineStep);
  }

  const pixels = ctx.getImageData(0, 0, canvasWidth, canvasHeight).data;
  const coordsX: number[] = [];
  const coordsY: number[] = [];

  let minX: number = canvasWidth;
  let maxX = 0;
  let minY: number = canvasHeight;
  let maxY = 0;

  for (let y = 0; y < canvasHeight; y += 1) {
    const rowOffset = y * canvasWidth * 4;
    for (let x = 0; x < canvasWidth; x += 1) {
      const alpha = pixels[rowOffset + x * 4 + 3] ?? 0;
      if (alpha >= cfg.alphaThreshold) {
        coordsX.push(x);
        coordsY.push(y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const sampleCount = coordsX.length;
  if (sampleCount === 0) {
    throw new TextTargetError(
      'EMPTY_SAMPLE',
      `Text particle sampling yielded 0 pixels for "${text}".`
    );
  }

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;

  const headerInsetWorld =
    ctxData.headerHeightPx !== undefined && ctxData.viewportHeightPx !== undefined
      ? computeHeaderInsetWorld(
          ctxData.headerHeightPx,
          ctxData.viewportHeightPx,
          bounds.height
        )
      : 0;
  const availableHeight = Math.max(0.5, bounds.height - headerInsetWorld);
  const centerYOffset = -headerInsetWorld * 0.5;

  const widthFill =
    aspect < cfg.wrapAspectThreshold ? cfg.mobileWidthFill : cfg.desktopWidthFill;
  const worldScale = Math.min(
    (bounds.width * widthFill) / spanX,
    (availableHeight * cfg.maxHeightFill) / spanY
  );

  const rand = createSeededRandom(seed ^ hashString(`${locale}:${text}`));

  for (let i = 0; i < count; i += 1) {
    const idx = Math.floor(rand() * sampleCount);
    const px = coordsX[idx] ?? centerX;
    const py = coordsY[idx] ?? centerY;
    const outIdx = i * 3;
    output[outIdx] = (px + (rand() - 0.5) * cfg.pixelJitter - centerX) * worldScale;
    output[outIdx + 1] =
      -(py + (rand() - 0.5) * cfg.pixelJitter - centerY) * worldScale + centerYOffset;
    output[outIdx + 2] = (rand() - 0.5) * cfg.depthJitter;
  }

  return output;
}
