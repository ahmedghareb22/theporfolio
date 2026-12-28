import {
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Points,
  Scene,
  Vector2,
  WebGLRenderer,
  type ShaderMaterial,
  type Vector3,
} from 'three';
import {
  buildGroupAttributeBuffer,
  buildRandomSeedBuffer,
  createParticleMaterial,
  resolvePointSize,
  splitParticleBudget,
} from './particleMaterial';
import { PARTICLES_CONFIG } from './particles.config';
import { clamp01 } from './seeded-random';
import {
  buildParticlePermutation,
  permuteScalar,
  permuteVec3,
  scatterScalar,
  scatterVec3,
  type ParticlePermutation,
} from './shuffle';
import type { SceneTiltConfig, WorldBounds } from './particles.types';

export interface ParticleSystemOptions {
  container: HTMLElement;
  count: number;
  isDark: boolean;
  isSoftwareGl: boolean;
  ambientRatio?: number;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

export interface ParticleStageParams {
  progress: number;
  noiseMultiplier: number;
  rotationSpeedY: number;
  tiltWeight: number;
  tiltConfig?: SceneTiltConfig;
  shapeOpacity: number;
  ambientBoost: number;
  ambientAlphaMultiplier?: number;
  sizeScale: number;
  offsetX: number;
  offsetY: number;
  /** Optional [0..1] tone modulation weight (0 for neutral scenes, 1 for photo portrait). */
  toneWeight?: number;
  /** Optional [0..1] anchor-group transform weights applied independently to aFrom / aTo. */
  anchorFromWeight?: number;
  anchorToWeight?: number;
}

/**
 * Pure Three.js GPU particle morph engine with a persistent ambient layer.
 * Owns renderer, scene, camera, geometry, and shader uniforms with zero
 * per-frame JS allocations.
 */
export class ParticleSystem {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly geometry = new BufferGeometry();
  private readonly material: ShaderMaterial;
  private readonly points: Points;
  private readonly maxCount: number;
  private readonly ambientCount: number;
  private readonly shapeCount: number;
  private readonly isSoftwareGl: boolean;

  private readonly colorDark = new Color(PARTICLES_CONFIG.appearance.colorDarkHex);
  private readonly colorLight = new Color(PARTICLES_CONFIG.appearance.colorLightHex);
  private readonly currentColor: Color;
  private readonly targetColor = new Color();

  private readonly pointerTarget = new Vector2(0, 0);
  private readonly pointerCurrent = new Vector2(0, 0);
  private readonly shapeOffsetTarget = new Vector2(0, 0);
  private readonly shapeOffsetCurrent = new Vector2(0, 0);

  private readonly positionAttr: BufferAttribute;
  private readonly fromAttr: BufferAttribute;
  private readonly toAttr: BufferAttribute;
  private readonly toneFromAttr: BufferAttribute;
  private readonly toneToAttr: BufferAttribute;
  private readonly anchorAttr: BufferAttribute;
  private readonly anchorIconAttr: BufferAttribute;
  private readonly neutralTone: Float32Array;
  private readonly neutralZero: Float32Array;
  private readonly permutation: ParticlePermutation;
  private currentFromRef: Float32Array | null = null;
  private currentToRef: Float32Array | null = null;
  private currentFromToneRef: Float32Array | null = null;
  private currentToToneRef: Float32Array | null = null;
  private currentAnchorRef: Float32Array | null = null;
  private currentAnchorIconRef: Float32Array | null = null;
  private readonly anchorHoverTarget = new Float32Array(PARTICLES_CONFIG.cards.count);
  private readonly anchorHoverCurrent = new Float32Array(PARTICLES_CONFIG.cards.count);
  private readonly anchorProgressTarget = new Float32Array(PARTICLES_CONFIG.cards.count).fill(1);
  private readonly anchorProgressCurrent = new Float32Array(PARTICLES_CONFIG.cards.count).fill(1);
  private ambientLoaded = false;

  private readonly handleContextLost: (event: Event) => void;
  private readonly handleContextRestored: () => void;

  private pointerActiveTarget = 0;
  private pointerActiveCurrent = 0;
  private pointerNdcX = 0;
  private pointerNdcY = 0;
  private prevPointerX = 0;
  private prevPointerY = 0;
  private pointerSpeedCurrent = 0;
  private targetOpacity: number;
  private currentOpacity: number;
  private shapeOpacityTarget = 1;
  private shapeOpacityCurrent = 1;
  private ambientBoostTarget = 0;
  private ambientBoostCurrent = 0;
  private ambientAlphaMultiplierTarget = 1;
  private ambientAlphaMultiplierCurrent = 1;
  private basePointSize: number;
  private sizeScaleTarget = 1;
  private sizeScaleCurrent = 1;
  private toneWeightTarget = 0;
  private toneWeightCurrent = 0;
  private anchorFromWeight = 0;
  private anchorToWeight = 0;
  private toneInvertTarget: number;
  private toneInvertCurrent: number;
  private elapsedTime = 0;
  private rotationX = 0;
  private rotationY = 0;
  private rotationSpeedY = 0;
  private tiltWeight = 0;
  private swayYawDeg: number = PARTICLES_CONFIG.computerSwayYawDeg;
  private swayPitchDeg: number = PARTICLES_CONFIG.computerSwayPitchDeg;
  private idleDriftDeg: number = PARTICLES_CONFIG.computerIdleDriftDeg;
  private idleDriftPeriodS: number = PARTICLES_CONFIG.computerIdleDriftPeriodS;
  private readonly initialDpr: number;
  private currentDpr: number;
  private width: number;
  private height: number;
  private contextLost = false;
  private disposed = false;

  constructor(options: ParticleSystemOptions) {
    this.maxCount = options.count;
    const split = splitParticleBudget(this.maxCount, options.ambientRatio);
    this.ambientCount = split.ambientCount;
    this.shapeCount = split.shapeCount;
    this.permutation = buildParticlePermutation(
      this.maxCount,
      this.ambientCount,
      PARTICLES_CONFIG.seed
    );
    this.isSoftwareGl = options.isSoftwareGl;
    const { renderer: rCfg, appearance: aCfg } = PARTICLES_CONFIG;

    this.width = Math.max(1, options.container.clientWidth || window.innerWidth);
    this.height = Math.max(1, options.container.clientHeight || window.innerHeight);
    this.initialDpr = this.isSoftwareGl
      ? rCfg.softwareGlDpr
      : Math.min(window.devicePixelRatio || 1, rCfg.maxDpr);
    this.currentDpr = this.initialDpr;

    this.camera = new PerspectiveCamera(
      rCfg.cameraFovDeg,
      this.width / this.height,
      rCfg.cameraNear,
      rCfg.cameraFar
    );
    this.camera.position.z = rCfg.cameraZ;

    this.renderer = new WebGLRenderer({
      alpha: true,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.currentDpr);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.setClearColor(0x000000, 0);

    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'block h-full w-full';
    options.container.appendChild(canvas);

    this.handleContextLost = (event: Event) => {
      event.preventDefault();
      this.contextLost = true;
      options.onContextLost?.();
    };
    this.handleContextRestored = () => {
      this.contextLost = false;
      options.onContextRestored?.();
    };
    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.positionAttr = new BufferAttribute(new Float32Array(this.maxCount * 3), 3);
    this.fromAttr = new BufferAttribute(new Float32Array(this.maxCount * 3), 3);
    this.toAttr = new BufferAttribute(new Float32Array(this.maxCount * 3), 3);
    const toneFromInit = new Float32Array(this.maxCount).fill(1);
    const toneToInit = new Float32Array(this.maxCount).fill(1);
    this.toneFromAttr = new BufferAttribute(toneFromInit, 1);
    this.toneToAttr = new BufferAttribute(toneToInit, 1);
    this.anchorAttr = new BufferAttribute(new Float32Array(this.maxCount), 1);
    this.anchorIconAttr = new BufferAttribute(new Float32Array(this.maxCount), 1);
    this.neutralTone = new Float32Array(this.shapeCount).fill(1);
    this.neutralZero = new Float32Array(this.shapeCount);
    this.geometry.setAttribute('position', this.positionAttr);
    this.geometry.setAttribute('aFrom', this.fromAttr);
    this.geometry.setAttribute('aTo', this.toAttr);
    this.geometry.setAttribute('aToneFrom', this.toneFromAttr);
    this.geometry.setAttribute('aToneTo', this.toneToAttr);
    this.geometry.setAttribute('aAnchor', this.anchorAttr);
    this.geometry.setAttribute('aAnchorIcon', this.anchorIconAttr);
    this.geometry.setAttribute(
      'aRandom',
      new BufferAttribute(
        permuteVec3(buildRandomSeedBuffer(this.maxCount), this.permutation.gpuToLogical),
        3
      )
    );
    this.geometry.setAttribute(
      'aGroup',
      new BufferAttribute(
        permuteScalar(
          buildGroupAttributeBuffer(this.maxCount, this.ambientCount),
          this.permutation.gpuToLogical
        ),
        1
      )
    );
    this.geometry.setDrawRange(0, this.maxCount);

    const created = createParticleMaterial({
      isDark: options.isDark,
      dpr: this.currentDpr,
      width: this.width,
      pointer: this.pointerCurrent,
      shapeOffset: this.shapeOffsetCurrent,
    });
    this.basePointSize = resolvePointSize(this.width);
    this.material = created.material;
    this.currentColor = created.currentColor;
    this.targetColor.copy(this.currentColor);
    this.currentOpacity = options.isDark ? aCfg.baseOpacityDark : aCfg.baseOpacityLight;
    this.targetOpacity = this.currentOpacity;
    this.toneInvertCurrent = options.isDark ? 0 : 1;
    this.toneInvertTarget = this.toneInvertCurrent;

    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.scene.add(this.points);

    try {
      this.renderer.compile(this.scene, this.camera);
    } catch (error) {
      this.logShaderCompileDiagnostics(error);
      this.dispose();
      throw error;
    }
  }

  private logShaderCompileDiagnostics(error: unknown): void {
    const gl = this.renderer.getContext();
    console.error('ParticleSystem shader compilation failed:', error, {
      glError: gl.getError(),
      hasProgram: Boolean(gl.getParameter(gl.CURRENT_PROGRAM)),
    });
  }

  getAmbientCount(): number {
    return this.ambientCount;
  }

  getShapeCount(): number {
    return this.shapeCount;
  }

  getWorldBounds(): WorldBounds {
    const { cameraFovDeg, cameraZ } = PARTICLES_CONFIG.renderer;
    const height = 2 * Math.tan((cameraFovDeg * Math.PI) / 360) * cameraZ;
    const aspect = this.height > 0 ? this.width / this.height : 16 / 9;
    return { width: height * aspect, height, depth: PARTICLES_CONFIG.dust.depthRange };
  }

  getRenderer(): WebGLRenderer {
    return this.renderer;
  }

  /** Uploads deterministic positions for the always-on ambient particle slice. */
  setAmbientPositions(ambient: Float32Array): void {
    if (this.disposed) return;
    const expected = this.ambientCount * 3;
    if (ambient.length !== expected) {
      throw new Error(
        `ParticleSystem.setAmbientPositions: expected ${expected}, received ${ambient.length}.`
      );
    }
    const { ambientSlots } = this.permutation;
    scatterVec3(ambient, ambientSlots, this.positionAttr.array as Float32Array);
    scatterVec3(ambient, ambientSlots, this.fromAttr.array as Float32Array);
    scatterVec3(ambient, ambientSlots, this.toAttr.array as Float32Array);
    this.positionAttr.needsUpdate = true;
    this.fromAttr.needsUpdate = true;
    this.toAttr.needsUpdate = true;
    this.ambientLoaded = true;
  }

  /** Uploads shape morph buffers (plus optional tone & anchor masks) via deterministic permuted slots. */
  setTargets(
    from: Float32Array,
    to: Float32Array,
    fromTone?: Float32Array,
    toTone?: Float32Array,
    anchors?: Float32Array,
    iconMask?: Float32Array
  ): void {
    if (this.disposed) return;
    const expected = this.shapeCount * 3;
    if (from.length !== expected || to.length !== expected) {
      throw new Error(
        `ParticleSystem.setTargets: expected Float32Array length ${expected}, received from=${from.length}, to=${to.length}.`
      );
    }
    const { shapeSlots } = this.permutation;
    if (this.currentFromRef !== from) {
      scatterVec3(from, shapeSlots, this.positionAttr.array as Float32Array);
      scatterVec3(from, shapeSlots, this.fromAttr.array as Float32Array);
      this.positionAttr.needsUpdate = true;
      this.fromAttr.needsUpdate = true;
      this.currentFromRef = from;
    }
    if (this.currentToRef !== to) {
      scatterVec3(to, shapeSlots, this.toAttr.array as Float32Array);
      this.toAttr.needsUpdate = true;
      this.currentToRef = to;
    }
    const resolvedFromTone =
      fromTone && fromTone.length === this.shapeCount ? fromTone : this.neutralTone;
    const resolvedToTone =
      toTone && toTone.length === this.shapeCount ? toTone : this.neutralTone;
    if (this.currentFromToneRef !== resolvedFromTone) {
      scatterScalar(resolvedFromTone, shapeSlots, this.toneFromAttr.array as Float32Array);
      this.toneFromAttr.needsUpdate = true;
      this.currentFromToneRef = resolvedFromTone;
    }
    if (this.currentToToneRef !== resolvedToTone) {
      scatterScalar(resolvedToTone, shapeSlots, this.toneToAttr.array as Float32Array);
      this.toneToAttr.needsUpdate = true;
      this.currentToToneRef = resolvedToTone;
    }
    const resolvedAnchors =
      anchors && anchors.length === this.shapeCount ? anchors : this.neutralZero;
    const resolvedIconMask =
      iconMask && iconMask.length === this.shapeCount ? iconMask : this.neutralZero;
    if (this.currentAnchorRef !== resolvedAnchors) {
      scatterScalar(resolvedAnchors, shapeSlots, this.anchorAttr.array as Float32Array);
      this.anchorAttr.needsUpdate = true;
      this.currentAnchorRef = resolvedAnchors;
    }
    if (this.currentAnchorIconRef !== resolvedIconMask) {
      scatterScalar(resolvedIconMask, shapeSlots, this.anchorIconAttr.array as Float32Array);
      this.anchorIconAttr.needsUpdate = true;
      this.currentAnchorIconRef = resolvedIconMask;
    }
    if (!this.ambientLoaded) {
      this.positionAttr.needsUpdate = true;
    }
  }

  /** Writes live viewport world center offsets & scales for up to 4 DOM-anchored groups. */
  setAnchorTransforms(offsets: Float32Array, scales: Float32Array): void {
    if (this.disposed) return;
    const uOffset = this.material.uniforms.uAnchorOffset?.value as Vector3[] | undefined;
    const uScale = this.material.uniforms.uAnchorScale?.value as number[] | undefined;
    if (!uOffset || !uScale) return;
    const max = Math.min(PARTICLES_CONFIG.cards.count, uOffset.length, uScale.length);
    for (let i = 0; i < max; i += 1) {
      uOffset[i]?.set(
        offsets[i * 3] ?? 0,
        offsets[i * 3 + 1] ?? 0,
        offsets[i * 3 + 2] ?? 0
      );
      uScale[i] = scales[i] ?? 1;
    }
  }

  /** Sets hover/focus reveal target for one anchored card group (0..3). */
  setAnchorHover(index: number, active: boolean): void {
    if (index < 0 || index >= this.anchorHoverTarget.length) return;
    this.anchorHoverTarget[index] = active ? 1 : 0;
  }

  /** Sets assembly progress [0..1] for one anchored card group (0..3). Invalid values default to 1. */
  setAnchorProgress(index: number, progress: number, instant = false): void {
    if (index < 0 || index >= this.anchorProgressTarget.length) return;
    const clamped = clamp01(Number.isFinite(progress) ? progress : 1);
    this.anchorProgressTarget[index] = clamped;
    if (instant) {
      this.anchorProgressCurrent[index] = clamped;
      const uProg = this.material.uniforms.uAnchorProgress?.value as number[] | undefined;
      if (uProg) uProg[index] = clamped;
    }
  }

  setStageParams(params: ParticleStageParams): void {
    if (this.disposed) return;
    const { uProgress, uNoiseMultiplier } = this.material.uniforms;
    if (uProgress) uProgress.value = clamp01(params.progress);
    if (uNoiseMultiplier) uNoiseMultiplier.value = params.noiseMultiplier;
    this.rotationSpeedY = params.rotationSpeedY;
    this.tiltWeight = clamp01(params.tiltWeight);
    if (params.tiltConfig) {
      this.swayYawDeg = params.tiltConfig.swayYawDeg;
      this.swayPitchDeg = params.tiltConfig.swayPitchDeg;
      this.idleDriftDeg = params.tiltConfig.idleDriftDeg;
      this.idleDriftPeriodS = Math.max(0.5, params.tiltConfig.idleDriftPeriodS);
    } else {
      this.swayYawDeg = PARTICLES_CONFIG.computerSwayYawDeg;
      this.swayPitchDeg = PARTICLES_CONFIG.computerSwayPitchDeg;
      this.idleDriftDeg = PARTICLES_CONFIG.computerIdleDriftDeg;
      this.idleDriftPeriodS = PARTICLES_CONFIG.computerIdleDriftPeriodS;
    }
    this.shapeOpacityTarget = clamp01(params.shapeOpacity);
    this.ambientBoostTarget = clamp01(params.ambientBoost);
    const nextAmbientMul = params.ambientAlphaMultiplier;
    this.ambientAlphaMultiplierTarget =
      typeof nextAmbientMul === 'number' && Number.isFinite(nextAmbientMul)
        ? clamp01(nextAmbientMul)
        : 1;
    this.sizeScaleTarget = Math.max(0.25, params.sizeScale);
    this.toneWeightTarget = clamp01(params.toneWeight ?? 0);
    this.anchorFromWeight = clamp01(params.anchorFromWeight ?? 0);
    this.anchorToWeight = clamp01(params.anchorToWeight ?? 0);
    this.shapeOffsetTarget.set(params.offsetX, params.offsetY);
  }

  setPointer(ndcX: number, ndcY: number, active: boolean): void {
    const bounds = this.getWorldBounds();
    this.pointerTarget.set(ndcX * bounds.width * 0.5, ndcY * bounds.height * 0.5);
    this.pointerNdcX = active ? Math.max(-1, Math.min(1, ndcX)) : 0;
    this.pointerNdcY = active ? Math.max(-1, Math.min(1, ndcY)) : 0;
    this.pointerActiveTarget = active ? 1 : 0;
  }

  setTheme(isDark: boolean): void {
    const { baseOpacityDark, baseOpacityLight } = PARTICLES_CONFIG.appearance;
    this.targetColor.copy(isDark ? this.colorDark : this.colorLight);
    this.targetOpacity = isDark ? baseOpacityDark : baseOpacityLight;
    this.toneInvertTarget = isDark ? 0 : 1;
  }

  applyAdaptiveQuality(countFactor: number, dprFactor: number): void {
    if (this.disposed) return;
    const minVisible = Math.min(this.maxCount, this.ambientCount + 500);
    this.geometry.setDrawRange(
      0,
      Math.max(minVisible, Math.floor(this.maxCount * countFactor))
    );
    if (this.isSoftwareGl) return;
    const nextDpr = Math.max(
      PARTICLES_CONFIG.adaptiveQuality.minDpr,
      this.currentDpr * dprFactor
    );
    if (nextDpr >= this.currentDpr) return;
    this.currentDpr = nextDpr;
    this.renderer.setPixelRatio(this.currentDpr);
    this.renderer.setSize(this.width, this.height, false);
    if (this.material.uniforms.uPixelRatio)
      this.material.uniforms.uPixelRatio.value = this.currentDpr;
  }

  restoreAdaptiveQuality(): void {
    if (this.disposed) return;
    this.geometry.setDrawRange(0, this.maxCount);
    if (this.isSoftwareGl || this.currentDpr >= this.initialDpr) return;
    this.currentDpr = this.initialDpr;
    this.renderer.setPixelRatio(this.currentDpr);
    this.renderer.setSize(this.width, this.height, false);
    if (this.material.uniforms.uPixelRatio)
      this.material.uniforms.uPixelRatio.value = this.currentDpr;
  }

  resize(width: number, height: number): void {
    if (this.disposed) return;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
    this.basePointSize = resolvePointSize(this.width);
    if (this.material.uniforms.uSize)
      this.material.uniforms.uSize.value = this.basePointSize * this.sizeScaleCurrent;
  }

  render(deltaSeconds: number): void {
    if (this.disposed || this.contextLost) return;
    const { motion, appearance } = PARTICLES_CONFIG;
    const dt = Math.min(motion.maxDeltaS, Math.max(0, deltaSeconds));
    this.elapsedTime += dt;

    const swayFactor = 1 - Math.exp(-PARTICLES_CONFIG.computer.tiltLerpSpeed * dt);
    if (this.tiltWeight > 0.001) {
      const degToRad = Math.PI / 180;
      const driftPhase = (this.elapsedTime / this.idleDriftPeriodS) * Math.PI * 2;
      const idleYawDeg = Math.sin(driftPhase) * this.idleDriftDeg;
      const targetYaw = (this.pointerNdcX * this.swayYawDeg + idleYawDeg) * degToRad * this.tiltWeight;
      const targetPitch = -this.pointerNdcY * this.swayPitchDeg * degToRad * this.tiltWeight;
      this.rotationY += (targetYaw - this.rotationY) * swayFactor;
      this.rotationX += (targetPitch - this.rotationX) * swayFactor;
    } else if (this.rotationSpeedY > 0.0005) {
      this.rotationY += this.rotationSpeedY * dt;
      this.rotationX += (0 - this.rotationX) * (1 - Math.exp(-3.2 * dt));
    } else {
      const settle = 1 - Math.exp(-3.2 * dt);
      this.rotationY += (0 - this.rotationY) * settle;
      this.rotationX += (0 - this.rotationX) * settle;
    }

    this.prevPointerX = this.pointerCurrent.x;
    this.prevPointerY = this.pointerCurrent.y;
    this.pointerCurrent.lerp(this.pointerTarget, 1 - Math.exp(-motion.pointerLerpSpeed * dt));
    const dx = this.pointerCurrent.x - this.prevPointerX;
    const dy = this.pointerCurrent.y - this.prevPointerY;
    const instSpeed = dt > 0 ? Math.sqrt(dx * dx + dy * dy) / dt : 0;
    const targetSpeed = this.pointerActiveTarget > 0.5 ? clamp01(instSpeed / motion.pointerSpeedReference) : 0;
    this.pointerSpeedCurrent += (targetSpeed - this.pointerSpeedCurrent) * (1 - Math.exp(-motion.pointerSpeedSmoothing * dt));
    this.pointerActiveCurrent += (this.pointerActiveTarget - this.pointerActiveCurrent) * (1 - Math.exp(-motion.pointerFadeSpeed * dt));

    const smoothBlend = 1 - Math.exp(-8 * dt);
    const themeBlend = 1 - Math.exp(-appearance.themeLerpSpeed * dt);
    const hoverBlend = 1 - Math.exp(-PARTICLES_CONFIG.cards.hoverLerpSpeed * dt);
    this.currentColor.lerp(this.targetColor, themeBlend);
    this.currentOpacity += (this.targetOpacity - this.currentOpacity) * themeBlend;
    this.shapeOpacityCurrent += (this.shapeOpacityTarget - this.shapeOpacityCurrent) * smoothBlend;
    this.ambientBoostCurrent += (this.ambientBoostTarget - this.ambientBoostCurrent) * smoothBlend;
    this.ambientAlphaMultiplierCurrent +=
      (this.ambientAlphaMultiplierTarget - this.ambientAlphaMultiplierCurrent) * smoothBlend;
    this.sizeScaleCurrent += (this.sizeScaleTarget - this.sizeScaleCurrent) * smoothBlend;
    this.toneWeightCurrent += (this.toneWeightTarget - this.toneWeightCurrent) * smoothBlend;
    this.toneInvertCurrent += (this.toneInvertTarget - this.toneInvertCurrent) * themeBlend;
    this.shapeOffsetCurrent.lerp(this.shapeOffsetTarget, smoothBlend);

    const pCfg = PARTICLES_CONFIG.portrait;
    const themeToneStrength =
      pCfg.toneStrengthDark +
      (pCfg.toneStrengthLight - pCfg.toneStrengthDark) * this.toneInvertCurrent;

    const u = this.material.uniforms;
    const uAnchorHover = u.uAnchorHover?.value as number[] | undefined;
    if (uAnchorHover) {
      for (let i = 0; i < this.anchorHoverCurrent.length; i += 1) {
        const prev = this.anchorHoverCurrent[i] ?? 0;
        const target = this.anchorHoverTarget[i] ?? 0;
        const next = prev + (target - prev) * hoverBlend;
        this.anchorHoverCurrent[i] = next;
        uAnchorHover[i] = next;
      }
    }
    const progressBlend = 1 - Math.exp(-PARTICLES_CONFIG.cards.progressLerpSpeed * dt);
    const uAnchorProgress = u.uAnchorProgress?.value as number[] | undefined;
    if (uAnchorProgress) {
      for (let i = 0; i < this.anchorProgressCurrent.length; i += 1) {
        const prev = this.anchorProgressCurrent[i] ?? 1;
        const target = this.anchorProgressTarget[i] ?? 1;
        const next = prev + (target - prev) * progressBlend;
        this.anchorProgressCurrent[i] = next;
        uAnchorProgress[i] = next;
      }
    }

    if (u.uTime) u.uTime.value = this.elapsedTime;
    if (u.uRotateX) u.uRotateX.value = this.rotationX;
    if (u.uRotateY) u.uRotateY.value = this.rotationY;
    if (u.uPointerActive) u.uPointerActive.value = this.pointerActiveCurrent;
    if (u.uPointerSpeed) u.uPointerSpeed.value = this.pointerSpeedCurrent;
    if (u.uOpacity) u.uOpacity.value = this.currentOpacity;
    if (u.uShapeOpacity) u.uShapeOpacity.value = this.shapeOpacityCurrent;
    if (u.uAmbientBoost) u.uAmbientBoost.value = this.ambientBoostCurrent;
    if (u.uAmbientAlphaMultiplier)
      u.uAmbientAlphaMultiplier.value = this.ambientAlphaMultiplierCurrent;
    if (u.uSize) u.uSize.value = this.basePointSize * this.sizeScaleCurrent;
    if (u.uToneInvert) u.uToneInvert.value = this.toneInvertCurrent;
    if (u.uToneStrength) u.uToneStrength.value = this.toneWeightCurrent * themeToneStrength;
    if (u.uAnchorFromWeight) u.uAnchorFromWeight.value = this.anchorFromWeight;
    if (u.uAnchorToWeight) u.uAnchorToWeight.value = this.anchorToWeight;

    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored, false);
    this.scene.remove(this.points);
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
    canvas.parentElement?.removeChild(canvas);
  }
}
