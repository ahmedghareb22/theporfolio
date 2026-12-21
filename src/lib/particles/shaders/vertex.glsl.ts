import { SIMPLEX_NOISE_3D_GLSL } from './snoise.glsl';

/**
 * Custom GLSL vertex shader for constant-count GPU particle morphing +
 * an always-on ambient background layer distinguished by `aGroup`.
 *   aGroup = 0.0 -> ambient dots (curl-inspired drift, low alpha, never morph)
 *   aGroup = 1.0 -> shape particles (morph, rotation, offset, cursor scatter)
 */
export const PARTICLE_VERTEX_SHADER = /* glsl */ `
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec3 aRandom;
attribute float aGroup;

uniform float uProgress;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uPointerSpeed;
uniform float uPointerRadius;
uniform float uPointerMaxDisplacement;
uniform float uPointerStrength;
uniform float uPointerSwirl;
uniform float uPointerSizeBoost;
uniform float uSize;
uniform float uSizeVariance;
uniform float uMinPointSize;
uniform float uMaxPointSize;
uniform float uPixelRatio;
uniform float uNoiseAmplitude;
uniform float uNoiseFrequency;
uniform float uNoiseSpeed;
uniform float uNoiseMultiplier;
uniform float uMorphSpread;
uniform float uMorphDepthArc;
uniform float uDepthFadeNear;
uniform float uDepthFadeFar;
uniform float uRotateX;
uniform float uRotateY;
uniform vec2 uShapeOffset;
uniform float uShapeOpacity;
uniform float uAmbientAlpha;
uniform float uAmbientSize;
uniform float uAmbientDrift;
uniform float uAmbientDriftSpeed;
uniform float uAmbientDriftFreq;
uniform float uAmbientPointerScale;
uniform float uAmbientBoost;
uniform float uAmbientBoostAlphaScale;

varying float vAlpha;

${SIMPLEX_NOISE_3D_GLSL}

float easeInOutCubic(float t) {
  float clamped = clamp(t, 0.0, 1.0);
  if (clamped < 0.5) return 4.0 * clamped * clamped * clamped;
  float u = max(0.0, -2.0 * clamped + 2.0);
  return 1.0 - (u * u * u) * 0.5;
}

vec3 rotateAroundY(vec3 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

vec3 rotateAroundX(vec3 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}

// Divergence-free curl-like drift approximation using three phase-shifted fields
vec3 ambientCurlDrift(vec3 p, float t, float seedOffset) {
  vec3 q = p * uAmbientDriftFreq + vec3(seedOffset * 4.7, t, t * 0.63);
  float e = 0.25;
  float n1 = snoise(q + vec3(0.0, e, 0.0)) - snoise(q - vec3(0.0, e, 0.0));
  float n2 = snoise(q + vec3(0.0, 0.0, e)) - snoise(q - vec3(0.0, 0.0, e));
  float n3 = snoise(q + vec3(e, 0.0, 0.0)) - snoise(q - vec3(e, 0.0, 0.0));
  return vec3(n2 - n1, n3 - n2, n1 - n3) * uAmbientDrift;
}

void main() {
  float isAmbient = 1.0 - step(0.5, aGroup);
  vec3 pos;
  float sizeBase;
  float groupAlpha;
  float pointerScale;

  if (isAmbient > 0.5) {
    // Always-on ambient dots stay in their volumetric cloud and drift gently
    pos = aFrom + ambientCurlDrift(aFrom, uTime * uAmbientDriftSpeed, aRandom.z);
    sizeBase = uAmbientSize;
    groupAlpha = uAmbientAlpha * (1.0 + uAmbientBoost * uAmbientBoostAlphaScale);
    pointerScale = uAmbientPointerScale;
  } else {
    float delay = aRandom.x * uMorphSpread;
    float span = max(0.001, 1.0 - uMorphSpread);
    float localT = clamp((uProgress - delay) / span, 0.0, 1.0);
    float easedT = easeInOutCubic(localT);

    pos = mix(aFrom, aTo, easedT);
    float midArc = sin(localT * 3.14159265);
    pos.z += (aRandom.y - 0.5) * uMorphDepthArc * midArc;
    pos = rotateAroundX(rotateAroundY(pos, uRotateY), uRotateX);
    pos.xy += uShapeOffset;

    float t = uTime * uNoiseSpeed;
    vec3 sampleCoord = pos * uNoiseFrequency + vec3(aRandom.z * 3.1, t, t * 0.7);
    float nx = snoise(sampleCoord);
    float ny = snoise(sampleCoord + vec3(17.1, 31.7, 11.3));
    float nz = snoise(sampleCoord + vec3(47.2, 13.5, 29.9));
    pos += vec3(nx, ny, nz) * (uNoiseAmplitude * uNoiseMultiplier);

    sizeBase = uSize;
    groupAlpha = uShapeOpacity;
    pointerScale = 1.0;
  }

  // Omnidirectional scatter & puff under the cursor (gentler for ambient dots)
  vec2 toParticle = pos.xy - uPointer;
  float dist = length(toParticle);
  float influence = (1.0 - smoothstep(0.0, uPointerRadius, dist)) * uPointerActive;
  float hoverFalloff = 0.0;
  if (influence > 0.001) {
    hoverFalloff = influence * influence;
    float speedBoost = mix(0.62, 1.35, clamp(uPointerSpeed, 0.0, 1.0));
    float angle = aRandom.x * 6.2831853 + aRandom.y * 2.0 + sin(uTime * 1.4 + aRandom.z * 6.2831853) * 0.35;
    vec2 randDir = vec2(cos(angle), sin(angle));
    float randMag = mix(0.28, 1.0, aRandom.z);
    float turbX = sin(uTime * 0.9 + aRandom.y * 6.2831853) * uPointerSwirl;
    float turbY = cos(uTime * 0.8 + aRandom.z * 6.2831853) * uPointerSwirl;
    vec2 gentleDrift = dist > 0.0001 ? (toParticle / dist) * (uPointerSwirl * 0.32 * aRandom.y) : vec2(0.0);
    vec2 offset = (randDir * uPointerStrength * randMag + vec2(turbX, turbY) + gentleDrift) * hoverFalloff * speedBoost * pointerScale;
    float offsetLen = length(offset);
    if (offsetLen > uPointerMaxDisplacement) {
      offset *= uPointerMaxDisplacement / offsetLen;
      offsetLen = uPointerMaxDisplacement;
    }
    pos.xy += offset;
    pos.z += (aRandom.y - 0.5) * offsetLen * 1.1;
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  float depth = max(0.5, -mvPosition.z);

  float depthFactor = 1.0 - smoothstep(uDepthFadeNear, uDepthFadeFar, depth);
  float sizeJitter = mix(1.0 - uSizeVariance, 1.0 + uSizeVariance, aRandom.y);
  float hoverSize = 1.0 + uPointerSizeBoost * hoverFalloff * pointerScale;
  float pointSize = sizeBase * sizeJitter * hoverSize * uPixelRatio * (8.0 / depth);
  gl_PointSize = clamp(pointSize, uMinPointSize * uPixelRatio, uMaxPointSize * uPixelRatio);

  float alphaSeed = mix(0.68, 1.0, aRandom.z);
  vAlpha = alphaSeed * mix(0.28, 1.0, depthFactor) * groupAlpha;

  gl_Position = projectionMatrix * mvPosition;
}
`;
