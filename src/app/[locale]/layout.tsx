import { Bricolage_Grotesque, Cairo, DM_Sans } from 'next/font/google';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Footer, Navbar, PageTransition } from '@/components/layout';
import { SmoothScrollProvider, ThemeProvider } from '@/components/providers';
import { CustomCursor } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { getSiteSettings } from '@/lib/data';
import { resolveLocale } from '@/lib/locale';
import { getSiteUrl } from '@/lib/site';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display-en',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-arabic',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = resolveLocale(locale);
  const t = await getTranslations({ locale: resolvedLocale, namespace: 'meta' });
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: t('homeTitle'),
    description: t('homeDescription'),
    alternates: {
      types: {
        'application/rss+xml': [
          { url: `${siteUrl}/feed.xml`, title: 'RSS Feed (English)' },
          { url: `${siteUrl}/ar/feed.xml`, title: 'خلاصة RSS (العربية)' },
        ],
      },
    },
    openGraph: {
      title: t('homeTitle'),
      description: t('homeDescription'),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('homeTitle'),
      description: t('homeDescription'),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const [messages, t, settings, requestHeaders] = await Promise.all([
    getMessages(),
    getTranslations({ locale, namespace: 'site' }),
    getSiteSettings(),
    headers(),
  ]);

  const nonce = requestHeaders.get('x-nonce') ?? undefined;
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${bricolage.variable} ${dmSans.variable} ${cairo.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider nonce={nonce}>
            <SmoothScrollProvider dir={dir}>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-ink)]"
              >
                {t('skipToContent')}
              </a>

              <CustomCursor />
              <Navbar />

              <main id="main-content" className="flex-1">
                <PageTransition>{children}</PageTransition>
              </main>

              <Footer locale={locale} settings={settings} />
            </SmoothScrollProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
