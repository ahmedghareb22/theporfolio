import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/lib/constants';

export default function LocaleNotFound() {
  const t = useTranslations('notFound');

  return (
    <section className="section-space pt-[calc(var(--header-height)+var(--section-py))]">
      <div className="container-shell flex min-h-[55dvh] flex-col items-start justify-center">
        <p className="text-sm font-semibold text-[var(--accent-text)] tabular-nums">
          {t('code')}
        </p>
        <h1 className="type-h1 mt-3 text-[var(--text-primary)]">{t('heading')}</h1>
        <p className="mt-4 max-w-md text-base text-[var(--text-secondary)]">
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
