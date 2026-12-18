"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Background — 3D wireframe grid tunnel (a perspective grid box: the inside
 * of a long room). Concentric rings converge on a vanishing point and travel
 * forward through the camera (exponential scale = constant perceived speed),
 * radial depth lines hold the walls in place, and dashed sparks crawl outward
 * along them. The camera nudges with the pointer and drifts down as the page
 * scrolls. Scene-coloured via --scene-* so it crossfades with every stop.
 * Under prefers-reduced-motion: one static frame, no loop, no tracking.
 */
const RINGS = 8;
const RING_DUR = 16; // seconds for one ring to cross the room
const LINES = 16; // radial depth lines (x2 layers = 32 <line> nodes)

export default function GridTunnel() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  /* ---- measure (px, 1:1 with the viewBox) ---- */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- camera: pointer parallax + scroll drift (motion allowed only) ---- */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let px = 0;
    let py = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      px = (0.5 - e.clientX / window.innerWidth) * 34;
      py = (0.5 - e.clientY / window.innerHeight) * 22;
    };
    const loop = () => {
      cx += (px - cx) * 0.05;
      cy += (py - cy) * 0.05;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const prog = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${(cy + prog * 70).toFixed(2)}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, []);

  const { w, h } = size;

  /* geometry — vanishing point slightly above centre (a long room, not a well) */
  const vpX = w / 2;
  const vpY = h * 0.46;
  const maxR = Math.hypot(Math.max(vpX, w - vpX), Math.max(vpY, h - vpY)) * 1.15;
  const gap = 0.16; // keep the middle of the room open
  const hw = w * 0.62;
  const hh = h * 0.62; // ring box matches the frame aspect and over-scans it

  const lines = Array.from({ length: LINES }, (_, i) => {
    const a = (i / LINES) * Math.PI * 2 + Math.PI / LINES;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return {
      x1: vpX + c * maxR * gap,
      y1: vpY + s * maxR * gap,
      x2: vpX + c * maxR,
      y2: vpY + s * maxR,
      accent: i % 4 === 0,
    };
  });

  return (
    <div
      ref={wrapRef}
      data-tunnel
      aria-hidden
      className="pointer-events-none absolute -inset-[90px] z-0 overflow-hidden will-change-transform"
    >
      {w > 0 && h > 0 && (
        <svg className="h-full w-full" viewBox={`0 0 ${w} ${h}`} fill="none">
          {/* walls — solid depth lines converging on the vanishing point */}
          <g stroke="var(--scene-ink)" strokeOpacity="0.16" strokeWidth="1">
            {lines.map((l, i) => (
              <line
                key={i}
                x1={l.x1}
                y1={l.y1}
                x2={l.x2}
                y2={l.y2}
                stroke={l.accent ? "var(--scene-accent)" : undefined}
                strokeOpacity={l.accent ? 0.5 : undefined}
              />
            ))}
          </g>

          {/* sparks crawling outward along the walls */}
          <g className="tunnel-crawl" stroke="var(--scene-ink)" strokeOpacity="0.5" strokeWidth="1">
            {lines.map((l, i) => (
              <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
            ))}
          </g>

          {/* rings travelling forward through the camera */}
          {Array.from({ length: RINGS }, (_, i) => {
            // static resting frame (also what reduced motion shows)
            const k = 0.035 * Math.pow(1.2 / 0.035, i / (RINGS - 1));
            const accent = i % 4 === 2;
            return (
              <rect
                key={i}
                className="tunnel-ring"
                x={vpX - hw}
                y={vpY - hh}
                width={hw * 2}
                height={hh * 2}
                stroke={accent ? "var(--scene-accent)" : "var(--scene-ink)"}
                strokeOpacity={accent ? 0.6 : 0.26}
                strokeWidth="1"
                style={{
                  transformBox: "view-box",
                  transformOrigin: `${vpX}px ${vpY}px`,
                  transform: `scale(${k.toFixed(3)})`,
                  animationDelay: `${(-(i * RING_DUR) / RINGS).toFixed(2)}s`,
                }}
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}
