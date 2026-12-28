import { clamp01 } from '@/lib/particles/seeded-random';
import { FEATURED_CONFIG } from './featured.config';

export interface PinDecisionInput {
  viewportW: number;
  viewportH: number;
  largeScreenMinPx?: number;
  pinMinHeightPx?: number;
}

/**
 * Pure decision: ALWAYS pin Featured Projects on large desktop viewports
 * (width >= 1200px and height >= 600px); cards are dynamically sized to fit.
 */
export function shouldPinFeaturedSection(input: PinDecisionInput): boolean {
  const minW = input.largeScreenMinPx ?? FEATURED_CONFIG.largeScreenMinPx;
  const minH = input.pinMinHeightPx ?? FEATURED_CONFIG.pinMinHeightPx;
  return input.viewportW >= minW && input.viewportH >= minH;
}

export interface LargeRowCardSizeInput {
  viewportW: number;
  viewportH: number;
  headerH: number;
  sectionHeaderH: number;
  ctaH: number;
  cardCount?: number;
  gapPx?: number;
  horizontalPaddingPx?: number;
  verticalPaddingPx?: number;
  maxCardSizePx?: number;
  minCardSizePx?: number;
  rowMaxWidthPx?: number;
}

/**
 * Computes square 1:1 card side length so the entire row + header + CTA fit inside
 * the viewport below the site header: min(columnWidth, availableHeight, 340px).
 */
export function computeLargeRowCardSize(input: LargeRowCardSizeInput): number {
  const cardCount = Math.max(1, Math.floor(input.cardCount ?? FEATURED_CONFIG.maxCards));
  const gapPx = Math.max(0, input.gapPx ?? FEATURED_CONFIG.gridGapPx);
  const horizontalPaddingPx = Math.max(
    0,
    input.horizontalPaddingPx ?? FEATURED_CONFIG.rowHorizontalPaddingPx
  );
  const verticalPaddingPx = Math.max(
    0,
    input.verticalPaddingPx ?? FEATURED_CONFIG.rowVerticalPaddingPx
  );
  const maxCardSizePx = Math.max(0, input.maxCardSizePx ?? FEATURED_CONFIG.maxCardSizePx);
  const minCardSizePx = Math.max(0, input.minCardSizePx ?? FEATURED_CONFIG.minCardSizePx);
  const rowMaxWidthPx = Math.max(0, input.rowMaxWidthPx ?? FEATURED_CONFIG.rowMaxWidthPx);

  const boundedRowW = Math.min(Math.max(0, input.viewportW), rowMaxWidthPx);
  const totalGapW = (cardCount - 1) * gapPx;
  const columnWidth = Math.max(0, (boundedRowW - horizontalPaddingPx - totalGapW) / cardCount);

  const availableHeight = Math.max(
    0,
    input.viewportH -
      Math.max(0, input.headerH) -
      Math.max(0, input.sectionHeaderH) -
      Math.max(0, input.ctaH) -
      verticalPaddingPx
  );

  const raw = Math.min(columnWidth, availableHeight, maxCardSizePx);
  return Math.floor(Math.max(Math.min(minCardSizePx, raw), raw));
}

/** Computes total pin scroll travel in viewport-height units (e.g. 4*70 + 40 = 320vh). */
export function getFeaturedPinTravelVh(
  cardCount: number = FEATURED_CONFIG.maxCards,
  perCardVh: number = FEATURED_CONFIG.perCardScrollVh,
  holdAllVh: number = FEATURED_CONFIG.holdAllVh
): number {
  const safeCards = Math.max(0, Math.floor(cardCount));
  return Math.max(0, safeCards * Math.max(1, perCardVh) + Math.max(0, holdAllVh));
}

/**
 * Maps overall pinned scroll progress [0..1] to per-card monotonic, reversible,
 * clamped [0..1] assembly progress values in DOM order.
 */
export function computeSequentialCardProgress(
  overallProgress: number,
  cardCount: number = FEATURED_CONFIG.maxCards,
  perCardVh: number = FEATURED_CONFIG.perCardScrollVh,
  holdAllVh: number = FEATURED_CONFIG.holdAllVh
): number[] {
  const safeCards = Math.max(0, Math.floor(cardCount));
  if (safeCards === 0) return [];
  const totalVh = getFeaturedPinTravelVh(safeCards, perCardVh, holdAllVh);
  const clamped = clamp01(Number.isFinite(overallProgress) ? overallProgress : 0);
  const out = new Array<number>(safeCards);

  if (totalVh <= 0) {
    out.fill(1);
    return out;
  }

  for (let i = 0; i < safeCards; i += 1) {
    const start = (i * perCardVh) / totalVh;
    const end = ((i + 1) * perCardVh) / totalVh;
    const span = Math.max(1e-6, end - start);
    out[i] = clamp01((clamped - start) / span);
  }
  return out;
}

/** Returns the 1-based active card index (1..cardCount) for the header progress indicator. */
export function computeActiveCardIndex(perCardProgress: readonly number[]): number {
  const total = perCardProgress.length;
  if (total === 0) return 0;
  let active = 1;
  for (let i = 0; i < total; i += 1) {
    if ((perCardProgress[i] ?? 0) > 0.001) {
      active = i + 1;
    }
  }
  return Math.min(total, Math.max(1, active));
}

/** Formats sequential card progress label like "01/04". */
export function formatCardProgressLabel(activeIndex: number, totalCount: number): string {
  const safeTotal = Math.max(1, Math.floor(totalCount));
  const safeActive = Math.min(safeTotal, Math.max(1, Math.floor(activeIndex)));
  return `${String(safeActive).padStart(2, '0')}/${String(safeTotal).padStart(2, '0')}`;
}

/** Resolves DOM content opacity and vertical offset synced with a card's particle progress. */
export function computeCardContentVisuals(progress: number): {
  opacity: number;
  translateY: number;
  pointerInteractive: boolean;
} {
  const p = clamp01(Number.isFinite(progress) ? progress : 0);
  const start = FEATURED_CONFIG.contentFadeStart;
  const end = FEATURED_CONFIG.contentFadeEnd;
  const norm = clamp01((p - start) / Math.max(1e-6, end - start));
  const eased = norm * (2 - norm);
  return {
    opacity: eased,
    translateY: (1 - eased) * FEATURED_CONFIG.contentSlidePx,
    pointerInteractive: p >= 0.85,
  };
}

export interface HorizontalCardFitInput {
  headerH?: number;
  sectionHeadingH?: number;
  buttonH?: number;
  gapsPx?: number;
}

/**
 * Computes the explicit desktop square card side:
 * min(31vw, 56vh, 450px, available height),
 * where available height = viewportH - header - section heading - button - gaps.
 */
export function computeHorizontalCardSize(
  viewportW: number,
  viewportH: number,
  fit: HorizontalCardFitInput = {}
): number {
  const safeW = Math.max(0, Number.isFinite(viewportW) ? viewportW : 0);
  const safeH = Math.max(0, Number.isFinite(viewportH) ? viewportH : 0);
  const headerH = Math.max(0, fit.headerH ?? FEATURED_CONFIG.desktopDefaultHeaderPx);
  const headingH = Math.max(0, fit.sectionHeadingH ?? FEATURED_CONFIG.desktopDefaultSectionHeadingPx);
  const buttonH = Math.max(0, fit.buttonH ?? FEATURED_CONFIG.desktopDefaultButtonPx);
  const gapsPx = Math.max(0, fit.gapsPx ?? FEATURED_CONFIG.desktopVerticalGapsPx);
  const availableHeight = Math.max(0, safeH - headerH - headingH - buttonH - gapsPx);

  return Math.min(
    safeW * FEATURED_CONFIG.desktopCardVw,
    safeH * FEATURED_CONFIG.desktopCardVh,
    FEATURED_CONFIG.maxCardSizePx,
    availableHeight
  );
}

/** Computes total horizontal track scrollWidth and max travel overflow (px). */
export function computeHorizontalTrackMetrics(input: {
  viewportW: number;
  viewportH: number;
  cardCount?: number;
  gapPx?: number;
  paddingInlineVw?: number;
  fit?: HorizontalCardFitInput;
}): {
  cardSize: number;
  paddingInlinePx: number;
  trackWidth: number;
  maxTranslatePx: number;
} {
  const safeVw = Math.max(1, Number.isFinite(input.viewportW) ? input.viewportW : 1440);
  const cardCount = Math.max(1, Math.floor(input.cardCount ?? FEATURED_CONFIG.maxCards));
  const gapPx = Math.max(0, input.gapPx ?? FEATURED_CONFIG.trackGapPx);
  const paddingRatio = Math.max(0, input.paddingInlineVw ?? FEATURED_CONFIG.trackPaddingInlineVw);
  const cardSize = computeHorizontalCardSize(safeVw, input.viewportH, input.fit);
  const paddingInlinePx = safeVw * paddingRatio;
  const trackWidth = paddingInlinePx * 2 + cardCount * cardSize + (cardCount - 1) * gapPx;
  const maxTranslatePx = Math.max(0, trackWidth - safeVw);
  return { cardSize, paddingInlinePx, trackWidth, maxTranslatePx };
}

export interface HorizontalTimelineMetrics {
  leadInPx: number;
  travelPx: number;
  holdPx: number;
  totalPx: number;
  leadInEnd: number;
  travelEnd: number;
}

/**
 * Computes scroll distance budgets and normalized [0..1] boundaries for:
 * (a) lead-in (no horizontal movement), (b) horizontal travel, (c) calm end hold.
 */
export function computeHorizontalTimelineMetrics(
  viewportH: number,
  maxTranslatePx: number,
  leadInVh: number = FEATURED_CONFIG.pinLeadInVh,
  holdEndVh: number = FEATURED_CONFIG.pinHoldEndVh
): HorizontalTimelineMetrics {
  const safeVh = Math.max(1, Number.isFinite(viewportH) ? viewportH : 900);
  const leadInPx = Math.max(0, (Math.max(0, leadInVh) / 100) * safeVh);
  const travelPx = Math.max(0, Number.isFinite(maxTranslatePx) ? maxTranslatePx : 0);
  const holdPx = Math.max(0, (Math.max(0, holdEndVh) / 100) * safeVh);
  const totalPx = Math.max(1, leadInPx + travelPx + holdPx);
  const leadInEnd = leadInPx / totalPx;
  const travelEnd = (leadInPx + travelPx) / totalPx;
  return { leadInPx, travelPx, holdPx, totalPx, leadInEnd, travelEnd };
}

export interface HorizontalTimelinePhase {
  leadInProgress: number;
  travelProgress: number;
  inLeadIn: boolean;
  inTravel: boolean;
  inHold: boolean;
}

/** Resolves normalized pin progress [0..1] into lead-in, travel, and hold phases. */
export function resolveHorizontalTimelinePhase(
  overallProgress: number,
  metrics: HorizontalTimelineMetrics
): HorizontalTimelinePhase {
  const p = clamp01(Number.isFinite(overallProgress) ? overallProgress : 0);

  if (metrics.leadInEnd > 0 && p <= metrics.leadInEnd) {
    return {
      leadInProgress: clamp01(p / metrics.leadInEnd),
      travelProgress: 0,
      inLeadIn: true,
      inTravel: false,
      inHold: false,
    };
  }

  if (metrics.travelEnd > metrics.leadInEnd && p < metrics.travelEnd) {
    const span = Math.max(1e-6, metrics.travelEnd - metrics.leadInEnd);
    return {
      leadInProgress: 1,
      travelProgress: clamp01((p - metrics.leadInEnd) / span),
      inLeadIn: false,
      inTravel: true,
      inHold: false,
    };
  }

  return {
    leadInProgress: 1,
    travelProgress: 1,
    inLeadIn: false,
    inTravel: false,
    inHold: true,
  };
}

/** Maps normalized travel progress [0..1] to signed track translateX (LTR negative, RTL positive). */
export function computeTrackTranslateX(
  progress: number,
  maxTranslatePx: number,
  isRtl: boolean
): number {
  const safeMax = Math.max(0, Number.isFinite(maxTranslatePx) ? maxTranslatePx : 0);
  if (safeMax === 0) return 0;
  const p = clamp01(Number.isFinite(progress) ? progress : 0);
  const shift = p * safeMax;
  if (shift === 0) return 0;
  return isRtl ? shift : -shift;
}

/**
 * Computes monotonic entry-side visible fraction [0..1] for a card entering the viewport.
 * Stays at 1 after the card scrolls past the entry edge toward the exit edge.
 */
export function computeEntryVisibleFraction(
  cardLeft: number,
  cardWidth: number,
  viewportW: number,
  isRtl: boolean
): number {
  if (
    !Number.isFinite(cardLeft) ||
    !Number.isFinite(cardWidth) ||
    !Number.isFinite(viewportW) ||
    cardWidth <= 0 ||
    viewportW <= 0
  ) {
    return 0;
  }
  const enteredPx = isRtl ? cardLeft + cardWidth : viewportW - cardLeft;
  return clamp01(enteredPx / cardWidth);
}

/** Returns true when a card is completely visible inside [0, viewportW] at track start. */
export function isCardFullyVisible(
  cardLeft: number,
  cardWidth: number,
  viewportW: number,
  tolerancePx = 1
): boolean {
  if (
    !Number.isFinite(cardLeft) ||
    !Number.isFinite(cardWidth) ||
    !Number.isFinite(viewportW) ||
    cardWidth <= 0 ||
    viewportW <= 0
  ) {
    return false;
  }
  return cardLeft >= -tolerancePx && cardLeft + cardWidth <= viewportW + tolerancePx;
}

export interface HorizontalTimelineState {
  phase: HorizontalTimelinePhase;
  translateX: number;
  cardProgress: number[];
}

/**
 * Full pure desktop horizontal-pin timeline mapper:
 * - Before pin starts (`pinActive = false`): translateX = 0 and all icons stay at 0 (loose dust).
 * - Lead-in: translateX = 0; only cards fully visible at rest assemble one after another.
 * - Horizontal travel: track translates; remaining cards assemble once >= 80% entered (monotonic, no jump).
 * - Hold: track rests at end with all icons at 1 (if fully entered).
 * Reverses cleanly when scrolling back and mirrors in RTL.
 */
export function computeHorizontalTimelineState(input: {
  overallProgress: number;
  pinActive: boolean;
  baseCards: readonly { left: number; width: number }[];
  viewportW: number;
  maxTranslatePx: number;
  timeline: HorizontalTimelineMetrics;
  isRtl: boolean;
  visibilityStart?: number;
}): HorizontalTimelineState {
  const {
    overallProgress,
    pinActive,
    baseCards,
    viewportW,
    maxTranslatePx,
    timeline,
    isRtl,
  } = input;
  const threshold = clamp01(input.visibilityStart ?? FEATURED_CONFIG.horizontalVisibilityStart);
  const count = baseCards.length;

  if (!pinActive || count === 0) {
    return {
      phase: {
        leadInProgress: 0,
        travelProgress: 0,
        inLeadIn: true,
        inTravel: false,
        inHold: false,
      },
      translateX: 0,
      cardProgress: Array.from({ length: count }, () => 0),
    };
  }

  const phase = resolveHorizontalTimelinePhase(overallProgress, timeline);
  const translateX = computeTrackTranslateX(phase.travelProgress, maxTranslatePx, isRtl);

  // Identify cards that are completely visible at rest (tx = 0) in DOM order.
  const leadInIndices: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const card = baseCards[i];
    if (card && isCardFullyVisible(card.left, card.width, viewportW)) {
      leadInIndices.push(i);
    }
  }
  const leadInSlotByIndex = new Map<number, number>();
  for (let k = 0; k < leadInIndices.length; k += 1) {
    const idx = leadInIndices[k];
    if (idx !== undefined) leadInSlotByIndex.set(idx, k);
  }
  const leadInCount = leadInIndices.length;

  const cardProgress = new Array<number>(count);
  for (let i = 0; i < count; i += 1) {
    const card = baseCards[i];
    if (!card || card.width <= 0) {
      cardProgress[i] = 1;
      continue;
    }

    const slot = leadInSlotByIndex.get(i);
    if (slot !== undefined && leadInCount > 0) {
      const start = slot / leadInCount;
      const end = (slot + 1) / leadInCount;
      cardProgress[i] = clamp01((phase.leadInProgress - start) / Math.max(1e-6, end - start));
      continue;
    }

    // Remaining cards stay loose dust until horizontal travel begins.
    if (phase.travelProgress <= 0) {
      cardProgress[i] = 0;
      continue;
    }

    const baseEntryVis = computeEntryVisibleFraction(card.left, card.width, viewportW, isRtl);
    const liveEntryVis = computeEntryVisibleFraction(
      card.left + translateX,
      card.width,
      viewportW,
      isRtl
    );

    if (liveEntryVis < threshold) {
      cardProgress[i] = 0;
      continue;
    }

    // Continuous ramp from startVis -> 1.0 (handles cards already >= 80% visible at tx = 0).
    const startVis = Math.min(0.98, Math.max(threshold, baseEntryVis));
    const span = Math.max(1e-6, 1 - startVis);
    cardProgress[i] = clamp01((liveEntryVis - startVis) / span);
  }

  return { phase, translateX, cardProgress };
}

/**
 * Pure per-card horizontal viewport entry assembly progress [0..1] (legacy helper).
 * Invalid inputs default to 1 (visible, never hidden).
 */
export function computeHorizontalCardProgress(
  cardLeft: number,
  cardWidth: number,
  viewportW: number,
  isRtl: boolean,
  enterFraction: number = FEATURED_CONFIG.horizontalAssembleEnterFraction
): number {
  if (
    !Number.isFinite(cardLeft) ||
    !Number.isFinite(cardWidth) ||
    !Number.isFinite(viewportW) ||
    cardWidth <= 0 ||
    viewportW <= 0
  ) {
    return 1;
  }
  const safeEnter = Math.max(0.05, Math.min(1, enterFraction));
  const enterDist = cardWidth * safeEnter;
  const entered = isRtl ? cardLeft + cardWidth : viewportW - cardLeft;
  return clamp01(entered / enterDist);
}

/** Computes normalized travel progress [0..1] that centers a focused card inside the viewport. */
export function computeFocusProgressForCard(input: {
  cardBaseLeft: number;
  cardWidth: number;
  viewportW: number;
  maxTranslatePx: number;
  isRtl: boolean;
  timeline?: HorizontalTimelineMetrics;
}): number {
  const safeMax = Math.max(0, input.maxTranslatePx);
  let travelProgress = 0;
  if (safeMax > 0) {
    const cardCenter = input.cardBaseLeft + input.cardWidth * 0.5;
    const desiredTranslate = input.viewportW * 0.5 - cardCenter;
    const rawProgress = input.isRtl ? desiredTranslate / safeMax : -desiredTranslate / safeMax;
    travelProgress = clamp01(Number.isFinite(rawProgress) ? rawProgress : 0);
  }
  if (!input.timeline) return travelProgress;
  const { leadInEnd, travelEnd } = input.timeline;
  return clamp01(leadInEnd + travelProgress * Math.max(0, travelEnd - leadInEnd));
}
