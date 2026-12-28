export {
  computeSectionHoldIntervals,
  resolveDirectorState,
  resolveStageMorphPair,
} from './director';
export {
  buildGroupAttributeBuffer,
  splitParticleBudget,
} from './particleMaterial';
export { PARTICLES_CONFIG } from './particles.config';
export { ParticleSystem } from './ParticleSystem';
export {
  buildParticleScenes,
  getCaptionOpacity,
  getIdentityOpacity,
  getTotalScrollVh,
  LANDING_SCENES,
  PARTICLE_SCENES,
  resolveSceneMorph,
} from './scenes.config';
export {
  getDeviceTier,
  getParticleCountForTier,
  getViewportBucket,
  probeWebGL,
} from './seeded-random';
export {
  buildParticlePermutation,
  permuteScalar,
  permuteVec3,
  scatterScalar,
  scatterVec3,
} from './shuffle';
export type { ParticlePermutation } from './shuffle';
export { getSkillListSignature, SKILL_LOGOS } from './skills.config';
export { ambientTarget } from './targets/ambientTarget';
export { bustTarget } from './targets/bustTarget';
export {
  CARD_FRAME_RATIOS,
  buildCardImageClipPath,
  getCardIconPlacement,
  getChamferPolygon,
  isInsideCardBody,
} from './targets/cardFrameGeometry';
export { writeCardFrameGeometry } from './targets/cardFrameSampling';
export {
  buildCardAnchorAttributeBuffer,
  computeAnchorUniformsFromRects,
  splitCardParticleCounts,
} from './targets/cardsMath';
export { cardsTarget } from './targets/cardsTarget';
export type { CardFrameStyle, Point2D } from './targets/cardFrameGeometry';
export { PARTICLE_ICONS } from './targets/particleIcons.config';
export { rasterizeStrokeIconMask } from './targets/strokePathTarget';
export {
  isSafePortraitSrc,
  parsePortraitPointsBinary,
  resamplePortraitPoints,
} from './targets/portraitBinary';
export {
  buildPortraitTarget,
  clearPortraitCache,
  loadPortraitPoints,
  prefetchPortraitPoints,
} from './targets/portraitTarget';
export {
  computeHeaderInsetPx,
  computeHeaderInsetWorld,
  readSiteHeaderHeightPx,
} from './targets/headerInset';
export { computeSkillConstellationLayout } from './targets/layout';
export {
  clearTargetCache,
  getOrCreateTarget,
  getOrCreateTargetMap,
} from './targets/targetCache';
export { resolveLocaleFontFamily, waitForLocaleFont } from './targets/fontLoader';
export type {
  ComputedHoldInterval,
  DirectorState,
  MeasuredSection,
  StageTargetPair,
} from './director';
export type {
  CaptionAnchor,
  DeviceTier,
  LandingSceneDefinition,
  ParticleBudgetSplit,
  ResolvedMorphState,
  SceneAnchorsConfig,
  SceneCaptionKey,
  SceneDefinition,
  SceneId,
  SceneSide,
  SceneTiltConfig,
  TargetProviderId,
  ViewportBucket,
  WorldBounds,
} from './particles.types';
export type { ParticleStageParams } from './ParticleSystem';
export type {
  BadgeSkillLogoItem,
  SkillLogoItem,
  SkillTier,
  SvgSkillLogoItem,
} from './skills.config';
export type { AnchorUniformFrame, DocumentRect } from './targets/cardsMath';
export type { BuildCardsTargetOptions, CardsTargetBuffers } from './targets/cardsTarget';
export type { SkillLayoutNode, StackLayoutResult } from './targets/layout';
export type { ParticleIconDefinition } from './targets/particleIcons.config';
export type {
  ParsedPortraitPoints,
  PortraitTargetBuffers,
  ResamplePortraitOptions,
} from './targets/portraitBinary';
export type {
  BuildPortraitTargetConfig,
  BuildPortraitTargetResult,
} from './targets/portraitTarget';
