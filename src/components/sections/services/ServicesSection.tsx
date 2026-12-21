import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getServices } from '@/lib/data';
import { ServicesAccordion } from './ServicesAccordion';
import type { Locale } from '@/types';

interface ServicesSectionProps {
  locale: Locale;
}

export async function ServicesSection({ locale }: ServicesSectionProps) {
  const [t, services] = await Promise.all([
    getTranslations({ locale, namespace: 'services' }),
    getServices(),
  ]);

  return (
    <section
      id={SECTION_IDS.SERVICES}
      data-landing-section=""
      aria-labelledby="services-section-heading"
      className="section-space relative border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="container-shell stage-scrim rounded-2xl">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[var(--accent-text)] uppercase">
              {t('eyebrow')}
            </p>
            <h2
              id="services-section-heading"
              className="type-h1 mt-3 text-[var(--text-primary)]"
            >
              {t('heading')}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t('intro')}
          </p>
        </div>

        <ServicesAccordion
          services={services}
          locale={locale}
          labels={{
            deliverables: t('deliverablesLabel'),
            stack: t('stackLabel'),
            startProject: t('startProject'),
          }}
        />
      </div>
    </section>
  );
}
