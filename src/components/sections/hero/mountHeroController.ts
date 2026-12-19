import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  getOrCreateTargetMap,
  PARTICLE_SCENES,
  PARTICLES_CONFIG,
  ParticleSystem,
  resolveLocaleFontFamily,
  resolveSceneMorph,
  waitForLocaleFont,
} from '@/lib/particles';
import {
  collectHeroOverlay,
  createAdaptiveMonitor,
  scheduleAfterDraw,
  updateHeroOverlay,
} from './heroRuntime';
import type { Locale } from '@/types';

gsap.registerPlugin(ScrollTrigger);

export interface MountHeroControllerOptions {
  stage: HTMLElement;
  host: HTMLElement;
  locale: Locale;
  name: string;
  count: number;
  isDark: boolean;
  isSoftwareGl: boolean;
  onError: () => void;
}

export interface HeroControllerHandle {
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

/**
 * Mounts the WebGL particle hero lifecycle (engine, ScrollTrigger pin,
 * passive pointer/touch events, resize/visibility observers, adaptive quality).
 * Returns a strict-mode-safe cleanup handle.
 */
export function mountHeroController(
  options: MountHeroControllerOptions
): HeroControllerHandle {
  const { stage, host, locale, name, count, isDark, isSoftwareGl, onError } = options;

  let disposed = false;
  let rafId = 0;
  let cancelAfterDraw: (() => void) | null = null;
  let resizeTimer = 0;
  let isVisible = true;
  let isTabActive = !document.hidden;
  let lastTime = performance.now();
  let progress = 0;
  let revealed = false;

  const targetIds = PARTICLE_SCENES.map((scene) => scene.targetProvider);
  const overlay = collectHeroOverlay(stage);
  updateHeroOverlay(overlay, 0);

  const system = new ParticleSystem({
    container: host,
    count,
    isDark,
    isSoftwareGl,
    onContextLost: () => {
      if (!disposed) onError();
    },
  });

  let targets = {} as Record<string, Float32Array>;
  let targetsReady = false;

  const applySceneProgress = (nextProgress: number) => {
    progress = nextProgress;
    updateHeroOverlay(overlay, progress);
    if (!targetsReady) return;

    const resolved = resolveSceneMorph(progress, PARTICLE_SCENES);
    const fromBuffer = targets[resolved.fromScene.targetProvider];
    const toBuffer = targets[resolved.toScene.targetProvider];
    if (fromBuffer && toBuffer) {
      system.setTargets(fromBuffer, toBuffer);
      system.setProgress(
        resolved.morphT,
        resolved.noiseMultiplier,
        resolved.rotationSpeedY,
        resolved.tiltWeight
      );
    }
  };

  const buildTargets = async () => {
    const fontFamily = resolveLocaleFontFamily(locale);
    const fontVerified = await waitForLocaleFont(locale, fontFamily, name);
    if (disposed) return;

    targets = getOrCreateTargetMap(targetIds, {
      locale,
      text: name,
      fontFamily,
      fontVerified,
      widthPx: stage.clientWidth || window.innerWidth,
      heightPx: stage.clientHeight || window.innerHeight,
      count,
      bounds: system.getWorldBounds(),
    });
    targetsReady = true;
    applySceneProgress(progress);
  };

  const adaptive = createAdaptiveMonitor(() => {
    const { countReductionFactor, dprReductionFactor } =
      PARTICLES_CONFIG.adaptiveQuality;
    system.applyAdaptiveQuality(countReductionFactor, dprReductionFactor);
  });

  const stopLoop = () => {
    cancelAnimationFrame(rafId);
    cancelAfterDraw?.();
    cancelAfterDraw = null;
  };

  const renderTick = (now: number) => {
    if (disposed || !isVisible || !isTabActive) return;

    const rawMs = now - lastTime;
    lastTime = now;
    adaptive.sample(rawMs);
    system.render(rawMs / 1000);

    if (!revealed && targetsReady) {
      revealed = true;
      stage.setAttribute('data-hero-ready', 'true');
    }

    if (isSoftwareGl) {
      cancelAfterDraw?.();
      cancelAfterDraw = scheduleAfterDraw(system.getRenderer().getContext(), () => {
        cancelAfterDraw = null;
        if (!disposed && isVisible && isTabActive) {
          rafId = requestAnimationFrame(renderTick);
        }
      });
    } else {
      rafId = requestAnimationFrame(renderTick);
    }
  };

  const startLoop = () => {
    stopLoop();
    if (disposed || !isVisible || !isTabActive) return;
    lastTime = performance.now();
    adaptive.reset();
    rafId = requestAnimationFrame(renderTick);
  };

  const scrollTravelPercent = PARTICLES_CONFIG.scroll.totalScrollVh - 100;
  const scrollTrigger = ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${scrollTravelPercent}%`,
    pin: true,
    pinSpacing: true,
    scrub: PARTICLES_CONFIG.scroll.scrubSmoothing,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => applySceneProgress(self.progress),
  });

  const handlePointer = (clientX: number, clientY: number) => {
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    system.setPointer(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1),
      true
    );
  };

  const onPointerMove = (e: PointerEvent) => handlePointer(e.clientX, e.clientY);
  const onPointerLeave = () => system.setPointer(0, 0, false);
  const onTouchMove = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (touch) handlePointer(touch.clientX, touch.clientY);
  };

  stage.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerleave', onPointerLeave, { passive: true });
  stage.addEventListener('touchmove', onTouchMove, { passive: true });
  stage.addEventListener('touchend', onPointerLeave, { passive: true });
  stage.addEventListener('touchcancel', onPointerLeave, { passive: true });

  const resizeObserver = new ResizeObserver(() => {
    system.resize(
      stage.clientWidth || window.innerWidth,
      stage.clientHeight || window.innerHeight
    );
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      void buildTargets()
        .then(() => {
          if (!disposed) ScrollTrigger.refresh();
        })
        .catch(() => {
          if (!disposed) onError();
        });
    }, PARTICLES_CONFIG.scroll.resizeDebounceMs);
  });
  resizeObserver.observe(stage);

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) startLoop();
      else stopLoop();
    },
    { threshold: 0.01 }
  );
  io.observe(stage);

  const onVisibilityChange = () => {
    isTabActive = !document.hidden;
    if (isTabActive) startLoop();
    else stopLoop();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  void buildTargets()
    .then(() => {
      if (!disposed) {
        ScrollTrigger.refresh();
        startLoop();
      }
    })
    .catch(() => {
      if (!disposed) onError();
    });

  return {
    setTheme(nextIsDark: boolean) {
      system.setTheme(nextIsDark);
    },
    dispose() {
      disposed = true;
      stopLoop();
      window.clearTimeout(resizeTimer);
      stage.setAttribute('data-hero-ready', 'false');
      scrollTrigger.kill();
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('touchmove', onTouchMove);
      stage.removeEventListener('touchend', onPointerLeave);
      stage.removeEventListener('touchcancel', onPointerLeave);
      system.dispose();
    },
  };
}
