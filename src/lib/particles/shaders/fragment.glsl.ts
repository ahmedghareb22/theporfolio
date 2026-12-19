/**
 * Custom GLSL fragment shader rendering crisp, soft-edged round particles.
 * Color transitions smoothly between dark and light themes via uColor uniform.
 */
export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uSoftnessEdge;

varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - 0.5;
  float dist = length(centered);
  if (dist > 0.5) {
    discard;
  }

  float edge = 1.0 - smoothstep(0.5 - uSoftnessEdge, 0.5, dist);
  float alpha = edge * vAlpha * uOpacity;
  if (alpha < 0.01) {
    discard;
  }

  gl_FragColor = vec4(uColor, alpha);
}
`;
