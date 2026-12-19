import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link, redirect } from '@/i18n/navigation';
import { hasServerAdminSession } from '@/lib/auth';
import { ROUTES } from '@/lib/constants';
import { resolveLocale } from '@/lib/locale';
import { buildPageMetadata } from '@/lib/site';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = resolveLocale(locale);
  const t = await getTranslations({ locale: resolvedLocale, namespace: 'meta' });

  return buildPageMetadata({
    locale: resolvedLocale,
    path: ROUTES.ADMIN,
    title: t('adminTitle'),
    description: t('adminDescription'),
    noIndex: true,
  });
}

export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = resolveLocale(locale);
  setRequestLocale(resolvedLocale);

  // Defense in depth alongside middleware deny-by-default check.
  const isAuthorized = await hasServerAdminSession();
  if (!isAuthorized) {
    redirect({ href: ROUTES.HOME, locale: resolvedLocale });
  }

  const t = await getTranslations('admin');

  return (
    <section className="section-space pt-[calc(var(--header-height)+var(--section-py))]">
      <div className="container-shell flex min-h-[50dvh] flex-col items-start justify-center">
        <h1 className="type-h1 text-[var(--text-primary)]">{t('heading')}</h1>
        <p className="mt-4 max-w-lg text-base text-[var(--text-secondary)]">
          {t('description')}
        </p>
        <Link
          href={ROUTES.HOME}
          className="mt-8 inline-flex h-11 items-center rounded-md bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          {t('backHome')}
        </Link>
      </div>
    </section>
  );
}
