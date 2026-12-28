import {
  CARD_FRAME_RATIOS,
  getChamferPolygon,
  type CardFrameStyle,
  type Point2D,
} from './cardFrameGeometry';
import { sampleRoundedRectPoint } from './shapeHelpers';

function samplePolygonPerimeter(poly: readonly Point2D[], t: number): Point2D {
  let total = 0;
  const lengths: number[] = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (!a || !b) {
      lengths.push(0);
      continue;
    }
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    lengths.push(len);
    total += len;
  }
  if (total <= 1e-6) return { x: 0, y: 0 };
  let target = (((t % 1) + 1) % 1) * total;
  for (let i = 0; i < poly.length; i += 1) {
    const len = lengths[i] ?? 0;
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (!a || !b) continue;
    if (target <= len || i === poly.length - 1) {
      const f = len > 1e-6 ? Math.min(1, Math.max(0, target / len)) : 0;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    }
    target -= len;
  }
  return poly[0] ?? { x: 0, y: 0 };
}

/**
 * Generates crisp frame particle points strictly inside [-cardW/2, +cardW/2] x [-cardH/2, +cardH/2]
 * for either 'window' (browser frame) or 'chamfer' (cut-corner tech frame).
 */
export function writeCardFrameGeometry(opts: {
  style: CardFrameStyle;
  count: number;
  cardW: number;
  cardH: number;
  isRtl: boolean;
  rand: () => number;
  output: Float32Array;
  startFloatOffset: number;
  depthJitter: number;
}): number {
  const { style, count, cardW, cardH, isRtl, rand, output, startFloatOffset, depthJitter } = opts;
  if (count <= 0) return 0;
  const hw = cardW * 0.5;
  const hh = cardH * 0.5;
  const jitter = CARD_FRAME_RATIOS.frameJitter;
  let written = 0;

  const emit = (x: number, y: number) => {
    if (written >= count) return;
    const idx = startFloatOffset + written * 3;
    output[idx] = Math.max(-hw, Math.min(hw, x + (rand() * 2 - 1) * jitter));
    output[idx + 1] = Math.max(-hh, Math.min(hh, y + (rand() * 2 - 1) * jitter));
    output[idx + 2] = (rand() - 0.5) * depthJitter;
    written += 1;
  };

  if (style === 'window') {
    const w = CARD_FRAME_RATIOS.window;
    const nOutline = Math.round(count * w.shareOutline);
    const nDivider = Math.round(count * w.shareDivider);
    const nDots = Math.round(count * w.shareDots);
    const nAddress = Math.max(0, count - nOutline - nDivider - nDots);
    const radius = cardH * w.cornerRadius;

    for (let ring = 0; ring < w.rings; ring += 1) {
      const ringCount = ring === 0 ? Math.ceil(nOutline / w.rings) : Math.floor(nOutline / w.rings);
      const shrink = ring * w.ringOffset;
      const rw = Math.max(0.01, cardW - shrink * 2);
      const rh = Math.max(0.01, cardH - shrink * 2);
      const rr = Math.max(0.002, radius - shrink);
      for (let i = 0; i < ringCount; i += 1) {
        const [px, py] = sampleRoundedRectPoint(
          (i + rand() * 0.25) / Math.max(1, ringCount),
          0,
          0,
          rw,
          rh,
          rr
        );
        emit(px, py);
      }
    }

    const barY = hh - cardH * w.barHeightRatio;
    const barCenterY = hh - cardH * w.barHeightRatio * 0.5;
    for (let i = 0; i < nDivider; i += 1) {
      emit(-hw + ((i + rand() * 0.25) / Math.max(1, nDivider)) * cardW, barY);
    }

    const dir = isRtl ? -1 : 1;
    const dotR = cardH * w.dotRadius;
    for (let i = 0; i < nDots; i += 1) {
      const dotIdx = i % 3;
      const dcx = dir * (-hw + cardW * w.dotStartX + dotIdx * cardW * w.dotGapX);
      const angle = rand() * Math.PI * 2;
      const r = dotR * (0.45 + 0.55 * Math.sqrt(rand()));
      emit(dcx + Math.cos(angle) * r, barCenterY + Math.sin(angle) * r);
    }

    const addrW = cardW * w.addressWidthRatio;
    const addrH = cardH * w.addressHeightRatio;
    const addrR = addrH * w.addressCornerRatio;
    for (let i = 0; i < nAddress; i += 1) {
      const [px, py] = sampleRoundedRectPoint(
        (i + rand() * 0.2) / Math.max(1, nAddress),
        0,
        barCenterY,
        addrW,
        addrH,
        addrR
      );
      emit(px, py);
    }
    while (written < count) emit(-hw + rand() * cardW, barY);
    return written;
  }

  const c = CARD_FRAME_RATIOS.chamfer;
  const nOutline = Math.round(count * c.shareOutline);
  const nInner = Math.round(count * c.shareInnerCorner);
  const nTicks = Math.max(0, count - nOutline - nInner);
  const poly = getChamferPolygon(cardW, cardH, isRtl);

  for (let i = 0; i < nOutline; i += 1) {
    const pt = samplePolygonPerimeter(poly, (i + rand() * 0.2) / Math.max(1, nOutline));
    emit(pt.x, pt.y);
  }

  const gap = Math.min(cardW, cardH) * c.innerGapRatio;
  const arm = Math.min(cardW, cardH) * c.innerArmRatio;
  const cornerSignX = isRtl ? -1 : 1;
  const ox = cornerSignX * (hw - gap);
  const oy = hh - gap;
  for (let i = 0; i < nInner; i += 1) {
    const horizontal = i % 2 === 0;
    const t = rand();
    emit(horizontal ? ox - cornerSignX * t * arm : ox, horizontal ? oy : oy - t * arm);
  }

  const tickEdgeDir = isRtl ? -1 : 1;
  const tickLen = cardH * c.tickLengthRatio;
  const tickStart = -hw + cardW * 0.14;
  for (let i = 0; i < nTicks; i += 1) {
    const ti = i % c.tickCount;
    emit(
      tickEdgeDir * (tickStart + ti * cardW * c.tickSpacingRatio),
      -hh + cardH * c.tickEdgeOffsetRatio + rand() * tickLen
    );
  }
  while (written < count) {
    const pt = samplePolygonPerimeter(poly, rand());
    emit(pt.x, pt.y);
  }
  return written;
}
