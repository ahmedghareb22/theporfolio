'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import {
  LANDING_SCENES,
  PARTICLES_CONFIG,
  resolveDirectorState,
  type DirectorState,
  type LandingSceneDefinition,
  type MeasuredSection,
} from '@/lib/particles';

gsap.registerPlugin(ScrollTrigger);

export function measureLandingSections(
  scenes: readonly LandingSceneDefinition[] = LANDING_SCENES
): MeasuredSection[] {
  const scrollY = window.scrollY;
  const fallbackH = Math.max(1, window.innerHeight);
  const measured: MeasuredSection[] = [];

  for (const scene of scenes) {
    const el = document.getElementById(scene.anchor);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    measured.push({
      scene,
      top: Math.max(0, rect.top + scrollY),
      height: Math.max(1, rect.height || fallbackH),
    });
  }

  return measured;
}

export interface SceneDirectorSubscriptionOptions {
  enabled: boolean;
  onUpdate: (state: DirectorState) => void;
  scenes?: readonly LandingSceneDefinition[];
}

/**
 * Thin client hook binding one ScrollTrigger-driven Scene Director to real DOM
 * section anchors (synced with Lenis via ScrollTrigger.update).
 */
export function useSceneDirector({
  enabled,
  onUpdate,
  scenes = LANDING_SCENES,
}: SceneDirectorSubscriptionOptions): void {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!enabled) return;

    let measured: MeasuredSection[] = [];
    let refreshTimer = 0;

    const emitCurrent = () => {
      if (measured.length === 0) return;
      const state = resolveDirectorState(
        window.scrollY,
        window.innerHeight,
        measured
      );
      onUpdateRef.current(state);
    };

    const remeasureAndEmit = () => {
      measured = measureLandingSections(scenes);
      emitCurrent();
    };

    remeasureAndEmit();

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      invalidateOnRefresh: true,
      onUpdate: emitCurrent,
      onRefresh: remeasureAndEmit,
    });

    const onResize = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, PARTICLES_CONFIG.director.refreshDebounceMs);
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', remeasureAndEmit, { passive: true });

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', remeasureAndEmit);
      trigger.kill();
    };
  }, [enabled, scenes]);
}
