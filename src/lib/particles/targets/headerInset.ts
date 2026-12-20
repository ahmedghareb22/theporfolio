import { PARTICLES_CONFIG } from '../particles.config';

/** Reads the measured fixed navbar height from `--site-header-h` on `<html>`, falling back safely. */
export function readSiteHeaderHeightPx(): number {
  if (typeof document === 'undefined') {
    return PARTICLES_CONFIG.heroHeaderFallbackPx;
  }
  const raw = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue('--site-header-h')
    .trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : PARTICLES_CONFIG.heroHeaderFallbackPx;
}

/** Converts fixed header height + configurable viewport gap ratio into pixels. */
export function computeHeaderInsetPx(
  headerHeightPx: number,
  viewportHeightPx: number,
  gapRatio: number = PARTICLES_CONFIG.heroHeaderGapRatio
): number {
  const safeHeader = Math.max(0, headerHeightPx);
  const safeViewport = Math.max(0, viewportHeightPx);
  return safeHeader + safeViewport * gapRatio;
}

/** Converts fixed header clearance into Three.js world units along Y. */
export function computeHeaderInsetWorld(
  headerHeightPx: number,
  viewportHeightPx: number,
  boundsHeight: number,
  gapRatio: number = PARTICLES_CONFIG.heroHeaderGapRatio
): number {
  if (viewportHeightPx <= 0 || boundsHeight <= 0) return 0;
  const insetPx = computeHeaderInsetPx(headerHeightPx, viewportHeightPx, gapRatio);
  return Math.min(boundsHeight * 0.45, (insetPx / viewportHeightPx) * boundsHeight);
}
