import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FEATURED_CONFIG } from '@/components/sections/featured/featured.config';
import {
  ambientTarget,
  buildParticleScenes,
  buildPortraitTarget,
  cardsTarget,
  computeSkillConstellationLayout,
  getOrCreateTarget,
  getTotalScrollVh,
  LANDING_SCENES,
  PARTICLES_CONFIG,
  ParticleSystem,
  prefetchPortraitPoints,
  readSiteHeaderHeightPx,
  resolveLocaleFontFamily,
  waitForLocaleFont,
  type CardsTargetBuffers,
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
import { createAnchorController, type AnchorControllerHandle } from './useAnchorRects';
import type { AboutPortraitConfig, Locale, ParticleIconId } from '@/types';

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
  portrait: AboutPortraitConfig;
  featuredIcons: readonly ParticleIconId[];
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
  const {
    canvasHost,
    heroStage,
    locale,
    name,
    count,
    isDark,
    isSoftwareGl,
    skills,
    portrait,
    featuredIcons,
    onError,
  } = options;
  const heroScenes = buildParticleScenes();
  const providerTargets = new Map<TargetProviderId, Float32Array>();
  const providerTones = new Map<TargetProviderId, Float32Array>();
  let cardsBuffers: CardsTargetBuffers | null = null;
  let cardsAspect = 0;
  const isRtl = locale === 'ar';

  let disposed = false;
  let buildVersion = 0;
  let portraitLoading = false;
  let portraitUsesTone = false;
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

  const anchorControllers: AnchorControllerHandle[] = LANDING_SCENES.filter(
    (scene) => scene.anchors
  ).map((scene) =>
    createAnchorController({
      selector: scene.anchors?.selector ?? '',
      maxAnchors: scene.anchors?.count ?? PARTICLES_CONFIG.cards.count,
      getWorldBounds: () => system.getWorldBounds(),
      onTransforms: (frame) => system.setAnchorTransforms(frame.offsets, frame.scales),
      onHoverChange: (index, active) => system.setAnchorHover(index, active),
      onProgressChange: (index, progress, instant) =>
        system.setAnchorProgress(index, progress, instant),
    })
  );
  const measureAnchors = () => {
    for (const ctrl of anchorControllers) ctrl.measure();
  };
  const syncAnchorsScroll = () => {
    for (const ctrl of anchorControllers) ctrl.syncScroll();
  };

  const resolveCardsAspect = (widthPx: number): number =>
    widthPx >= FEATURED_CONFIG.largeScreenMinPx
      ? FEATURED_CONFIG.desktopAspect
      : FEATURED_CONFIG.tabletAspect;

  const ensureCardsTarget = (): Float32Array | null => {
    const nextAspect = resolveCardsAspect(window.innerWidth);
    if (cardsBuffers && Math.abs(cardsAspect - nextAspect) < 0.001) {
      return cardsBuffers.positions;
    }
    try {
      cardsBuffers = cardsTarget({
        count: shapeCount,
        seed: PARTICLES_CONFIG.seed,
        icons: featuredIcons,
        aspect: nextAspect,
        frameStyle: FEATURED_CONFIG.cardFrameStyle,
        isRtl,
      });
      cardsAspect = nextAspect;
      providerTargets.set('cards', cardsBuffers.positions);
      return cardsBuffers.positions;
    } catch {
      if (!disposed) onError();
      return null;
    }
  };

  const ensurePortraitTarget = (version: number) => {
    if (portrait.kind !== 'points' || portraitLoading || !cachedParams || providerTones.has('bust')) return;
    portraitLoading = true;
    const params = cachedParams;
    const aspect = params.heightPx > 0 ? params.widthPx / params.heightPx : 16 / 9;
    void buildPortraitTarget(shapeCount, {
      src: portrait.src,
      context: {
        count: shapeCount,
        seed: PARTICLES_CONFIG.seed,
        bounds: params.bounds,
        locale: params.locale,
        text: params.text,
        fontFamily: params.fontFamily,
        aspect,
        headerHeightPx: params.headerHeightPx,
        viewportHeightPx: params.viewportHeightPx,
      },
    }).then((result) => {
      if (disposed || version !== buildVersion) return;
      portraitLoading = false;
      providerTargets.set('bust', result.positions);
      providerTones.set('bust', result.tones);
      portraitUsesTone = result.source === 'points';
      applyFrameState();
    });
  };

  const ensureTarget = (targetId: TargetProviderId): Float32Array | null => {
    const existing = providerTargets.get(targetId);
    if (existing) {
      if (targetId === 'bust' && portrait.kind === 'points' && !providerTones.has('bust')) {
        ensurePortraitTarget(buildVersion);
      }
      return existing;
    }
    if (!cachedParams) return null;
    if (targetId === 'cards') return ensureCardsTarget();
    if (targetId === 'bust' && portrait.kind === 'points') {
      ensurePortraitTarget(buildVersion);
      return providerTargets.get('dust') ?? null;
    }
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
    const isCardsHold = frame.fromShape === 'cards' && frame.toShape === 'cards';
    const resolvedFromBuf = isCardsHold ? ensureTarget('dust') : fromBuf;
    if (!resolvedFromBuf) return;
    const fromTone = frame.fromShape === 'bust' && portraitUsesTone ? providerTones.get('bust') : undefined;
    const toTone = frame.toShape === 'bust' && portraitUsesTone ? providerTones.get('bust') : undefined;
    const usesCards = frame.fromShape === 'cards' || frame.toShape === 'cards';
    system.setTargets(
      resolvedFromBuf,
      toBuf,
      fromTone,
      toTone,
      usesCards ? cardsBuffers?.anchors : undefined,
      usesCards ? cardsBuffers?.iconMask : undefined
    );
    system.setStageParams({
      ...frame.params,
      anchorFromWeight: isCardsHold ? 0 : frame.params.anchorFromWeight,
      anchorToWeight: isCardsHold ? 1 : frame.params.anchorToWeight,
      toneWeight: portraitUsesTone ? (frame.params.toneWeight ?? 0) : 0,
    });
    if (usesCards) syncAnchorsScroll();
  };

  const buildTargets = async () => {
    const version = ++buildVersion;
    portraitLoading = false;
    portraitUsesTone = false;
    if (portrait.kind === 'points') prefetchPortraitPoints(portrait.src);

    const fontFamily = resolveLocaleFontFamily(locale);
    const badgeFontFamily = resolveLocaleFontFamily('en');
    const badgeSample = skills.filter((s) => s.kind === 'badge').map((s) => s.badgeText).join('');
    const [fontVerified, badgeFontVerified] = await Promise.all([
      waitForLocaleFont(locale, fontFamily, name),
      badgeSample.length > 0 ? waitForLocaleFont('en', badgeFontFamily, badgeSample) : Promise.resolve(true),
    ]);
    if (disposed || version !== buildVersion) return;

    const widthPx = window.innerWidth;
    const heightPx = window.innerHeight;
    const headerHeightPx = readSiteHeaderHeightPx();
    lastHeaderHeightPx = headerHeightPx;
    const bounds = system.getWorldBounds();

    system.setAmbientPositions(ambientTarget(ambientCount, PARTICLES_CONFIG.seed, bounds));
    providerTargets.clear();
    providerTones.clear();
    if (cardsBuffers && Math.abs(cardsAspect - resolveCardsAspect(widthPx)) < 0.001) {
      providerTargets.set('cards', cardsBuffers.positions);
    }
    cachedParams = {
      locale, text: name, fontFamily, fontVerified, widthPx, heightPx, count: shapeCount,
      bounds, skills, cardIcons: featuredIcons, headerHeightPx, viewportHeightPx: heightPx,
      badgeFontFamily, badgeFontVerified,
    };

    if (overlay) {
      const aspect = heightPx > 0 ? widthPx / heightPx : 16 / 9;
      positionStackLabels(overlay, computeSkillConstellationLayout(skills, bounds, aspect, PARTICLES_CONFIG.seed, headerHeightPx, heightPx));
    }

    for (const id of ['text', 'dust', 'computer'] as const) ensureTarget(id);
    if (disposed || version !== buildVersion) return;
    targetsReady = true;
    measureAnchors();
    applyFrameState();

    cancelIdle?.();
    cancelIdle = scheduleIdleTask(() => {
      cancelIdle = null;
      if (disposed || version !== buildVersion) return;
      ensureTarget('skillsConstellation');
      if (portrait.kind === 'points') {
        ensurePortraitTarget(version);
      } else {
        ensureTarget('bust');
      }
      ensureCardsTarget();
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
  const onResize = () => { system.resize(window.innerWidth, window.innerHeight); measureAnchors(); scheduleRebuild(); };
  const onVisibilityChange = () => { isTabActive = !document.hidden; if (isTabActive) startLoop(); else stopLoop(); };
  const onScrollTriggerRefresh = () => { if (!disposed) measureAnchors(); };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onPointerLeave, { passive: true });
  window.addEventListener('touchcancel', onPointerLeave, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  ScrollTrigger.addEventListener('refresh', onScrollTriggerRefresh);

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
      for (const ctrl of anchorControllers) ctrl.dispose();
      window.clearTimeout(resizeTimer);
      heroStage?.setAttribute('data-hero-ready', 'false');
      heroPinTrigger?.kill();
      headerObserver?.disconnect();
      ScrollTrigger.removeEventListener('refresh', onScrollTriggerRefresh);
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
