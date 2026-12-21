import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getProjects } from '@/lib/data';
import { ProjectsList } from './ProjectsList';
import type { Locale } from '@/types';

interface ProjectsSectionProps {
  locale: Locale;
}

export async function ProjectsSection({ locale }: ProjectsSectionProps) {
  const [t, projects] = await Promise.all([
    getTranslations({ locale, namespace: 'projects' }),
    getProjects(),
  ]);

  const countLabel = String(projects.length).padStart(2, '0');

  return (
    <section
      id={SECTION_IDS.PROJECTS}
      data-landing-section=""
      aria-labelledby="projects-section-heading"
      className="section-space relative bg-[var(--bg-canvas)]"
    >
      <div className="container-shell stage-scrim rounded-2xl">
        <div className="mb-12 flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h2
              id="projects-section-heading"
              className="type-h1 text-[var(--text-primary)]"
            >
              {t('selectedWork')}
            </h2>
            <span className="font-[family-name:var(--font-active-display)] text-lg font-semibold text-[var(--accent-text)] tabular-nums sm:text-xl">
              ({countLabel})
            </span>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            {t('homeIntro')}
          </p>
        </div>

        <ProjectsList
          projects={projects}
          locale={locale}
          viewLabel={t('viewProject')}
          allProjectsLabel={t('allProjects')}
          showAllLink
        />
      </div>
    </section>
  );
}
