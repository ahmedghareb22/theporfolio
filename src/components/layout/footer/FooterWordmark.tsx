'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface FooterWordmarkProps {
  name: string;
  isRtl: boolean;
}

export function FooterWordmark({ name, isRtl }: FooterWordmarkProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const text = textRef.current;
    if (!wrapper || !text) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(text, { yPercent: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        text,
        { yPercent: 105, opacity: 0.2 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, wrapper);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={wrapperRef} className="overflow-hidden border-b border-[var(--border-hairline)] pb-6 sm:pb-10">
      <p
        className={cn(
          'font-[family-name:var(--font-active-display)] font-extrabold text-[var(--text-primary)] select-none',
          isRtl
            ? 'text-[clamp(2.75rem,11vw,9.5rem)] leading-[1.15] tracking-normal'
            : 'text-[clamp(2.75rem,12vw,10.5rem)] leading-[0.9] tracking-[-0.045em]'
        )}
      >
        <span ref={textRef} className="inline-block will-change-transform">
          {name}
        </span>
      </p>
    </div>
  );
}
