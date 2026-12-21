'use client';

import { MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { MOTION_CONFIG } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);

export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

interface SmoothScrollProviderProps {
  children: ReactNode;
  dir: 'ltr' | 'rtl';
}

export function SmoothScrollProvider({ children, dir }: SmoothScrollProviderProps) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      setLenisInstance(null);
      return;
    }

    const lenis = new Lenis({
      duration: MOTION_CONFIG.LENIS_DURATION_S,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: MOTION_CONFIG.LENIS_WHEEL_MULTIPLIER,
      touchMultiplier: MOTION_CONFIG.LENIS_TOUCH_MULTIPLIER,
    });

    setLenisInstance(lenis);
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      lenis.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, [dir, prefersReducedMotion]);

  return (
    <LenisContext.Provider value={lenisInstance}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LenisContext.Provider>
  );
}
