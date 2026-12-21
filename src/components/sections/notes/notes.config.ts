/** Tunable constants for the Notes section and blog listing. */
export const NOTES_CONFIG = {
  homeLimit: 3,
  postsPerPage: 9,
  reveal: {
    yOffsetPx: 22,
    durationS: 0.5,
    staggerS: 0.08,
    scrollStart: 'top 84%',
    ease: 'power3.out',
  },
} as const;
