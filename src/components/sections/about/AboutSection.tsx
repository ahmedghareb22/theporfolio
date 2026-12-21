import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getAbout } from '@/lib/data';
import { AnimatedCounter } from './AnimatedCounter';
import { WordReveal } from './WordReveal';
import type { Locale } from '@/types';

interface AboutSectionProps {
  locale: Locale;
}

export async function AboutSection({ locale }: AboutSectionProps) {
  const [t, about] = await Promise.all([
    getTranslations({ locale, namespace: 'about' }),
    getAbout(),
  ]);

  const stats = [
    {
      key: 'projects',
      value: about.stats.projectCount,
      label: t('stats.projects'),
      suffix: '+',
    },
    {
      key: 'technologies',
      value: about.stats.technologyCount,
      label: t('stats.technologies'),
      suffix: '+',
    },
    {
      key: 'experience',
      value: about.stats.totalExperienceMonths,
      label: t('stats.experienceMonths'),
      suffix: ` ${t('stats.monthsSuffix')}`,
    },
  ];

  return (
    <section
      id={SECTION_IDS.ABOUT}
      data-landing-section=""
      aria-labelledby="about-section-heading"
      className="section-space relative border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] lg:min-h-[92svh]"
    >
      <div className="container-shell">
        <p className="mb-8 text-xs font-semibold tracking-widest text-[var(--accent-text)] uppercase">
          {t('eyebrow')}
        </p>

        {/* Start column text leaves the end side open for the 3D particle bust on desktop */}
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="stage-scrim relative rounded-2xl p-1 lg:col-span-7 lg:pe-8">
            <WordReveal
              id="about-section-heading"
              text={about.headline[locale]}
              locale={locale}
            />

            <div className="mt-8 max-w-2xl space-y-5 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph[locale]}</p>
              ))}
            </div>

            {about.currentlyFocus && (
              <div className="mt-8 border-s-2 border-[var(--accent)] ps-4">
                <p className="text-xs font-semibold tracking-wide text-[var(--text-muted)] uppercase">
                  {t('currentlyFocusLabel')}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
                  {about.currentlyFocus[locale]}
                </p>
              </div>
            )}
          </div>
          {/* Reserved visual space for the particle bust on the end side */}
          <div aria-hidden="true" className="hidden lg:col-span-5 lg:block lg:min-h-[420px]" />
        </div>

        {/* Derived stats row */}
        <div className="stage-scrim mt-16 grid grid-cols-3 gap-4 rounded-2xl p-1 sm:mt-20 sm:gap-10">
          {stats.map((stat) => (
            <AnimatedCounter
              key={stat.key}
              value={stat.value}
              label={stat.label}
              locale={locale}
              suffix={stat.suffix}
            />
          ))}
        </div>

        {/* Extra skills ("Also use") chips */}
        {about.extraSkills.length > 0 && (
          <div className="mt-12 flex flex-col gap-4 border-t border-[var(--border-hairline)] pt-8 sm:flex-row sm:items-center sm:gap-8">
            <h3 className="shrink-0 text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">
              {t('alsoUseHeading')}
            </h3>
            <ul className="flex flex-wrap gap-2.5">
              {about.extraSkills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] sm:text-sm"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
