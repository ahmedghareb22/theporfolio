import { getTranslations } from 'next-intl/server';

export async function ExperienceSection() {
  const t = await getTranslations('home.sections.experience');

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="section-space border-b border-[var(--border-hairline)]"
    >
      <div className="container-shell">
        <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
          {t('index')}
        </p>
        <h2
          id="experience-heading"
          className="type-h2 mt-3 text-[var(--text-primary)]"
        >
          {t('heading')}
        </h2>
      </div>
    </section>
  );
}
