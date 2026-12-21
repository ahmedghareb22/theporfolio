/**
 * Pure procedural surface evaluators for the stylized 3D human bust target
 * (head with jaw/chin/brow/nose ridge, tapered neck, cut shoulders/chest).
 * All coordinates are normalized around height ~= 1.0 before viewport scaling.
 */

export interface SurfacePoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
}

function normalizeNormal(nx: number, ny: number, nz: number): [number, number, number] {
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
  if (len < 1e-6) return [0, 0, 1];
  return [nx / len, ny / len, nz / len];
}

function gaussian(value: number, sigma: number): number {
  const ratio = value / sigma;
  return Math.exp(-ratio * ratio * 0.5);
}

/** Evaluates a point on the sculpted head ellipsoid using spherical angles. */
export function sampleBustHead(u: number, v: number): SurfacePoint {
  const theta = u * Math.PI * 2;
  const phi = Math.acos(1 - 2 * v);
  const sinPhi = Math.sin(phi);
  const dirX = sinPhi * Math.sin(theta);
  const dirY = Math.cos(phi);
  const dirZ = sinPhi * Math.cos(theta);

  // Base slightly elongated cranium
  let x = dirX * 0.148;
  const y = dirY * 0.198;
  let z = dirZ * 0.168;

  // Taper jaw toward chin for a recognizable head silhouette
  if (dirY < 0.05) {
    const jawT = Math.min(1, (0.05 - dirY) / 1.05);
    const widthScale = 1 - jawT * 0.28 * Math.pow(jawT, 0.7);
    x *= widthScale;
    // Slight chin projection forward
    if (dirZ > 0) {
      z += gaussian(dirY + 0.72, 0.26) * gaussian(dirX, 0.34) * 0.022;
    }
  }

  // Slight upper cranium/back volume for pleasing 3/4 profile
  if (dirZ < 0 && dirY > -0.15) {
    z -= gaussian(dirY - 0.35, 0.55) * 0.022;
  }

  // Gentle facial relief on the front face
  if (dirZ > 0.15) {
    const frontMask = Math.min(1, (dirZ - 0.15) / 0.85);
    // Brow ridge
    z += gaussian(dirY - 0.2, 0.11) * gaussian(dirX, 0.6) * 0.012 * frontMask;
    // Soft eye socket recess
    const eyeSym = Math.abs(dirX) - 0.36;
    z -= gaussian(dirY - 0.08, 0.12) * gaussian(eyeSym, 0.18) * 0.016 * frontMask;
    // Nose ridge protruding forward from brow down to tip
    if (dirY > -0.36 && dirY < 0.24) {
      const noseProfile = gaussian(dirY + 0.16, 0.15) + 0.42 * gaussian(dirY - 0.04, 0.16);
      z += noseProfile * gaussian(dirX, 0.125) * 0.036 * frontMask;
    }
    // Subtle lips / mouth plane
    z += gaussian(dirY + 0.42, 0.075) * gaussian(dirX, 0.28) * 0.011 * frontMask;
  }

  // Slight ear tabs on sides
  const earBump = gaussian(dirY + 0.04, 0.19) * gaussian(dirZ + 0.14, 0.17) * stepAbsX(dirX, 0.78);
  x += Math.sign(dirX) * earBump * 0.024;

  const [nx, ny, nz] = normalizeNormal(dirX / 0.148, dirY / 0.198, dirZ / 0.168);
  return { x, y: y + 0.23, z: z + 0.01, nx, ny, nz };
}

function stepAbsX(dirX: number, threshold: number): number {
  const absX = Math.abs(dirX);
  if (absX <= threshold) return 0;
  return Math.min(1, (absX - threshold) / (1 - threshold));
}

/** Evaluates a point on the tapered cylindrical neck connecting head and shoulders. */
export function sampleBustNeck(u: number, v: number): SurfacePoint {
  const theta = u * Math.PI * 2;
  const y = -0.06 + v * 0.17;
  // Slightly flare at the base to meet the trapezius
  const flare = Math.pow(1 - v, 2) * 0.024;
  const radiusX = 0.068 + (1 - v) * 0.016 + flare;
  const radiusZ = 0.064 + (1 - v) * 0.014 + flare * 0.7;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const x = sinT * radiusX;
  const z = cosT * radiusZ - 0.018 + v * 0.008;
  const [nx, ny, nz] = normalizeNormal(sinT, -0.14, cosT);
  return { x, y, z, nx, ny, nz };
}

/** Evaluates a point on the wide flattened shoulders/chest ellipsoid cut at the bottom. */
export function sampleBustShoulders(u: number, v: number): SurfacePoint {
  const theta = u * Math.PI * 2;
  // Cover only upper dome so the bust cuts cleanly across mid-chest
  const phi = Math.acos(Math.max(0.08, 1 - v * 0.92));
  const sinPhi = Math.sin(phi);
  const dirX = sinPhi * Math.sin(theta);
  const dirY = Math.cos(phi);
  const dirZ = sinPhi * Math.cos(theta);

  // Subtle trapezius rise near neck and natural shoulder slope outward
  const rx = 0.42;
  const ry = 0.27;
  const rz = 0.175;
  const x = dirX * rx;
  let y = -0.36 + dirY * ry;
  const z = dirZ * rz - 0.015;

  // Gently lift inner shoulder slope toward the neck base
  y += gaussian(dirX, 0.28) * Math.max(0, dirY) * 0.06;

  // Flatten lower cut so the bust terminates crisply
  if (y < -0.335) {
    y = -0.335;
  }

  const [nx, ny, nz] = normalizeNormal(dirX / rx, dirY / ry, dirZ / rz);
  return { x, y, z, nx, ny, nz };
}
