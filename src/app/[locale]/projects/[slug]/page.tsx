import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CaseStudySections } from '@/components/sections/projects/CaseStudySections';
import {
  ProjectParallaxCover,
  RouteFocusHeading,
} from '@/components/sections/projects/ProjectCaseStudyMotion';
import { ProjectVisual } from '@/components/ui/ProjectVisual';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { ROUTES } from '@/lib/constants';
import { getProjectBySlug, getProjects } from '@/lib/data';
import { resolveLocale } from '@/lib/locale';
import { isSafeHttpsUrl, serializeJsonLd } from '@/lib/sanitize';
import { buildPageMetadata, getLocalizedUrl } from '@/lib/site';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';

export async function generateStaticParams() {
  const projects = await getProjects();
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale = resolveLocale(locale);
  const project = await getProjectBySlug(slug);
  if (!project) return {};

  return buildPageMetadata({
    locale: resolvedLocale,
    path: `${ROUTES.PROJECTS}/${project.slug}`,
    title: project.title[resolvedLocale],
    description: project.summary[resolvedLocale],
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedLocale = resolveLocale(locale);
  setRequestLocale(resolvedLocale);

  const [t, siteT, projects, project] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: 'projects' }),
    getTranslations({ locale: resolvedLocale, namespace: 'site' }),
    getProjects(),
    getProjectBySlug(slug),
  ]);

  if (!project) notFound();

  const isRtl = resolvedLocale === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const currentIndex = projects.findIndex((item) => item.slug === project.slug);
  const nextProject = projects[(currentIndex + 1) % projects.length] ?? null;

  const liveUrl =
    project.liveUrl && isSafeHttpsUrl(project.liveUrl) ? project.liveUrl : undefined;
  const repoUrl =
    project.repoUrl && isSafeHttpsUrl(project.repoUrl) ? project.repoUrl : undefined;

  const jsonLd = serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title[resolvedLocale],
    description: project.summary[resolvedLocale],
    url: getLocalizedUrl(resolvedLocale, `${ROUTES.PROJECTS}/${project.slug}`),
    inLanguage: resolvedLocale,
    genre: project.category[resolvedLocale],
    dateCreated: String(project.year),
    keywords: project.stack.join(', '),
    author: { '@type': 'Person', name: siteT('brandName') },
  });

  return (
    <article className="section-space pt-[calc(var(--header-height)+clamp(2.5rem,5vw,4rem))]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <div className="container-shell">
        <Link
          href={ROUTES.PROJECTS}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)] focus-visible:rounded-md"
        >
          <BackArrow className="h-4 w-4" aria-hidden="true" />
          <span>{t('backToProjects')}</span>
        </Link>

        <header className="mt-8 lg:mt-12">
          <p className="text-xs font-medium tracking-[0.16em] text-[var(--accent-text)] uppercase tabular-nums">
            {project.category[resolvedLocale]} · {project.year}
          </p>
          <RouteFocusHeading
            id="case-study-title"
            className={cn(
              'mt-4 font-[family-name:var(--font-active-display)] font-extrabold text-[var(--text-primary)] outline-none',
              isRtl
                ? 'text-[clamp(2.5rem,7.5vw,6rem)] leading-[1.15] tracking-normal'
                : 'text-[clamp(2.75rem,8vw,6.75rem)] leading-[0.94] tracking-[-0.04em]'
            )}
          >
            {project.title[resolvedLocale]}
          </RouteFocusHeading>
        </header>

        <div className="mt-10 grid gap-8 border-y border-[var(--border-hairline)] py-7 lg:grid-cols-12 lg:items-start">
          <dl className="grid gap-6 sm:grid-cols-3 lg:col-span-7">
            <div>
              <dt className="text-xs font-medium tracking-[0.1em] text-[var(--text-muted)] uppercase">
                {t('roleLabel')}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                {project.role[resolvedLocale]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-[0.1em] text-[var(--text-muted)] uppercase">
                {t('yearLabel')}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[var(--text-primary)] tabular-nums">
                {project.year}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-[0.1em] text-[var(--text-muted)] uppercase">
                {t('categoryLabel')}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                {project.category[resolvedLocale]}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end">
            <div className="lg:text-end">
              <p className="text-xs font-medium tracking-[0.1em] text-[var(--text-muted)] uppercase">
                {t('stackLabel')}
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5 lg:justify-end">
                {project.stack.map((tech) => (
                  <li
                    key={tech}
                    dir="ltr"
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            {(liveUrl || repoUrl) && (
              <div className="flex flex-wrap gap-3 lg:justify-end">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <span>{t('liveSite')}</span>
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                )}
                {repoUrl && (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    <span>{t('sourceCode')}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <ProjectParallaxCover className="mt-10 aspect-[16/9] w-full overflow-hidden rounded-xl lg:mt-14">
          <ProjectVisual
            image={project.cover}
            title={project.title[resolvedLocale]}
            locale={resolvedLocale}
            className="h-full w-full rounded-none border-0"
            sizes="(max-width: 1280px) 100vw, 1280px"
            priority
          />
        </ProjectParallaxCover>

        <CaseStudySections
          project={project}
          nextProject={nextProject}
          locale={resolvedLocale}
          copy={{
            overviewHeading: t('overviewHeading'),
            problemHeading: t('problemHeading'),
            solutionHeading: t('solutionHeading'),
            featuresHeading: t('featuresHeading'),
            galleryHeading: t('galleryHeading'),
            nextProjectLabel: t('nextProjectLabel'),
          }}
        />
      </div>
    </article>
  );
}
