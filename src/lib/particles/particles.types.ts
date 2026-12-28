import type { SkillLogoItem } from './skills.config';
import type { Locale } from '@/types';

export type DeviceTier = 'desktop' | 'tablet' | 'mobile' | 'low';

export type ViewportBucket = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type TargetProviderId =
  | 'text'
  | 'dust'
  | 'computer'
  | 'skillsConstellation'
  | 'bust'
  | 'cards'
  | 'ambient';

export type SceneId = 'name' | 'dust' | 'computer' | 'dust2' | 'stack' | 'handoff';

export type SceneCaptionKey =
  | 'nameSceneLabel'
  | 'dustCaption'
  | 'sphereCaption'
  | 'dust2Caption'
  | 'stackCaption'
  | 'handoffLabel';

export type CaptionAnchor = 'center' | 'bottom';

export type SceneSide = 'start' | 'end' | 'center';

export interface WorldBounds {
  width: number;
  height: number;
  depth: number;
}

export interface TargetGenerationContext {
  count: number;
  seed: number;
  bounds: WorldBounds;
  locale: Locale;
  text: string;
  fontFamily: string;
  aspect: number;
  skills?: readonly SkillLogoItem[];
  headerHeightPx?: number;
  viewportHeightPx?: number;
  badgeFontFamily?: string;
  badgeFontVerified?: boolean;
}

export interface SceneDefinition {
  id: SceneId;
  targetProvider: TargetProviderId;
  captionKey: SceneCaptionKey;
  /** Normalized scroll progress [0..1] when this scene begins morphing in */
  enter: number;
  /** Normalized scroll progress [0..1] when this scene finishes morphing in */
  settle: number;
  /** Normalized scroll progress [0..1] when this scene finishes holding / exits */
  exit: number;
  /** Optional caption opacity window [fadeInStart, fullStart, fullEnd, fadeOutEnd] */
  captionWindow?: readonly [number, number, number, number];
  /** Vertical placement anchor for the scene caption */
  captionAnchor?: CaptionAnchor;
  /** Whether static identity copy (role/location) is shown during this scene */
  showIdentity?: boolean;
  /** Multiplier applied to idle shader noise amplitude during this scene */
  noiseMultiplier: number;
  /** Angular velocity (rad/s) around Y axis while settled on this scene */
  rotationSpeedY: number;
  /** Whether pointer position gently tilts this scene around Y/X */
  tiltByPointer?: boolean;
  /** Optional point-size multiplier while settled on this scene (defaults to 1) */
  sizeScale?: number;
  /** Duration weight in viewport-height units used to build timeline dynamically */
  scrollVh: number;
}

export interface SceneTiltConfig {
  weight: number;
  swayYawDeg: number;
  swayPitchDeg: number;
  idleDriftDeg: number;
  idleDriftPeriodS: number;
}

export interface SceneAnchorsConfig {
  /** CSS selector matching DOM elements that anchor particle groups in order. */
  selector: string;
  /** Maximum number of anchored groups bound to this scene (1..4). */
  count: number;
}

/** Data-driven section scene definition consumed by the pure Scene Director. */
export interface LandingSceneDefinition {
  id: string;
  anchor: string;
  shape: TargetProviderId;
  captionKey?: SceneCaptionKey;
  /** Fraction [0..1] of the section height where the shape hold starts. */
  holdStart: number;
  /** Fraction [0..1] of the section height where the shape hold ends. */
  holdEnd: number;
  /** Horizontal alignment side relative to reading direction (LTR/RTL). */
  side: SceneSide;
  /** Optional ambient prominence boost [0..1] while active. */
  ambientBoost?: number;
  /** Optional ambient background alpha multiplier (defaults to 1). */
  ambientAlphaMultiplier?: number;
  /** Optional desktop shape opacity multiplier (defaults to 1). */
  shapeOpacity?: number;
  /** Optional mobile shape opacity multiplier (defaults to shapeOpacity). */
  mobileShapeOpacity?: number;
  /** Optional point-size multiplier (defaults to 1). */
  sizeScale?: number;
  /** Optional idle noise multiplier (defaults to 1). */
  noiseMultiplier?: number;
  /** Optional interactive pointer sway & idle drift tuning. */
  tilt?: SceneTiltConfig;
  /** Optional generic anchored DOM group binding for scenes whose shapes track elements. */
  anchors?: SceneAnchorsConfig;
}

export interface ResolvedMorphState {
  fromScene: SceneDefinition;
  toScene: SceneDefinition;
  morphT: number;
  noiseMultiplier: number;
  rotationSpeedY: number;
  tiltWeight: number;
  opacity: number;
  sizeScale: number;
}

export interface ParticleBudgetSplit {
  ambientCount: number;
  shapeCount: number;
}
