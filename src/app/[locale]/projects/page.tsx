import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ProjectsList } from '@/components/sections/projects';
import { ROUTES } from '@/lib/constants';
import { getProjects } from '@/lib/data';
import { resolveLocale } from '@/lib/locale';
import { buildPageMetadata } from '@/lib/site';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = resolveLocale(locale);
  const t = await getTranslations({ locale: resolvedLocale, namespace: 'meta' });

  return buildPageMetadata({
    locale: resolvedLocale,
    path: ROUTES.PROJECTS,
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
  const resolvedLocale = resolveLocale(locale);
  setRequestLocale(resolvedLocale);

  const [t, projects] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: 'projects' }),
    getProjects(),
  ]);

  const countLabel = String(projects.length).padStart(2, '0');

  return (
    <section className="section-space pt-[calc(var(--header-height)+var(--section-py))]">
      <div className="container-shell">
        <div className="mb-14">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="type-hero text-[var(--text-primary)]">{t('heading')}</h1>
            <span className="font-[family-name:var(--font-active-display)] text-xl font-semibold text-[var(--accent-text)] tabular-nums sm:text-2xl">
              ({countLabel})
            </span>
          </div>
          <p className="type-body-lg mt-5 max-w-2xl text-[var(--text-secondary)]">
            {t('subheading')}
          </p>
        </div>

        <ProjectsList
          projects={projects}
          locale={resolvedLocale}
          viewLabel={t('viewProject')}
        />
      </div>
    </section>
  );
}
