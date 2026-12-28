import { ANCHOR_GROUPS_GLSL } from './anchors.glsl';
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
attribute float aToneFrom;
attribute float aToneTo;
attribute float aAnchor;
attribute float aAnchorIcon;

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
uniform float uAmbientAlphaMultiplier;
uniform float uToneMin;
uniform float uToneSizeMin;
uniform float uToneSizeMax;
uniform float uToneGammaDark;
uniform float uToneSizeVarianceScale;
uniform float uToneInvert;
uniform float uToneStrength;

varying float vAlpha;

${ANCHOR_GROUPS_GLSL}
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
  float toneAlpha = 1.0;
  float toneSize = 1.0;
  float isCardIcon = 0.0;

  if (isAmbient > 0.5) {
    // Always-on ambient dots stay in their volumetric cloud and drift gently
    pos = aFrom + ambientCurlDrift(aFrom, uTime * uAmbientDriftSpeed, aRandom.z);
    sizeBase = uAmbientSize;
    groupAlpha =
      uAmbientAlpha *
      (1.0 + uAmbientBoost * uAmbientBoostAlphaScale) *
      uAmbientAlphaMultiplier;
    pointerScale = uAmbientPointerScale;
  } else {
    float delay = aRandom.x * uMorphSpread;
    float span = max(0.001, 1.0 - uMorphSpread);

    // Apply DOM-anchor offset/scale & per-card assembly progress [0..1].
    vec3 gOffset = vec3(0.0);
    float gScale = 1.0;
    float anchorActive = 0.0;
    float anchorHoverVal = 0.0;
    float effectiveProgress = uProgress;
    int anchorIdx = int(floor(aAnchor + 0.5));
    bool useAnchor =
      anchorIdx >= 1 &&
      anchorIdx <= 4 &&
      (uAnchorFromWeight > 0.001 || uAnchorToWeight > 0.001);
    if (useAnchor) {
      float gProgress;
      readAnchorGroup(anchorIdx, gOffset, gScale, anchorHoverVal, gProgress);
      if (uAnchorToWeight > 0.5) {
        effectiveProgress = uProgress * gProgress;
      }
    }

    float localT = clamp((effectiveProgress - delay) / span, 0.0, 1.0);
    float easedT = easeInOutCubic(localT);

    vec3 fromPos = aFrom;
    vec3 toPos = aTo;
    if (useAnchor) {
      float iconScale = mix(1.0, uAnchorHoverIconScale, anchorHoverVal * aAnchorIcon);
      float finalScale = gScale * iconScale;
      fromPos = mix(fromPos, fromPos * finalScale + gOffset, uAnchorFromWeight);
      toPos = mix(toPos, toPos * finalScale + gOffset, uAnchorToWeight);
      anchorActive = mix(uAnchorFromWeight, uAnchorToWeight, easedT);
      isCardIcon = anchorActive;
    }

    pos = mix(fromPos, toPos, easedT);
    float midArc = sin(localT * 3.14159265);
    pos.z += (aRandom.y - 0.5) * uMorphDepthArc * midArc;
    pos = rotateAroundX(rotateAroundY(pos, uRotateY), uRotateX);
    pos.xy += uShapeOffset;

    if (anchorActive > 0.001 && anchorHoverVal > 0.001) {
      float breath = sin(uTime * 2.2 + aRandom.x * 6.2831853) * 0.5 + 0.5;
      float angle = aRandom.y * 6.2831853;
      vec2 baseDir = length(aTo.xy) > 0.0001 ? normalize(aTo.xy) : vec2(cos(angle), sin(angle));
      pos.xy += baseDir * (uAnchorHoverDrift * anchorHoverVal * anchorActive * (0.45 + 0.55 * breath));
    }

    float t = uTime * uNoiseSpeed;
    vec3 sampleCoord = pos * uNoiseFrequency + vec3(aRandom.z * 3.1, t, t * 0.7);
    float nx = snoise(sampleCoord);
    float ny = snoise(sampleCoord + vec3(17.1, 31.7, 11.3));
    float nz = snoise(sampleCoord + vec3(47.2, 13.5, 29.9));
    pos += vec3(nx, ny, nz) * (uNoiseAmplitude * uNoiseMultiplier);

    // Blend tone along the exact same eased progress as position to avoid pops.
    // uToneInvert flips brightness in light theme so dark ink reads on light canvas.
    float rawTone = clamp(mix(aToneFrom, aToneTo, easedT), 0.0, 1.0);
    float contrastTone = pow(max(0.0001, rawTone), mix(uToneGammaDark, 1.0, uToneInvert));
    float themedTone = mix(contrastTone, 1.0 - rawTone, uToneInvert);
    float activeTone = mix(1.0, themedTone, uToneStrength);
    toneAlpha = mix(uToneMin, 1.0, activeTone);
    toneSize = mix(uToneSizeMin, uToneSizeMax, activeTone);

    sizeBase = uSize;
    groupAlpha = uShapeOpacity * mix(1.0, uAnchorHoverAlpha, anchorHoverVal * anchorActive);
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
  float rawSizeJitter = mix(1.0 - uSizeVariance, 1.0 + uSizeVariance, aRandom.y);
  float sizeJitter = mix(1.0, rawSizeJitter, mix(1.0, uToneSizeVarianceScale, uToneStrength));
  float hoverSize = 1.0 + uPointerSizeBoost * hoverFalloff * pointerScale;
  float pointSize = sizeBase * toneSize * sizeJitter * hoverSize * uPixelRatio * (8.0 / depth);
  gl_PointSize = clamp(pointSize, uMinPointSize * uPixelRatio, uMaxPointSize * uPixelRatio);

  float alphaSeed = mix(0.68, 1.0, aRandom.z);
  float baseAlpha = alphaSeed * toneAlpha * mix(0.28, 1.0, depthFactor) * groupAlpha;
  vAlpha = mix(baseAlpha, groupAlpha, isCardIcon);

  gl_Position = projectionMatrix * mvPosition;
}
`;
