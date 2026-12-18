import { getTranslations } from 'next-intl/server';

export async function HeroSection() {
  const t = await getTranslations('home');

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="section-space border-b border-[var(--border-hairline)] pt-[calc(var(--header-height)+var(--section-py))]"
    >
      <div className="container-shell">
        <p className="text-xs font-medium text-[var(--accent-text)] tabular-nums">
          {t('sections.hero.index')} · {t('phaseBadge')}
        </p>
        <h1 id="hero-heading" className="type-hero mt-4 text-[var(--text-primary)]">
          {t('sections.hero.heading')}
        </h1>
      </div>
    </section>
  );
}
