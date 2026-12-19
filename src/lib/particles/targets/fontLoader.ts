import { PARTICLES_CONFIG } from '../particles.config';
import type { Locale } from '@/types';

/**
 * Resolves the active computed CSS font family for the given locale.
 * Falls back gracefully if called before styles are attached.
 */
export function resolveLocaleFontFamily(locale: Locale): string {
  if (typeof document === 'undefined') {
    return locale === 'ar' ? 'Cairo, sans-serif' : 'sans-serif';
  }

  const rootStyle = window.getComputedStyle(document.documentElement);
  const raw =
    locale === 'ar'
      ? rootStyle.getPropertyValue('--font-arabic')
      : rootStyle.getPropertyValue('--font-display-en');

  const trimmed = raw.trim();
  if (trimmed.length > 0) {
    return `${trimmed}, sans-serif`;
  }

  return locale === 'ar' ? 'Cairo, sans-serif' : 'system-ui, sans-serif';
}

/**
 * Ensures the active webfont is loaded before rasterizing text onto an offscreen
 * canvas. Returns `true` only when `document.fonts.check` confirms the exact
 * requested face is ready so callers avoid caching fallback-font metrics.
 */
export async function waitForLocaleFont(
  locale: Locale,
  fontFamily: string,
  sampleText: string
): Promise<boolean> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return false;
  }

  await document.fonts.ready;
  const weight =
    locale === 'ar'
      ? PARTICLES_CONFIG.text.fontWeightAr
      : PARTICLES_CONFIG.text.fontWeightEn;

  const primaryFamily = fontFamily.split(',')[0]?.trim();
  if (!primaryFamily) return false;

  const descriptor = `${weight} 120px ${primaryFamily}`;

  if (document.fonts.check(descriptor, sampleText)) {
    return true;
  }

  try {
    await document.fonts.load(descriptor, sampleText);
  } catch {
    return false;
  }

  return document.fonts.check(descriptor, sampleText);
}
