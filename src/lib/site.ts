import type { Metadata } from 'next';
import { routing, type AppLocale } from '@/i18n/routing';

/**
 * Resolves the canonical site URL from NEXT_PUBLIC_SITE_URL.
 * Falls back cleanly to Vercel preview URL, APP_URL, or localhost during development.
 * Zero hardcoded production URLs.
 */
export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    process.env.APP_URL ||
    'http://localhost:3000';

  return configured.replace(/\/+$/, '');
}

export function getLocalizedUrl(locale: AppLocale, path = ''): string {
  const base = getSiteUrl();
  const normalizedPath = path.startsWith('/') || path === '' ? path : `/${path}`;
  return `${base}/${locale}${normalizedPath}`;
}

interface PageMetadataOptions {
  locale: AppLocale;
  path?: string;
  title: string;
  description: string;
  noIndex?: boolean;
  type?: 'website' | 'article';
}

export function buildPageMetadata({
  locale,
  path = '',
  title,
  description,
  noIndex = false,
  type = 'website',
}: PageMetadataOptions): Metadata {
  const canonical = getLocalizedUrl(locale, path);
  const languages: Record<string, string> = {};

  for (const loc of routing.locales) {
    languages[loc] = getLocalizedUrl(loc, path);
  }
  languages['x-default'] = getLocalizedUrl(routing.defaultLocale, path);

  return {
    title,
    description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type,
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      alternateLocale: locale === 'ar' ? ['en_US'] : ['ar_EG'],
      siteName: locale === 'ar' ? 'كريم منصور' : 'Kareem Mansour',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            nocache: true,
          },
        }
      : {}),
  };
}
