/** Tunable motion and layout constants for the About section. */
export const ABOUT_CONFIG = {
  wordReveal: {
    minOpacity: 0.15,
    maxOpacity: 1,
    scrollStart: 'top 82%',
    scrollEnd: 'bottom 58%',
    scrubSmoothS: 0.4,
    staggerAmount: 0.65,
  },
  photo: {
    parallaxRangePx: 36,
    scrollStart: 'top bottom',
    scrollEnd: 'bottom top',
    scrubSmoothS: 0.5,
  },
  badge: {
    sizePx: 112,
    radius: 42,
    rotationDurationS: 18,
  },
  counter: {
    durationS: 1.2,
    scrollStart: 'top 88%',
    ease: 'power2.out',
  },
} as const;
