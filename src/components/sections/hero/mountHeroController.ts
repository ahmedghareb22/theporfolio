import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  buildParticleScenes,
  computeSkillConstellationLayout,
  getOrCreateTarget,
  getTotalScrollVh,
  PARTICLES_CONFIG,
  ParticleSystem,
  readSiteHeaderHeightPx,
  resolveLocaleFontFamily,
  resolveSceneMorph,
  waitForLocaleFont,
  type SkillLogoItem,
  type TargetProviderId,
} from '@/lib/particles';
import {
  collectHeroOverlay,
  createAdaptiveMonitor,
  disposeHeroOverlay,
  positionStackLabels,
  scheduleAfterDraw,
  scheduleIdleTask,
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
  skills: readonly SkillLogoItem[];
  onError: () => void;
}

export interface HeroControllerHandle {
  setTheme: (isDark: boolean) => void;
  dispose: () => void;
}

/**
 * Mounts the WebGL particle hero lifecycle (engine, dynamic ScrollTrigger pin,
 * idle target pre-building, passive pointer/touch events, resize/visibility observers).
 */
export function mountHeroController(
  options: MountHeroControllerOptions
): HeroControllerHandle {
  const { stage, host, locale, name, count, isDark, isSoftwareGl, skills, onError } =
    options;
  const scenes = buildParticleScenes();
  const providerTargets = new Map<TargetProviderId, Float32Array>();

  let disposed = false;
  let rafId = 0;
  let cancelAfterDraw: (() => void) | null = null;
  let cancelIdle: (() => void) | null = null;
  let resizeTimer = 0;
  let isVisible = true;
  let isTabActive = !document.hidden;
  let lastTime = performance.now();
  let progress = 0;
  let revealed = false;
  let targetsReady = false;
  let cachedParams: Parameters<typeof getOrCreateTarget>[1] | null = null;

  const overlay = collectHeroOverlay(stage);
  updateHeroOverlay(overlay, scenes, 0);

  const system = new ParticleSystem({
    container: host,
    count,
    isDark,
    isSoftwareGl,
    onContextLost: () => {
      if (!disposed) onError();
    },
  });

  const ensureProviderTarget = (targetId: TargetProviderId): Float32Array | null => {
    const existing = providerTargets.get(targetId);
    if (existing) return existing;
    if (!cachedParams) return null;
    try {
      const built = getOrCreateTarget(targetId, cachedParams);
      providerTargets.set(targetId, built);
      return built;
    } catch {
      if (!disposed) onError();
      return null;
    }
  };

  const applySceneProgress = (nextProgress: number) => {
    progress = nextProgress;
    updateHeroOverlay(overlay, scenes, progress);
    if (!targetsReady) return;

    const resolved = resolveSceneMorph(progress, scenes);
    const fromBuffer = ensureProviderTarget(resolved.fromScene.targetProvider);
    const toBuffer = ensureProviderTarget(resolved.toScene.targetProvider);
    if (fromBuffer && toBuffer) {
      system.setTargets(fromBuffer, toBuffer);
      system.setProgress(
        resolved.morphT,
        resolved.noiseMultiplier,
        resolved.rotationSpeedY,
        resolved.tiltWeight,
        resolved.opacity,
        resolved.sizeScale
      );
    }
  };

  const scheduleStackPrebuild = () => {
    cancelIdle?.();
    cancelIdle = null;
    if (disposed || providerTargets.has('skillsConstellation')) return;
    cancelIdle = scheduleIdleTask(() => {
      cancelIdle = null;
      if (disposed) return;
      ensureProviderTarget('skillsConstellation');
    });
  };

  const buildTargets = async () => {
    const fontFamily = resolveLocaleFontFamily(locale);
    const badgeFontFamily = resolveLocaleFontFamily('en');
    const badgeSampleText = skills
      .filter((s) => s.kind === 'badge')
      .map((s) => s.badgeText)
      .join('');
    const [fontVerified, badgeFontVerified] = await Promise.all([
      waitForLocaleFont(locale, fontFamily, name),
      badgeSampleText.length > 0
        ? waitForLocaleFont('en', badgeFontFamily, badgeSampleText)
        : Promise.resolve(true),
    ]);
    if (disposed) return;

    const widthPx = stage.clientWidth || window.innerWidth;
    const heightPx = stage.clientHeight || window.innerHeight;
    const headerHeightPx = readSiteHeaderHeightPx();
    const aspect = heightPx > 0 ? widthPx / heightPx : 16 / 9;
    const bounds = system.getWorldBounds();

    providerTargets.clear();
    cachedParams = {
      locale,
      text: name,
      fontFamily,
      fontVerified,
      widthPx,
      heightPx,
      count,
      bounds,
      skills,
      headerHeightPx,
      viewportHeightPx: heightPx,
      badgeFontFamily,
      badgeFontVerified,
    };

    positionStackLabels(
      overlay,
      computeSkillConstellationLayout(
        skills,
        bounds,
        aspect,
        PARTICLES_CONFIG.seed,
        headerHeightPx,
        heightPx
      )
    );

    const eagerTargets: readonly TargetProviderId[] = ['text', 'dust', 'computer'];
    for (const targetId of eagerTargets) {
      ensureProviderTarget(targetId);
    }
    if (disposed) return;
    targetsReady = true;
    applySceneProgress(progress);
    scheduleStackPrebuild();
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
        if (!disposed && isVisible && isTabActive) rafId = requestAnimationFrame(renderTick);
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

  const scrollTravelPercent = Math.max(100, getTotalScrollVh(scenes) - 100);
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
    system.setPointer(((clientX - rect.left) / rect.width) * 2 - 1, -(((clientY - rect.top) / rect.height) * 2 - 1), true);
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
    system.resize(stage.clientWidth || window.innerWidth, stage.clientHeight || window.innerHeight);
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      void buildTargets()
        .then(() => { if (!disposed) ScrollTrigger.refresh(); })
        .catch(() => { if (!disposed) onError(); });
    }, PARTICLES_CONFIG.scroll.resizeDebounceMs);
  });
  resizeObserver.observe(stage);

  const io = new IntersectionObserver((entries) => {
    isVisible = entries[0]?.isIntersecting ?? true;
    if (isVisible) startLoop(); else stopLoop();
  }, { threshold: 0.01 });
  io.observe(stage);

  const onVisibilityChange = () => {
    isTabActive = !document.hidden;
    if (isTabActive) startLoop(); else stopLoop();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  void buildTargets()
    .then(() => { if (!disposed) { ScrollTrigger.refresh(); startLoop(); } })
    .catch(() => { if (!disposed) onError(); });

  return {
    setTheme(nextIsDark: boolean) { system.setTheme(nextIsDark); },
    dispose() {
      disposed = true;
      stopLoop();
      cancelIdle?.();
      cancelIdle = null;
      disposeHeroOverlay(overlay);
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
