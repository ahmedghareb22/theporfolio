'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Link } from '@/i18n/navigation';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('error');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section-space pt-[calc(var(--header-height)+var(--section-py))]">
      <div className="container-shell flex min-h-[50dvh] flex-col items-start justify-center">
        <h1 className="type-h1 text-[var(--text-primary)]">{t('heading')}</h1>
        <p className="mt-4 max-w-lg text-base text-[var(--text-secondary)]">
          {t('description')}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center rounded-md bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            {t('retry')}
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            {t('backHome')}
          </Link>
        </div>
      </div>
    </section>
  );
}
