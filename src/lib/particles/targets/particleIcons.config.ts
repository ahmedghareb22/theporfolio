import type { ParticleIconId } from '@/types';

export interface ParticleIconDefinition {
  readonly id: ParticleIconId;
  /** SVG path strings rendered with rounded stroke caps/joins in a 24x24 viewBox. */
  readonly strokePaths: readonly string[];
  /** Optional filled SVG paths (e.g., crisp four-point sparkles on growth). */
  readonly fillPaths?: readonly string[];
}

/**
 * Typed inline icon registry for featured project particle cards (24x24 viewBox).
 * Base geometry for `dog`, `book`, `dumbbell`, and `trending-up` derives from
 * lucide-react v0.553.0 (ISC License). `growth` adds 3 four-point sparkles;
 * `generic` uses a clean rounded frame with a code/plus mark.
 */
export const PARTICLE_ICONS: Record<ParticleIconId, ParticleIconDefinition> = {
  dog: {
    id: 'dog',
    strokePaths: [
      'M11.25 16.25h1.5L12 17z',
      'M16 14v.5',
      'M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309',
      'M8 14v.5',
      'M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5',
    ],
  },
  book: {
    id: 'book',
    strokePaths: [
      'M12 7v14',
      'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',
    ],
  },
  dumbbell: {
    id: 'dumbbell',
    strokePaths: [
      'M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z',
      'm2.5 21.5 1.4-1.4',
      'm20.1 3.9 1.4-1.4',
      'M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z',
      'm9.6 14.4 4.8-4.8',
    ],
  },
  growth: {
    id: 'growth',
    strokePaths: [
      'M15.5 7.5H21V13',
      'M21 7.5 13 15.5l-4-4-6 6',
    ],
    fillPaths: [
      // Three four-point sparkles positioned around the rising arrow
      'M7.2 2.4 L8.0 4.8 L10.4 5.6 L8.0 6.4 L7.2 8.8 L6.4 6.4 L4.0 5.6 L6.4 4.8 Z',
      'M3.6 9.8 L4.1 11.3 L5.6 11.8 L4.1 12.3 L3.6 13.8 L3.1 12.3 L1.6 11.8 L3.1 11.3 Z',
      'M19.2 15.6 L19.8 17.5 L21.7 18.1 L19.8 18.7 L19.2 20.6 L18.6 18.7 L16.7 18.1 L18.6 17.5 Z',
    ],
  },
  generic: {
    id: 'generic',
    strokePaths: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
      'M12 8v8',
      'M8 12h8',
    ],
  },
};
