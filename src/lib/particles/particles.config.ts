/**
 * Centralized tunable parameters for the scroll-driven WebGL particle hero.
 * All visual, physical, scroll, and adaptive-quality thresholds live here.
 */
export const PARTICLES_CONFIG = {
  /** Constant GPU particle buffer counts per hardware/viewport tier */
  counts: {
    desktop: 60_000,
    tablet: 25_000,
    mobile: 12_000,
  },

  /** Device tier classification thresholds */
  tiers: {
    tabletMinWidthPx: 640,
    desktopMinWidthPx: 1024,
    minDesktopCores: 4,
    minDesktopMemoryGb: 4,
    veryLowCores: 2,
    veryLowMemoryGb: 2,
  },

  /** Viewport bucket width boundaries for deterministic target caching */
  viewportBuckets: {
    smMinPx: 640,
    mdMinPx: 768,
    lgMinPx: 1024,
    xlMinPx: 1440,
  },

  /** Renderer and camera framing */
  renderer: {
    maxDpr: 2,
    softwareGlDpr: 1,
    cameraFovDeg: 45,
    cameraZ: 8,
    cameraNear: 0.1,
    cameraFar: 100,
  },

  /** Particle point rendering appearance */
  appearance: {
    basePointSize: 1.9,
    mobilePointSize: 2.3,
    minPointSizePx: 1.1,
    maxPointSizePx: 6.5,
    sizeRandomVariance: 0.45,
    softnessEdge: 0.36,
    baseOpacityDark: 0.9,
    baseOpacityLight: 0.86,
    depthFadeNear: 3.5,
    depthFadeFar: 16,
    colorDarkHex: '#f0f1ec',
    colorLightHex: '#121310',
    themeLerpSpeed: 6.5,
  },

  /** Idle motion, morph staggering, and subtle speed-driven cursor interaction */
  motion: {
    noiseAmplitude: 0.055,
    noiseFrequency: 0.65,
    noiseSpeed: 0.28,
    dustNoiseBoost: 2.2,
    morphSpread: 0.32,
    morphDepthArc: 0.55,
    pointerRadius: 0.47,
    pointerMaxDisplacement: 0.16,
    pointerStrength: 0.28,
    pointerSwirl: 0.24,
    pointerSpeedSmoothing: 7.5,
    pointerSpeedReference: 6.0,
    pointerLerpSpeed: 9.5,
    pointerFadeSpeed: 5.5,
    maxDeltaS: 0.05,
  },

  /** Text target offscreen canvas sampling */
  text: {
    canvasMaxWidth: 1600,
    canvasHeight: 520,
    desktopWidthFill: 0.78,
    mobileWidthFill: 0.88,
    maxHeightFill: 0.52,
    minFontSizePx: 48,
    maxFontSizePx: 260,
    fontWeightEn: 800,
    fontWeightAr: 800,
    lineHeightRatioEn: 0.96,
    lineHeightRatioAr: 1.24,
    wrapAspectThreshold: 1.15,
    alphaThreshold: 110,
    depthJitter: 0.16,
    pixelJitter: 0.65,
  },

  /** Dust target random 3D volume bounds */
  dust: {
    spreadX: 1.35,
    spreadY: 1.35,
    spreadZ: 1.0,
    depthRange: 6.2,
    coreVoidRadius: 0.08,
  },

  /** Procedural 3D early-2000s CRT monitor + swivel base + keyboard tunables */
  computerPartWeights: {
    edges: 0.36,
    fills: 0.28,
    symbol: 0.14,
    keyboard: 0.12,
    details: 0.06,
    baseAndNeck: 0.04,
  },
  computerFaceDensity: {
    front: 1.0,
    top: 0.8,
    side: 0.55,
  },
  computerBaseYawDeg: 28,
  computerBasePitchDeg: 12,
  computerSwayYawDeg: 10,
  computerSwayPitchDeg: 3,
  computerIdleDriftDeg: 4,
  computerIdleDriftPeriodS: 8,
  computerVisibilityMargin: -0.15,
  computerCenterY: 0.44,
  computerJitter: 0.003,
  computerFit: {
    desktopHeight: 0.62,
    desktopWidth: 0.58,
    mobileWidth: 0.85,
    mobileHeight: 0.5,
    mobileAspectThreshold: 0.9,
  },
  computer: {
    symbolText: '</>',
    symbolFont: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    tiltLerpSpeed: 4.0,
  },

  /** ScrollTrigger pin and resize choreography */
  scroll: {
    /** Total scroll container height in viewport units (100svh + 400svh travel) */
    totalScrollVh: 500,
    scrubSmoothing: 0.6,
    resizeDebounceMs: 180,
  },

  /** Adaptive quality degradation thresholds */
  adaptiveQuality: {
    frameTimeThresholdMs: 24,
    sustainedWindowMs: 2_000,
    countReductionFactor: 0.65,
    dprReductionFactor: 0.75,
    minDpr: 1,
  },

  /** Deterministic PRNG seed */
  seed: 20_261_001,

  /** Software WebGL pacing delay (ms) after GPU fence completes */
  softwareGl: {
    framePauseMs: 80,
    fencePollMs: 5,
    rendererPattern: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i,
  },
} as const;
