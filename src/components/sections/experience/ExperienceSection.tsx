import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getExperience } from '@/lib/data';
import { ExperienceTimeline } from './ExperienceTimeline';
import type { Locale } from '@/types';

interface ExperienceSectionProps {
  locale: Locale;
}

export async function ExperienceSection({ locale }: ExperienceSectionProps) {
  const [t, items] = await Promise.all([
    getTranslations({ locale, namespace: 'experience' }),
    getExperience(),
  ]);

  const counterTemplate = t.raw('counterLabel');

  return (
    <section
      id={SECTION_IDS.EXPERIENCE}
      data-landing-section=""
      aria-labelledby="experience-section-heading"
      className="section-space relative border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="container-shell stage-scrim rounded-2xl">
        <ExperienceTimeline
          items={items}
          locale={locale}
          eyebrow={t('eyebrow')}
          heading={t('heading')}
          counterTemplate={typeof counterTemplate === 'string' ? counterTemplate : '{current} / {total}'}
          labels={{
            present: t('present'),
            highlightsLabel: t('highlightsLabel'),
            visitLink: t('visitLink'),
            kinds: {
              internship: t('kinds.internship'),
              freelance: t('kinds.freelance'),
              personal: t('kinds.personal'),
              job: t('kinds.job'),
            },
          }}
        />
      </div>
    </section>
  );
}
