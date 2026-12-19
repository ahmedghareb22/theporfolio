import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { SectionPlaceholder } from './SectionPlaceholder';

export async function ServicesSection() {
  const t = await getTranslations('home.sections.services');

  return (
    <SectionPlaceholder
      id={SECTION_IDS.SERVICES}
      index={t('index')}
      heading={t('heading')}
    />
  );
}
