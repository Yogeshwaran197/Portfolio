"use client";

import { useEffect, useRef } from "react";

type GNode = { id: string; x: number; y: number; label: string };
type GEdge = { a: string; b: string; dashed?: boolean; bend?: number };

/* LangGraph-style flow: input → grade → (rewrite | web fallback | retrieve) → rerank → answer */
const NODES: GNode[] = [
  { id: "input", x: 0.02, y: 0.5, label: "input" },
  { id: "grade", x: 0.27, y: 0.5, label: "grade" },
  { id: "web", x: 0.52, y: 0.07, label: "web" },
  { id: "rewrite", x: 0.52, y: 0.37, label: "rewrite" },
  { id: "retrieve", x: 0.52, y: 0.75, label: "retrieve" },
  { id: "rerank", x: 0.75, y: 0.55, label: "rerank" },
  { id: "answer", x: 0.98, y: 0.5, label: "answer" },
];

const EDGES: GEdge[] = [
  { a: "input", b: "grade", bend: 8 },
  { a: "grade", b: "rewrite", bend: 6 },
  { a: "grade", b: "retrieve", bend: 6 },
  { a: "grade", b: "web", dashed: true, bend: 16 },
  { a: "rewrite", b: "retrieve", bend: -40 },
  { a: "retrieve", b: "rerank", bend: 10 },
  { a: "web", b: "rerank", bend: 10 },
  { a: "rerank", b: "answer", bend: 8 },
];

const CHIPS = [
  { text: "LangGraph", right: false, bottom: false },
  { text: "RAG", right: true, bottom: false },
  { text: "MCP", right: false, bottom: true },
];

const ACCENT = "#7c5cff";
const HAIR = "rgba(150,160,255,0.18)";
const DIM = "rgba(238,240,255,0.5)";
const MONO = '10px "JetBrains Mono", ui-monospace, monospace';

/**
 * Animated node graph echoing a LangGraph workflow:
 * halftone dot field, curved edges, accent packets travelling along edges,
 * active-node pulse cycling through execution order, floating tech chips.
 * prefers-reduced-motion → single static frame, no loop.
 */
export default function NodeGraph() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 1;
    let h = 1;
    let raf = 0;
    const t0 = performance.now();
    let dots: HTMLCanvasElement | null = null;

    const pads = () => (h < 240 ? { t: 30, b: 34 } : { t: 44, b: 52 });

    const buildDots = () => {
      const c = document.createElement("canvas");
      c.width = Math.round(w);
      c.height = Math.round(h);
      const d = c.getContext("2d");
      if (d) {
        d.fillStyle = "rgba(238,240,255,0.055)";
        for (let x = 11; x < w; x += 22) {
          for (let y = 11; y < h; y += 22) {
            d.beginPath();
            d.arc(x, y, 1, 0, Math.PI * 2);
            d.fill();
          }
        }
      }
      dots = c;
    };

    const pos = (n: GNode, i: number, t: number) => {
      const { t: pt, b: pb } = pads();
      const uw = w - 68;
      const uh = Math.max(40, h - pt - pb);
      const dx = reduce ? 0 : Math.sin(t * 0.0007 + i * 1.9) * 3;
      const dy = reduce ? 0 : Math.cos(t * 0.0006 + i * 2.7) * 3;
      return { x: 34 + n.x * uw + dx, y: pt + n.y * uh + dy };
    };

    const bez = (
      p0: { x: number; y: number },
      c: { x: number; y: number },
      p1: { x: number; y: number },
      t: number
    ) => ({
      x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x,
      y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y,
    });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      if (dots) ctx.drawImage(dots, 0, 0);

      const P: Record<string, { x: number; y: number }> = {};
      NODES.forEach((n, i) => (P[n.id] = pos(n, i, t)));

      const activeIdx = reduce
        ? 1
        : ((Math.floor(t / 1100) % NODES.length) + NODES.length) % NODES.length;
      const activeId = NODES[activeIdx].id;

      /* edges */
      EDGES.forEach((e, ei) => {
        const p0 = P[e.a];
        const p1 = P[e.b];
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const len = Math.hypot(dx, dy) || 1;
        const bend = e.bend ?? 10;
        const c = {
          x: (p0.x + p1.x) / 2 + (-dy / len) * bend,
          y: (p0.y + p1.y) / 2 + (dx / len) * bend,
        };
        const lit = e.a === activeId || e.b === activeId;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(c.x, c.y, p1.x, p1.y);
        ctx.strokeStyle = lit ? "rgba(124,92,255,0.4)" : HAIR;
        ctx.lineWidth = 1;
        if (e.dashed) ctx.setLineDash([4, 5]);
        ctx.stroke();
        ctx.restore();

        /* accent packet travelling the edge */
        const phase = reduce ? -1 : (t * 0.00052 + ei * 0.17) % 1;
        if (phase >= 0 && phase <= 1) {
          for (let k = 0; k < 3; k++) {
            const p = phase - k * 0.045;
            if (p < 0 || p > 1) continue;
            const pt = bez(p0, c, p1, p);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2.5 - k * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(124,92,255,${1 - k * 0.4})`;
            ctx.fill();
          }
        }
      });

      /* nodes + labels */
      NODES.forEach((n, i) => {
        const p = P[n.id];
        const active = i === activeIdx;

        if (active && !reduce) {
          ctx.shadowColor = ACCENT;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, active ? 7 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? "rgba(124,92,255,0.18)" : "#040510";
        ctx.fill();
        ctx.lineWidth = active ? 1.6 : 1;
        ctx.strokeStyle = active ? ACCENT : "rgba(238,240,255,0.55)";
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.shadowColor = "transparent";

        ctx.font = MONO;
        const tw = ctx.measureText(n.label).width;
        ctx.fillStyle = "#040510"; // patch so edges pass behind labels
        ctx.fillRect(p.x - tw / 2 - 3, p.y + 11, tw + 6, 13);
        ctx.fillStyle = active ? ACCENT : DIM;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(n.label, p.x, p.y + 21);
      });

      /* floating tech chips */
      CHIPS.forEach((chip, i) => {
        const fx = reduce ? 0 : Math.sin(t * 0.0004 + i * 2.1) * 4;
        const fy = reduce ? 0 : Math.cos(t * 0.00035 + i * 1.4) * 4;
        ctx.font = MONO;
        const tw = ctx.measureText(chip.text).width + 16;
        const x = (chip.right ? w - tw - 6 : 6) + fx;
        const y = (chip.bottom ? h - 26 : 8) + fy;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, tw, 18, 4);
        else ctx.rect(x, y, tw, 18);
        ctx.fillStyle = "rgba(4,5,16,0.85)";
        ctx.fill();
        ctx.strokeStyle = HAIR;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = DIM;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(chip.text, x + 8, y + 9.5);
        ctx.textBaseline = "alphabetic";
      });
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildDots();
      if (reduce) draw(0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    if (!reduce) {
      const loop = (now: number) => {
        if (!document.hidden) draw(now - t0);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0" aria-hidden>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
