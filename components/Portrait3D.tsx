"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Portrait3D — the reference hero bust, reverse-engineered with REA from its
 * exported scene chunk and rebuilt as our own:
 *   • monochrome point cloud from /portrait.jpg — one ink colour per theme,
 *     the photo's luminance drives how much of it shows (the B&W look)
 *   • a solid round pedestal: 128-segment disc, top face washed with the
 *     scene bg + 5.5% ink, a ~2px bright rim at the edge, side band shaded
 *     by the light (-0.45, 0.7, 0.55); two dotted rings sit on the top
 *   • the name is real extruded geometry — Archivo glyphs rasterised, front
 *     caps + side walls extruded 0.42 cap-heights deep, laid on an arc with
 *     white fronts and light-shaded sides; the final "D" breaks the line,
 *     raised and tilted above the centre
 *   • idle yaw/pitch sway leans toward the pointer; static frame under RM
 */
const BUST_H = 1.14; // photo space → world height (pre-layout)
const FILL = 3; // sampling step, px
const BUST_SCALE = 1.22;
const DISC_R = 0.78;
const DISC_H = 0.052;
const DISC_TOP = -0.475;
const BUST_BOTTOM = DISC_TOP - 0.05; // sunk so the disc plane cuts it
const G = 0.6; // letter arc radius (inset from the rim, like the reference)
const CAP = 0.145; // letter cap height, world
const XSCALE = 0.78; // faux-condensed glyphs (site uses wdth 75%)
const DEPTH = 0.42 * CAP;
const RAISE = 1.15 * CAP; // badge floats clear above the word
const TILT = -0.12; // badge roll
const RING_R = [0.58 * DISC_R, 0.86 * DISC_R]; // outer ring clears the word's wall
const RING_N = [260, 385];
const LIGHT: [number, number, number] = [-0.45, 0.7, 0.55];
const K_TOP = 0.055; // disc top wash
const K_RIM = 0.555; // rim band
const WORD = "YOGESHWARAN";
const BADGE = "D";
const GLYPH_FS = 220;
const K_BUST = 0.00742; // point size per canvas device-px
const K_RING = 0.0055;

type Grid = { w: number; h: number; data: Uint8ClampedArray; mask: Uint8Array };

/** Silhouette of the figure in photo pixels (measured from a gridded
 *  render of the fixed 688×1081 asset): hair → face → neck → shoulders →
 *  arms → off-frame at the bottom, like a bust cut at the plinth line. */
const SIL: [number, number][] = [
  [330, 248], [420, 232], [500, 298], [512, 400], [496, 470],
  [456, 546], [432, 586], [462, 612], [562, 648], [642, 702],
  [688, 782], [688, 1081], [152, 1081], [160, 950], [176, 850],
  [202, 748], [236, 672], [300, 618], [326, 584], [310, 540],
  [300, 458], [304, 368],
];

/** Fixed-asset mask: inside the silhouette AND not background-coloured
 *  (foliage greens / flower reds that poke through hair gaps). */
function segment(g: Grid): Uint8Array {
  const { w, h, data } = g;
  const mask = new Uint8Array(w * h);
  const sx = w / 688;
  const sy = h / 1081;
  for (let y = 0; y < h; y++) {
    const py = y / sy;
    const xs: number[] = [];
    for (let i = 0, j = SIL.length - 1; i < SIL.length; j = i++) {
      const [x1, y1] = SIL[j];
      const [x2, y2] = SIL[i];
      if (y1 > py !== y2 > py) xs.push(x1 + ((py - y1) / (y2 - y1)) * (x2 - x1));
    }
    if (xs.length < 2) continue;
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.max(0, Math.ceil(xs[k] * sx));
      const xb = Math.min(w - 1, Math.floor(xs[k + 1] * sx));
      for (let x = xa; x <= xb; x++) {
        const j = (y * w + x) * 4;
        const r = data[j];
        const gg = data[j + 1];
        const b = data[j + 2];
        const green = gg > r + 22 && gg > b + 30;
        const flower = r > 145 && r > gg + 95 && b < 105 && gg < 115;
        if (!green && !flower) mask[y * w + x] = 1;
      }
    }
  }
  // drop specks: keep every component ≥ 400px (head and body may be
  // separated by a gated edge — never discard a whole region)
  const seen = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  const keep = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || seen[i]) continue;
    let head = 0;
    let tail = 0;
    q[tail++] = i;
    seen[i] = 1;
    const cells: number[] = [];
    while (head < tail) {
      const j = q[head++];
      cells.push(j);
      const x = j % w;
      const y = (j / w) | 0;
      for (let d = 0; d < 4; d++) {
        const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0);
        const ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const k = ny * w + nx;
        if (!mask[k] || seen[k]) continue;
        seen[k] = 1;
        q[tail++] = k;
      }
    }
    if (cells.length >= 400) for (const c of cells) keep[c] = 1;
  }
  return keep;
}

/** Point positions + (luminance, rand) for the bust, from the masked photo.
 *  Layout maps the photo bottom onto the disc plane so the pedestal cuts it. */
function buildBust(g: Grid): { pos: Float32Array; aux: Float32Array; n: number } {
  const { w, h, data, mask } = g;
  const xs: number[] = [];
  const ys: number[] = [];
  const zs: number[] = [];
  const ls: number[] = [];
  const rs: number[] = [];
  const cx = w * 0.5;
  const cy = h * 0.5;
  const jitScale = ((FILL * 1.1) / h) * BUST_H * BUST_SCALE;
  for (let y = 0; y < h; y += FILL) {
    for (let x = 0; x < w; x += FILL) {
      const i = y * w + x;
      if (!mask[i]) continue;
      const j = i * 4;
      const r = data[j] / 255;
      const gg = data[j + 1] / 255;
      const b = data[j + 2] / 255;
      const lum = r * 0.3 + gg * 0.59 + b * 0.11;
      // relief: head + torso ellipses, plus a touch of shading
      const dh = ((x - w * 0.5) / (w * 0.2)) ** 2 + ((y - h * 0.28) / (h * 0.22)) ** 2;
      const dt = ((x - w * 0.5) / (w * 0.36)) ** 2 + ((y - h * 0.78) / (h * 0.3)) ** 2;
      const bulge = (dh < 1 ? Math.sqrt(1 - dh) * 0.13 : 0) + (dt < 1 ? Math.sqrt(1 - dt) * 0.07 : 0);
      const z = bulge + (lum - 0.5) * 0.05;
      const f1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const j1 = f1 - Math.floor(f1);
      const f2 = Math.sin(x * 39.3468 + y * 11.135) * 24634.6345;
      const j2 = f2 - Math.floor(f2);
      xs.push(((x - cx) / h) * BUST_H * BUST_SCALE + (j1 - 0.5) * jitScale);
      ys.push(
        BUST_BOTTOM +
          ((-(y - cy) / h) * BUST_H + 0.57) * BUST_SCALE +
          (j2 - 0.5) * jitScale
      );
      zs.push(z * BUST_SCALE);
      // lift the night-shot exposure so the cloud reads on dark stops
      ls.push(Math.min(1, Math.pow(lum, 0.72) * 1.35));
      rs.push(j2);
    }
  }
  const n = xs.length;
  const pos = new Float32Array(n * 3);
  const aux = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    pos[k * 3] = xs[k];
    pos[k * 3 + 1] = ys[k];
    pos[k * 3 + 2] = zs[k];
    aux[k * 3] = ls[k];
    aux[k * 3 + 1] = rs[k];
    aux[k * 3 + 2] = 0;
  }
  return {
    pos: n ? pos : new Float32Array([0]),
    aux: n ? aux : new Float32Array([0, 0, 0]),
    n,
  };
}

/* — glyph rasteriser: Archivo → binary mask — */
type Glyph = { m: Uint8Array; w: number; h: number; adv: number; bx: number };

function glyphAtlas(fam: string) {
  const mc = document.createElement("canvas").getContext("2d");
  const c = document.createElement("canvas");
  const x = c.getContext("2d", { willReadFrequently: true });
  if (!mc || !x) return null;
  const font = `900 ${GLYPH_FS}px ${fam}`;
  mc.font = font;
  const capPx = mc.measureText("H").actualBoundingBoxAscent || GLYPH_FS * 0.72;
  const cache = new Map<string, Glyph>();
  const get = (ch: string): Glyph => {
    const hit = cache.get(ch);
    if (hit) return hit;
    mc.font = font;
    const mm = mc.measureText(ch);
    const w = Math.max(2, Math.ceil(mm.width) + 12);
    const h = Math.ceil(capPx) + 20;
    c.width = w; // resize resets state — re-set the font after
    c.height = h;
    x.font = font;
    x.fillStyle = "#fff";
    x.textAlign = "left";
    x.textBaseline = "alphabetic";
    const penX = 6;
    x.fillText(ch, penX, h - 10);
    const d = x.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        if (d[(py * w + px) * 4 + 3] >= 110) {
          if (px < x0) x0 = px;
          if (px > x1) x1 = px;
          if (py < y0) y0 = py;
          if (py > y1) y1 = py;
        }
      }
    }
    let gl: Glyph;
    if (x1 < 0) {
      gl = { m: new Uint8Array(0), w: 0, h: 0, adv: mm.width, bx: 0 };
    } else {
      const gw = x1 - x0 + 1;
      const gh = y1 - y0 + 1;
      const m = new Uint8Array(gw * gh);
      for (let py = 0; py < gh; py++) {
        for (let px = 0; px < gw; px++) {
          m[py * gw + px] = d[((py + y0) * w + (px + x0)) * 4 + 3] >= 110 ? 1 : 0;
        }
      }
      gl = { m, w: gw, h: gh, adv: mm.width, bx: x0 - penX };
    }
    cache.set(ch, gl);
    return gl;
  };
  return { capPx, get };
}

/** Extrude one glyph: front plates (run-merged) + side walls, yawed onto
 *  the arc. Front cap = full ink, walls = mix(bg,fg,0.16+0.6·light). */
function emitGlyph(v: number[], gl: Glyph, s: number, yaw: number, yBase: number, roll: number) {
  const { m, w, h } = gl;
  const d = DEPTH / 2;
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const tx = sy * G;
  const tz = cy * G;
  const put = (lx: number, ly: number, lz: number, k: number) => {
    const rx = lx * cr - ly * sr;
    const ry = lx * sr + ly * cr;
    v.push(rx * cy + lz * sy + tx, ry + yBase, -rx * sy + lz * cy + tz, k, 0, 0);
  };
  const plate = (x1: number, y1: number, x2: number, y2: number, k: number) => {
    put(x1, y1, d, k);
    put(x2, y1, d, k);
    put(x2, y2, d, k);
    put(x1, y1, d, k);
    put(x2, y2, d, k);
    put(x1, y2, d, k);
  };
  const wall = (ax: number, ay: number, bx: number, by: number, k: number) => {
    put(ax, ay, d, k);
    put(bx, by, d, k);
    put(bx, by, -d, k);
    put(ax, ay, d, k);
    put(bx, by, -d, k);
    put(ax, ay, -d, k);
  };
  const kSide = (nx: number, ny: number) => {
    const dot = LIGHT[0] * (nx * cy) + LIGHT[1] * ny + LIGHT[2] * (-nx * sy);
    return 0.16 + 0.6 * Math.max(0, Math.min(1, dot));
  };
  const X = (i: number) => (i - w / 2) * s * XSCALE;
  const Yt = (j: number) => (h - j) * s;
  for (let j = 0; j < h; j++) {
    let i = 0;
    while (i < w) {
      if (!m[j * w + i]) {
        i++;
        continue;
      }
      let i2 = i;
      while (i2 + 1 < w && m[j * w + i2 + 1]) i2++;
      plate(X(i), Yt(j + 1), X(i2 + 1), Yt(j), 1);
      i = i2 + 1;
    }
    for (let i = 0; i < w; i++) {
      if (!m[j * w + i]) continue;
      const yb = Yt(j + 1);
      const yt = Yt(j);
      const xl = X(i);
      const xr = X(i + 1);
      if (j === 0 || !m[(j - 1) * w + i]) wall(xl, yt, xr, yt, kSide(0, 1));
      if (j === h - 1 || !m[(j + 1) * w + i]) wall(xl, yb, xr, yb, kSide(0, -1));
      if (i === 0 || !m[j * w + i - 1]) wall(xl, yb, xl, yt, kSide(-1, 0));
      if (i === w - 1 || !m[j * w + i + 1]) wall(xr, yb, xr, yt, kSide(1, 0));
    }
  }
}

/** Pedestal disc + extruded name, one interleaved triangle buffer. */
function buildSolid(fam: string): Float32Array {
  const v: number[] = [];
  const push = (p: number[], k: number) => v.push(p[0], p[1], p[2], k, 0, 0);
  const tri = (a: number[], b: number[], c: number[], ka: number, kb: number, kc: number) => {
    push(a, ka);
    push(b, kb);
    push(c, kc);
  };
  // — disc: top wash, bright rim band, shaded side —
  const SEG = 128;
  const yT = DISC_TOP;
  const yB = DISC_TOP - DISC_H;
  const rA = DISC_R * 0.995;
  const ring = (r: number, a: number, y: number) => [Math.cos(a) * r, y, Math.sin(a) * r];
  for (let i = 0; i < SEG; i++) {
    const a0 = (i / SEG) * Math.PI * 2;
    const a1 = ((i + 1) / SEG) * Math.PI * 2;
    tri([0, yT, 0], ring(rA, a0, yT), ring(rA, a1, yT), K_TOP, K_TOP, K_TOP);
    tri(ring(rA, a0, yT), ring(DISC_R, a0, yT), ring(DISC_R, a1, yT), K_TOP, K_RIM, K_RIM);
    tri(ring(rA, a0, yT), ring(DISC_R, a1, yT), ring(rA, a1, yT), K_TOP, K_RIM, K_TOP);
    const n0x = Math.cos(a0);
    const n0z = Math.sin(a0);
    const n1x = Math.cos(a1);
    const n1z = Math.sin(a1);
    const k0 = 0.08 + 0.24 * Math.max(0, Math.min(1, LIGHT[0] * n0x + LIGHT[2] * n0z));
    const k1 = 0.08 + 0.24 * Math.max(0, Math.min(1, LIGHT[0] * n1x + LIGHT[2] * n1z));
    const t0 = ring(DISC_R, a0, yT);
    const t1 = ring(DISC_R, a1, yT);
    const b0 = ring(DISC_R, a0, yB);
    const b1 = ring(DISC_R, a1, yB);
    tri(t0, t1, b1, k0, k1, k1);
    tri(t0, b1, b0, k0, k1, k0);
  }
  // — name on the arc, badge raised at the centre —
  const atlas = glyphAtlas(fam);
  if (atlas) {
    const { capPx, get } = atlas;
    const s = CAP / capPx;
    const pens: number[] = [];
    let pen = 0;
    for (const ch of WORD) {
      pens.push(pen);
      pen += get(ch).adv * s * XSCALE;
    }
    for (let i = 0; i < WORD.length; i++) {
      const gl = get(WORD[i]);
      if (!gl.w) continue;
      const off = pens[i] + (gl.bx + gl.w / 2) * s * XSCALE;
      emitGlyph(v, gl, s, (off - pen / 2) / G, DISC_TOP, 0);
    }
    const dg = get(BADGE);
    if (dg.w) emitGlyph(v, dg, s, 0, DISC_TOP + RAISE, TILT);
  }
  return new Float32Array(v);
}

/** Two dotted rings on the disc top. */
function buildRings(): Float32Array {
  const v: number[] = [];
  for (let k = 0; k < RING_R.length; k++) {
    const r = RING_R[k];
    const n = RING_N[k];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k * 0.7;
      const f = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      v.push(Math.cos(a) * r, DISC_TOP + 0.002, Math.sin(a) * r, 1, f - Math.floor(f), 0);
    }
  }
  return new Float32Array(v);
}

/* — tiny column-major mat4 helpers — */
const m4mul = (a: Float32Array, b: Float32Array) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const m4persp = (fovy: number, aspect: number, near: number, far: number) => {
  const f = 1 / Math.tan(fovy / 2);
  const o = new Float32Array(16);
  o[0] = f / aspect;
  o[5] = f;
  o[10] = (far + near) / (near - far);
  o[11] = -1;
  o[14] = (2 * far * near) / (near - far);
  return o;
};
const m4trans = (x: number, y: number, z: number) => {
  const o = new Float32Array(16);
  o[0] = o[5] = o[10] = o[15] = 1;
  o[12] = x;
  o[13] = y;
  o[14] = z;
  return o;
};
const m4rotY = (a: number) => {
  const o = new Float32Array(16);
  o[0] = Math.cos(a);
  o[2] = -Math.sin(a);
  o[5] = 1;
  o[8] = Math.sin(a);
  o[10] = Math.cos(a);
  o[15] = 1;
  return o;
};
const m4rotX = (a: number) => {
  const o = new Float32Array(16);
  o[0] = 1;
  o[5] = Math.cos(a);
  o[6] = Math.sin(a);
  o[9] = -Math.sin(a);
  o[10] = Math.cos(a);
  o[15] = 1;
  return o;
};
const m4scale = (s: number) => {
  const o = new Float32Array(16);
  o[0] = o[5] = o[10] = s;
  o[15] = 1;
  return o;
};

const VS = `
attribute vec3 aPos; attribute vec3 aAux;
uniform mat4 uMVP; uniform float uSize; uniform mediump float uPoints;
varying vec3 vAux;
void main() {
  gl_Position = uMVP * vec4(aPos, 1.0);
  float mul = 0.7 + 0.45 * clamp(aAux.x, 0.0, 1.0) + 0.35 * aAux.y;
  gl_PointSize = mix(uSize, uSize * mul, uPoints) / max(gl_Position.w, 0.35);
  vAux = aAux;
}`;

const FS = `
precision mediump float;
varying vec3 vAux;
uniform vec3 uBg; uniform vec3 uFg;
uniform float uAlpha; uniform float uPoints;
void main() {
  float a = uAlpha;
  if (uPoints > 0.5) {
    vec2 d = gl_PointCoord - 0.5;
    float r2 = dot(d, d);
    if (r2 > 0.25) discard;
    a *= smoothstep(0.25, 0.06, r2);
  }
  gl_FragColor = vec4(mix(uBg, uFg, clamp(vAux.x, 0.0, 1.0)), a);
}`;

/** pos(3) + aux(3) → one stride-24 buffer. */
const merge = (pos: Float32Array, aux: Float32Array) => {
  const out = new Float32Array(pos.length * 2);
  for (let i = 0, j = 0; i < pos.length; i += 3, j += 6) {
    out[j] = pos[i];
    out[j + 1] = pos[i + 1];
    out[j + 2] = pos[i + 2];
    out[j + 3] = aux[i];
    out[j + 4] = aux[i + 1];
    out[j + 5] = aux[i + 2];
  }
  return out;
};

const rgb01 = (css: string, fb: [number, number, number]): [number, number, number] => {
  const m = css.trim().match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const r = css.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (r) return [Number(r[1]) / 255, Number(r[2]) / 255, Number(r[3]) / 255];
  return [fb[0] / 255, fb[1] / 255, fb[2] / 255];
};

export default function Portrait3D() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) {
      setFallback(true);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mkShader = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = mkShader(gl.VERTEX_SHADER, VS);
    const fs = mkShader(gl.FRAGMENT_SHADER, FS);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) {
      setFallback(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      setFallback(true);
      return;
    }
    gl.useProgram(prog);
    const aPos = gl.getAttribLocation(prog, "aPos");
    const aAux = gl.getAttribLocation(prog, "aAux");
    const uMVP = gl.getUniformLocation(prog, "uMVP");
    const uSize = gl.getUniformLocation(prog, "uSize");
    const uPoints = gl.getUniformLocation(prog, "uPoints");
    const uBg = gl.getUniformLocation(prog, "uBg");
    const uFg = gl.getUniformLocation(prog, "uFg");
    const uAlpha = gl.getUniformLocation(prog, "uAlpha");

    const mkBuf = (data: Float32Array) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return b;
    };
    const bind = (b: WebGLBuffer) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(aAux);
      gl.vertexAttribPointer(aAux, 3, gl.FLOAT, false, 24, 12);
    };

    let bustBuf: WebGLBuffer | null = null;
    let bustN = 0;
    let solidBuf: WebGLBuffer | null = null;
    let solidN = 0;
    let ringBuf: WebGLBuffer | null = null;
    let ringN = 0;
    let ready = false;
    let raf = 0;
    let age = 0;
    let last = performance.now();
    let yaw = 0;
    let pitch = 0;
    let aimYaw = 0;
    let aimPitch = 0;

    // — photo → mask → point cloud → geometry —
    const img = new Image();
    img.onload = async () => {
      try {
        const oc = document.createElement("canvas");
        oc.width = img.naturalWidth || 688;
        oc.height = img.naturalHeight || 1081;
        const ox = oc.getContext("2d", { willReadFrequently: true });
        if (!ox) throw new Error("2d");
        ox.drawImage(img, 0, 0);
        const gd = ox.getImageData(0, 0, oc.width, oc.height);
        const g: Grid = { w: oc.width, h: oc.height, data: gd.data, mask: new Uint8Array(0) };
        g.mask = segment(g);
        const bust = buildBust(g);
        bustBuf = mkBuf(merge(bust.pos, bust.aux));
        bustN = bust.n;
        const fam =
          getComputedStyle(document.documentElement)
            .getPropertyValue("--font-archivo")
            .trim() || "Archivo, Arial, sans-serif";
        try {
          await document.fonts.load(`900 ${GLYPH_FS}px ${fam}`);
        } catch {
          /* font falls back to the canvas default */
        }
        const solid = buildSolid(fam);
        solidBuf = mkBuf(solid);
        solidN = solid.length / 6;
        const rings = buildRings();
        ringBuf = mkBuf(rings);
        ringN = rings.length / 6;
        ready = true;
        if (reduced) draw(1, 0, 0, 1);
        else wake();
      } catch (err) {
        console.error("portrait build failed", err);
        setFallback(true);
      }
    };
    img.onerror = () => setFallback(true);
    img.src = "/portrait.jpg";

    const draw = (alpha: number, yawA: number, pitchA: number, scale: number) => {
      const w = canvas.width;
      const hgt = canvas.height;
      if (!w || !hgt) return;
      gl.viewport(0, 0, w, hgt);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!ready) return;
      // the theme vars live on the stage root — read them off the canvas
      const st = getComputedStyle(canvas);
      const bg = rgb01(st.getPropertyValue("--scene-bg").trim(), [11, 11, 12]);
      const fg = rgb01(st.getPropertyValue("--scene-ink").trim(), [236, 233, 227]);
      gl.useProgram(prog);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);
      const P = m4persp((30 * Math.PI) / 180, w / hgt, 0.1, 30);
      const V = m4trans(0, 0.06, -2.9);
      const M = m4mul(m4mul(m4rotY(yawA), m4rotX(pitchA)), m4scale(scale));
      gl.uniformMatrix4fv(uMVP, false, m4mul(m4mul(P, V), M));
      gl.uniform3f(uBg, bg[0], bg[1], bg[2]);
      gl.uniform3f(uFg, fg[0], fg[1], fg[2]);
      gl.uniform1f(uAlpha, alpha);

      // solids anchor the depth buffer even while they fade in
      gl.depthMask(true);
      gl.uniform1f(uPoints, 0);
      gl.uniform1f(uSize, 1);
      bind(solidBuf!);
      gl.drawArrays(gl.TRIANGLES, 0, solidN);

      // points: tested against the solids, written only once opaque
      gl.uniform1f(uPoints, 1);
      gl.depthMask(alpha > 0.999);
      gl.uniform1f(uSize, hgt * K_RING);
      bind(ringBuf!);
      gl.drawArrays(gl.POINTS, 0, ringN);
      gl.uniform1f(uSize, hgt * K_BUST);
      bind(bustBuf!);
      gl.drawArrays(gl.POINTS, 0, bustN);
      gl.depthMask(true);
    };

    const wake = () => {
      if (!raf && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      age += dt;
      yaw += (aimYaw + 0.1 * Math.sin(age * 0.45) - yaw) * 0.05;
      pitch += (aimPitch + 0.035 * Math.sin(age * 0.75) - pitch) * 0.05;
      const e = 1 - Math.pow(1 - Math.min(1, age / 0.9), 3);
      draw(e, yaw, pitch, 0.94 + 0.06 * (1 - Math.pow(1 - Math.min(1, age / 1.2), 3)));
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      aimYaw = (e.clientX / window.innerWidth - 0.5) * 0.22;
      aimPitch = (0.5 - e.clientY / window.innerHeight) * 0.1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      if (reduced) {
        if (ready) draw(1, 0, 0, 1);
      } else {
        wake();
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
    };
  }, []);

  if (fallback) {
    return (
      <div className="relative h-full w-full overflow-hidden" data-portrait-fallback>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/portrait.jpg"
          alt="Portrait of Yogeshwaran D"
          className="h-full w-full object-cover opacity-90 [filter:grayscale(1)_contrast(1.05)]"
        />
      </div>
    );
  }
  return (
    <div ref={wrapRef} className="relative h-full w-full" data-portrait>
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
    </div>
  );
}
