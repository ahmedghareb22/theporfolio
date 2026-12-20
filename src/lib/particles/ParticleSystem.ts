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
  buildRandomSeedBuffer,
  createParticleMaterial,
  resolvePointSize,
} from './particleMaterial';
import { PARTICLES_CONFIG } from './particles.config';
import { clamp01 } from './seeded-random';
import type { WorldBounds } from './particles.types';

export interface ParticleSystemOptions {
  container: HTMLElement;
  count: number;
  isDark: boolean;
  isSoftwareGl: boolean;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

/**
 * Pure Three.js GPU particle morph engine. Owns renderer, scene, camera,
 * geometry, and shader uniforms with zero per-frame JS allocations.
 */
export class ParticleSystem {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly geometry = new BufferGeometry();
  private readonly material: ShaderMaterial;
  private readonly points: Points;
  private readonly maxCount: number;
  private readonly isSoftwareGl: boolean;

  private readonly colorDark = new Color(PARTICLES_CONFIG.appearance.colorDarkHex);
  private readonly colorLight = new Color(PARTICLES_CONFIG.appearance.colorLightHex);
  private readonly currentColor: Color;
  private readonly targetColor = new Color();

  private readonly pointerTarget = new Vector2(0, 0);
  private readonly pointerCurrent = new Vector2(0, 0);

  private readonly positionAttr: BufferAttribute;
  private readonly fromAttr: BufferAttribute;
  private readonly toAttr: BufferAttribute;
  private currentFromRef: Float32Array | null = null;
  private currentToRef: Float32Array | null = null;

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
  private sceneOpacityTarget = 1;
  private sceneOpacityCurrent = 1;
  private basePointSize: number;
  private sizeScaleTarget = 1;
  private sizeScaleCurrent = 1;
  private elapsedTime = 0;
  private rotationX = 0;
  private rotationY = 0;
  private rotationSpeedY = 0;
  private tiltWeight = 0;
  private currentDpr: number;
  private width: number;
  private height: number;
  private contextLost = false;
  private disposed = false;

  constructor(options: ParticleSystemOptions) {
    this.maxCount = options.count;
    this.isSoftwareGl = options.isSoftwareGl;
    const { renderer: rCfg, appearance: aCfg } = PARTICLES_CONFIG;

    this.width = Math.max(1, options.container.clientWidth || window.innerWidth);
    this.height = Math.max(1, options.container.clientHeight || window.innerHeight);
    this.currentDpr = this.isSoftwareGl
      ? rCfg.softwareGlDpr
      : Math.min(window.devicePixelRatio || 1, rCfg.maxDpr);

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

    const initialFrom = new Float32Array(this.maxCount * 3);
    this.positionAttr = new BufferAttribute(new Float32Array(this.maxCount * 3), 3);
    this.fromAttr = new BufferAttribute(initialFrom, 3);
    this.toAttr = new BufferAttribute(new Float32Array(this.maxCount * 3), 3);
    this.geometry.setAttribute('position', this.positionAttr);
    this.geometry.setAttribute('aFrom', this.fromAttr);
    this.geometry.setAttribute('aTo', this.toAttr);
    this.geometry.setAttribute(
      'aRandom',
      new BufferAttribute(buildRandomSeedBuffer(this.maxCount), 3)
    );
    this.geometry.setDrawRange(0, this.maxCount);

    const created = createParticleMaterial({
      isDark: options.isDark,
      dpr: this.currentDpr,
      width: this.width,
      pointer: this.pointerCurrent,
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
    const programCount = gl.getParameter(gl.CURRENT_PROGRAM);
    console.error('ParticleSystem shader compilation failed:', error, {
      glError: gl.getError(),
      hasProgram: Boolean(programCount),
    });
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

  setTargets(from: Float32Array, to: Float32Array): void {
    if (this.disposed) return;
    const expectedLength = this.maxCount * 3;
    if (from.length !== expectedLength || to.length !== expectedLength) {
      throw new Error(
        `ParticleSystem.setTargets: expected Float32Array length ${expectedLength}, received from=${from.length}, to=${to.length}.`
      );
    }

    if (this.currentFromRef !== from) {
      this.positionAttr.array = from;
      this.positionAttr.needsUpdate = true;
      this.fromAttr.array = from;
      this.fromAttr.needsUpdate = true;
      this.currentFromRef = from;
    }
    if (this.currentToRef !== to) {
      this.toAttr.array = to;
      this.toAttr.needsUpdate = true;
      this.currentToRef = to;
    }
  }

  setProgress(
    progress: number,
    noiseMultiplier = 1,
    rotationSpeedY = 0,
    tiltWeight = 0,
    sceneOpacity = 1,
    sizeScale = 1
  ): void {
    if (this.disposed) return;
    const { uProgress, uNoiseMultiplier } = this.material.uniforms;
    if (uProgress) uProgress.value = clamp01(progress);
    if (uNoiseMultiplier) uNoiseMultiplier.value = noiseMultiplier;
    this.rotationSpeedY = rotationSpeedY;
    this.tiltWeight = clamp01(tiltWeight);
    this.sceneOpacityTarget = clamp01(sceneOpacity);
    this.sizeScaleTarget = Math.max(0.25, sizeScale);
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
    this.geometry.setDrawRange(
      0,
      Math.max(1_000, Math.floor(this.maxCount * countFactor))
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
      const driftPhase =
        (this.elapsedTime / PARTICLES_CONFIG.computerIdleDriftPeriodS) * Math.PI * 2;
      const idleYawDeg = Math.sin(driftPhase) * PARTICLES_CONFIG.computerIdleDriftDeg;
      const targetYaw =
        (this.pointerNdcX * PARTICLES_CONFIG.computerSwayYawDeg + idleYawDeg) *
        degToRad *
        this.tiltWeight;
      const targetPitch =
        -this.pointerNdcY *
        PARTICLES_CONFIG.computerSwayPitchDeg *
        degToRad *
        this.tiltWeight;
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
    this.pointerCurrent.lerp(
      this.pointerTarget,
      1 - Math.exp(-motion.pointerLerpSpeed * dt)
    );
    const dx = this.pointerCurrent.x - this.prevPointerX;
    const dy = this.pointerCurrent.y - this.prevPointerY;
    const instSpeed = dt > 0 ? Math.sqrt(dx * dx + dy * dy) / dt : 0;
    const targetSpeed =
      this.pointerActiveTarget > 0.5
        ? clamp01(instSpeed / motion.pointerSpeedReference)
        : 0;
    this.pointerSpeedCurrent +=
      (targetSpeed - this.pointerSpeedCurrent) *
      (1 - Math.exp(-motion.pointerSpeedSmoothing * dt));

    this.pointerActiveCurrent +=
      (this.pointerActiveTarget - this.pointerActiveCurrent) *
      (1 - Math.exp(-motion.pointerFadeSpeed * dt));
    const themeBlend = 1 - Math.exp(-appearance.themeLerpSpeed * dt);
    this.currentColor.lerp(this.targetColor, themeBlend);
    this.currentOpacity += (this.targetOpacity - this.currentOpacity) * themeBlend;
    this.sceneOpacityCurrent +=
      (this.sceneOpacityTarget - this.sceneOpacityCurrent) *
      (1 - Math.exp(-8 * dt));
    this.sizeScaleCurrent +=
      (this.sizeScaleTarget - this.sizeScaleCurrent) * (1 - Math.exp(-8 * dt));

    const { uTime, uRotateX, uRotateY, uPointerActive, uPointerSpeed, uOpacity, uSize } =
      this.material.uniforms;
    if (uTime) uTime.value = this.elapsedTime;
    if (uRotateX) uRotateX.value = this.rotationX;
    if (uRotateY) uRotateY.value = this.rotationY;
    if (uPointerActive) uPointerActive.value = this.pointerActiveCurrent;
    if (uPointerSpeed) uPointerSpeed.value = this.pointerSpeedCurrent;
    if (uOpacity) uOpacity.value = this.currentOpacity * this.sceneOpacityCurrent;
    if (uSize) uSize.value = this.basePointSize * this.sizeScaleCurrent;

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
