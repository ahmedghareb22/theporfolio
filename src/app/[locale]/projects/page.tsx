import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { getProjects } from '@/lib/data';
import { buildPageMetadata } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: resolvedLocale, namespace: 'meta' });

  return buildPageMetadata({
    locale: resolvedLocale,
    path: '/projects',
    title: t('projectsTitle'),
    description: t('projectsDescription'),
  });
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolvedLocale);

  const [t, projects] = await Promise.all([
    getTranslations('projects'),
    getProjects(),
  ]);

  const DirectionalArrow =
    resolvedLocale === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="section-space pt-[calc(var(--header-height)+var(--section-py))]">
      <div className="container-shell">
        <h1 className="type-h1 text-[var(--text-primary)]">{t('heading')}</h1>
        <p className="type-body-lg mt-4 max-w-2xl text-[var(--text-secondary)]">
          {t('subheading')}
        </p>

        <ul className="mt-12 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {projects.map((project) => (
            <li key={project.id} className="py-6">
              <Link
                href={`/projects/${project.slug}`}
                className="group flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    {project.year} · {project.client[resolvedLocale]}
                  </p>
                  <h2 className="type-h3 mt-1.5 text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]">
                    {project.title[resolvedLocale]}
                  </h2>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-[var(--accent-text)]">
                  <span>{t('viewProject')}</span>
                  <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
