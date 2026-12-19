import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { ROUTES } from '@/lib/constants';
import { getProjectBySlug, getProjects } from '@/lib/data';
import { resolveLocale } from '@/lib/locale';
import { buildPageMetadata } from '@/lib/site';
import type { Metadata } from 'next';

export async function generateStaticParams() {
  const projects = await getProjects();
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({
      locale,
      slug: project.slug,
    }))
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

  if (!project) {
    return {};
  }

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

  const [t, project] = await Promise.all([
    getTranslations('projects'),
    getProjectBySlug(slug),
  ]);

  if (!project) {
    notFound();
  }

  const BackArrow = resolvedLocale === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <article className="section-space pt-[calc(var(--header-height)+var(--section-py))]">
      <div className="container-shell">
        <Link
          href={ROUTES.PROJECTS}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
        >
          <BackArrow className="h-4 w-4" aria-hidden="true" />
          <span>{t('backToProjects')}</span>
        </Link>

        <h1 className="type-h1 mt-8 text-[var(--text-primary)]">
          {project.title[resolvedLocale]}
        </h1>
        <p className="type-body-lg mt-4 max-w-2xl text-[var(--text-secondary)]">
          {project.summary[resolvedLocale]}
        </p>

        <dl className="mt-10 grid gap-6 border-y border-[var(--border-hairline)] py-6 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-[var(--text-muted)]">{t('roleLabel')}</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
              {project.role[resolvedLocale]}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">{t('clientLabel')}</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
              {project.client[resolvedLocale]}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">{t('yearLabel')}</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--text-primary)] tabular-nums">
              {project.year}
            </dd>
          </div>
        </dl>

        <div className="mt-10 max-w-2xl space-y-4 text-base leading-relaxed text-[var(--text-secondary)]">
          <p>{project.description[resolvedLocale]}</p>
          <p className="text-sm text-[var(--accent-text)]">
            {t('metricsLabel')}: {project.metrics[resolvedLocale]}
          </p>
        </div>
      </div>
    </article>
  );
}
