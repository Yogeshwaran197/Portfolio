"use client";

import type { CSSProperties } from "react";

/**
 * Stage-wide point curtain — the andreysol.in dot motif carried beyond the
 * chapter diagrams. One SVG pattern + radial mask (no per-dot JS), with a
 * slow CSS drift and a per-stop translation so the field gently reorganizes
 * as you move through the timeline. Static under reduced motion / motion-off.
 */

const OFFSETS = [
  { x: 0, y: 0 },
  { x: -30, y: 22 },
  { x: 26, y: -18 },
  { x: -22, y: -28 },
  { x: 34, y: 20 },
  { x: -36, y: 12 },
  { x: 18, y: -26 },
  { x: -14, y: 30 },
];

const SPARSE: [number, number, number, number][] = [
  [96, 118, 1.7, 0], [228, 74, 1.4, 1.2], [366, 152, 1.9, 2.4],
  [512, 96, 1.5, 0.7], [668, 186, 1.8, 3.1], [812, 78, 1.3, 1.9],
  [964, 142, 1.7, 2.8], [1120, 92, 1.5, 0.4], [1296, 160, 1.9, 3.5],
  [1380, 288, 1.4, 1.5], [1184, 342, 1.6, 2.2], [1024, 268, 1.3, 3.8],
  [886, 396, 1.8, 0.9], [720, 332, 1.5, 2.6], [576, 418, 1.7, 1.1],
  [412, 356, 1.4, 3.2], [248, 402, 1.9, 0.5], [132, 328, 1.5, 2.1],
  [64, 514, 1.6, 3.4], [308, 560, 1.3, 1.7], [536, 498, 1.7, 0.3],
  [764, 584, 1.5, 2.9], [1002, 522, 1.8, 1.4], [1248, 598, 1.4, 3.6],
];

export default function DotField({ active }: { active: number }) {
  const off = OFFSETS[active % OFFSETS.length];
  return (
    <svg
      data-dotfield
      aria-hidden
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="dot-drift pointer-events-none absolute z-0"
      style={
        {
          "--dot-opacity": active === 0 ? "0.62" : "0.34",
          // Overscan 24px so the ±6px compositor drift on the <svg> box never
          // exposes a bare edge; animating the outer box instead of the inner
          // pattern <rect> avoids re-rasterizing the masked SVG every frame.
          inset: "-24px",
          width: "calc(100% + 48px)",
          height: "calc(100% + 48px)",
        } as CSSProperties
      }
    >
      <defs>
        <pattern id="stage-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.15" fill="var(--scene-dim)" opacity="0.55" />
        </pattern>
        <radialGradient id="stage-dot-fade" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor="white" stopOpacity="0.95" />
          <stop offset="58%" stopColor="white" stopOpacity="0.5" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="stage-dot-mask">
          <rect width="1440" height="900" fill="url(#stage-dot-fade)" />
        </mask>
      </defs>
      <g
        mask="url(#stage-dot-mask)"
        className="dot-field-layer"
        style={{
          opacity: "var(--dot-opacity)",
          transform: `translate3d(${off.x}px, ${off.y}px, 0)`,
        }}
      >
        <rect x="-120" y="-120" width="1680" height="1140" fill="url(#stage-dots)" />
        {SPARSE.map(([x, y, r, delay], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="var(--scene-accent)"
            opacity="0.42"
            className="mote"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
