import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ParticleStageLoader } from '@/components/landing';
import {
  AboutSection,
  ContactSection,
  ExperienceSection,
  FeaturedProjectsSection,
  Hero,
  NotesSection,
  ServicesSection,
  TestimonialsSection,
} from '@/components/sections';
import { getAbout, getFeaturedProjects, getSiteSettings, getSkillLogos } from '@/lib/data';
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
    path: '',
    title: t('homeTitle'),
    description: t('homeDescription'),
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = resolveLocale(locale);
  setRequestLocale(resolvedLocale);

  const [settings, skills, about, featuredProjects] = await Promise.all([
    getSiteSettings(),
    getSkillLogos(),
    getAbout(),
    getFeaturedProjects(),
  ]);
  const featuredIcons = featuredProjects.map((project) => project.particleIcon ?? 'generic');

  return (
    <>
      {about.portrait.kind === 'points' ? (
        <link
          rel="preload"
          href={about.portrait.src}
          as="fetch"
          crossOrigin="anonymous"
        />
      ) : null}
      <ParticleStageLoader
        locale={resolvedLocale}
        name={settings.fullName[resolvedLocale]}
        skills={skills}
        portrait={about.portrait}
        featuredIcons={featuredIcons}
      />
      <div data-landing-page="" className="relative z-10">
        <Hero locale={resolvedLocale} />
        <AboutSection locale={resolvedLocale} />
        <FeaturedProjectsSection locale={resolvedLocale} />
        <ExperienceSection locale={resolvedLocale} />
        <ServicesSection locale={resolvedLocale} />
        <TestimonialsSection locale={resolvedLocale} />
        <NotesSection locale={resolvedLocale} />
        <ContactSection locale={resolvedLocale} />
      </div>
    </>
  );
}
