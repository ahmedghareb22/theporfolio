import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  AboutSection,
  ContactSection,
  ExperienceSection,
  Hero,
  ProjectsSection,
  ServicesSection,
  SkillsSection,
  TestimonialsSection,
} from '@/components/sections';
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

  return (
    <>
      <Hero locale={resolvedLocale} />
      <AboutSection />
      <ProjectsSection />
      <SkillsSection />
      <ExperienceSection />
      <ServicesSection />
      <TestimonialsSection />
      <ContactSection />
    </>
  );
}
