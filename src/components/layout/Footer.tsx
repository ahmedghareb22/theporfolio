import { getTranslations } from 'next-intl/server';
import { SocialIcon } from '@/components/sections/contact/SocialIcon';
import { Link } from '@/i18n/navigation';
import { ROUTES, SECTION_IDS } from '@/lib/constants';
import { isSafeHttpsUrl } from '@/lib/sanitize';
import { BackToTopButton } from './footer/BackToTopButton';
import { FooterWordmark } from './footer/FooterWordmark';
import type { Locale, SiteSettings } from '@/types';

interface FooterProps {
  locale: Locale;
  settings: SiteSettings;
}

export async function Footer({ locale, settings }: FooterProps) {
  const t = await getTranslations({ locale });
  const currentYear = new Date().getFullYear();
  const isRtl = locale === 'ar';

  const quickLinks = [
    { href: `${ROUTES.HOME}#${SECTION_IDS.ABOUT}`, label: t('nav.about') },
    { href: `${ROUTES.HOME}#${SECTION_IDS.PROJECTS}`, label: t('nav.projects') },
    { href: `${ROUTES.HOME}#${SECTION_IDS.EXPERIENCE}`, label: t('nav.experience') },
    { href: `${ROUTES.HOME}#${SECTION_IDS.SERVICES}`, label: t('nav.services') },
    { href: `${ROUTES.HOME}#${SECTION_IDS.TESTIMONIALS}`, label: t('nav.testimonials') },
    { href: `${ROUTES.HOME}#${SECTION_IDS.NOTES}`, label: t('nav.notes') },
    { href: ROUTES.BLOG, label: t('nav.blog') },
    { href: `${ROUTES.HOME}#${SECTION_IDS.CONTACT}`, label: t('nav.contact') },
  ];

  const socialLinks = settings.socials.filter((item) => isSafeHttpsUrl(item.url));

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="container-shell pt-14 pb-10 sm:pt-20 sm:pb-12">
        <FooterWordmark name={settings.fullName[locale]} isRtl={isRtl} />

        <div className="mt-10 grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <h2 className="text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">
              {t('footer.quickLinks')}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">
              {t('footer.social')}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {socialLinks.map((item) => (
                <li key={item.url}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    <SocialIcon icon={item.icon} className="h-4 w-4" />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-start gap-4 md:col-span-3 md:items-end">
            <BackToTopButton
              label={t('footer.backToTop')}
              ariaLabel={t('footer.backToTopAria')}
            />
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>{t('footer.copyright', { year: currentYear })}</p>
          <p>{t('footer.builtWith')}</p>
        </div>
      </div>
    </footer>
  );
}
