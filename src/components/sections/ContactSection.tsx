import { getTranslations } from 'next-intl/server';

export async function ContactSection() {
  const t = await getTranslations('home.sections.contact');

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="section-space"
    >
      <div className="container-shell">
        <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
          {t('index')}
        </p>
        <h2
          id="contact-heading"
          className="type-h2 mt-3 text-[var(--text-primary)]"
        >
          {t('heading')}
        </h2>
      </div>
    </section>
  );
}
