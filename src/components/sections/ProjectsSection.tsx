import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { SectionPlaceholder } from './SectionPlaceholder';

export async function ProjectsSection() {
  const t = await getTranslations('home.sections.projects');

  return (
    <SectionPlaceholder
      id={SECTION_IDS.PROJECTS}
      index={t('index')}
      heading={t('heading')}
    />
  );
}
