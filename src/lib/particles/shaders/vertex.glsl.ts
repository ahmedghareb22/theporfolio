/**
 * Custom GLSL vertex shader for constant-count GPU particle morphing.
 * Features staggered eased transitions, 3D simplex-inspired organic drift,
 * smooth cursor repulsion with gentle swirl, and depth-attenuated point size.
 */
export const PARTICLE_VERTEX_SHADER = /* glsl */ `
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec3 aRandom;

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

varying float vAlpha;

vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(
    permute(
      permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)
    ) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float easeInOutCubic(float t) {
  float clamped = clamp(t, 0.0, 1.0);
  if (clamped < 0.5) {
    return 4.0 * clamped * clamped * clamped;
  }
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

void main() {
  float delay = aRandom.x * uMorphSpread;
  float span = max(0.001, 1.0 - uMorphSpread);
  float localT = clamp((uProgress - delay) / span, 0.0, 1.0);
  float easedT = easeInOutCubic(localT);

  vec3 pos = mix(aFrom, aTo, easedT);

  // Mid-flight organic depth arc so transitions breathe through 3D space
  float midArc = sin(localT * 3.14159265);
  pos.z += (aRandom.y - 0.5) * uMorphDepthArc * midArc;

  // Apply yaw/pitch rotation for interactive scenes (0 for flat text)
  pos = rotateAroundX(rotateAroundY(pos, uRotateY), uRotateX);

  // Subtle idle breathing via offset 3D simplex noise
  float t = uTime * uNoiseSpeed;
  vec3 sampleCoord = pos * uNoiseFrequency + vec3(aRandom.z * 3.1, t, t * 0.7);
  float nx = snoise(sampleCoord);
  float ny = snoise(sampleCoord + vec3(17.1, 31.7, 11.3));
  float nz = snoise(sampleCoord + vec3(47.2, 13.5, 29.9));
  vec3 drift = vec3(nx, ny, nz) * (uNoiseAmplitude * uNoiseMultiplier);
  pos += drift;

  // Organic omnidirectional scatter & puff under the cursor (no empty radial hole)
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
    vec2 turb = vec2(nx, ny) * uPointerSwirl * 1.8;
    vec2 gentleDrift = dist > 0.0001 ? (toParticle / dist) * (uPointerSwirl * 0.32 * aRandom.y) : vec2(0.0);
    vec2 offset = (randDir * uPointerStrength * randMag + turb + gentleDrift) * hoverFalloff * speedBoost;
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
  float hoverSize = 1.0 + uPointerSizeBoost * hoverFalloff;
  float pointSize = uSize * sizeJitter * hoverSize * uPixelRatio * (8.0 / depth);
  gl_PointSize = clamp(pointSize, uMinPointSize * uPixelRatio, uMaxPointSize * uPixelRatio);

  // Subtle twinkle/depth softness so particles feel crisp yet organic
  float alphaSeed = mix(0.68, 1.0, aRandom.z);
  vAlpha = alphaSeed * mix(0.28, 1.0, depthFactor);

  gl_Position = projectionMatrix * mvPosition;
}
`;
