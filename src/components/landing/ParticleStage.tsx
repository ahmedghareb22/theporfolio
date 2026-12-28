'use client';

import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
  getDeviceTier,
  getParticleCountForTier,
  probeWebGL,
  type DirectorState,
  type SkillLogoItem,
} from '@/lib/particles';
import { mountParticleStage, type ParticleStageHandle } from './mountParticleStage';
import { useSceneDirector } from './useSceneDirector';
import type { AboutPortraitConfig, Locale, ParticleIconId } from '@/types';

export interface ParticleStageProps {
  locale: Locale;
  name: string;
  skills: readonly SkillLogoItem[];
  portrait: AboutPortraitConfig;
  featuredIcons: readonly ParticleIconId[];
}

function getInitialCapability() {
  if (typeof window === 'undefined') {
    return { supported: false, isSoftwareGl: false, tier: 'low' as const };
  }
  const probe = probeWebGL();
  const tier = getDeviceTier(window.innerWidth);
  return { supported: probe.supported, isSoftwareGl: probe.isSoftwareGl, tier };
}

/**
 * Persistent full-viewport WebGL particle stage mounted once on the landing page.
 * Sets `data-stage="on" | "off"` on <html> so CSS switches section transparency
 * and restores solid backgrounds cleanly in fallback modes.
 */
export default function ParticleStage({
  locale,
  name,
  skills,
  portrait,
  featuredIcons,
}: ParticleStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [capability] = useState(getInitialCapability);
  const [failed, setFailed] = useState(false);

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<ParticleStageHandle | null>(null);
  const isDarkRef = useRef<boolean>(resolvedTheme !== 'light');

  const shouldFallback =
    prefersReducedMotion || !capability.supported || capability.tier === 'low' || failed;

  const handleDirectorUpdate = useCallback((state: DirectorState) => {
    handleRef.current?.applyDirectorState(state);
  }, []);

  useSceneDirector({
    enabled: !shouldFallback,
    onUpdate: handleDirectorUpdate,
  });

  useEffect(() => {
    const isDark = resolvedTheme !== 'light';
    isDarkRef.current = isDark;
    handleRef.current?.setTheme(isDark);
  }, [resolvedTheme]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const heroStage = document.querySelector<HTMLElement>('[data-hero-stage]');
    const root = document.documentElement;
    if (!host) return;

    if (shouldFallback || capability.tier === 'low') {
      root.dataset.stage = 'off';
      heroStage?.setAttribute('data-hero-fallback', 'true');
      heroStage?.setAttribute('data-hero-ready', 'false');
      return () => {
        delete root.dataset.stage;
      };
    }

    root.dataset.stage = 'on';
    heroStage?.setAttribute('data-hero-fallback', 'false');

    let cancelled = false;
    try {
      const handle = mountParticleStage({
        canvasHost: host,
        heroStage,
        locale,
        name,
        count: getParticleCountForTier(capability.tier),
        isDark: isDarkRef.current,
        isSoftwareGl: capability.isSoftwareGl,
        skills,
        portrait,
        featuredIcons,
        onError: () => {
          if (!cancelled) setFailed(true);
        },
      });
      handleRef.current = handle;

      return () => {
        cancelled = true;
        handle.dispose();
        handleRef.current = null;
        delete root.dataset.stage;
      };
    } catch {
      queueMicrotask(() => {
        if (!cancelled) setFailed(true);
      });
      return () => {
        cancelled = true;
        delete root.dataset.stage;
      };
    }
  }, [
    shouldFallback,
    capability.isSoftwareGl,
    capability.tier,
    locale,
    name,
    skills,
    portrait,
    featuredIcons,
  ]);

  if (shouldFallback) return null;

  return (
    <div
      ref={canvasHostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
