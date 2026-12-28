export type CardFrameStyle = 'window' | 'chamfer';

/**
 * Shared normalized ratios for card frame geometry (card height = 1.0, width = aspect).
 * Consumed by BOTH particle frame sampling and CSS clip-path generation so they cannot drift.
 */
export const CARD_FRAME_RATIOS = {
  frameJitter: 0.0024,
  window: {
    cornerRadius: 0.05,
    rings: 2,
    ringOffset: 0.011,
    barHeightRatio: 0.12,
    dotRadius: 0.015,
    dotStartX: 0.075,
    dotGapX: 0.058,
    addressWidthRatio: 0.36,
    addressHeightRatio: 0.044,
    addressCornerRatio: 0.5,
    bodyInset: 0.016,
    bodyTopGap: 0.006,
    shareOutline: 0.56,
    shareDivider: 0.16,
    shareDots: 0.14,
    shareAddress: 0.14,
    iconOffsetY: -0.02,
    iconSizeRatio: 0.54,
  },
  chamfer: {
    cutSizeRatio: 0.11,
    innerGapRatio: 0.032,
    innerArmRatio: 0.22,
    tickCount: 5,
    tickLengthRatio: 0.032,
    tickSpacingRatio: 0.068,
    tickEdgeOffsetRatio: 0.026,
    shareOutline: 0.68,
    shareInnerCorner: 0.18,
    shareTicks: 0.14,
    iconOffsetY: 0.08,
    iconSizeRatio: 0.54,
  },
} as const;

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

/** Returns chamfered card vertices clockwise from top-left (local Y-up coordinates). */
export function getChamferPolygon(
  cardW: number,
  cardH: number,
  isRtl: boolean
): Point2D[] {
  const hw = cardW * 0.5;
  const hh = cardH * 0.5;
  const cut = Math.min(cardW, cardH) * CARD_FRAME_RATIOS.chamfer.cutSizeRatio;
  if (!isRtl) {
    return [
      { x: -hw + cut, y: hh },
      { x: hw, y: hh },
      { x: hw, y: -hh + cut },
      { x: hw - cut, y: -hh },
      { x: -hw, y: -hh },
      { x: -hw, y: hh - cut },
    ];
  }
  return [
    { x: -hw, y: hh },
    { x: hw - cut, y: hh },
    { x: hw, y: hh - cut },
    { x: hw, y: -hh },
    { x: -hw + cut, y: -hh },
    { x: -hw, y: -hh + cut },
  ];
}

/** Builds CSS clip-path for the image reveal layer matching the exact frame body geometry. */
export function buildCardImageClipPath(
  style: CardFrameStyle,
  isRtl: boolean,
  aspect: number
): string {
  const safeAspect = Math.max(0.25, aspect);
  const cardW = safeAspect;
  const cardH = 1;
  if (style === 'window') {
    const w = CARD_FRAME_RATIOS.window;
    const topPct = ((w.barHeightRatio + w.bodyTopGap) * 100).toFixed(2);
    const sidePct = ((w.bodyInset / safeAspect) * 100).toFixed(2);
    const bottomPct = (w.bodyInset * 100).toFixed(2);
    const rY = (Math.max(0, w.cornerRadius - w.bodyInset) * 100).toFixed(2);
    const rX = (Math.max(0, (w.cornerRadius - w.bodyInset) / safeAspect) * 100).toFixed(2);
    return `inset(${topPct}% ${sidePct}% ${bottomPct}% ${sidePct}% round 0% 0% ${rX}% ${rX}% / 0% 0% ${rY}% ${rY}%)`;
  }
  const poly = getChamferPolygon(cardW, cardH, isRtl);
  const coords = poly.map((p) => {
    const xp = (((p.x + cardW * 0.5) / cardW) * 100).toFixed(2);
    const yp = (((cardH * 0.5 - p.y) / cardH) * 100).toFixed(2);
    return `${xp}% ${yp}%`;
  });
  return `polygon(${coords.join(', ')})`;
}

/** Returns outer icon-placement center Y & box size normalized to card height = 1. */
export function getCardIconPlacement(style: CardFrameStyle): {
  centerY: number;
  sizeRatio: number;
} {
  if (style === 'window') {
    return {
      centerY: CARD_FRAME_RATIOS.window.iconOffsetY,
      sizeRatio: CARD_FRAME_RATIOS.window.iconSizeRatio,
    };
  }
  return {
    centerY: CARD_FRAME_RATIOS.chamfer.iconOffsetY,
    sizeRatio: CARD_FRAME_RATIOS.chamfer.iconSizeRatio,
  };
}

/** Ray-casting point-in-polygon check used for inner dust bounds on chamfer frames. */
export function isInsidePolygon(x: number, y: number, poly: readonly Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const pi = poly[i];
    const pj = poly[j];
    if (!pi || !pj) continue;
    const intersects =
      pi.y > y !== pj.y > y &&
      x < ((pj.x - pi.x) * (y - pi.y)) / (pj.y - pi.y + 1e-9) + pi.x;
    if (intersects) inside = !inside;
  }
  return inside;
}

/** Checks whether a local point belongs strictly inside the card body area. */
export function isInsideCardBody(
  x: number,
  y: number,
  style: CardFrameStyle,
  cardW: number,
  cardH: number,
  isRtl: boolean
): boolean {
  const hw = cardW * 0.5;
  const hh = cardH * 0.5;
  if (style === 'window') {
    const w = CARD_FRAME_RATIOS.window;
    const bodyTop = hh - cardH * w.barHeightRatio - w.bodyTopGap;
    return (
      x >= -hw + w.bodyInset &&
      x <= hw - w.bodyInset &&
      y >= -hh + w.bodyInset &&
      y <= bodyTop
    );
  }
  return isInsidePolygon(x, y, getChamferPolygon(cardW, cardH, isRtl));
}
