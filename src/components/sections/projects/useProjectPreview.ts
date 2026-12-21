'use client';

import gsap from 'gsap';
import { useCallback, useEffect, useRef } from 'react';
import { PROJECTS_CONFIG } from './projects.config';

interface UseProjectPreviewOptions {
  isRtl: boolean;
  itemCount: number;
}

/**
 * Manages the reusable desktop floating hover/focus preview card using refs,
 * requestAnimationFrame lerp, horizontal-velocity tilt, and GSAP scale/opacity.
 * Zero React state updates occur on pointer movement.
 */
export function useProjectPreview({ isRtl, itemCount }: UseProjectPreviewOptions) {
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  const stateRef = useRef({
    activeIndex: -1,
    hasPointerCapability: false,
    reducedMotion: false,
    rafId: 0,
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    prevX: 0,
    rotation: 0,
  });

  const applyDimming = useCallback((activeIndex: number) => {
    const listEl = listRef.current;
    if (listEl) {
      if (activeIndex >= 0) {
        listEl.dataset.hasActive = 'true';
      } else {
        delete listEl.dataset.hasActive;
      }
    }
    for (let i = 0; i < rowRefs.current.length; i += 1) {
      const row = rowRefs.current[i];
      if (!row) continue;
      if (i === activeIndex) {
        row.dataset.active = 'true';
      } else {
        delete row.dataset.active;
      }
    }
    for (let i = 0; i < slideRefs.current.length; i += 1) {
      const slide = slideRefs.current[i];
      if (!slide) continue;
      if (i === activeIndex) {
        slide.dataset.active = 'true';
      } else {
        delete slide.dataset.active;
      }
    }
  }, []);

  const clampPosition = useCallback((rawX: number, rawY: number) => {
    const { previewWidthPx, previewHeightPx, previewViewportMarginPx } =
      PROJECTS_CONFIG;
    const maxX = Math.max(
      previewViewportMarginPx,
      window.innerWidth - previewWidthPx - previewViewportMarginPx
    );
    const maxY = Math.max(
      previewViewportMarginPx,
      window.innerHeight - previewHeightPx - previewViewportMarginPx
    );
    return {
      x: Math.min(maxX, Math.max(previewViewportMarginPx, rawX)),
      y: Math.min(maxY, Math.max(previewViewportMarginPx, rawY)),
    };
  }, []);

  const setTransform = useCallback((x: number, y: number, rotation: number) => {
    const el = previewRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rotation.toFixed(2)}deg)`;
  }, []);

  const stopLoop = useCallback(() => {
    if (stateRef.current.rafId !== 0) {
      window.cancelAnimationFrame(stateRef.current.rafId);
      stateRef.current.rafId = 0;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (stateRef.current.rafId !== 0 || stateRef.current.reducedMotion) return;

    const tick = () => {
      const s = stateRef.current;
      s.prevX = s.x;
      s.x += (s.targetX - s.x) * PROJECTS_CONFIG.previewLerpFactor;
      s.y += (s.targetY - s.y) * PROJECTS_CONFIG.previewLerpFactor;

      const velocityX = s.x - s.prevX;
      const targetRot = Math.max(
        -PROJECTS_CONFIG.previewMaxRotationDeg,
        Math.min(
          PROJECTS_CONFIG.previewMaxRotationDeg,
          velocityX * PROJECTS_CONFIG.previewRotationFactor
        )
      );
      s.rotation += (targetRot - s.rotation) * PROJECTS_CONFIG.previewLerpFactor;

      setTransform(s.x, s.y, s.rotation);
      s.rafId = window.requestAnimationFrame(tick);
    };

    stateRef.current.rafId = window.requestAnimationFrame(tick);
  }, [setTransform]);

  const showPreview = useCallback(
    (index: number, rawX: number, rawY: number, snap: boolean) => {
      const s = stateRef.current;
      if (!s.hasPointerCapability || index < 0 || index >= itemCount) return;
      const clamped = clampPosition(rawX, rawY);
      const wasHidden = s.activeIndex === -1;
      s.activeIndex = index;
      s.targetX = clamped.x;
      s.targetY = clamped.y;

      if (wasHidden || snap || s.reducedMotion) {
        s.x = clamped.x;
        s.y = clamped.y;
        s.prevX = clamped.x;
        s.rotation = 0;
        setTransform(s.x, s.y, 0);
      }

      applyDimming(index);

      const el = previewRef.current;
      if (el) {
        gsap.killTweensOf(el);
        if (s.reducedMotion) {
          gsap.set(el, { autoAlpha: 1, scale: 1 });
        } else {
          gsap.to(el, {
            autoAlpha: 1,
            scale: 1,
            duration: PROJECTS_CONFIG.previewEnterDurationS,
            ease: 'power3.out',
          });
        }
      }
      startLoop();
    },
    [applyDimming, clampPosition, itemCount, setTransform, startLoop]
  );

  const hidePreview = useCallback(() => {
    const s = stateRef.current;
    s.activeIndex = -1;
    applyDimming(-1);

    const el = previewRef.current;
    if (!el) {
      stopLoop();
      return;
    }
    gsap.killTweensOf(el);
    if (s.reducedMotion) {
      gsap.set(el, { autoAlpha: 0, scale: PROJECTS_CONFIG.previewScaleHidden });
      stopLoop();
      return;
    }
    gsap.to(el, {
      autoAlpha: 0,
      scale: PROJECTS_CONFIG.previewScaleHidden,
      duration: PROJECTS_CONFIG.previewExitDurationS,
      ease: 'power2.out',
      onComplete: stopLoop,
    });
  }, [applyDimming, stopLoop]);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      stateRef.current.hasPointerCapability = pointerQuery.matches;
      stateRef.current.reducedMotion = motionQuery.matches;
      if (!pointerQuery.matches) hidePreview();
    };
    sync();
    pointerQuery.addEventListener('change', sync);
    motionQuery.addEventListener('change', sync);

    const el = previewRef.current;
    if (el) {
      gsap.set(el, { autoAlpha: 0, scale: PROJECTS_CONFIG.previewScaleHidden });
    }

    return () => {
      pointerQuery.removeEventListener('change', sync);
      motionQuery.removeEventListener('change', sync);
      stopLoop();
      if (el) gsap.killTweensOf(el);
    };
  }, [hidePreview, stopLoop]);

  const handleRowPointerEnter = useCallback(
    (index: number, event: React.PointerEvent<HTMLAnchorElement>) => {
      if (event.pointerType !== 'mouse') return;
      const offsetX = isRtl
        ? -(PROJECTS_CONFIG.previewWidthPx + PROJECTS_CONFIG.previewOffsetX)
        : PROJECTS_CONFIG.previewOffsetX;
      showPreview(
        index,
        event.clientX + offsetX,
        event.clientY - PROJECTS_CONFIG.previewHeightPx * 0.5 + PROJECTS_CONFIG.previewOffsetY,
        false
      );
    },
    [isRtl, showPreview]
  );

  const handleListPointerMove = useCallback(
    (event: React.PointerEvent<HTMLUListElement>) => {
      if (event.pointerType !== 'mouse') return;
      const s = stateRef.current;
      if (!s.hasPointerCapability || s.activeIndex === -1) return;
      const offsetX = isRtl
        ? -(PROJECTS_CONFIG.previewWidthPx + PROJECTS_CONFIG.previewOffsetX)
        : PROJECTS_CONFIG.previewOffsetX;
      const clamped = clampPosition(
        event.clientX + offsetX,
        event.clientY - PROJECTS_CONFIG.previewHeightPx * 0.5 + PROJECTS_CONFIG.previewOffsetY
      );
      s.targetX = clamped.x;
      s.targetY = clamped.y;
    },
    [clampPosition, isRtl]
  );

  const handleRowFocus = useCallback(
    (index: number, event: React.FocusEvent<HTMLAnchorElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const rawX = isRtl
        ? rect.left + PROJECTS_CONFIG.focusPreviewOffsetPx
        : rect.right - PROJECTS_CONFIG.previewWidthPx - PROJECTS_CONFIG.focusPreviewOffsetPx;
      const rawY = rect.top + (rect.height - PROJECTS_CONFIG.previewHeightPx) * 0.5;
      showPreview(index, rawX, rawY, true);
    },
    [isRtl, showPreview]
  );

  const handleListBlur = useCallback(
    (event: React.FocusEvent<HTMLUListElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        hidePreview();
      }
    },
    [hidePreview]
  );

  return {
    listRef,
    previewRef,
    slideRefs,
    rowRefs,
    handleRowPointerEnter,
    handleListPointerMove,
    handleListPointerLeave: hidePreview,
    handleRowFocus,
    handleListBlur,
  };
}
