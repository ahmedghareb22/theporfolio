'use client';

import dynamic from 'next/dynamic';
import type { ParticleHeroCopy } from './hero.types';
import type { Locale } from '@/types';

const HeroCanvas = dynamic(() => import('./HeroCanvas'), {
  ssr: false,
});

interface HeroCanvasLoaderProps {
  copy: ParticleHeroCopy;
  locale: Locale;
}

/**
 * Thin client boundary required by Next.js App Router to lazy-load the
 * WebGL particle canvas with `ssr: false` while keeping Hero.tsx and its
 * semantic H1/captions rendered on the server.
 */
export function HeroCanvasLoader({ copy, locale }: HeroCanvasLoaderProps) {
  return <HeroCanvas copy={copy} locale={locale} />;
}
