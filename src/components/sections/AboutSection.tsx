import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { SectionPlaceholder } from './SectionPlaceholder';

export async function AboutSection() {
  const t = await getTranslations('home.sections.about');

  return (
    <SectionPlaceholder
      id={SECTION_IDS.ABOUT}
      index={t('index')}
      heading={t('heading')}
    />
  );
}
