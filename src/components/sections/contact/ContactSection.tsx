import { Download } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getSiteSettings } from '@/lib/data';
import { isSafeHttpsUrl } from '@/lib/sanitize';
import { ContactForm } from './ContactForm';
import { CopyEmailButton } from './CopyEmailButton';
import { SocialIcon } from './SocialIcon';
import type { Locale } from '@/types';

interface ContactSectionProps {
  locale: Locale;
}

export async function ContactSection({ locale }: ContactSectionProps) {
  const [t, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'contact' }),
    getSiteSettings(),
  ]);

  const rawTemplate = (key: string, fallback: string): string => {
    const value = t.raw(key);
    return typeof value === 'string' ? value : fallback;
  };

  const safeSocials = settings.socials.filter((item) => isSafeHttpsUrl(item.url));
  const safeCvUrl =
    settings.cvUrl && isSafeHttpsUrl(settings.cvUrl) ? settings.cvUrl : null;

  return (
    <section
      id={SECTION_IDS.CONTACT}
      data-landing-section=""
      aria-labelledby="contact-section-heading"
      className="section-space relative border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="container-shell stage-scrim rounded-2xl">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Start column: headline, availability, email + copy, socials, optional CV */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-widest text-[var(--accent-text)] uppercase">
              {t('eyebrow')}
            </p>
            <h2
              id="contact-section-heading"
              className="type-hero mt-4 text-[var(--text-primary)]"
            >
              {t('heading')}
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--text-secondary)]">
              {t('intro')}
            </p>

            {/* Availability badge */}
            <div className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] sm:text-sm">
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                {settings.availability.isAvailable && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                )}
                <span
                  className={
                    settings.availability.isAvailable
                      ? 'relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500'
                      : 'relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--text-muted)]'
                  }
                />
              </span>
              <span>{settings.availability.label[locale]}</span>
            </div>

            {/* Direct email + copy button */}
            <div className="mt-8 border-t border-[var(--border-hairline)] pt-6">
              <p className="text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">
                {t('emailLabel')}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="font-[family-name:var(--font-active-display)] text-lg font-semibold text-[var(--text-primary)] underline-offset-4 transition-colors hover:text-[var(--accent-text)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)] sm:text-xl"
                >
                  {settings.contactEmail}
                </a>
                <CopyEmailButton
                  email={settings.contactEmail}
                  copyLabel={t('copyEmail')}
                  copiedLabel={t('emailCopied')}
                  failedLabel={t('copyFailed')}
                />
              </div>
            </div>

            {/* Social links */}
            {safeSocials.length > 0 && (
              <div className="mt-8 border-t border-[var(--border-hairline)] pt-6">
                <h3 className="text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">
                  {t('socialsLabel')}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2.5">
                  {safeSocials.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                      >
                        <SocialIcon icon={social.icon} className="h-4 w-4" />
                        <span>{social.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Optional CV button (hidden when cvUrl is missing) */}
            {safeCvUrl && (
              <div className="mt-8">
                <a
                  href={safeCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{t('downloadCv')}</span>
                </a>
              </div>
            )}
          </div>

          {/* End column: contact form */}
          <div className="lg:col-span-7">
            <ContactForm
              locale={locale}
              labels={{
                nameLabel: t('form.nameLabel'),
                emailLabel: t('form.emailLabel'),
                subjectLabel: t('form.subjectLabel'),
                messageLabel: t('form.messageLabel'),
                charCount: rawTemplate('form.charCount', '{count} / {max}'),
                submit: t('form.submit'),
                submitting: t('form.submitting'),
                success: t('form.success'),
                errorGeneric: t('form.errorGeneric'),
                rateLimited: t('form.rateLimited'),
                errors: {
                  nameRequired: t('form.errors.nameRequired'),
                  emailInvalid: t('form.errors.emailInvalid'),
                  subjectMax: t('form.errors.subjectMax'),
                  messageLength: t('form.errors.messageLength'),
                },
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
