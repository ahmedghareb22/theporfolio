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
    pointerRadius: 0.95,
    pointerMaxDisplacement: 0.42,
    pointerStrength: 0.34,
    pointerSwirl: 0.14,
    pointerSizeBoost: 0.38,
    pointerSpeedSmoothing: 6.5,
    pointerSpeedReference: 5.5,
    pointerLerpSpeed: 8.5,
    pointerFadeSpeed: 4.2,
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

  /** Fixed site header clearance applied across hero scene layouts */
  heroHeaderFallbackPx: 72,
  heroHeaderGapRatio: 0.03,
  defaultViewportHeightPx: 900,

  /** SVG path rasterization for logo targets (fill-only at high res for hole clarity) */
  svgLogo: {
    canvasSize: 512,
    paddingRatio: 0.06,
    alphaThreshold: 128,
    minFilledPixels: 64,
    pixelJitter: 0.35,
    depthJitter: 0.015,
  },

  /** Custom rounded-square knocked-out badge logos (e.g. GSAP "GS") */
  badge: {
    cornerRadiusRatio: 0.12,
    letterHeightRatio: 0.45,
    fontWeight: 800,
    maxWidthRatio: 0.78,
  },

  /** Combined skills constellation sampling, sizing, and staggered-grid layout */
  skillContourRatio: 0.55,
  skillMinPointShare: 0.03,
  skillPointSizeScale: 0.85,
  skillTierWeights: {
    core: 1.0,
    secondary: 0.9,
  },
  skillMinGapRatio: 0.55,
  layoutJitter: 0.12,
  stack: {
    safeMargin: 0.08,
    bottomCaptionZone: 0.16,
    labelGapRatio: 0.028,
    desktopCols: 4,
    desktopRows: 3,
    desktopCoreSize: 0.13,
    desktopSecondarySize: 0.1,
    mobileCols: 3,
    mobileRows: 4,
    mobileCoreSize: 0.095,
    mobileSecondarySize: 0.075,
    mobileAspectThreshold: 0.9,
    staggerFraction: 0.5,
    relaxIterations: 48,
    relaxPushFactor: 0.55,
    minScaleFactor: 0.8,
    shrinkStep: 0.96,
    shrinkAttempts: 8,
    noiseMultiplier: 0.42,
  },

  /** Final disperse handoff scene into the next section shape */
  handoff: {
    noiseMultiplier: 2.2,
  },

  /** Always-on ambient background dot layer (never joins shape targets) */
  ambient: {
    ratio: 0.15,
    alpha: 0.25,
    size: 1.15,
    driftAmplitude: 0.34,
    driftSpeed: 0.11,
    driftFrequency: 0.36,
    spreadX: 1.55,
    spreadY: 1.55,
    spreadZ: 1.35,
    pointerScale: 0.42,
    boostAlphaScale: 0.48,
  },

  /** Ambient-only landing section scene settings */
  ambientScene: {
    noiseMultiplier: 1.45,
    alpha: 0.48,
    sizeScale: 0.78,
  },

  /** Procedural 3D stylized developer bust (headphones + glasses) for #about */
  bust: {
    desktopHeightRatio: 0.72,
    mobileHeightRatio: 0.54,
    desktopOffsetXRatio: 0.25,
    mobileCenterYRatio: 0.16,
    mobileAlphaScale: 0.44,
    baseYawDeg: -16,
    basePitchDeg: 5,
    swayYawDeg: 10,
    swayPitchDeg: 4,
    idleDriftDeg: 3,
    idleDriftPeriodS: 9,
    jitter: 0.0022,
    rimBoost: 0.78,
    frontBias: 0.34,
    noiseMultiplier: 0.22,
    sizeScale: 0.86,
  },

  /** Pre-baked photo-based particle portrait target (falls back to bust) */
  portrait: {
    defaultSrc: '/assets/portrait-points.bin',
    maxBytes: 2 * 1024 * 1024,
    desktopHeightRatio: 0.72,
    mobileHeightRatio: 0.52,
    desktopOffsetXRatio: 0.25,
    mobileCenterYRatio: 0.16,
    mobileAlphaScale: 0.42,
    depthScale: 1.6,
    jitter: 0.0018,
    toneMin: 0.1,
    toneSizeMin: 0.72,
    toneSizeMax: 1.08,
    toneGammaDark: 1.35,
    toneStrengthDark: 1.0,
    toneStrengthLight: 0.85,
    toneSizeVarianceScale: 0.35,
    noiseMultiplier: 0.08,
    sizeScale: 0.62,
  },

  /** Anchored featured-project cards scene (4 icon-only cards; frame drawn as crisp inline SVG) */
  cards: {
    count: 4,
    desktopAspect: 1,
    tabletAspect: 4 / 3,
    frameRatio: 0,
    iconRatio: 1,
    innerDustRatio: 0,
    strokeWidthRatio: 0.072,
    frameDepthJitter: 0.004,
    dustDepthJitter: 0.024,
    noiseMultiplier: 0.14,
    sizeScale: 1.1,
    ambientAlphaMultiplier: 0.35,
    hoverAlpha: 0.3,
    hoverIconScale: 1.06,
    hoverDriftAmplitude: 0.045,
    hoverLerpSpeed: 7.5,
    progressLerpSpeed: 11,
  },

  /** Section-bound director refresh and transition timing */
  director: {
    refreshDebounceMs: 180,
    viewportAlignRatio: 0.5,
  },

  /** ScrollTrigger pin and resize choreography (total derived from scene list) */
  scroll: {
    nameVh: 160,
    dustVh: 160,
    computerVh: 180,
    dust2Vh: 60,
    stackVh: 100,
    handoffVh: 50,
    scrubSmoothing: 0.6,
    resizeDebounceMs: 180,
    captionAnnounceDebounceMs: 240,
  },

  /** Adaptive quality degradation and one-shot recovery thresholds */
  adaptiveQuality: {
    frameTimeThresholdMs: 24,
    sustainedWindowMs: 2_000,
    recoveryFrameTimeThresholdMs: 18,
    recoveryWindowMs: 5_000,
    recoveryCooldownMs: 10_000,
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
