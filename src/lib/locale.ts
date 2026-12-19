import { hasLocale } from 'next-intl';
import { routing, type AppLocale } from '@/i18n/routing';

export function resolveLocale(locale: string | undefined): AppLocale {
  return hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
}
