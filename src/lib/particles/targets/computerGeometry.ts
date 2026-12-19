/**
 * Local-space geometry constants (y up, +z toward viewer, monitor centered at origin)
 * for the early-2000s beige CRT desktop monitor, swivel base, and wedge keyboard.
 */
export const CRT_MONITOR_GEOMETRY = {
  front: {
    width: 1.0,
    height: 0.86,
    depth: 0.2,
    zFront: 0,
    zBack: -0.2,
  },

  bezel: {
    outerWidth: 0.9,
    outerHeight: 0.76,
    outerRadius: 0.055,
    outerRings: 2,
    outerRingOffset: 0.006,
    screenWidth: 0.76,
    screenHeight: 0.58,
    screenRadius: 0.045,
    screenCenterY: 0.04,
    screenRings: 2,
    screenRingOffset: 0.006,
    glassZ: -0.03,
    glassInset: 0.015,
    symbolHeightRatio: 0.4,
    symbolWidthRatio: 0.76,
    symbolZ: -0.022,
    symbolDepthJitter: 0.004,
    badge: { cx: -0.34, cy: -0.335, w: 0.11, h: 0.03, r: 0.006, rings: 2, offset: 0.003 },
    powerButton: { cx: 0.34, cy: -0.335, r: 0.025, rings: 2, offset: 0.004 },
    led: { cx: 0.39, cy: -0.335, r: 0.009 },
    detailZ: 0.003,
  },

  rear: {
    frontWidth: 0.96,
    frontHeight: 0.82,
    frontZ: -0.2,
    backWidth: 0.6,
    backHeight: 0.5,
    backZ: -0.8,
    backShiftY: -0.04,
    ventCount: 7,
    ventStartT: 0.18,
    ventEndT: 0.82,
    ventWidthRatio: 0.62,
    ventLift: 0.004,
  },

  neck: {
    width: 0.22,
    height: 0.1,
    depth: 0.18,
    centerZ: -0.14,
  },

  base: {
    width: 0.64,
    height: 0.05,
    depth: 0.52,
    centerZ: -0.2,
    topCornerRadius: 0.06,
    topOutlineRings: 2,
    topOutlineOffset: 0.008,
    topOutlineLift: 0.003,
  },

  keyboard: {
    width: 1.0,
    frontHeight: 0.05,
    backRise: 0.02,
    depth: 0.34,
    gapFromBase: 0.25,
    rows: 5,
    cols: 14,
    padX: 0.045,
    padZ: 0.032,
    keyJitterX: 0.008,
    keyJitterZ: 0.006,
    keyLift: 0.004,
    spaceRow: 4,
    spaceStartCol: 3,
    spaceEndCol: 10,
    spaceSamplesPerCol: 2,
  },

  sampling: {
    edgeRings: 2,
    edgeRingOffset: 0.005,
    edgeSubtleZLift: 0.001,
    baseEdgeShare: 0.65,
    bezelOuterShare: 0.26,
    bezelScreenShare: 0.28,
    detailsVentsShare: 0.42,
    detailsBadgeShare: 0.24,
    detailsPowerShare: 0.24,
    keyboardKeysShare: 0.52,
  },

  seeds: {
    baseSalt: 0x2001c870,
    symbolSalt: 0x2f3c3e,
  },
} as const;
