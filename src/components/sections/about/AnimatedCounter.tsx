'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';
import { ABOUT_CONFIG } from './about.config';
import type { Locale } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedCounterProps {
  value: number;
  label: string;
  locale: Locale;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({
  value,
  label,
  locale,
  suffix = '',
  className,
}: AnimatedCounterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const displayRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const formatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const finalFormatted = `${formatter.format(value)}${suffix}`;

  useEffect(() => {
    const container = containerRef.current;
    const display = displayRef.current;
    if (!container || !display) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion || value <= 0) {
        display.textContent = finalFormatted;
        return;
      }

      const counterState = { current: 0 };
      display.textContent = `${formatter.format(0)}${suffix}`;

      gsap.to(counterState, {
        current: value,
        duration: ABOUT_CONFIG.counter.durationS,
        ease: ABOUT_CONFIG.counter.ease,
        snap: { current: 1 },
        scrollTrigger: {
          trigger: container,
          start: ABOUT_CONFIG.counter.scrollStart,
          once: true,
        },
        onUpdate: () => {
          display.textContent = `${formatter.format(Math.round(counterState.current))}${suffix}`;
        },
        onComplete: () => {
          display.textContent = finalFormatted;
        },
      });
    }, container);

    return () => {
      ctx.revert();
    };
  }, [finalFormatted, formatter, prefersReducedMotion, suffix, value]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'border-t border-[var(--border-hairline)] pt-4 sm:pt-5',
        className
      )}
    >
      <div className="font-[family-name:var(--font-active-display)] text-3xl font-bold text-[var(--text-primary)] tabular-nums sm:text-5xl">
        <span className="sr-only">{finalFormatted}</span>
        <span ref={displayRef} aria-hidden="true">
          {finalFormatted}
        </span>
      </div>
      <p className="mt-2 text-xs leading-snug text-[var(--text-secondary)] sm:text-sm">
        {label}
      </p>
    </div>
  );
}
