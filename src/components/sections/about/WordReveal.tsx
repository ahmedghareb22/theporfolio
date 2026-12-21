'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';
import { ABOUT_CONFIG } from './about.config';
import { splitWords } from './splitWords';
import type { Locale } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface WordRevealProps {
  id: string;
  text: string;
  locale: Locale;
  className?: string;
}

export function WordReveal({ id, text, locale, className }: WordRevealProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const words = useMemo(() => splitWords(text), [text]);
  const isRtl = locale === 'ar';

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const wordNodes = el.querySelectorAll<HTMLElement>('[data-word]');
      if (wordNodes.length === 0) return;

      if (prefersReducedMotion) {
        gsap.set(wordNodes, { opacity: ABOUT_CONFIG.wordReveal.maxOpacity });
        return;
      }

      gsap.fromTo(
        wordNodes,
        { opacity: ABOUT_CONFIG.wordReveal.minOpacity },
        {
          opacity: ABOUT_CONFIG.wordReveal.maxOpacity,
          stagger: {
            amount: ABOUT_CONFIG.wordReveal.staggerAmount,
          },
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: ABOUT_CONFIG.wordReveal.scrollStart,
            end: ABOUT_CONFIG.wordReveal.scrollEnd,
            scrub: ABOUT_CONFIG.wordReveal.scrubSmoothS,
          },
        }
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion, text]);

  return (
    <h2
      id={id}
      ref={headingRef}
      className={cn(
        'font-[family-name:var(--font-active-display)] font-bold text-[var(--text-primary)]',
        isRtl
          ? 'text-[clamp(1.875rem,3.8vw,3.125rem)] leading-[1.35] tracking-normal'
          : 'text-[clamp(2rem,4vw,3.35rem)] leading-[1.12] tracking-[-0.025em]',
        className
      )}
    >
      {words.map((word, index) => (
        <span key={`${index}-${word}`}>
          <span
            data-word=""
            className={cn(
              'transition-none will-change-[opacity]',
              prefersReducedMotion && 'opacity-100'
            )}
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: ABOUT_CONFIG.wordReveal.minOpacity }
            }
          >
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </h2>
  );
}
