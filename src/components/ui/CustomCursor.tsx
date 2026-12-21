'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { MOTION_CONFIG } from '@/lib/constants';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;

    const hasFinePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    const xTo = gsap.quickTo(el, 'x', {
      duration: MOTION_CONFIG.CURSOR_LERP_DURATION_S,
      ease: 'power3.out',
    });
    const yTo = gsap.quickTo(el, 'y', {
      duration: MOTION_CONFIG.CURSOR_LERP_DURATION_S,
      ease: 'power3.out',
    });

    let isVisible = false;
    let wasInteractive = false;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      if (!isVisible) {
        isVisible = true;
        el.style.opacity = '1';
      }

      xTo(event.clientX);
      yTo(event.clientY);

      const target = event.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, textarea, select, [role="button"]')
      );

      if (isInteractive !== wasInteractive) {
        wasInteractive = isInteractive;
        gsap.to(el, {
          scale: isInteractive ? MOTION_CONFIG.CURSOR_ACTIVE_SCALE : 1,
          duration: MOTION_CONFIG.CURSOR_SCALE_DURATION_S,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    const handlePointerLeave = () => {
      isVisible = false;
      el.style.opacity = '0';
      if (wasInteractive) {
        wasInteractive = false;
        gsap.to(el, {
          scale: 1,
          duration: MOTION_CONFIG.CURSOR_SCALE_DURATION_S,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent-text)] bg-[var(--accent)]/25 opacity-0 transition-opacity duration-150 md:block"
    />
  );
}
