'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';
import { EXPERIENCE_CONFIG } from './experience.config';
import { TimelineItem, type TimelineItemLabels } from './TimelineItem';
import type { Experience, Locale } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceTimelineProps {
  items: Experience[];
  locale: Locale;
  eyebrow: string;
  heading: string;
  counterTemplate: string;
  labels: TimelineItemLabels;
}

export function ExperienceTimeline({
  items,
  locale,
  eyebrow,
  heading,
  counterTemplate,
  labels,
}: ExperienceTimelineProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const digitFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }),
    [locale]
  );

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const listEl = listRef.current;
    const progressLineEl = progressLineRef.current;
    if (!sectionEl || !listEl || !progressLineEl || items.length === 0) return;

    const ctx = gsap.context(() => {
      const itemNodes = listEl.querySelectorAll<HTMLElement>('[data-timeline-item]');

      if (prefersReducedMotion) {
        gsap.set(progressLineEl, { scaleY: 1 });
        gsap.set(itemNodes, { opacity: 1, y: 0 });
        return;
      }

      // Progressive vertical rail draw tied to scroll
      gsap.fromTo(
        progressLineEl,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: listEl,
            start: EXPERIENCE_CONFIG.line.scrollStart,
            end: EXPERIENCE_CONFIG.line.scrollEnd,
            scrub: EXPERIENCE_CONFIG.line.scrubSmoothS,
          },
        }
      );

      // One-shot staggered entrance for timeline blocks
      gsap.fromTo(
        itemNodes,
        { opacity: 0, y: EXPERIENCE_CONFIG.reveal.yOffsetPx },
        {
          opacity: 1,
          y: 0,
          duration: EXPERIENCE_CONFIG.reveal.durationS,
          stagger: EXPERIENCE_CONFIG.reveal.staggerS,
          ease: EXPERIENCE_CONFIG.reveal.ease,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: listEl,
            start: EXPERIENCE_CONFIG.reveal.scrollStart,
            once: true,
          },
        }
      );

      // Active item tracking
      itemNodes.forEach((node, index) => {
        ScrollTrigger.create({
          trigger: node,
          start: EXPERIENCE_CONFIG.active.triggerStart,
          end: EXPERIENCE_CONFIG.active.triggerEnd,
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });
      });
    }, sectionEl);

    return () => {
      ctx.revert();
    };
  }, [items.length, prefersReducedMotion]);

  const safeActive = Math.min(activeIndex, Math.max(0, items.length - 1));
  const currentFormatted = digitFormatter.format(safeActive + 1);
  const totalFormatted = digitFormatter.format(items.length);
  const counterAriaLabel = counterTemplate
    .replace('{current}', currentFormatted)
    .replace('{total}', totalFormatted);

  return (
    <div ref={sectionRef} className="grid gap-12 lg:grid-cols-12 lg:gap-12">
      {/* Start column: sticky on desktop, stacked on mobile */}
      <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
        <p className="text-xs font-semibold tracking-widest text-[var(--accent-text)] uppercase">
          {eyebrow}
        </p>
        <h2
          id="experience-section-heading"
          className="type-h1 mt-3 text-[var(--text-primary)]"
        >
          {heading}
        </h2>

        {items.length > 0 && (
          <div className="mt-6 flex items-baseline gap-1 font-[family-name:var(--font-active-display)] tabular-nums">
            <span className="sr-only">{counterAriaLabel}</span>
            <span
              aria-hidden="true"
              className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl"
            >
              {currentFormatted}
            </span>
            <span aria-hidden="true" className="text-lg text-[var(--text-muted)]">
              / {totalFormatted}
            </span>
          </div>
        )}
      </div>

      {/* End column: progressive vertical timeline */}
      <div className="relative lg:col-span-8">
        {/* Background rail */}
        <div
          aria-hidden="true"
          className="absolute inset-y-2 start-[7px] w-px bg-[var(--border-hairline)]"
        />
        {/* Scroll-drawn progress rail */}
        <div
          ref={progressLineRef}
          aria-hidden="true"
          className={cn(
            'absolute inset-y-2 start-[7px] w-px origin-top bg-[var(--accent)] will-change-transform',
            prefersReducedMotion ? 'scale-y-100' : 'scale-y-0'
          )}
        />

        <ol ref={listRef} className="relative">
          {items.map((item, index) => (
            <TimelineItem
              key={item.id}
              item={item}
              locale={locale}
              isActive={index === safeActive}
              prefersReducedMotion={prefersReducedMotion}
              labels={labels}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}
