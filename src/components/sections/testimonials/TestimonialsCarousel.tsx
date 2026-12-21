'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';
import { TESTIMONIALS_CONFIG } from './testimonials.config';
import { TestimonialSlide } from './TestimonialSlide';
import type { Locale, Testimonial } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface TestimonialsCarouselLabels {
  carouselLabel: string;
  prevSlide: string;
  nextSlide: string;
  slideTemplate: string;
  goToSlideTemplate: string;
  ratingAriaTemplate: string;
}

interface TestimonialsCarouselProps {
  items: Testimonial[];
  locale: Locale;
  labels: TestimonialsCarouselLabels;
}

export function TestimonialsCarousel({
  items,
  locale,
  labels,
}: TestimonialsCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pointerStartX = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const isRtl = locale === 'ar';
  const count = items.length;
  const digitFormatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const goTo = useCallback(
    (next: number) => {
      if (count <= 0) return;
      setActiveIndex(((next % count) + count) % count);
    },
    [count]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, y: TESTIMONIALS_CONFIG.reveal.yOffsetPx },
        {
          opacity: 1,
          y: 0,
          duration: TESTIMONIALS_CONFIG.reveal.durationS,
          ease: TESTIMONIALS_CONFIG.reveal.ease,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: TESTIMONIALS_CONFIG.reveal.scrollStart,
            once: true,
          },
        }
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || paused || count <= 1) return;
    const id = window.setInterval(goNext, TESTIMONIALS_CONFIG.autoplayIntervalMs);
    return () => window.clearInterval(id);
  }, [count, goNext, paused, prefersReducedMotion]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (isRtl) goPrev();
      else goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (isRtl) goNext();
      else goPrev();
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) < TESTIMONIALS_CONFIG.swipeThresholdPx) return;
    if (isRtl ? delta > 0 : delta < 0) goNext();
    else goPrev();
  };

  if (count === 0) return null;

  const safeIndex = activeIndex % count;
  const currentLabel = labels.slideTemplate
    .replace('{current}', digitFormatter.format(safeIndex + 1))
    .replace('{total}', digitFormatter.format(count));
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.carouselLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={(event) => {
        pointerStartX.current = event.clientX;
      }}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStartX.current = null;
      }}
      className="relative rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)] sm:p-10 lg:p-12"
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {currentLabel}
      </p>
      <Quote className="h-8 w-8 text-[var(--accent-text)] opacity-60" aria-hidden="true" />

      <div className="relative mt-6 grid touch-pan-y select-none">
        {items.map((item, index) => (
          <TestimonialSlide
            key={item.id}
            item={item}
            locale={locale}
            isActive={index === safeIndex}
            prefersReducedMotion={prefersReducedMotion}
            slideLabel={labels.slideTemplate
              .replace('{current}', digitFormatter.format(index + 1))
              .replace('{total}', digitFormatter.format(count))}
            ratingAria={labels.ratingAriaTemplate.replace(
              '{rating}',
              digitFormatter.format(item.rating ?? 0)
            )}
          />
        ))}
      </div>

      {count > 1 && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
              {currentLabel}
            </span>
            <div className="flex items-center gap-1.5">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={labels.goToSlideTemplate.replace(
                    '{index}',
                    digitFormatter.format(index + 1)
                  )}
                  aria-current={index === safeIndex ? 'true' : undefined}
                  onClick={() => goTo(index)}
                  className={cn(
                    'h-2 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]',
                    prefersReducedMotion && 'transition-none',
                    index === safeIndex
                      ? 'w-7 bg-[var(--accent)]'
                      : 'w-2 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]'
                  )}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label={labels.prevSlide}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
            >
              <PrevIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={labels.nextSlide}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
            >
              <NextIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
