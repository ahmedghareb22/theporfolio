import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ParticleStageLoader } from '@/components/landing';
import {
  AboutSection,
  ContactSection,
  ExperienceSection,
  Hero,
  NotesSection,
  ProjectsSection,
  ServicesSection,
  TestimonialsSection,
} from '@/components/sections';
import { getSiteSettings, getSkillLogos } from '@/lib/data';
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

  const [settings, skills] = await Promise.all([getSiteSettings(), getSkillLogos()]);

  return (
    <>
      <ParticleStageLoader
        locale={resolvedLocale}
        name={settings.fullName[resolvedLocale]}
        skills={skills}
      />
      <div data-landing-page="" className="relative z-10">
        <Hero locale={resolvedLocale} />
        <AboutSection locale={resolvedLocale} />
        <ProjectsSection locale={resolvedLocale} />
        <ExperienceSection locale={resolvedLocale} />
        <ServicesSection locale={resolvedLocale} />
        <TestimonialsSection locale={resolvedLocale} />
        <NotesSection locale={resolvedLocale} />
        <ContactSection locale={resolvedLocale} />
      </div>
    </>
  );
}
