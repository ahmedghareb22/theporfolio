'use client';

import { MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import Lenis from 'lenis';
import { useEffect, useRef, type ReactNode } from 'react';

interface SmoothScrollProviderProps {
  children: ReactNode;
  dir: 'ltr' | 'rtl';
}

export function SmoothScrollProvider({
  children,
  dir,
}: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [dir]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
