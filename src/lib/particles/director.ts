import { PARTICLES_CONFIG } from './particles.config';
import { clamp01, smoothstep } from './seeded-random';
import type { LandingSceneDefinition, TargetProviderId } from './particles.types';

export interface MeasuredSection {
  scene: LandingSceneDefinition;
  top: number;
  height: number;
}

export interface ComputedHoldInterval {
  scene: LandingSceneDefinition;
  top: number;
  height: number;
  holdStartY: number;
  holdEndY: number;
}

export interface DirectorState {
  fromScene: LandingSceneDefinition;
  toScene: LandingSceneDefinition;
  /** Monotonic transition progress in [0..1] from `fromScene` to `toScene`. */
  t: number;
  inHold: boolean;
  inTransition: boolean;
  /** Normalized scroll progress [0..1] through the first (hero) section. */
  heroProgress: number;
  pastHero: boolean;
  ambientBoost: number;
  ambientAlphaMultiplier: number;
  activeIndex: number;
}

export interface StageTargetPair {
  fromShape: TargetProviderId;
  toShape: TargetProviderId;
  morphT: number;
  noiseBoost: number;
}

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Computes monotonic document scroll hold windows [holdStartY, holdEndY] for
 * each measured landing section. Pure & safe against zero-height or NaN inputs.
 */
export function computeSectionHoldIntervals(
  sections: readonly MeasuredSection[],
  viewportHeight: number,
  alignRatio: number = PARTICLES_CONFIG.director.viewportAlignRatio
): ComputedHoldInterval[] {
  const safeVh = Math.max(1, finiteOr(viewportHeight, 900));
  const safeAlign = clamp01(finiteOr(alignRatio, 0.5));
  const result: ComputedHoldInterval[] = [];
  let prevEndY = 0;

  for (let i = 0; i < sections.length; i += 1) {
    const entry = sections[i];
    if (!entry) continue;
    const top = Math.max(0, finiteOr(entry.top, 0));
    const height = Math.max(1, finiteOr(entry.height, safeVh));
    const holdStartFrac = clamp01(entry.scene.holdStart);
    const holdEndFrac = Math.max(holdStartFrac, clamp01(entry.scene.holdEnd));

    let holdStartY: number;
    let holdEndY: number;
    if (i === 0) {
      // The hero section starts pinned at scrollY = 0 and releases near its end
      const travel = Math.max(1, height - safeVh);
      holdStartY = top;
      holdEndY = top + travel * holdEndFrac;
    } else {
      const centerOffset = safeVh * safeAlign;
      holdStartY = Math.max(prevEndY, top + height * holdStartFrac - centerOffset);
      holdEndY = Math.max(holdStartY, top + height * holdEndFrac - centerOffset);
    }

    prevEndY = holdEndY;
    result.push({ scene: entry.scene, top, height, holdStartY, holdEndY });
  }

  return result;
}

/**
 * Pure Scene Director: maps current `scrollY` + measured section positions to
 * the active `(fromScene, toScene, t)` transition state without DOM/GSAP deps.
 */
export function resolveDirectorState(
  scrollY: number,
  viewportHeight: number,
  sections: readonly MeasuredSection[]
): DirectorState {
  const intervals = computeSectionHoldIntervals(sections, viewportHeight);
  const first = intervals[0];
  if (!first) {
    throw new Error('resolveDirectorState requires at least one measured section.');
  }

  const y = Math.max(0, finiteOr(scrollY, 0));
  const heroTravel = Math.max(1, first.holdEndY - first.holdStartY);
  const heroProgress = clamp01((y - first.holdStartY) / heroTravel);
  const pastHero = y > first.holdEndY;

  if (y <= first.holdEndY) {
    return {
      fromScene: first.scene,
      toScene: first.scene,
      t: 0,
      inHold: true,
      inTransition: false,
      heroProgress,
      pastHero: false,
      ambientBoost: first.scene.ambientBoost ?? 0,
      ambientAlphaMultiplier: first.scene.ambientAlphaMultiplier ?? 1,
      activeIndex: 0,
    };
  }

  for (let i = 1; i < intervals.length; i += 1) {
    const prev = intervals[i - 1];
    const curr = intervals[i];
    if (!prev || !curr) continue;

    if (y < curr.holdStartY) {
      const span = curr.holdStartY - prev.holdEndY;
      const t = span > 0 ? clamp01((y - prev.holdEndY) / span) : 1;
      const prevBoost = prev.scene.ambientBoost ?? 0;
      const currBoost = curr.scene.ambientBoost ?? 0;
      const prevAmbientMul = prev.scene.ambientAlphaMultiplier ?? 1;
      const currAmbientMul = curr.scene.ambientAlphaMultiplier ?? 1;
      return {
        fromScene: prev.scene,
        toScene: curr.scene,
        t,
        inHold: false,
        inTransition: true,
        heroProgress: 1,
        pastHero,
        ambientBoost: prevBoost + (currBoost - prevBoost) * t,
        ambientAlphaMultiplier: prevAmbientMul + (currAmbientMul - prevAmbientMul) * t,
        activeIndex: i,
      };
    }

    if (y <= curr.holdEndY) {
      return {
        fromScene: curr.scene,
        toScene: curr.scene,
        t: 1,
        inHold: true,
        inTransition: false,
        heroProgress: 1,
        pastHero,
        ambientBoost: curr.scene.ambientBoost ?? 0,
        ambientAlphaMultiplier: curr.scene.ambientAlphaMultiplier ?? 1,
        activeIndex: i,
      };
    }
  }

  const last = intervals[intervals.length - 1] ?? first;
  return {
    fromScene: last.scene,
    toScene: last.scene,
    t: 1,
    inHold: true,
    inTransition: false,
    heroProgress: 1,
    pastHero: true,
    ambientBoost: last.scene.ambientBoost ?? 0,
    ambientAlphaMultiplier: last.scene.ambientAlphaMultiplier ?? 1,
    activeIndex: intervals.length - 1,
  };
}

function isCloudShape(shape: TargetProviderId): boolean {
  return shape === 'ambient' || shape === 'dust';
}

/**
 * Resolves the GPU morph pair so transitions between two distinct concrete
 * shapes pass organically through the dispersed dust cloud at t = 0.5.
 */
export function resolveStageMorphPair(state: DirectorState): StageTargetPair {
  const fromShape = state.fromScene.shape;
  const toShape = state.toScene.shape;

  if (state.inHold || fromShape === toShape) {
    return { fromShape: toShape, toShape, morphT: 1, noiseBoost: 0 };
  }

  const t = clamp01(state.t);
  if (isCloudShape(fromShape) || isCloudShape(toShape)) {
    return {
      fromShape,
      toShape,
      morphT: smoothstep(0, 1, t),
      noiseBoost: Math.sin(t * Math.PI) * 0.65,
    };
  }

  // Two distinct solid shapes: break apart to dust (0..0.5) then assemble (0.5..1)
  if (t < 0.5) {
    return {
      fromShape,
      toShape: 'dust',
      morphT: smoothstep(0, 0.5, t),
      noiseBoost: Math.sin(t * Math.PI) * 1.1,
    };
  }
  return {
    fromShape: 'dust',
    toShape,
    morphT: smoothstep(0.5, 1, t),
    noiseBoost: Math.sin(t * Math.PI) * 1.1,
  };
}
