import { getTranslations } from 'next-intl/server';

export async function TestimonialsSection() {
  const t = await getTranslations('home.sections.testimonials');

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="section-space border-b border-[var(--border-hairline)]"
    >
      <div className="container-shell">
        <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
          {t('index')}
        </p>
        <h2
          id="testimonials-heading"
          className="type-h2 mt-3 text-[var(--text-primary)]"
        >
          {t('heading')}
        </h2>
      </div>
    </section>
  );
}
