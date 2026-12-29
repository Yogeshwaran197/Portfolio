"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * WireRoom ΓÇö the 3D grid background room (v2).
 * Derived from the reference's exported room shader + pixel scans, then
 * re-proportioned on request (v2): it must read as a *3D room* ΓÇö "not too
 * rectangular, not too square" ΓÇö and stay clearly visible on light stops:
 *   ΓÇó box interior: back wall + two side walls + floor + ceiling; fov 30,
 *     camera z 2.5, opening at z 0.8, depth 2.6 ΓåÆ back wall at z ΓêÆ2.6.
 *     The mouth sits off-screen, so the side walls/floor enter the frame as
 *     converging diagonals and the back wall lands at ~67% ├ù 60% of the
 *     viewport ΓÇö a deep trapezoid read instead of the old flat rectangle
 *   ΓÇó non-square cells: 0.36 world x ├ù 0.24 world y (landscape wall panels),
 *     0.3 depth steps between rings ΓÇö never graph-paper squares
 *   ΓÇó 1 screen-px lines that melt out where perspective compresses them
 *     (alpha 0.17 full strength on dark AND light ΓÇö v2 dropped the old 0.7├ù
 *     light fade that made white stops look empty)
 *   ΓÇó face shades 0.60 back / 0.42 sides / 0.90 floor / 0.50 ceiling;
 *     walls fade out over the first 0.8 units from the opening
 *   ΓÇó seams at the wall junctions, alpha 0.30 ΓÇö brighter than the panel grid
 *   ΓÇó a screen-space dot lattice under everything: 30px pitch, 2px dots at
 *     6% ink (measured 134px between panel lines, 30px between dots, the
 *     same on the ceiling and the back wall ΓåÆ flat, not in-world)
 *   ΓÇó every stop swap bursts the grid ~1.9├ù brighter and decays over 0.7s
 *     (the stage's inline style changes exactly when a stop swaps, so a
 *     MutationObserver sets the pulse ΓÇö never per frame)
 *   ΓÇó the first two [data-clear] rects (the text columns) are erased from the
 *     canvas so lines never sit behind copy ΓÇö the reference's readability
 *     trick. Rects are re-measured only while the entrance moves them (every
 *     4th frame inside a 1.6s window after a swap) and cached otherwise, and
 *     the palette is read only when a swap changes the stage's inline style
 *     (a MutationObserver) ΓÇö never per frame, which was the scroll jank
 * Fades in over 0.3ΓÇô1.6s, eases open from a flat plane, leans ┬▒2.9┬░ left/right
 * with the pointer (yaw only ΓÇö the room never pitches, so there is no
 * top/bottom movement), drifts a touch on scroll; one static frame under
 * reduced motion.
 */
const CAM_Z = 2.5;
const OPEN_Z = 0.8;
const DEPTH = 2.6; // ΓåÆ back wall at z = ΓêÆ2.6; deep box = walls converge visibly
const FOV = 30;
/* Non-square cells (v2): the grid reads as a wall panel, not graph paper ΓÇö
   landscape cells 0.36 ├ù 0.24 on the back wall, 0.3 depth steps between. */
const PITCH_X = 0.36;
const PITCH_Y = 0.24;
const PITCH_Z = 0.3;
const MELT = 0.8;
const ALPHA = 0.17;
const LIGHT_MUL = 1.0; // v2: light stops used to fade the grid to 0.7├ù ΓÇö too faint
const SEAM = 0.3; // wall junctions read brighter than the panel grid
const SIDE_SHADE = 0.42; // v2: clearer side walls so the box reads in 3D
const YAW = 0.05; // rad ΓÇö full pointer sweep leans ┬▒2.9┬░ (left/right only)
const DOT_PITCH = 30; // px ΓÇö screen-space lattice that sits under the grid
const DOT_SIZE = 2;
const DOT_ALPHA = 0.06;
const PULSE_MS = 700; // stop-swap brightness burst
const HALF0 = (CAM_Z - OPEN_Z) * Math.tan((FOV * Math.PI) / 360); // 0.456

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

const rgbOf = (css: string, fb: [number, number, number]): [number, number, number] => {
  const m = css.trim().match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const r = css.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (r) return [Number(r[1]), Number(r[2]), Number(r[3])];
  return fb;
};

/** Same, but keeps the alpha channel (used by the dot lattice). */
const rgbaOf = (
  css: string,
  fb: [number, number, number, number]
): [number, number, number, number] => {
  const m = css.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/i);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  const h = css.trim().match(/^#([0-9a-f]{6})$/i);
  if (h) {
    const n = parseInt(h[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  return fb;
};

export default function WireRoom() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";

    let w = 0;
    let h = 0;
    let dpr = 1;
    let age = 0;
    let raf = 0;
    let last = performance.now();
    let px = 0;
    let drift = 0;
    let vel = 0;
    let tx = 0;

    // yaw-only projection: horizontal pointer lean, never a pitch ΓÇö so the
    // room cannot move top/bottom (user requirement)
    const project = (x: number, y: number, z: number) => {
      const cz = Math.cos(px);
      const sz = Math.sin(px);
      const x1 = x * cz - z * sz;
      const z1 = x * sz + z * cz;
      const d = CAM_Z - z1;
      if (d < 0.05) return null;
      const k = (h / 2 / Math.tan((FOV * Math.PI) / 360)) / d;
      return { sx: w / 2 + x1 * k, sy: h / 2 - y * k, k };
    };

    /** 1px line intensity: full near the pixel centre, melts when the grid
     *  compresses below ~2px (fwidth fade from the reference shader). */
    const intensity = (pitchPx: number) => 1 - smooth((1 / Math.max(pitchPx, 1e-4) - 0.2) / 0.25);

    const stroke = (
      ax: number,
      ay: number,
      bx: number,
      by: number,
      a: number,
      line: [number, number, number]
    ) => {
      if (a < 0.012) return;
      ctx.strokeStyle = `rgba(${line[0]},${line[1]},${line[2]},${a})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    /* Palette + content-mask reads are kept off the hot path. The first draft
       called getComputedStyle/getPropertyValue and getBoundingClientRect on
       every frame, which forced style + layout work each time (measured: 26%
       of all JS in getPropertyValue during scroll). The stage's inline style
       changes exactly when a stop swaps, so a MutationObserver marks the
       palette dirty; the mask boxes refresh every 4th frame ΓÇö their erase box
       carries 16/12px padding, so a <=66ms lag never shows a line through
       text. */
    let paletteDirty = true;
    let maskDirty = true;
    let elsDirty = true;
    let frameNo = 0;
    let entranceUntil = 0; // mask boxes move while .rise runs; refresh only then
    let clearEls: Element[] = [];
    let line: [number, number, number] = [238, 240, 255];
    let dot: [number, number, number, number] = [238, 240, 255, DOT_ALPHA];
    let alpha = ALPHA;
    let pulseAt = -1e9; // stop swaps burst the grid brightness for PULSE_MS
    let mask: { x: number; y: number; w: number; h: number }[] = [];

    const readPalette = () => {
      // the theme vars live on the stage root, not :root ΓÇö read them off the
      // canvas so the lattice inherits the current stop's palette
      const st = getComputedStyle(canvas);
      line = rgbOf(st.getPropertyValue("--scene-ink").trim(), [238, 240, 255]);
      const lum = 0.299 * line[0] + 0.587 * line[1] + 0.114 * line[2];
      const dark = lum > 128;
      dot = rgbaOf(
        st.getPropertyValue("--scene-dot").trim(),
        dark ? [238, 240, 255, DOT_ALPHA] : [11, 13, 31, DOT_ALPHA]
      );
      alpha = ALPHA * (dark ? 1 : LIGHT_MUL);
      paletteDirty = false;
      maskDirty = true;
      elsDirty = true; // a swap replaced the panel's text columns
      entranceUntil = performance.now() + 1600;
    };

    const readMask = () => {
      if (elsDirty) {
        clearEls = Array.from(document.querySelectorAll<HTMLElement>("[data-clear]")).slice(0, 2);
        elsDirty = false;
      }
      mask = [];
      for (const el of clearEls) {
        const r = el.getBoundingClientRect();
        if (r.width >= 4 && r.height >= 4) {
          mask.push({ x: r.left - 16, y: r.top - 12, w: r.width + 32, h: r.height + 24 });
        }
      }
      maskDirty = false;
    };

    const draw = () => {
      if (paletteDirty) readPalette();

      const open = reduced ? 1 : smooth((age - 0.25) / 1.1);
      const fadeIn = reduced ? 1 : smooth((age - 0.3) / 1.3);
      if (fadeIn <= 0) return;
      // stop-swap burst: the whole grid flares ~1.9├ù and decays over 0.7s
      const pl = reduced ? 0 : Math.max(0, 1 - (performance.now() - pulseAt) / PULSE_MS);
      const A = alpha * (1 + 0.9 * pl * pl);
      // rects are re-measured only while the entrance moves them (the erase
      // box carries 16/12px padding, so a <=66ms lag never shows a line)
      if (maskDirty || (performance.now() < entranceUntil && frameNo % 4 === 0)) readMask();
      frameNo++;
      const push = 0.5 + 0.5 * open;
      const wallZ = -DEPTH * push;
      const hx = HALF0 * (w / Math.max(1, h)) * 2.0; // mouth off-screen ΓåÆ walls converge in from the frame edges
      const hy = HALF0 * 1.79;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // ΓÇö screen-space dot lattice: the reference's fine 30px grid, drawn
      //   first so the text columns erase it along with the lines ΓÇö
      if (dot[3] > 0.002) {
        ctx.fillStyle = `rgba(${dot[0]},${dot[1]},${dot[2]},${dot[3]})`;
        const h2 = DOT_SIZE / 2;
        for (let y = DOT_PITCH / 2; y < h; y += DOT_PITCH) {
          for (let x = DOT_PITCH / 2; x < w; x += DOT_PITCH) {
            ctx.fillRect(x - h2, y - h2, DOT_SIZE, DOT_SIZE);
          }
        }
      }

      const seg = (
        p1: ReturnType<typeof project>,
        p2: ReturnType<typeof project>,
        a: number
      ) => {
        if (!p1 || !p2) return;
        stroke(p1.sx, p1.sy, p2.sx, p2.sy, a, line);
      };

      // ΓÇö back wall: grid in world steps, shade 0.60 ΓÇö
      const kb = (h / 2 / Math.tan((FOV * Math.PI) / 360)) / (CAM_Z - wallZ);
      const ibx = intensity(PITCH_X * kb) * 0.6 * A * fadeIn;
      const iby = intensity(PITCH_Y * kb) * 0.6 * A * fadeIn;
      const zBack = wallZ;
      for (let x = Math.ceil((-hx - drift) / PITCH_X) * PITCH_X + drift; x <= hx + drift + 1e-6; x += PITCH_X) {
        seg(project(x, -hy, zBack), project(x, hy, zBack), ibx);
      }
      for (let y = Math.ceil(-hy / PITCH_Y) * PITCH_Y; y <= hy + 1e-6; y += PITCH_Y) {
        seg(project(-hx, y, zBack), project(hx, y, zBack), iby);
      }

      // ΓÇö side walls (x = ┬▒hx) and floor/ceiling (y = ┬▒hy): opening ΓåÆ back ΓÇö
      const zs: number[] = [];
      for (let z = OPEN_Z * push; z > wallZ + 1e-6; z -= PITCH_Z) zs.push(z);
      zs.push(wallZ);
      // full strength deep in the room, dissolved at the mouth
      const meltAt = (z: number) => 0.06 + 0.94 * smooth((OPEN_Z * push - z) / MELT);
      const kAt = (z: number) => (h / 2 / Math.tan((FOV * Math.PI) / 360)) / (CAM_Z - z);

      for (const side of [-1, 1]) {
        const X = side * hx;
        for (let i = 0; i < zs.length; i++) {
          const z = zs[i];
          const aR = intensity(PITCH_Y * kAt(z)) * SIDE_SHADE * A * fadeIn * meltAt(z);
          seg(project(X, -hy, z), project(X, hy, z), aR);
          if (i + 1 < zs.length) {
            const zm = (z + zs[i + 1]) / 2;
            const aL = intensity(PITCH_Z * kAt(zm)) * SIDE_SHADE * A * fadeIn * meltAt(zm);
            for (let y = Math.ceil(-hy / PITCH_Y) * PITCH_Y; y <= hy + 1e-6; y += PITCH_Y) {
              seg(project(X, y, z), project(X, y, zs[i + 1]), aL);
            }
          }
        }
      }
      for (const side of [-1, 1]) {
        const Y = side * hy;
        // the floor is brighter than the ceiling ΓÇö the scene stands on it
        const shadeY = side < 0 ? 0.9 : 0.5;
        for (let i = 0; i < zs.length; i++) {
          const z = zs[i];
          const aR = intensity(PITCH_X * kAt(z)) * shadeY * A * fadeIn * meltAt(z);
          seg(project(-hx, Y, z), project(hx, Y, z), aR);
          if (i + 1 < zs.length) {
            const zm = (z + zs[i + 1]) / 2;
            const aL = intensity(PITCH_Z * kAt(zm)) * shadeY * A * fadeIn * meltAt(zm);
            for (let x = Math.ceil((-hx - drift) / PITCH_X) * PITCH_X + drift; x <= hx + drift + 1e-6; x += PITCH_X) {
              seg(project(x, Y, z), project(x, Y, zs[i + 1]), aL);
            }
          }
        }
      }

      // ΓÇö seams: where the walls meet read brighter than the panel grid ΓÇö
      // back wall's own border, then the four depth edges dissolving into
      // the mouth of the room
      const seamBack = SEAM * 0.6 * A * fadeIn;
      seg(project(-hx, -hy, zBack), project(hx, -hy, zBack), seamBack);
      seg(project(hx, -hy, zBack), project(hx, hy, zBack), seamBack);
      seg(project(hx, hy, zBack), project(-hx, hy, zBack), seamBack);
      seg(project(-hx, hy, zBack), project(-hx, -hy, zBack), seamBack);
      for (const side of [-1, 1]) {
        const X = side * hx;
        const shFloor = SEAM * 0.9 * A * fadeIn; // side Γê⌐ floor
        const shCeil = SEAM * 0.62 * A * fadeIn; // side Γê⌐ ceiling
        for (let i = 0; i + 1 < zs.length; i++) {
          const zm = (zs[i] + zs[i + 1]) / 2;
          const m = meltAt(zm);
          seg(project(X, -hy, zs[i]), project(X, -hy, zs[i + 1]), shFloor * m);
          seg(project(X, hy, zs[i]), project(X, hy, zs[i + 1]), shCeil * m);
        }
      }

      // ΓÇö content mask: erase lines behind the first two text columns ΓÇö
      //    (rects are pre-read in readMask, not measured here)
      for (const m of mask) ctx.clearRect(m.x, m.y, m.w, m.h);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      age += dt;
      px += (tx - px) * 0.07;
      vel *= 0.9;
      drift += vel * dt;
      if (drift > PITCH_X) drift -= PITCH_X;
      if (drift < 0) drift += PITCH_X;
      draw();
      if (
        age < 6 ||
        Math.abs(tx - px) > 0.001 ||
        Math.abs(vel) > 0.01 ||
        performance.now() < pulseAt + PULSE_MS
      ) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      wake();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // grid drift on scroll (the reference shifts uDrift with scroll)
    const onScroll = () => {
      if (reduced) return;
      vel = Math.min(3, Math.max(-3, vel + 0.3));
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      // horizontal only, clamped to ┬▒YAW: the room leans a couple of degrees
      // left/right and never pitches up/down
      tx = ((e.clientX / window.innerWidth) * 2 - 1) * YAW;
      wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", wake);

    // the stop swap rewrites the stage's inline style (new --scene-* palette):
    // mark the reads dirty and wake the loop so the room repaints at once
    const stage = canvas.closest("[data-stage]");
    const mo = new MutationObserver(() => {
      paletteDirty = true;
      maskDirty = true;
      pulseAt = performance.now(); // burst the grid on every stop swap
      wake();
    });
    if (stage) mo.observe(stage, { attributes: true, attributeFilter: ["style"] });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", wake);
      mo.disconnect();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-room />
    </div>
  );
}
