/** Tunable motion and timing constants for the Testimonials section. */
export const TESTIMONIALS_CONFIG = {
  autoplayIntervalMs: 6_500,
  swipeThresholdPx: 48,
  reveal: {
    yOffsetPx: 20,
    durationS: 0.5,
    scrollStart: 'top 84%',
    ease: 'power3.out',
  },
} as const;
