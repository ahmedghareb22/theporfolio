import { PARTICLES_CONFIG } from '../particles.config';
import { computeHeaderInsetWorld } from './headerInset';
import type { WorldBounds } from '../particles.types';

/**
 * Centers a pre-rotated 3D point buffer horizontally, shifts it vertically to
 * `computerCenterY` inside the viewport band below the fixed header, and scales
 * it so its projected bounding box under max sway + drift stays clear.
 */
export function fitAndPositionComputer(
  buffer: Float32Array,
  count: number,
  bounds: WorldBounds,
  aspect: number,
  headerHeightPx?: number,
  viewportHeightPx?: number
): void {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < count; i += 1) {
    const idx = i * 3;
    const x = buffer[idx] ?? 0;
    const y = buffer[idx + 1] ?? 0;
    const z = buffer[idx + 2] ?? 0;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;
  const midZ = (minZ + maxZ) * 0.5;
  const degToRad = Math.PI / 180;
  const maxYaw =
    (PARTICLES_CONFIG.computerSwayYawDeg + PARTICLES_CONFIG.computerIdleDriftDeg) *
    degToRad;
  const maxPitch = PARTICLES_CONFIG.computerSwayPitchDeg * degToRad;
  const camZ = PARTICLES_CONFIG.renderer.cameraZ;

  const corners = [minX, maxX].flatMap((x) =>
    [minY, maxY].flatMap((y) =>
      [minZ, maxZ].map((z) => [x - midX, y - midY, z - midZ] as const)
    )
  );

  const measureProjected = (scale: number): [number, number] => {
    let pMaxX = 0;
    let pMaxY = 0;
    for (const yaw of [-maxYaw, maxYaw]) {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      for (const pitch of [-maxPitch, maxPitch]) {
        const cx = Math.cos(pitch);
        const sx = Math.sin(pitch);
        for (const [ox, oy, oz] of corners) {
          const rx = (ox * cy + oz * sy) * scale;
          const rz1 = -ox * sy + oz * cy;
          const ry = (oy * cx - rz1 * sx) * scale;
          const rz = (oy * sx + rz1 * cx) * scale;
          const factor = camZ / Math.max(0.5, camZ - rz);
          pMaxX = Math.max(pMaxX, Math.abs(rx * factor));
          pMaxY = Math.max(pMaxY, Math.abs(ry * factor));
        }
      }
    }
    return [pMaxX * 2, pMaxY * 2];
  };

  const headerInsetWorld =
    headerHeightPx !== undefined && viewportHeightPx !== undefined
      ? computeHeaderInsetWorld(headerHeightPx, viewportHeightPx, bounds.height)
      : 0;
  const availableH = Math.max(0.5, bounds.height - headerInsetWorld);
  const fit = PARTICLES_CONFIG.computerFit;
  const isMobile = aspect < fit.mobileAspectThreshold;
  const targetW = bounds.width * (isMobile ? fit.mobileWidth : fit.desktopWidth);
  const targetH = availableH * (isMobile ? fit.mobileHeight : fit.desktopHeight);

  let scale = 1;
  for (let pass = 0; pass < 3; pass += 1) {
    const [projW, projH] = measureProjected(scale);
    scale *= Math.min(targetW / Math.max(1e-4, projW), targetH / Math.max(1e-4, projH));
  }

  const maxAllowedTop = bounds.height * 0.5 - headerInsetWorld;
  const [, projFinalH] = measureProjected(scale);
  const rawCenterY =
    bounds.height * (0.5 - PARTICLES_CONFIG.computerCenterY) - headerInsetWorld * 0.5;
  const centerYOffset = Math.min(rawCenterY, maxAllowedTop - projFinalH * 0.5);
  for (let i = 0; i < count; i += 1) {
    const idx = i * 3;
    buffer[idx] = ((buffer[idx] ?? 0) - midX) * scale;
    buffer[idx + 1] = ((buffer[idx + 1] ?? 0) - midY) * scale + centerYOffset;
    buffer[idx + 2] = ((buffer[idx + 2] ?? 0) - midZ) * scale;
  }
}
