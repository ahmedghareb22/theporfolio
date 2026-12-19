import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { SectionPlaceholder } from './SectionPlaceholder';

export async function ExperienceSection() {
  const t = await getTranslations('home.sections.experience');

  return (
    <SectionPlaceholder
      id={SECTION_IDS.EXPERIENCE}
      index={t('index')}
      heading={t('heading')}
    />
  );
}
