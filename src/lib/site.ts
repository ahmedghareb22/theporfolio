import { routing, type AppLocale } from '@/i18n/routing';
import { SITE_METADATA_DEFAULTS } from '@/lib/constants';
import { resolveCanonicalBaseUrl } from '@/lib/env';
import type { Metadata } from 'next';

export function getSiteUrl(): string {
  return resolveCanonicalBaseUrl();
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

  const primaryOgLocale = SITE_METADATA_DEFAULTS.LOCALE_TAGS[locale];
  const alternateOgLocales = routing.locales
    .filter((loc) => loc !== locale)
    .map((loc) => SITE_METADATA_DEFAULTS.LOCALE_TAGS[loc]);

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
      locale: primaryOgLocale,
      alternateLocale: alternateOgLocales,
      siteName: locale === 'ar' ? 'أحمد غريب' : 'Ahmed Gharib',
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
