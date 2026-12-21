'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { PROJECTS_CONFIG } from './projects.config';

gsap.registerPlugin(ScrollTrigger);

interface ProjectParallaxCoverProps {
  children: ReactNode;
  className?: string;
}

export function ProjectParallaxCover({
  children,
  className,
}: ProjectParallaxCoverProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { yPercent: -PROJECTS_CONFIG.parallaxYPercent * 0.5, scale: 1.08 },
        {
          yPercent: PROJECTS_CONFIG.parallaxYPercent * 0.5,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, frame);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={frameRef} className={className}>
      <div ref={innerRef} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

interface ProjectGalleryRevealProps {
  children: ReactNode;
  className?: string;
}

export function ProjectGalleryReveal({
  children,
  className,
}: ProjectGalleryRevealProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const items = grid.querySelectorAll('[data-gallery-item]');
      gsap.fromTo(
        items,
        { opacity: 0, y: PROJECTS_CONFIG.revealYOffsetPx },
        {
          opacity: 1,
          y: 0,
          duration: PROJECTS_CONFIG.revealDurationS,
          stagger: PROJECTS_CONFIG.galleryStaggerS,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: grid,
            start: PROJECTS_CONFIG.revealScrollStart,
            once: true,
          },
        }
      );
    }, grid);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={gridRef} className={className}>
      {children}
    </div>
  );
}

interface RouteFocusHeadingProps {
  id: string;
  children: ReactNode;
  className?: string;
}

export function RouteFocusHeading({
  id,
  children,
  className,
}: RouteFocusHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [id]);

  return (
    <h1 ref={ref} id={id} tabIndex={-1} className={className}>
      {children}
    </h1>
  );
}
