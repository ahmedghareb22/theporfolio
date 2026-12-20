'use client';

import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { getDeviceTier, getParticleCountForTier, probeWebGL } from '@/lib/particles';
import { mountHeroController, type HeroControllerHandle } from './mountHeroController';
import type { ParticleHeroCopy } from './hero.types';
import type { Locale } from '@/types';

interface HeroCanvasProps {
  copy: ParticleHeroCopy;
  locale: Locale;
}

function getInitialCapability() {
  if (typeof window === 'undefined') {
    return { supported: false, isSoftwareGl: false, tier: 'low' as const };
  }
  const probe = probeWebGL();
  const tier = getDeviceTier(window.innerWidth);
  return { supported: probe.supported, isSoftwareGl: probe.isSoftwareGl, tier };
}

export default function HeroCanvas({ copy, locale }: HeroCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [capability] = useState(getInitialCapability);
  const [failed, setFailed] = useState(false);

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<HeroControllerHandle | null>(null);
  const isDarkRef = useRef<boolean>(resolvedTheme !== 'light');

  const shouldFallback =
    prefersReducedMotion || !capability.supported || capability.tier === 'low' || failed;

  useEffect(() => {
    const isDark = resolvedTheme !== 'light';
    isDarkRef.current = isDark;
    controllerRef.current?.setTheme(isDark);
  }, [resolvedTheme]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const stage = host?.closest<HTMLElement>('[data-hero-stage]') ?? null;
    if (!host || !stage) return;

    if (shouldFallback || capability.tier === 'low') {
      stage.setAttribute('data-hero-fallback', 'true');
      stage.setAttribute('data-hero-ready', 'false');
      return;
    }

    stage.setAttribute('data-hero-fallback', 'false');

    let cancelled = false;
    try {
      const controller = mountHeroController({
        stage,
        host,
        locale,
        name: copy.name,
        count: getParticleCountForTier(capability.tier),
        isDark: isDarkRef.current,
        isSoftwareGl: capability.isSoftwareGl,
        skills: copy.skills,
        onError: () => {
          if (!cancelled) setFailed(true);
        },
      });
      controllerRef.current = controller;

      return () => {
        cancelled = true;
        controller.dispose();
        controllerRef.current = null;
      };
    } catch {
      queueMicrotask(() => {
        if (!cancelled) setFailed(true);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [shouldFallback, capability.isSoftwareGl, capability.tier, copy.name, copy.skills, locale]);

  return (
    <div
      ref={canvasHostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 group-data-[hero-fallback=true]/stage:hidden"
    />
  );
}
