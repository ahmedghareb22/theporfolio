'use client';

import { Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';

export function LanguageSwitcher() {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('nav');

  const targetLocale: AppLocale = locale === 'en' ? 'ar' : 'en';

  const handleSwitch = () => {
    router.replace(pathname, { locale: targetLocale });
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={t('switchLanguage')}
      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold tracking-wide whitespace-nowrap text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--accent-text)]"
    >
      <Languages className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{t('languageShort')}</span>
    </button>
  );
}
