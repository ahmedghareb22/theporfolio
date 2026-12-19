import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { SectionPlaceholder } from './SectionPlaceholder';

export async function TestimonialsSection() {
  const t = await getTranslations('home.sections.testimonials');

  return (
    <SectionPlaceholder
      id={SECTION_IDS.TESTIMONIALS}
      index={t('index')}
      heading={t('heading')}
    />
  );
}
