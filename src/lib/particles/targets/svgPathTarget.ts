import { PARTICLES_CONFIG } from '../particles.config';
import { createSeededRandom, hashString } from '../seeded-random';

export type SvgPathTargetErrorCode =
  | 'CANVAS_UNAVAILABLE'
  | 'PATH2D_UNAVAILABLE'
  | 'EMPTY_SAMPLE';

export class SvgPathTargetError extends Error {
  readonly code: SvgPathTargetErrorCode;

  constructor(code: SvgPathTargetErrorCode, message: string) {
    super(message);
    this.name = 'SvgPathTargetError';
    this.code = code;
  }
}

export interface SvgPathRasterSurface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  size: number;
}

export interface SvgPathMask {
  iconId: string;
  edgeX: Int16Array;
  edgeY: Int16Array;
  interiorX: Int16Array;
  interiorY: Int16Array;
  filledCount: number;
  spanX: number;
  spanY: number;
  midX: number;
  midY: number;
}

const VIEWBOX_SIZE = 24;

export function createSvgPathSurface(): SvgPathRasterSurface {
  if (typeof document === 'undefined') {
    throw new SvgPathTargetError(
      'CANVAS_UNAVAILABLE',
      'Document is unavailable for SVG path rasterization.'
    );
  }
  if (typeof Path2D === 'undefined') {
    throw new SvgPathTargetError(
      'PATH2D_UNAVAILABLE',
      'Path2D is unavailable for SVG path rasterization.'
    );
  }
  const size = PARTICLES_CONFIG.svgLogo.canvasSize;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new SvgPathTargetError(
      'CANVAS_UNAVAILABLE',
      'Unable to acquire 2D canvas context for SVG logo sampling.'
    );
  }
  return { canvas, ctx, size };
}

/**
 * Splits a binary alpha mask into 4-neighbor contour EDGE pixels (including inner
 * holes and letters) and fully enclosed INTERIOR pixels.
 */
export function classifyMaskPixels(
  alphaData: Uint8ClampedArray,
  size: number,
  threshold: number,
  iconId: string
): SvgPathMask {
  const edgeX: number[] = [];
  const edgeY: number[] = [];
  const interiorX: number[] = [];
  const interiorY: number[] = [];

  let minX = size;
  let maxX = 0;
  let minY = size;
  let maxY = 0;

  const isFilled = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= size || y >= size) return false;
    return (alphaData[(y * size + x) * 4 + 3] ?? 0) >= threshold;
  };

  for (let y = 0; y < size; y += 1) {
    const row = y * size * 4;
    for (let x = 0; x < size; x += 1) {
      if ((alphaData[row + x * 4 + 3] ?? 0) < threshold) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const onEdge =
        !isFilled(x - 1, y) ||
        !isFilled(x + 1, y) ||
        !isFilled(x, y - 1) ||
        !isFilled(x, y + 1);
      if (onEdge) {
        edgeX.push(x);
        edgeY.push(y);
      } else {
        interiorX.push(x);
        interiorY.push(y);
      }
    }
  }

  const filledCount = edgeX.length + interiorX.length;
  if (filledCount < PARTICLES_CONFIG.svgLogo.minFilledPixels) {
    throw new SvgPathTargetError(
      'EMPTY_SAMPLE',
      `SVG path yielded only ${filledCount} pixels for "${iconId}".`
    );
  }

  return {
    iconId,
    edgeX: Int16Array.from(edgeX),
    edgeY: Int16Array.from(edgeY),
    interiorX: Int16Array.from(interiorX),
    interiorY: Int16Array.from(interiorY),
    filledCount,
    spanX: Math.max(1, maxX - minX),
    spanY: Math.max(1, maxY - minY),
    midX: (minX + maxX) * 0.5,
    midY: (minY + maxY) * 0.5,
  };
}

/**
 * Rasterizes a 24x24 SVG path using fill-only (no stroke) at high resolution so
 * small inner holes and glyphs remain intact, returning classified edge/interior pixels.
 */
export function rasterizeSvgPathMask(
  surface: SvgPathRasterSurface,
  svgPath: string,
  iconId: string,
  fillRule: CanvasFillRule = 'nonzero'
): SvgPathMask {
  if (!svgPath || svgPath.trim().length === 0) {
    throw new SvgPathTargetError('EMPTY_SAMPLE', `SVG path is empty for "${iconId}".`);
  }
  const cfg = PARTICLES_CONFIG.svgLogo;
  const { ctx, size } = surface;
  const pad = size * cfg.paddingRatio;
  const scale = (size - pad * 2) / VIEWBOX_SIZE;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(pad, pad);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.fill(new Path2D(svgPath), fillRule);
  ctx.restore();

  const pixels = ctx.getImageData(0, 0, size, size).data;
  return classifyMaskPixels(pixels, size, cfg.alphaThreshold, iconId);
}

export interface WriteSvgMaskOptions {
  mask: SvgPathMask;
  count: number;
  seed: number;
  centerX: number;
  centerY: number;
  boxSize: number;
  output: Float32Array;
  offset: number;
  contourRatio?: number;
}

/**
 * Writes exactly `count * 3` finite coordinates from a rasterized SVG mask,
 * splitting `contourRatio` to edge pixels and the remainder to interior pixels.
 */
export function writeSvgMaskIntoBuffer(opts: WriteSvgMaskOptions): number {
  const {
    mask,
    count,
    seed,
    centerX,
    centerY,
    boxSize,
    output,
    offset,
    contourRatio = PARTICLES_CONFIG.skillContourRatio,
  } = opts;
  if (count <= 0) return 0;

  const cfg = PARTICLES_CONFIG.svgLogo;
  const worldScale = boxSize / Math.max(mask.spanX, mask.spanY);
  const rand = createSeededRandom(seed ^ hashString(`svg:${mask.iconId}`));

  const edgeCount = mask.edgeX.length;
  const interiorCount = mask.interiorX.length;
  const edgeTarget =
    edgeCount === 0
      ? 0
      : interiorCount === 0
        ? count
        : Math.min(count, Math.round(count * contourRatio));

  for (let i = 0; i < count; i += 1) {
    const useEdge = i < edgeTarget;
    const poolLen = useEdge ? edgeCount : interiorCount;
    const idx = Math.floor(rand() * poolLen);
    const px = (useEdge ? mask.edgeX[idx] : mask.interiorX[idx]) ?? mask.midX;
    const py = (useEdge ? mask.edgeY[idx] : mask.interiorY[idx]) ?? mask.midY;
    const out = offset + i * 3;
    output[out] = centerX + (px + (rand() - 0.5) * cfg.pixelJitter - mask.midX) * worldScale;
    output[out + 1] =
      centerY - (py + (rand() - 0.5) * cfg.pixelJitter - mask.midY) * worldScale;
    output[out + 2] = (rand() - 0.5) * cfg.depthJitter;
  }

  return count;
}
