import type { Locale } from '@/types';

export type DeviceTier = 'desktop' | 'tablet' | 'mobile' | 'low';

export type ViewportBucket = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type TargetProviderId = 'text' | 'dust' | 'computer';

export type SceneId = 'name' | 'dust' | 'computer';

export type SceneCaptionKey = 'nameSceneLabel' | 'dustCaption' | 'sphereCaption';

export type CaptionAnchor = 'center' | 'bottom';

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
  /** Whether horizontal pointer position gently tilts this scene around Y */
  tiltByPointer?: boolean;
}

export interface ResolvedMorphState {
  fromScene: SceneDefinition;
  toScene: SceneDefinition;
  morphT: number;
  noiseMultiplier: number;
  rotationSpeedY: number;
  tiltWeight: number;
}
