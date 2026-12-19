import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { SectionPlaceholder } from './SectionPlaceholder';

export async function ContactSection() {
  const t = await getTranslations('home.sections.contact');

  return (
    <SectionPlaceholder
      id={SECTION_IDS.CONTACT}
      index={t('index')}
      heading={t('heading')}
      hasBottomBorder={false}
    />
  );
}
