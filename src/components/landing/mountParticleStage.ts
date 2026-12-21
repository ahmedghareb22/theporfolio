import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ambientTarget,
  buildParticleScenes,
  computeSkillConstellationLayout,
  getOrCreateTarget,
  getTotalScrollVh,
  PARTICLES_CONFIG,
  ParticleSystem,
  readSiteHeaderHeightPx,
  resolveLocaleFontFamily,
  waitForLocaleFont,
  type DirectorState,
  type SkillLogoItem,
  type TargetProviderId,
} from '@/lib/particles';
import { computeStageFrame } from './stageFrame';
import {
  collectHeroOverlay,
  disposeHeroOverlay,
  positionStackLabels,
  updateHeroOverlay,
  type OverlayDomCache,
} from './stageRuntime';
import {
  createAdaptiveMonitor,
  scheduleAfterDraw,
  scheduleIdleTask,
} from './stageScheduler';
import type { Locale } from '@/types';

gsap.registerPlugin(ScrollTrigger);

export interface MountParticleStageOptions {
  canvasHost: HTMLElement;
  heroStage: HTMLElement | null;
  locale: Locale;
  name: string;
  count: number;
  isDark: boolean;
  isSoftwareGl: boolean;
  skills: readonly SkillLogoItem[];
  onError: () => void;
}

export interface ParticleStageHandle {
  setTheme: (isDark: boolean) => void;
  applyDirectorState: (state: DirectorState) => void;
  dispose: () => void;
}

/**
 * Owns the persistent full-viewport landing ParticleSystem lifecycle:
 * ambient layer + hero pinned story + section-bound Scene Director morphing.
 */
export function mountParticleStage(
  options: MountParticleStageOptions
): ParticleStageHandle {
  const { canvasHost, heroStage, locale, name, count, isDark, isSoftwareGl, skills, onError } = options;
  const heroScenes = buildParticleScenes();
  const providerTargets = new Map<TargetProviderId, Float32Array>();
  const isRtl = locale === 'ar';

  let disposed = false;
  let rafId = 0;
  let cancelAfterDraw: (() => void) | null = null;
  let cancelIdle: (() => void) | null = null;
  let resizeTimer = 0;
  let isTabActive = !document.hidden;
  let lastTime = performance.now();
  let heroProgress = 0;
  let lastDirector: DirectorState | null = null;
  let revealed = false;
  let targetsReady = false;
  let lastHeaderHeightPx = readSiteHeaderHeightPx();
  let cachedParams: Parameters<typeof getOrCreateTarget>[1] | null = null;

  const overlay: OverlayDomCache | null = heroStage ? collectHeroOverlay(heroStage) : null;
  if (overlay) updateHeroOverlay(overlay, heroScenes, 0);

  const system = new ParticleSystem({
    container: canvasHost,
    count,
    isDark,
    isSoftwareGl,
    onContextLost: () => { if (!disposed) onError(); },
  });

  const shapeCount = system.getShapeCount();
  const ambientCount = system.getAmbientCount();

  const ensureTarget = (targetId: TargetProviderId): Float32Array | null => {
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

  const applyFrameState = () => {
    if (!targetsReady) return;
    const widthPx = window.innerWidth;
    const heightPx = window.innerHeight;
    const isMobile = widthPx / Math.max(1, heightPx) < PARTICLES_CONFIG.computerFit.mobileAspectThreshold;
    const bounds = system.getWorldBounds();
    const frame = computeStageFrame({
      heroProgress, heroScenes, director: lastDirector,
      worldWidth: bounds.width, worldHeight: bounds.height, isRtl, isMobile,
    });
    const fromBuf = ensureTarget(frame.fromShape);
    const toBuf = ensureTarget(frame.toShape);
    if (!fromBuf || !toBuf) return;
    system.setTargets(fromBuf, toBuf);
    system.setStageParams(frame.params);
  };

  const buildTargets = async () => {
    const fontFamily = resolveLocaleFontFamily(locale);
    const badgeFontFamily = resolveLocaleFontFamily('en');
    const badgeSample = skills.filter((s) => s.kind === 'badge').map((s) => s.badgeText).join('');
    const [fontVerified, badgeFontVerified] = await Promise.all([
      waitForLocaleFont(locale, fontFamily, name),
      badgeSample.length > 0 ? waitForLocaleFont('en', badgeFontFamily, badgeSample) : Promise.resolve(true),
    ]);
    if (disposed) return;

    const widthPx = window.innerWidth;
    const heightPx = window.innerHeight;
    const headerHeightPx = readSiteHeaderHeightPx();
    lastHeaderHeightPx = headerHeightPx;
    const bounds = system.getWorldBounds();

    system.setAmbientPositions(ambientTarget(ambientCount, PARTICLES_CONFIG.seed, bounds));
    providerTargets.clear();
    cachedParams = {
      locale, text: name, fontFamily, fontVerified, widthPx, heightPx, count: shapeCount,
      bounds, skills, headerHeightPx, viewportHeightPx: heightPx, badgeFontFamily, badgeFontVerified,
    };

    if (overlay) {
      const aspect = heightPx > 0 ? widthPx / heightPx : 16 / 9;
      positionStackLabels(overlay, computeSkillConstellationLayout(skills, bounds, aspect, PARTICLES_CONFIG.seed, headerHeightPx, heightPx));
    }

    for (const id of ['text', 'dust', 'computer'] as const) ensureTarget(id);
    if (disposed) return;
    targetsReady = true;
    applyFrameState();

    cancelIdle?.();
    cancelIdle = scheduleIdleTask(() => {
      cancelIdle = null;
      if (disposed) return;
      ensureTarget('skillsConstellation');
      ensureTarget('bust');
    });
  };

  const adaptive = createAdaptiveMonitor(
    () => system.applyAdaptiveQuality(PARTICLES_CONFIG.adaptiveQuality.countReductionFactor, PARTICLES_CONFIG.adaptiveQuality.dprReductionFactor),
    () => system.restoreAdaptiveQuality()
  );

  const stopLoop = () => { cancelAnimationFrame(rafId); cancelAfterDraw?.(); cancelAfterDraw = null; };
  const renderTick = (now: number) => {
    if (disposed || !isTabActive) return;
    const rawMs = now - lastTime;
    lastTime = now;
    adaptive.sample(rawMs);
    system.render(rawMs / 1000);
    if (!revealed && targetsReady) { revealed = true; heroStage?.setAttribute('data-hero-ready', 'true'); }
    if (isSoftwareGl) {
      cancelAfterDraw?.();
      cancelAfterDraw = scheduleAfterDraw(system.getRenderer().getContext(), () => {
        cancelAfterDraw = null;
        if (!disposed && isTabActive) rafId = requestAnimationFrame(renderTick);
      });
    } else {
      rafId = requestAnimationFrame(renderTick);
    }
  };
  const startLoop = () => { stopLoop(); if (disposed || !isTabActive) return; lastTime = performance.now(); adaptive.reset(); rafId = requestAnimationFrame(renderTick); };
  const scheduleRebuild = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      void buildTargets().then(() => { if (!disposed) ScrollTrigger.refresh(); }).catch(() => { if (!disposed) onError(); });
    }, PARTICLES_CONFIG.scroll.resizeDebounceMs);
  };

  const scrollTravelPercent = Math.max(100, getTotalScrollVh(heroScenes) - 100);
  const heroPinTrigger = heroStage
    ? ScrollTrigger.create({
        trigger: heroStage, start: 'top top', end: () => `+=${scrollTravelPercent}%`,
        pin: true, pinSpacing: true, scrub: PARTICLES_CONFIG.scroll.scrubSmoothing,
        anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (self) => {
          heroProgress = self.progress;
          if (overlay) updateHeroOverlay(overlay, heroScenes, heroProgress);
          applyFrameState();
        },
      })
    : null;

  const handlePointer = (clientX: number, clientY: number) => {
    system.setPointer((clientX / (window.innerWidth || 1)) * 2 - 1, -((clientY / (window.innerHeight || 1)) * 2 - 1), true);
  };
  const onPointerMove = (e: PointerEvent) => handlePointer(e.clientX, e.clientY);
  const onPointerLeave = () => system.setPointer(0, 0, false);
  const onTouchMove = (e: TouchEvent) => { const t = e.touches[0]; if (t) handlePointer(t.clientX, t.clientY); };
  const onResize = () => { system.resize(window.innerWidth, window.innerHeight); scheduleRebuild(); };
  const onVisibilityChange = () => { isTabActive = !document.hidden; if (isTabActive) startLoop(); else stopLoop(); };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onPointerLeave, { passive: true });
  window.addEventListener('touchcancel', onPointerLeave, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  const headerEl = document.querySelector('header');
  const headerObserver = headerEl ? new ResizeObserver(() => {
    const nextH = readSiteHeaderHeightPx();
    if (Math.abs(nextH - lastHeaderHeightPx) >= 0.5) { lastHeaderHeightPx = nextH; scheduleRebuild(); }
  }) : null;
  if (headerEl) headerObserver?.observe(headerEl);

  void buildTargets().then(() => { if (!disposed) { ScrollTrigger.refresh(); startLoop(); } }).catch(() => { if (!disposed) onError(); });

  return {
    setTheme(nextIsDark: boolean) { system.setTheme(nextIsDark); },
    applyDirectorState(state: DirectorState) { lastDirector = state; applyFrameState(); },
    dispose() {
      disposed = true;
      stopLoop();
      cancelIdle?.();
      if (overlay) disposeHeroOverlay(overlay);
      window.clearTimeout(resizeTimer);
      heroStage?.setAttribute('data-hero-ready', 'false');
      heroPinTrigger?.kill();
      headerObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerLeave);
      window.removeEventListener('touchcancel', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      system.dispose();
    },
  };
}
