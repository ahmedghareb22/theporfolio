import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/lib/constants';
import { isSafeExternalUrl } from '@/lib/sanitize';
import type { Locale, SiteSettings } from '@/types';

interface FooterProps {
  locale: Locale;
  settings: SiteSettings;
}

export async function Footer({ locale, settings }: FooterProps) {
  const t = await getTranslations();
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { href: ROUTES.HOME, label: t('nav.home') },
    { href: ROUTES.PROJECTS, label: t('nav.projects') },
    { href: ROUTES.BLOG, label: t('nav.blog') },
  ];

  const socialLinks = [
    {
      href: settings.socialLinks.github,
      label: t('footer.github'),
      icon: Github,
      external: true,
    },
    {
      href: settings.socialLinks.linkedin,
      label: t('footer.linkedin'),
      icon: Linkedin,
      external: true,
    },
    {
      href: settings.socialLinks.x,
      label: t('footer.x'),
      icon: ArrowUpRight,
      external: true,
    },
    {
      href: `mailto:${settings.email}`,
      label: t('footer.email'),
      icon: Mail,
      external: false,
    },
  ].filter((item) => isSafeExternalUrl(item.href));

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="container-shell py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href={ROUTES.HOME}
              className="inline-block font-[family-name:var(--font-active-display)] text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              {settings.brandName[locale]}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {t('site.tagline')}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
              {t('footer.quickLinks')}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
              {t('footer.social')}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      aria-label={item.label}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border-hairline)] px-3.5 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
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
