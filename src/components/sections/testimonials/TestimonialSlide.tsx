import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Locale, Testimonial } from '@/types';

interface TestimonialSlideProps {
  item: Testimonial;
  locale: Locale;
  isActive: boolean;
  prefersReducedMotion: boolean;
  slideLabel: string;
  ratingAria: string;
}

export function TestimonialSlide({
  item,
  locale,
  isActive,
  prefersReducedMotion,
  slideLabel,
  ratingAria,
}: TestimonialSlideProps) {
  const isRtl = locale === 'ar';

  return (
    <figure
      role="group"
      aria-roledescription="slide"
      aria-label={slideLabel}
      aria-hidden={!isActive}
      className={cn(
        'col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out',
        prefersReducedMotion && 'transition-none',
        isActive
          ? 'translate-x-0 opacity-100'
          : 'pointer-events-none translate-x-4 opacity-0 rtl:-translate-x-4'
      )}
    >
      {item.rating !== undefined && (
        <div
          className="mb-4 flex items-center gap-1 text-[var(--accent-text)]"
          role="img"
          aria-label={ratingAria}
        >
          {Array.from({ length: 5 }, (_, starIdx) => (
            <Star
              key={starIdx}
              aria-hidden="true"
              className={cn(
                'h-4 w-4',
                starIdx < (item.rating ?? 0)
                  ? 'fill-current'
                  : 'text-[var(--border-strong)]'
              )}
            />
          ))}
        </div>
      )}

      <blockquote
        className={cn(
          'max-w-3xl font-[family-name:var(--font-active-display)] font-medium text-[var(--text-primary)]',
          isRtl
            ? 'text-xl leading-[1.6] sm:text-2xl lg:text-3xl'
            : 'text-xl leading-[1.4] tracking-[-0.015em] sm:text-2xl lg:text-3xl'
        )}
      >
        {item.message[locale]}
      </blockquote>

      <figcaption className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-[var(--text-primary)]">{item.name}</span>
        <span aria-hidden="true" className="text-[var(--border-strong)]">
          /
        </span>
        <span className="text-[var(--text-secondary)]">{item.role[locale]}</span>
        {item.company && (
          <>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              ·
            </span>
            <span className="text-[var(--text-muted)]">{item.company}</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
