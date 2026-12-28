/**
 * GLSL ES 1.00-safe anchored group uniforms and unrolled lookup helpers.
 * Supports up to 4 DOM-anchored particle groups (e.g. featured project cards)
 * with independent per-group assembly progress [0..1] and hover reveal state.
 */
export const ANCHOR_GROUPS_GLSL = /* glsl */ `
uniform vec3 uAnchorOffset[4];
uniform float uAnchorScale[4];
uniform float uAnchorHover[4];
uniform float uAnchorProgress[4];
uniform float uAnchorFromWeight;
uniform float uAnchorToWeight;
uniform float uAnchorHoverAlpha;
uniform float uAnchorHoverIconScale;
uniform float uAnchorHoverDrift;

void readAnchorGroup(
  int idx,
  out vec3 offset,
  out float scale,
  out float hoverVal,
  out float progressVal
) {
  offset = vec3(0.0);
  scale = 1.0;
  hoverVal = 0.0;
  progressVal = 1.0;
  if (idx == 1) {
    offset = uAnchorOffset[0];
    scale = uAnchorScale[0];
    hoverVal = uAnchorHover[0];
    progressVal = uAnchorProgress[0];
  } else if (idx == 2) {
    offset = uAnchorOffset[1];
    scale = uAnchorScale[1];
    hoverVal = uAnchorHover[1];
    progressVal = uAnchorProgress[1];
  } else if (idx == 3) {
    offset = uAnchorOffset[2];
    scale = uAnchorScale[2];
    hoverVal = uAnchorHover[2];
    progressVal = uAnchorProgress[2];
  } else if (idx == 4) {
    offset = uAnchorOffset[3];
    scale = uAnchorScale[3];
    hoverVal = uAnchorHover[3];
    progressVal = uAnchorProgress[3];
  }
}
`;
