/**
 * Pure-JS projection of the settled andreysol.in room grid (uPush = 1, uLean = 0,
 * uDrift = 0), using the exact geometry and shading rules of eS / eA:
 *
 *   camera: fov 30, position z = 2.5, mouth at z = 0.80, depth uRoom.z = 2.1
 *   uRoom.xy = 2 * (2.5 - 0.8) * tan(15deg) * [aspect, 1] * 1.01
 *   back wall vFace 0: rule(x / 0.30), rule(y / 0.30), shade 0.6
 *   side wall vFace 1: rule(y / 0.30), rule(zDepth / 0.30), shade 0.62
 *   floor    vFace 2 (y<0): rule(x / 0.30), rule(zDepth / 0.30), shade 0.90
 *   ceiling  vFace 2 (y>0): shade 0.50
 *   walls > 0.5: shade *= smoothstep(0, 0.8, vAt.z)   (mouth melt)
 *   alpha = max(lines * 0.17, seam * 0.3) * shade * mix(1.0, 0.7, paper)
 *
 * Emits a handful of batched SVG <path> specs so it needs zero WebGL context,
 * zero Three.js download and zero rAF loops. Used as the instant fallback
 * behind Home while the Three chunk loads (and if WebGL is unavailable), and
 * as the entire static background behind /assistant (ambient = false).
 */

export interface RoomPathSpec {
  d: string;
  opacity: number;
}

export interface StaticRoomOptions {
  /** 0 = dark background / light lines, 1 = paper background / dark lines. */
  paper?: 0 | 1;
}

const TAN_HALF_FOV = Math.tan((30 * Math.PI) / 360); // tan(15deg)
const CAM_Z = 2.5;
const MOUTH_Z = 0.8;
const DEPTH = 2.1;
const PITCH = 0.3;

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function smoothstep(x: number, min: number, max: number): number {
  const t = clamp01((x - min) / (max - min));
  return t * t * (3 - 2 * t);
}

export function staticRoomPaths(
  width: number,
  height: number,
  opts: StaticRoomOptions = {}
): RoomPathSpec[] {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const paper = opts.paper ?? 0;
  const polarityScale = 1 - 0.3 * paper; // mix(1.0, 0.7, paper)

  const aspect = w / h;
  // d = camera.position.z - 0.8 = 1.7 (mouth plane distance)
  const m = 2 * (CAM_Z - MOUTH_Z) * TAN_HALF_FOV;
  const halfX = 0.5 * m * aspect * 1.01;
  const halfY = 0.5 * m * 1.01;

  // Project room-space (x, y, depthIntoRoom) exactly as eS + PerspectiveCamera:
  // world z = 0.80 - deep, camera z = 2.5 -> camera distance = 1.7 + deep.
  const project = (x: number, y: number, deep: number): [number, number] => {
    const zWorld = MOUTH_Z - deep;
    const camDist = CAM_Z - zWorld;
    const s = h / 2 / (camDist * TAN_HALF_FOV);
    return [w / 2 + x * s, h / 2 - y * s];
  };

  const fmt = (n: number) => Math.round(n * 10) / 10;
  const seg = (a: [number, number], b: [number, number]) =>
    `M${fmt(a[0])} ${fmt(a[1])}L${fmt(b[0])} ${fmt(b[1])}`;

  // Group segments into small opacity buckets so SVG stays tiny (~14 paths).
  const buckets = new Map<number, string[]>();
  const push = (d: string, alpha: number) => {
    if (alpha < 0.004) return; // eA: if (alpha < 0.004) discard;
    const q = Math.round(alpha * 200) / 200; // 0.005 alpha resolution
    if (q < 0.004) return;
    let arr = buckets.get(q);
    if (!arr) buckets.set(q, (arr = []));
    arr.push(d);
  };

  const kMinX = Math.ceil(-halfX / PITCH - 1e-6);
  const kMaxX = Math.floor(halfX / PITCH + 1e-6);
  const kMinY = Math.ceil(-halfY / PITCH - 1e-6);
  const kMaxY = Math.floor(halfY / PITCH + 1e-6);

  // Back wall (vFace = 0, deep = 2.1, no mouth melt, shade = 0.6)
  const backShade = 0.6;
  for (let k = kMinX; k <= kMaxX; k++) {
    const x = k * PITCH;
    push(seg(project(x, -halfY, DEPTH), project(x, halfY, DEPTH)), 0.17 * backShade * polarityScale);
  }
  for (let k = kMinY; k <= kMaxY; k++) {
    const y = k * PITCH;
    push(seg(project(-halfX, y, DEPTH), project(halfX, y, DEPTH)), 0.17 * backShade * polarityScale);
  }

  // Mouth melt factor along side/floor/ceiling walls (vAt.z = deep)
  const melt = (deep: number) => smoothstep(deep, 0, 0.8);
  const DEEP_STEP = 0.1;

  // Side walls (vFace = 1, shade 0.62): across = vAt.y, along = vAt.z
  for (const side of [-1, 1]) {
    const x = side * halfX;
    // Longitudinal lines at constant y = k * 0.30, from mouth (deep 0) to back
    for (let k = kMinY; k <= kMaxY; k++) {
      const y = k * PITCH;
      for (let deep = 0; deep < DEPTH - 1e-6; deep += DEEP_STEP) {
        const d1 = Math.min(DEPTH, deep + DEEP_STEP);
        const shade = 0.62 * melt(0.5 * (deep + d1));
        push(seg(project(x, y, deep), project(x, y, d1)), 0.17 * shade * polarityScale);
      }
    }
    // Depth rings on this wall at along = vAt.z = k * 0.30 (k = 1..6; 7 is seam)
    for (let k = 1; k * PITCH < DEPTH - 1e-4; k++) {
      const deep = k * PITCH;
      const shade = 0.62 * melt(deep);
      push(seg(project(x, -halfY, deep), project(x, halfY, deep)), 0.17 * shade * polarityScale);
    }
  }

  // Floor (vAt.y < 0 -> shade 0.9) and ceiling (shade 0.5)
  for (const [y, baseShade] of [
    [-halfY, 0.9],
    [halfY, 0.5],
  ] as const) {
    for (let k = kMinX; k <= kMaxX; k++) {
      const x = k * PITCH;
      for (let deep = 0; deep < DEPTH - 1e-6; deep += DEEP_STEP) {
        const d1 = Math.min(DEPTH, deep + DEEP_STEP);
        const shade = baseShade * melt(0.5 * (deep + d1));
        push(seg(project(x, y, deep), project(x, y, d1)), 0.17 * shade * polarityScale);
      }
    }
    for (let k = 1; k * PITCH < DEPTH - 1e-4; k++) {
      const deep = k * PITCH;
      const shade = baseShade * melt(deep);
      push(seg(project(-halfX, y, deep), project(halfX, y, deep)), 0.17 * shade * polarityScale);
    }
  }

  // Wall-edge seams at the back rectangle (seam * 0.3 in eA, weighted by wall shade)
  push(seg(project(-halfX, -halfY, DEPTH), project(halfX, -halfY, DEPTH)), 0.3 * 0.62 * polarityScale);
  push(seg(project(-halfX, halfY, DEPTH), project(halfX, halfY, DEPTH)), 0.3 * 0.5 * polarityScale);
  push(seg(project(-halfX, -halfY, DEPTH), project(-halfX, halfY, DEPTH)), 0.3 * 0.62 * polarityScale);
  push(seg(project(halfX, -halfY, DEPTH), project(halfX, halfY, DEPTH)), 0.3 * 0.62 * polarityScale);

  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([opacity, parts]) => ({ d: parts.join(""), opacity }));
}

export const ROOM_PAPER_HEX = "#f3f3f0";
export const ROOM_INK_HEX = "#0c0c0d";
