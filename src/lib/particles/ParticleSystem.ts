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
  sizeScale: number;
  offsetX: number;
  offsetY: number;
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
  private currentFromRef: Float32Array | null = null;
  private currentToRef: Float32Array | null = null;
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
  private basePointSize: number;
  private sizeScaleTarget = 1;
  private sizeScaleCurrent = 1;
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
    this.geometry.setAttribute('position', this.positionAttr);
    this.geometry.setAttribute('aFrom', this.fromAttr);
    this.geometry.setAttribute('aTo', this.toAttr);
    this.geometry.setAttribute(
      'aRandom',
      new BufferAttribute(buildRandomSeedBuffer(this.maxCount), 3)
    );
    this.geometry.setAttribute(
      'aGroup',
      new BufferAttribute(buildGroupAttributeBuffer(this.maxCount, this.ambientCount), 1)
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
    (this.positionAttr.array as Float32Array).set(ambient, 0);
    (this.fromAttr.array as Float32Array).set(ambient, 0);
    (this.toAttr.array as Float32Array).set(ambient, 0);
    this.positionAttr.needsUpdate = true;
    this.fromAttr.needsUpdate = true;
    this.toAttr.needsUpdate = true;
    this.ambientLoaded = true;
  }

  /** Uploads shape morph buffers into the shape slice [ambientCount..maxCount). */
  setTargets(from: Float32Array, to: Float32Array): void {
    if (this.disposed) return;
    const expected = this.shapeCount * 3;
    if (from.length !== expected || to.length !== expected) {
      throw new Error(
        `ParticleSystem.setTargets: expected Float32Array length ${expected}, received from=${from.length}, to=${to.length}.`
      );
    }
    const offset = this.ambientCount * 3;
    if (this.currentFromRef !== from) {
      (this.positionAttr.array as Float32Array).set(from, offset);
      (this.fromAttr.array as Float32Array).set(from, offset);
      this.positionAttr.needsUpdate = true;
      this.fromAttr.needsUpdate = true;
      this.currentFromRef = from;
    }
    if (this.currentToRef !== to) {
      (this.toAttr.array as Float32Array).set(to, offset);
      this.toAttr.needsUpdate = true;
      this.currentToRef = to;
    }
    if (!this.ambientLoaded) {
      this.positionAttr.needsUpdate = true;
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
    this.sizeScaleTarget = Math.max(0.25, params.sizeScale);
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
    this.currentColor.lerp(this.targetColor, themeBlend);
    this.currentOpacity += (this.targetOpacity - this.currentOpacity) * themeBlend;
    this.shapeOpacityCurrent += (this.shapeOpacityTarget - this.shapeOpacityCurrent) * smoothBlend;
    this.ambientBoostCurrent += (this.ambientBoostTarget - this.ambientBoostCurrent) * smoothBlend;
    this.sizeScaleCurrent += (this.sizeScaleTarget - this.sizeScaleCurrent) * smoothBlend;
    this.shapeOffsetCurrent.lerp(this.shapeOffsetTarget, smoothBlend);

    const u = this.material.uniforms;
    if (u.uTime) u.uTime.value = this.elapsedTime;
    if (u.uRotateX) u.uRotateX.value = this.rotationX;
    if (u.uRotateY) u.uRotateY.value = this.rotationY;
    if (u.uPointerActive) u.uPointerActive.value = this.pointerActiveCurrent;
    if (u.uPointerSpeed) u.uPointerSpeed.value = this.pointerSpeedCurrent;
    if (u.uOpacity) u.uOpacity.value = this.currentOpacity;
    if (u.uShapeOpacity) u.uShapeOpacity.value = this.shapeOpacityCurrent;
    if (u.uAmbientBoost) u.uAmbientBoost.value = this.ambientBoostCurrent;
    if (u.uSize) u.uSize.value = this.basePointSize * this.sizeScaleCurrent;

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
