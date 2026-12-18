import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getSiteSettings } from '@/lib/data';
import type { Locale } from '@/types';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations();
  const settings = await getSiteSettings();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="container-shell py-14">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-block font-[family-name:var(--font-active-display)] text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              {settings.brandName[locale]}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {t('site.tagline')}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
              {t('footer.quickLinks')}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                >
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                >
                  {t('nav.projects')}
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                >
                  {t('nav.blog')}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                >
                  {t('nav.admin')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Links Placeholders */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
              {t('footer.social')}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              <li>
                <a
                  href={settings.socialLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('footer.github')}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border-hairline)] px-3.5 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>{t('footer.github')}</span>
                </a>
              </li>
              <li>
                <a
                  href={settings.socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('footer.linkedin')}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border-hairline)] px-3.5 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  <span>{t('footer.linkedin')}</span>
                </a>
              </li>
              <li>
                <a
                  href={settings.socialLinks.x}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('footer.x')}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border-hairline)] px-3.5 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span>{t('footer.x')}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  aria-label={t('footer.email')}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border-hairline)] px-3.5 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{t('footer.email')}</span>
                </a>
              </li>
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
