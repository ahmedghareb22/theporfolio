import type { CardFrameStyle } from '@/lib/particles/targets/cardFrameGeometry';

/** Centralized configuration for the Featured Projects landing scene. */
export const FEATURED_CONFIG = {
  maxCards: 4,
  /** Selectable card frame style: 'window' (browser chrome) | 'chamfer' (tech cut-corners). */
  cardFrameStyle: 'window' as CardFrameStyle,
  /** Responsive layout breakpoints (px). */
  largeScreenMinPx: 1200,
  pinMinHeightPx: 600,
  tabletMinPx: 768,
  /** Card aspect ratios (width / height). */
  desktopAspect: 1,
  tabletAspect: 4 / 3,
  mobileAspect: 4 / 3,
  /** Large-row sizing constraints (px). */
  rowMaxWidthPx: 1440,
  maxCardSizePx: 450,
  minCardSizePx: 120,
  desktopCardVw: 0.31,
  desktopCardVh: 0.56,
  desktopCardSizeCss: 'min(31vw, 56vh, 450px)',
  /** Default vertical gap/chrome budget for pure desktop card-fit calculations (px). */
  desktopDefaultHeaderPx: 72,
  desktopDefaultSectionHeadingPx: 68,
  desktopDefaultButtonPx: 46,
  desktopVerticalGapsPx: 88,
  trackPaddingInlineVw: 0.18,
  trackGapPx: 32,
  gridGapPx: 24,
  rowHorizontalPaddingPx: 64,
  rowVerticalPaddingPx: 80,
  /** Desktop pinned timeline budgets: lead-in (no scroll) -> horizontal travel -> calm hold. */
  pinLeadInVh: 80,
  pinHoldEndVh: 30,
  /** Minimum fraction of a travel card that must be visible before its icon starts assembling. */
  horizontalVisibilityStart: 0.8,
  /** Horizontal card entry assembly window (legacy/helpers). */
  horizontalAssembleEnterFraction: 0.65,
  /** Sequential scroll choreography on legacy/helpers (vh). */
  perCardScrollVh: 70,
  holdAllVh: 40,
  /** Required breathing room below the site header when checking spacing (px). */
  pinClearancePx: 16,
  /** DOM content fade/slide animation offsets synced to card particle progress. */
  contentSlidePx: 18,
  contentFadeStart: 0.25,
  contentFadeEnd: 0.9,
  /** Hover image clip-path reveal timings. */
  revealDurationS: 0.6,
  unrevealDurationS: 0.45,
  revealEase: 'power3.out',
  unrevealEase: 'power2.inOut',
  reducedMotionImageOpacity: 0.25,
  /** Per-card unpinned scroll entry scrub trigger range. */
  cardEntryStart: 'top 90%',
  cardEntryEnd: 'top 42%',
  cardScrubSmoothing: 0.45,
  pinScrubSmoothing: 0.5,
  /** Coarse-pointer center reveal observer configuration. */
  observerThresholds: [0.25, 0.5, 0.75, 1] as number[],
  observerRootMargin: '-12% 0px -12% 0px',
  coarsePointerQuery: '(pointer: coarse)',
  /** Decoupled window events syncing card progress/active/translate state to the particle stage. */
  anchorEventName: 'stage-anchor-active',
  anchorProgressEventName: 'stage-anchor-progress',
  anchorTranslateEventName: 'stage-anchor-translate',
  anchorPinChangeEventName: 'stage-anchor-remeasure',
} as const;
