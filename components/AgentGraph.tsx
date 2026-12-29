"use client";

import { useEffect, useRef } from "react";

/**
 * AgentGraph — the intro hero animation that replaced the 3D portrait.
 *
 * A slowly rotating wireframe "agent system": a hub core with satellite
 * nodes on a sphere, neighbour links between satellites, two faint orbit
 * rings, and accent packets travelling hub <-> satellite (the messages an
 * orchestrator trades with its agents). Drawn on a 2D canvas with a small
 * perspective projection — no WebGL, so it is cheap and always available.
 *
 * Behaviour:
 *  - rotation ~45s/rev (Y) with a gentle X-tilt wobble; accent packets,
 *    satellite ping rings and a breathing hub halo run underneath;
 *  - theme colours are re-read from --scene-* vars, so the stop-based
 *    palette crossfade carries the graph with it;
 *  - the [data-clear] text boxes are erased from the canvas (soft
 *    destination-out pass) exactly like the room shader does, so lines
 *    never sit behind the headline;
 *  - prefers-reduced-motion: one static frame (fixed angle), redrawn only
 *    on resize or when the theme colours change.
 */

/* unit-sphere directions for the satellite agents */
const DIRS: [number, number, number][] = [
  [0, 1, 0],
  [0.95, 0.2, 0.24],
  [-0.6, 0.5, -0.62],
  [-0.85, -0.4, 0.34],
  [0.5, -0.7, 0.51],
  [0.15, -0.35, -0.93],
  [-0.2, 0.75, 0.63],
].map((d) => {
  const n = Math.hypot(d[0], d[1], d[2]);
  return [d[0] / n, d[1] / n, d[2] / n] as [number, number, number];
});

/* agent-to-agent links: satellites that face broadly the same way */
const LINKS: [number, number][] = [];
for (let i = 0; i < DIRS.length; i++) {
  for (let j = i + 1; j < DIRS.length; j++) {
    const dot =
      DIRS[i][0] * DIRS[j][0] + DIRS[i][1] * DIRS[j][1] + DIRS[i][2] * DIRS[j][2];
    if (dot < 0.45) LINKS.push([i, j]);
  }
}

/* orbit rings (equator + one tilted) as polylines in unit space */
function ringPoints(tiltX: number, segments = 48): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const c = Math.cos(tiltX);
  const s = Math.sin(tiltX);
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const x = Math.cos(a);
    const y = 0;
    const z = Math.sin(a);
    pts.push([x, y * c - z * s, y * s + z * c]);
  }
  return pts;
}
const RINGS = [ringPoints(0), ringPoints(1.05)];

const RM_T = 7.2; // frozen clock for reduced motion

export default function AgentGraph() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = mq.matches || document.documentElement.dataset.motion === "off";

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let frame = 0;
    let clearRects: DOMRect[] = [];
    let colorKey = "";
    // Soft-edge text mask is rasterized (with shadowBlur) once per layout change
    // into an offscreen canvas and blitted per frame via destination-out drawImage
    // — avoids running Skia's mask blur 30x/sec for an identical result.
    const eraseCanvas = document.createElement("canvas");
    const ectx = eraseCanvas.getContext("2d");
    let eraseDirty = true;
    /* Reads are driven by a MutationObserver on the stage (the stop swap
       rewrites its inline --scene-* palette) instead of a frame counter —
       getComputedStyle/getPropertyValue on every 30th frame was pure cost
       between swaps. */
    let colorsDirty = true;
    let clearsDirty = true;
    const colors = {
      accent: "#7c5cff",
      ink: "#eef0ff",
      dim: "rgba(238,240,255,0.5)",
      hair: "rgba(150,160,255,0.18)",
    };

    const readColors = () => {
      const cs = getComputedStyle(canvas);
      const next = {
        accent: cs.getPropertyValue("--scene-accent").trim() || colors.accent,
        ink: cs.getPropertyValue("--scene-ink").trim() || colors.ink,
        dim: cs.getPropertyValue("--scene-dim").trim() || colors.dim,
        hair: cs.getPropertyValue("--scene-hair").trim() || colors.hair,
      };
      const key = `${next.accent}|${next.ink}|${next.dim}|${next.hair}`;
      const changed = key !== colorKey;
      colorKey = key;
      Object.assign(colors, next);
      return changed;
    };

    const readClears = () => {
      const stage = canvas.closest("[data-stage]");
      const base = canvas.getBoundingClientRect();
      clearRects = [];
      eraseDirty = true;
      if (!stage) return;
      stage.querySelectorAll("[data-clear]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          clearRects.push(
            new DOMRect(r.left - base.left, r.top - base.top, r.width, r.height)
          );
        }
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) {
        w = 0;
        h = 0;
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      eraseCanvas.width = canvas.width;
      eraseCanvas.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readColors();
      readClears();
      draw(reduce ? RM_T : (performance.now() - t0) / 1000);
    };

    const rebuildErase = () => {
      if (!ectx) return;
      ectx.setTransform(1, 0, 0, 1, 0, 0);
      ectx.clearRect(0, 0, eraseCanvas.width, eraseCanvas.height);
      ectx.globalCompositeOperation = "source-over";
      ectx.shadowColor = "rgba(0,0,0,1)";
      ectx.shadowBlur = 18 * dpr;
      ectx.fillStyle = "#000";
      for (const r of clearRects) {
        ectx.fillRect(r.x * dpr, r.y * dpr, r.width * dpr, r.height * dpr);
      }
      ectx.shadowBlur = 0;
      eraseDirty = false;
    };

    /* ---- projection: Y spin + X tilt + perspective ---- */
    const project = (p: [number, number, number], spin: number, tilt: number) => {
      const ca = Math.cos(spin);
      const sa = Math.sin(spin);
      const x1 = p[0] * ca + p[2] * sa;
      const z1 = -p[0] * sa + p[2] * ca;
      const cb = Math.cos(tilt);
      const sb = Math.sin(tilt);
      const y2 = p[1] * cb - z1 * sb;
      const z2 = p[1] * sb + z1 * cb;
      const k = 3.4 / (3.4 - z2);
      return { x: x1, y: y2, z: z2, k };
    };

    const draw = (t: number) => {
      if (w < 2 || h < 2) return;
      const spin = t * 0.14;
      const tilt = 0.42 + (reduce ? 0 : Math.sin(t * 0.23) * 0.05);
      const R = Math.min(w, h) * 0.38;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      const proj = (p: [number, number, number]) => {
        const s = project(p, spin, tilt);
        return { sx: cx + s.x * R * s.k, sy: cy + s.y * R * s.k, z: s.z, k: s.k };
      };

      /* --- orbit rings: hairline, fainter on the far side --- */
      ctx.lineWidth = 1;
      for (const ring of RINGS) {
        for (let i = 0; i < ring.length - 1; i++) {
          const a = proj(ring[i]);
          const b = proj(ring[i + 1]);
          const depth = (a.z + b.z) * 0.5;
          ctx.strokeStyle = colors.hair;
          ctx.globalAlpha = 0.25 + 0.6 * ((depth + 1) / 2);
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }

      /* --- agent-to-agent links (dim, depth-faded) --- */
      const sat = DIRS.map(proj);
      ctx.strokeStyle = colors.dim;
      for (const [i, j] of LINKS) {
        const a = sat[i];
        const b = sat[j];
        ctx.globalAlpha = 0.17 + 0.34 * ((a.z + b.z + 2) / 4);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      /* --- hub -> satellite edges + travelling packets --- */
      const hub = proj([0, 0, 0]);
      for (let i = 0; i < sat.length; i++) {
        const a = sat[i];
        ctx.strokeStyle = colors.hair;
        ctx.globalAlpha = 0.3 + 0.45 * ((a.z + 1) / 2);
        ctx.beginPath();
        ctx.moveTo(hub.sx, hub.sy);
        ctx.lineTo(a.sx, a.sy);
        ctx.stroke();
      }

      /* --- satellite nodes: back to front --- */
      const order = sat
        .map((s, i) => ({ s, i }))
        .sort((a, b) => a.s.z - b.s.z);
      for (const { s, i } of order) {
        const depth = (s.z + 1) / 2;
        // ping ring: expands right after its packet comes home (phase-synced)
        const ringP = ((t * 0.16 + i * 0.17 + 0.5) % 1 + 1) % 1;
        ctx.strokeStyle = colors.accent;
        ctx.globalAlpha = Math.max(0, 1 - ringP * 1.7) * 0.4 * depth;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(s.sx, s.sy, (5 + ringP * 15) * s.k, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = colors.ink;
        ctx.globalAlpha = 0.35 + 0.6 * depth;
        ctx.beginPath();
        ctx.arc(s.sx, s.sy, 2.7 * s.k + 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      /* --- packets: accent dots with a short trail, hub <-> agent --- */
      for (let i = 0; i < sat.length; i++) {
        const phase = i * 0.17;
        const u = (((t * 0.16 + phase) % 1) + 1) % 1;
        const dist = u < 0.5 ? u * 2 : 2 - u * 2; // 0 hub -> 1 agent -> 0
        const a = sat[i];
        for (let s = 0; s < 4; s++) {
          const dd = Math.max(0, dist - s * 0.055);
          const px = hub.sx + (a.sx - hub.sx) * dd;
          const py = hub.sy + (a.sy - hub.sy) * dd;
          const depth = (hub.z + (a.z - hub.z) * dd + 1) / 2;
          ctx.fillStyle = colors.accent;
          ctx.globalAlpha = (0.9 - s * 0.22) * (0.4 + 0.6 * depth);
          ctx.beginPath();
          ctx.arc(px, py, (2.2 - s * 0.35) * (0.8 + depth * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* --- hub: breathing accent halo + core + ring --- */
      const breath = reduce ? 0 : Math.sin(t * 1.5);
      const halo = ctx.createRadialGradient(
        hub.sx,
        hub.sy,
        0,
        hub.sx,
        hub.sy,
        30 + breath * 4
      );
      halo.addColorStop(0, colors.accent);
      // fade to the accent's own colour at alpha 0 (avoids a dark fringe:
      // canvas gradients do not interpolate in premultiplied alpha)
      halo.addColorStop(
        1,
        colors.accent.startsWith("#") ? `${colors.accent}00` : "transparent"
      );
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(hub.sx, hub.sy, 30 + breath * 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(hub.sx, hub.sy, 11 + breath, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(hub.sx, hub.sy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      /* --- erase behind text columns (mirrors the room's data-clear) --- */
      if (clearRects.length) {
        if (eraseDirty) rebuildErase();
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "destination-out";
        ctx.drawImage(eraseCanvas, 0, 0);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const t0 = performance.now();
    let lastDraw = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || w < 2) return;
      // cap to ~30fps for lower CPU / smoother perceived motion on busy hosts
      if (now - lastDraw < 33) return;
      lastDraw = now;
      frame++;
      if (colorsDirty) {
        colorsDirty = false;
        readColors();
      }
      if (clearsDirty || frame % 30 === 0) {
        readClears();
        clearsDirty = false;
      }
      draw((now - t0) / 1000);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // repaint the moment a stop swaps in a new palette — this replaces both
    // the old frame-counter reads and the 600ms polling interval under
    // reduced motion
    const stage = canvas.closest("[data-stage]");
    const mo = new MutationObserver(() => {
      colorsDirty = true;
      clearsDirty = true;
      if (reduce) {
        readColors();
        readClears();
        draw(RM_T);
      }
    });
    if (stage) mo.observe(stage, { attributes: true, attributeFilter: ["style"] });

    if (reduce) {
      return () => {
        ro.disconnect();
        mo.disconnect();
      };
    }

    raf = requestAnimationFrame(loop);
    return () => {
      ro.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      data-agent-graph
      aria-hidden
      className="block h-full w-full"
    />
  );
}
