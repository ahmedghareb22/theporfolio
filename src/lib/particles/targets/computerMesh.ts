import { CRT_MONITOR_GEOMETRY as G } from './computerGeometry';
import { isInsideRoundedRect } from './shapeHelpers';
import {
  computeFaceNormal,
  computeQuadArea,
  type FaceGroup,
  type FaceKind,
  type SolidFace,
  type Vec3,
} from './solidFaceHelpers';

function makeFace(
  id: string,
  kind: FaceKind,
  group: FaceGroup,
  corners: readonly [Vec3, Vec3, Vec3, Vec3],
  excludePoint?: (p: Vec3) => boolean
): SolidFace {
  return {
    id,
    kind,
    group,
    corners,
    normal: computeFaceNormal(corners),
    area: computeQuadArea(corners),
    excludePoint,
  };
}

function makeBoxFaces(
  prefix: string,
  group: FaceGroup,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  frontExclude?: (p: Vec3) => boolean
): SolidFace[] {
  return [
    makeFace(`${prefix}.front`, 'front', group, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], frontExclude),
    makeFace(`${prefix}.back`, 'front', group, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]),
    makeFace(`${prefix}.left`, 'side', group, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]),
    makeFace(`${prefix}.right`, 'side', group, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]),
    makeFace(`${prefix}.top`, 'top', group, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]),
    makeFace(`${prefix}.bottom`, 'top', group, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]),
  ];
}

export interface ComputerMeshData {
  faces: SolidFace[];
  rearTopFace: SolidFace;
  baseTopFace: SolidFace;
  keyboardTopFace: SolidFace;
  groundY: number;
}

/** Builds the complete planar-quad 3D solid mesh for the CRT monitor, base, and keyboard. */
export function buildComputerMesh(): ComputerMeshData {
  const fHx = G.front.width * 0.5;
  const fHy = G.front.height * 0.5;
  const screenExclude = (p: Vec3): boolean =>
    isInsideRoundedRect(
      p[0],
      p[1],
      0,
      G.bezel.screenCenterY,
      G.bezel.screenWidth * 0.5,
      G.bezel.screenHeight * 0.5,
      G.bezel.screenRadius
    );

  const frontFaces = makeBoxFaces('frontHousing', 'monitor', -fHx, fHx, -fHy, fHy, G.front.zBack, G.front.zFront, screenExclude);

  // Rear truncated pyramid tapering from frontZ to backZ (shifted slightly downward)
  const rfHx = G.rear.frontWidth * 0.5;
  const rfHy = G.rear.frontHeight * 0.5;
  const rbHx = G.rear.backWidth * 0.5;
  const rbHy = G.rear.backHeight * 0.5;
  const rbCy = G.rear.backShiftY;
  const fZ = G.rear.frontZ;
  const bZ = G.rear.backZ;

  const rearTopFace = makeFace('rearHousing.top', 'top', 'monitor', [
    [-rfHx, rfHy, fZ], [rfHx, rfHy, fZ], [rbHx, rbCy + rbHy, bZ], [-rbHx, rbCy + rbHy, bZ],
  ]);
  const rearFaces: SolidFace[] = [
    rearTopFace,
    makeFace('rearHousing.bottom', 'top', 'monitor', [[-rbHx, rbCy - rbHy, bZ], [rbHx, rbCy - rbHy, bZ], [rfHx, -rfHy, fZ], [-rfHx, -rfHy, fZ]]),
    makeFace('rearHousing.left', 'side', 'monitor', [[-rbHx, rbCy - rbHy, bZ], [-rfHx, -rfHy, fZ], [-rfHx, rfHy, fZ], [-rbHx, rbCy + rbHy, bZ]]),
    makeFace('rearHousing.right', 'side', 'monitor', [[rfHx, -rfHy, fZ], [rbHx, rbCy - rbHy, bZ], [rbHx, rbCy + rbHy, bZ], [rfHx, rfHy, fZ]]),
    makeFace('rearHousing.back', 'front', 'monitor', [[rbHx, rbCy - rbHy, bZ], [-rbHx, rbCy - rbHy, bZ], [-rbHx, rbCy + rbHy, bZ], [rbHx, rbCy + rbHy, bZ]]),
  ];

  // Neck beneath front housing + swivel base resting on groundY
  const neckTop = -fHy;
  const neckBottom = neckTop - G.neck.height;
  const nHx = G.neck.width * 0.5;
  const nHz = G.neck.depth * 0.5;
  const neckFaces = makeBoxFaces('neck', 'baseAndNeck', -nHx, nHx, neckBottom, neckTop, G.neck.centerZ - nHz, G.neck.centerZ + nHz);

  const groundY = neckBottom - G.base.height;
  const bHx = G.base.width * 0.5;
  const bHz = G.base.depth * 0.5;
  const baseMaxZ = G.base.centerZ + bHz;
  const baseFaces = makeBoxFaces('base', 'baseAndNeck', -bHx, bHx, groundY, neckBottom, G.base.centerZ - bHz, baseMaxZ);
  const baseTopFace = baseFaces[4] as SolidFace;

  // Wedge keyboard on ground level in front of base (back edge higher)
  const kbBackZ = baseMaxZ + G.keyboard.gapFromBase;
  const kbFrontZ = kbBackZ + G.keyboard.depth;
  const kbFrontTop = groundY + G.keyboard.frontHeight;
  const kbBackTop = kbFrontTop + G.keyboard.backRise;
  const kHx = G.keyboard.width * 0.5;
  const keyboardTopFace = makeFace('keyboard.top', 'top', 'keyboard', [
    [-kHx, kbFrontTop, kbFrontZ], [kHx, kbFrontTop, kbFrontZ], [kHx, kbBackTop, kbBackZ], [-kHx, kbBackTop, kbBackZ],
  ]);
  const keyboardFaces: SolidFace[] = [
    keyboardTopFace,
    makeFace('keyboard.front', 'front', 'keyboard', [[-kHx, groundY, kbFrontZ], [kHx, groundY, kbFrontZ], [kHx, kbFrontTop, kbFrontZ], [-kHx, kbFrontTop, kbFrontZ]]),
    makeFace('keyboard.back', 'front', 'keyboard', [[kHx, groundY, kbBackZ], [-kHx, groundY, kbBackZ], [-kHx, kbBackTop, kbBackZ], [kHx, kbBackTop, kbBackZ]]),
    makeFace('keyboard.left', 'side', 'keyboard', [[-kHx, groundY, kbBackZ], [-kHx, groundY, kbFrontZ], [-kHx, kbFrontTop, kbFrontZ], [-kHx, kbBackTop, kbBackZ]]),
    makeFace('keyboard.right', 'side', 'keyboard', [[kHx, groundY, kbFrontZ], [kHx, groundY, kbBackZ], [kHx, kbBackTop, kbBackZ], [kHx, kbFrontTop, kbFrontZ]]),
  ];

  return {
    faces: [...frontFaces, ...rearFaces, ...neckFaces, ...baseFaces, ...keyboardFaces],
    rearTopFace,
    baseTopFace,
    keyboardTopFace,
    groundY,
  };
}
