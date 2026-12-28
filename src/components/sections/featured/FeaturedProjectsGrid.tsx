'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { Link } from '@/i18n/navigation';
import { DebugCardsOverlay } from './DebugCardsOverlay';
import { FEATURED_CONFIG } from './featured.config';
import { FeaturedCard } from './FeaturedCard';
import { useFeaturedSequence } from './useFeaturedSequence';
import type { Locale, Project } from '@/types';

export interface FeaturedProjectsGridProps {
  projects: readonly Project[];
  locale: Locale;
  heading: string;
  countLabel: string;
  intro: string;
  allProjectsLabel: string;
  cardAriaLabels: readonly string[];
}

/**
 * Wraps heading + responsive grid (4-in-row >=1200px, 2x2 tablet, 1-col mobile) + CTA
 * inside the inner pinnable container so `<section id="projects">` naturally expands
 * to include the full ScrollTrigger pin spacer height.
 */
export function FeaturedProjectsGrid({
  projects,
  locale,
  heading,
  countLabel,
  intro,
  allProjectsLabel,
  cardAriaLabels,
}: FeaturedProjectsGridProps) {
  const prefersReducedMotion = useReducedMotion();
  const isRtl = locale === 'ar';
  const { pinContainerRef, gridRef, isLargeRow, completeCardInstantly } =
    useFeaturedSequence(projects.length, prefersReducedMotion, isRtl);
  const [mobileActiveIndex, setMobileActiveIndex] = useState<number | null>(null);
  const prevMobileActiveRef = useRef<number | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;
    if (!window.matchMedia(FEATURED_CONFIG.coarsePointerQuery).matches) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-featured-card]'));
    if (cards.length === 0) return;

    const ratios = new Map<number, number>();
    const emitActive = (index: number, active: boolean) => {
      window.dispatchEvent(
        new CustomEvent(FEATURED_CONFIG.anchorEventName, {
          detail: { selector: '[data-featured-card]', index, active },
        })
      );
    };

    const pickClosestToCenter = () => {
      const centerY = window.innerHeight * 0.5;
      let bestIdx: number | null = null;
      let bestDist = Infinity;

      for (const card of cards) {
        const idx = Number(card.dataset.cardIndex ?? -1);
        const ratio = ratios.get(idx) ?? 0;
        if (idx < 0 || ratio < 0.25) continue;
        const rect = card.getBoundingClientRect();
        const dist = Math.abs(rect.top + rect.height * 0.5 - centerY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      }

      if (bestIdx !== prevMobileActiveRef.current) {
        if (prevMobileActiveRef.current !== null) emitActive(prevMobileActiveRef.current, false);
        if (bestIdx !== null) emitActive(bestIdx, true);
        prevMobileActiveRef.current = bestIdx;
        setMobileActiveIndex(bestIdx);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const idx = Number((entry.target as HTMLElement).dataset.cardIndex ?? -1);
          if (idx >= 0) ratios.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        pickClosestToCenter();
      },
      {
        threshold: FEATURED_CONFIG.observerThresholds,
        rootMargin: FEATURED_CONFIG.observerRootMargin,
      }
    );

    for (const card of cards) observer.observe(card);

    return () => {
      observer.disconnect();
      if (prevMobileActiveRef.current !== null) {
        emitActive(prevMobileActiveRef.current, false);
        prevMobileActiveRef.current = null;
      }
    };
  }, [gridRef, prefersReducedMotion]);

  return (
    <div
      ref={pinContainerRef}
      data-featured-pin=""
      className={
        prefersReducedMotion
          ? 'mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 min-[1200px]:max-w-none min-[1200px]:px-0 min-[1200px]:py-5'
          : 'mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 min-[1200px]:flex min-[1200px]:h-[calc(100svh-var(--header-height))] min-[1200px]:max-w-none min-[1200px]:flex-col min-[1200px]:justify-center min-[1200px]:px-0 min-[1200px]:py-4'
      }
    >
      <div
        data-featured-header=""
        className="stage-scrim mb-8 flex flex-wrap items-baseline justify-between gap-4 rounded-2xl min-[1200px]:mx-auto min-[1200px]:mb-6 min-[1200px]:w-full min-[1200px]:max-w-[1440px] min-[1200px]:px-8"
      >
        <div className="flex flex-wrap items-baseline gap-3">
          <h2
            id="featured-projects-heading"
            className="type-h1 text-[var(--text-primary)]"
          >
            {heading}
          </h2>
          <span className="font-[family-name:var(--font-active-display)] text-lg font-semibold text-[var(--accent-text)] tabular-nums sm:text-xl">
            ({countLabel})
          </span>
          <span
            data-featured-progress=""
            aria-hidden="true"
            className="hidden items-center font-[family-name:var(--font-active-display)] text-xs font-medium tracking-[0.14em] text-[var(--text-secondary)] tabular-nums min-[1200px]:inline-flex"
          >
            01/{countLabel}
          </span>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          {intro}
        </p>
      </div>

      <div
        data-featured-viewport=""
        className={
          prefersReducedMotion
            ? ''
            : 'min-[1200px]:w-full min-[1200px]:overflow-x-clip'
        }
      >
        <div
          ref={gridRef}
          data-featured-track=""
          className={
            prefersReducedMotion
              ? 'grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10 min-[1200px]:mx-auto min-[1200px]:flex min-[1200px]:max-w-[1440px] min-[1200px]:flex-wrap min-[1200px]:justify-center min-[1200px]:gap-8 min-[1200px]:px-8'
              : 'grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10 min-[1200px]:flex min-[1200px]:w-max min-[1200px]:flex-row min-[1200px]:flex-nowrap min-[1200px]:items-center min-[1200px]:gap-8 min-[1200px]:px-[18vw] min-[1200px]:will-change-transform'
          }
        >
          {projects.map((project, index) => (
            <FeaturedCard
              key={project.id}
              project={project}
              index={index}
              locale={locale}
              isLargeRow={isLargeRow}
              ariaLabel={cardAriaLabels[index] ?? project.title[locale]}
              mobileActive={mobileActiveIndex === index}
              onKeyboardFocus={completeCardInstantly}
            />
          ))}
        </div>
      </div>

      <div
        data-featured-cta=""
        className="mt-8 flex justify-start min-[1200px]:mx-auto min-[1200px]:mt-6 min-[1200px]:max-w-[1440px] min-[1200px]:px-8"
      >
        <Link
          href="/projects"
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]/70 px-6 py-3 text-sm font-medium text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-text)]"
        >
          <span>{allProjectsLabel}</span>
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
          />
        </Link>
      </div>
      {process.env.NODE_ENV !== 'production' ? <DebugCardsOverlay /> : null}
    </div>
  );
}
