export const LOCALES = ['en', 'ar'] as const;
export const DEFAULT_LOCALE = 'en' as const;
export const RTL_LOCALES = ['ar'] as const;

export const ROUTES = {
  HOME: '/',
  PROJECTS: '/projects',
  BLOG: '/blog',
  ADMIN: '/admin',
} as const;

export const SECTION_IDS = {
  HERO: 'hero',
  ABOUT: 'about',
  PROJECTS: 'projects',
  EXPERIENCE: 'experience',
  SERVICES: 'services',
  TESTIMONIALS: 'testimonials',
  NOTES: 'notes',
  CONTACT: 'contact',
} as const;

export const THEME_CONFIG = {
  DEFAULT_THEME: 'dark',
  ATTRIBUTE: 'class',
} as const;

export const LAYOUT_METRICS = {
  MOBILE_BREAKPOINT_PX: 768,
  NAV_SCROLL_THRESHOLD_PX: 16,
  ADMIN_REDIRECT_STATUS: 307,
} as const;

export const MOTION_CONFIG = {
  PAGE_TRANSITION_DURATION_S: 0.2,
  PAGE_TRANSITION_OFFSET_Y: 8,
  PAGE_TRANSITION_EXIT_Y: -6,
  PAGE_TRANSITION_EASE: [0.16, 1, 0.3, 1] as const,
  LENIS_DURATION_S: 1.1,
  LENIS_WHEEL_MULTIPLIER: 1,
  LENIS_TOUCH_MULTIPLIER: 1.5,
  CURSOR_LERP_DURATION_S: 0.22,
  CURSOR_SCALE_DURATION_S: 0.18,
  CURSOR_ACTIVE_SCALE: 2.2,
} as const;

export const THREE_CONFIG = {
  POLYHEDRON_RADIUS: 1.55,
  POLYHEDRON_DETAIL: 1,
  CAMERA_Z: 4.5,
  CAMERA_FOV: 42,
  ROTATION_SPEED_Y: 0.18,
  ROTATION_SPEED_X: 0.08,
  ACCENT_HEX: '#b9ff2c',
} as const;

export const SECURITY_CONFIG = {
  ADMIN_SESSION_COOKIE: 'portfolio_admin_session',
  MAX_JSON_BODY_BYTES: 8_192,
  RATE_LIMIT_WINDOW_MS: 3_600_000,
  CONTACT_RATE_LIMIT_MAX: 5,
  TESTIMONIAL_RATE_LIMIT_MAX: 3,
  MIN_FORM_FILL_MS: 3_000,
  MAX_CLOCK_SKEW_MS: 5_000,
  HSTS_MAX_AGE_SECONDS: 63_072_000,
} as const;

export const SITE_METADATA_DEFAULTS = {
  FALLBACK_URL: 'http://localhost:3000',
  LOCALE_TAGS: {
    en: 'en_US',
    ar: 'ar_EG',
  },
} as const;
