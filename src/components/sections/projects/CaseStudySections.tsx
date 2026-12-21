import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { ProjectVisual } from '@/components/ui/ProjectVisual';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { ProjectGalleryReveal } from './ProjectCaseStudyMotion';
import type { Locale, Project } from '@/types';

interface CaseStudyCopy {
  overviewHeading: string;
  problemHeading: string;
  solutionHeading: string;
  featuresHeading: string;
  galleryHeading: string;
  nextProjectLabel: string;
}

interface CaseStudySectionsProps {
  project: Project;
  nextProject: Project | null;
  locale: Locale;
  copy: CaseStudyCopy;
}

export function CaseStudySections({
  project,
  nextProject,
  locale,
  copy,
}: CaseStudySectionsProps) {
  const isRtl = locale === 'ar';
  const NextArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <>
      <div className="mt-16 grid gap-14 lg:mt-24 lg:gap-20">
        <section className="grid gap-4 lg:grid-cols-12">
          <h2 className="type-h3 text-[var(--text-primary)] lg:col-span-4">
            {copy.overviewHeading}
          </h2>
          <p className="type-body-lg max-w-2xl text-[var(--text-secondary)] lg:col-span-8">
            {project.summary[locale]}
          </p>
        </section>

        <section className="grid gap-10 border-t border-[var(--border-hairline)] pt-14 md:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="type-h3 text-[var(--text-primary)]">
              {copy.problemHeading}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              {project.problem[locale]}
            </p>
          </div>
          <div>
            <h2 className="type-h3 text-[var(--text-primary)]">
              {copy.solutionHeading}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              {project.solution[locale]}
            </p>
          </div>
        </section>

        <section className="grid gap-6 border-t border-[var(--border-hairline)] pt-14 lg:grid-cols-12">
          <h2 className="type-h3 text-[var(--text-primary)] lg:col-span-4">
            {copy.featuresHeading}
          </h2>
          <ul className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8">
            {project.features[locale].map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-sm leading-relaxed text-[var(--text-primary)]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]"
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        {project.gallery.length > 0 && (
          <section className="border-t border-[var(--border-hairline)] pt-14">
            <h2 className="type-h3 text-[var(--text-primary)]">
              {copy.galleryHeading}
            </h2>
            <ProjectGalleryReveal className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {project.gallery.map((tile, idx) => (
                <div
                  key={tile.kind === 'placeholder' ? tile.seed : tile.src}
                  data-gallery-item=""
                  className={cn(
                    'overflow-hidden rounded-xl',
                    idx === 0 &&
                      project.gallery.length === 3 &&
                      'md:col-span-2 lg:col-span-1'
                  )}
                >
                  <ProjectVisual
                    image={tile}
                    title={project.title[locale]}
                    locale={locale}
                    className="aspect-[16/10] w-full"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 420px"
                    compact
                  />
                </div>
              ))}
            </ProjectGalleryReveal>
          </section>
        )}
      </div>

      {nextProject && nextProject.slug !== project.slug && (
        <nav
          aria-label={copy.nextProjectLabel}
          className="mt-20 border-t border-[var(--border-hairline)] pt-14 lg:mt-28"
        >
          <p className="text-xs font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
            {copy.nextProjectLabel}
          </p>
          <Link
            href={`${ROUTES.PROJECTS}/${nextProject.slug}`}
            className="group mt-4 flex items-center justify-between gap-6 py-4 focus-visible:rounded-lg"
          >
            <span
              className={cn(
                'font-[family-name:var(--font-active-display)] font-extrabold text-[var(--text-primary)] transition-all duration-300 group-hover:translate-x-2 group-hover:text-[var(--accent-text)] rtl:group-hover:-translate-x-2',
                isRtl
                  ? 'text-[clamp(2rem,6vw,4.75rem)] leading-[1.15] tracking-normal'
                  : 'text-[clamp(2.25rem,6.5vw,5.25rem)] leading-[0.95] tracking-[-0.035em]'
              )}
            >
              {nextProject.title[locale]}
            </span>
            <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-primary)] transition-all duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]">
              <NextArrow className="h-6 w-6" aria-hidden="true" />
            </span>
          </Link>
        </nav>
      )}
    </>
  );
}
