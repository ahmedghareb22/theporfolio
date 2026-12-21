import { getTranslations } from 'next-intl/server';
import { SECTION_IDS } from '@/lib/constants';
import { getTestimonials } from '@/lib/data';
import { TestimonialForm } from './TestimonialForm';
import { TestimonialsCarousel } from './TestimonialsCarousel';
import type { Locale } from '@/types';

interface TestimonialsSectionProps {
  locale: Locale;
}

export async function TestimonialsSection({ locale }: TestimonialsSectionProps) {
  const [t, testimonials] = await Promise.all([
    getTranslations({ locale, namespace: 'testimonials' }),
    getTestimonials(),
  ]);

  const rawTemplate = (key: string, fallback: string): string => {
    const value = t.raw(key);
    return typeof value === 'string' ? value : fallback;
  };

  return (
    <section
      id={SECTION_IDS.TESTIMONIALS}
      data-landing-section=""
      aria-labelledby="testimonials-section-heading"
      className="section-space relative border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="container-shell stage-scrim rounded-2xl">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[var(--accent-text)] uppercase">
              {t('eyebrow')}
            </p>
            <h2
              id="testimonials-section-heading"
              className="type-h1 mt-3 text-[var(--text-primary)]"
            >
              {t('heading')}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t('intro')}
          </p>
        </div>

        <TestimonialsCarousel
          items={testimonials}
          locale={locale}
          labels={{
            carouselLabel: t('carouselLabel'),
            prevSlide: t('prevSlide'),
            nextSlide: t('nextSlide'),
            slideTemplate: rawTemplate('slideLabel', '{current} of {total}'),
            goToSlideTemplate: rawTemplate('goToSlide', 'Go to slide {index}'),
            ratingAriaTemplate: rawTemplate('ratingAria', 'Rated {rating} out of 5'),
          }}
        />

        <TestimonialForm
          locale={locale}
          labels={{
            toggleOpen: t('formToggleOpen'),
            toggleClose: t('formToggleClose'),
            heading: t('form.heading'),
            description: t('form.description'),
            nameLabel: t('form.nameLabel'),
            roleLabel: t('form.roleLabel'),
            companyLabel: t('form.companyLabel'),
            messageLabel: t('form.messageLabel'),
            ratingLabel: t('form.ratingLabel'),
            ratingClear: t('form.ratingClear'),
            starOption: rawTemplate('form.starOption', '{count} out of 5 stars'),
            charCount: rawTemplate('form.charCount', '{count} / {max}'),
            submit: t('form.submit'),
            submitting: t('form.submitting'),
            success: t('form.success'),
            errorGeneric: t('form.errorGeneric'),
            rateLimited: t('form.rateLimited'),
            errors: {
              nameRequired: t('form.errors.nameRequired'),
              roleMax: t('form.errors.roleMax'),
              companyMax: t('form.errors.companyMax'),
              messageLength: t('form.errors.messageLength'),
              messageNoLinks: t('form.errors.messageNoLinks'),
            },
          }}
        />
      </div>
    </section>
  );
}
