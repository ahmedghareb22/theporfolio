import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getFeaturedProjects } from '@/lib/data';
import { FEATURED_CONFIG } from './featured.config';
import { FeaturedProjectsGrid } from './FeaturedProjectsGrid';
import type { Locale } from '@/types';

interface FeaturedProjectsSectionProps {
  locale: Locale;
}

/**
 * Landing-page Featured Projects section (#projects) with transparent background
 * so the persistent WebGL particle stage draws 4 anchored card frames + icons behind it.
 * Pinning happens on the inner block so this section expands to include the pin spacer.
 */
export async function FeaturedProjectsSection({ locale }: FeaturedProjectsSectionProps) {
  const [t, projects] = await Promise.all([
    getTranslations({ locale, namespace: 'projects' }),
    getFeaturedProjects(FEATURED_CONFIG.maxCards),
  ]);

  const countLabel = String(projects.length).padStart(2, '0');
  const cardAriaLabels = projects.map((project) =>
    t('cardAriaLabel', {
      title: project.title[locale],
      category: project.category[locale],
      year: String(project.year),
    })
  );

  return (
    <section
      id={SECTION_IDS.PROJECTS}
      data-landing-section=""
      aria-labelledby="featured-projects-heading"
      className="section-space relative bg-[var(--bg-canvas)]"
    >
      <FeaturedProjectsGrid
        projects={projects}
        locale={locale}
        heading={t('featuredHeading')}
        countLabel={countLabel}
        intro={t('featuredIntro')}
        allProjectsLabel={t('allProjects')}
        cardAriaLabels={cardAriaLabels}
      />
    </section>
  );
}
