import { PARTICLES_CONFIG } from '../particles.config';

export interface DocumentRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface AnchorUniformFrame {
  /** Flattened vec3[maxAnchors] world center positions. */
  offsets: Float32Array;
  /** Uniform scale multiplier per anchor group. */
  scales: Float32Array;
}

/** Splits `total` equally across `cardCount` groups, summing strictly to `total`. */
export function splitCardParticleCounts(total: number, cardCount: number): number[] {
  const safeTotal = Math.max(0, Math.floor(total));
  const safeCards = Math.max(1, Math.floor(cardCount));
  const base = Math.floor(safeTotal / safeCards);
  const remainder = safeTotal - base * safeCards;
  const counts = new Array<number>(safeCards);
  for (let i = 0; i < safeCards; i += 1) {
    counts[i] = base + (i < remainder ? 1 : 0);
  }
  return counts;
}

/** Builds full-length `aAnchor` attribute: 0 for ambient slice, 1..cardCount for shape slice. */
export function buildCardAnchorAttributeBuffer(
  totalCount: number,
  ambientCount: number,
  cardCount: number = PARTICLES_CONFIG.cards.count
): Float32Array {
  const safeTotal = Math.max(0, Math.floor(totalCount));
  const safeAmbient = Math.min(safeTotal, Math.max(0, Math.floor(ambientCount)));
  const shapeCount = safeTotal - safeAmbient;
  const buf = new Float32Array(safeTotal);
  const perCard = splitCardParticleCounts(shapeCount, cardCount);
  let cursor = safeAmbient;
  for (let c = 0; c < perCard.length; c += 1) {
    const n = perCard[c] ?? 0;
    buf.fill(c + 1, cursor, cursor + n);
    cursor += n;
  }
  return buf;
}

/**
 * Pure math converting cached document-space card rects (or viewport rects when scrollX/Y = 0)
 * into viewport-space world offsets & uniform heights (zero `getBoundingClientRect` per frame).
 */
export function computeAnchorUniformsFromRects(
  rects: readonly DocumentRect[],
  scrollX: number,
  scrollY: number,
  viewportW: number,
  viewportH: number,
  worldW: number,
  worldH: number,
  maxAnchors: number = PARTICLES_CONFIG.cards.count
): AnchorUniformFrame {
  const offsets = new Float32Array(maxAnchors * 3);
  const scales = new Float32Array(maxAnchors);
  scales.fill(1);
  const safeVw = Math.max(1, viewportW);
  const safeVh = Math.max(1, viewportH);

  for (let i = 0; i < Math.min(maxAnchors, rects.length); i += 1) {
    const r = rects[i];
    if (!r || !Number.isFinite(r.left) || !Number.isFinite(r.top)) continue;
    const vx = r.left - scrollX + r.width * 0.5;
    const vy = r.top - scrollY + r.height * 0.5;
    const wx = (vx / safeVw - 0.5) * worldW;
    const wy = (0.5 - vy / safeVh) * worldH;
    const scaleY = (Math.max(1, r.height) / safeVh) * worldH;
    offsets[i * 3] = Number.isFinite(wx) ? wx : 0;
    offsets[i * 3 + 1] = Number.isFinite(wy) ? wy : 0;
    offsets[i * 3 + 2] = 0;
    scales[i] = Number.isFinite(scaleY) && scaleY > 0.01 ? scaleY : 1;
  }

  return { offsets, scales };
}
