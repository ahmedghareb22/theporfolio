import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { SectionPlaceholder } from './SectionPlaceholder';

export async function SkillsSection() {
  const t = await getTranslations('home.sections.skills');

  return (
    <SectionPlaceholder
      id={SECTION_IDS.SKILLS}
      index={t('index')}
      heading={t('heading')}
    />
  );
}
