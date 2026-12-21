/** Tunable motion and scroll constants for the Experience timeline section. */
export const EXPERIENCE_CONFIG = {
  line: {
    scrollStart: 'top 72%',
    scrollEnd: 'bottom 68%',
    scrubSmoothS: 0.35,
  },
  reveal: {
    yOffsetPx: 28,
    durationS: 0.55,
    staggerS: 0.1,
    scrollStart: 'top 84%',
    ease: 'power3.out',
  },
  active: {
    triggerStart: 'top 58%',
    triggerEnd: 'bottom 42%',
  },
} as const;
