"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chapters } from "@/data";
import {
  ROOM_INK_HEX,
  ROOM_PAPER_HEX,
  staticRoomPaths,
  type RoomPathSpec,
} from "./room/staticRoom";
import type { RoomSceneHandle } from "./room/createRoomScene";

/**
 * WireRoom — the 3D grid room background from andreysol.in, using Andrey's exact
 * Three.js shaders and uniforms (retrieved with REA, owner's permission).
 *
 * - ambient = true (Home stage): mounts the Three.js WebGL room asynchronously
 *   (Three r186 is dynamically imported in a separate chunk so it never blocks
 *   initial HTML/first paint). Underneath sits an instant static SVG projection
 *   of the exact same room geometry on Andrey's exact ink/paper hex, which also
 *   serves as the fallback if WebGL is unavailable.
 * - ambient = false (/assistant behind Aethra's orb): renders ONLY the static
 *   SVG room projection on a transparent background — never imports Three.js,
 *   never creates a WebGL context, never starts a rAF loop — so /assistant's
 *   click-to-paint stays instant and Aethra's orb keeps the GPU to itself.
 * - paused: freezes the WebGL loop while a case sheet overlay is open.
 * - Reduced motion / html[data-motion="off"]: settled static frame, no loop.
 */
export default function WireRoom({
  ambient = true,
  paused = false,
  slot = 1.2,
}: {
  ambient?: boolean;
  paused?: boolean;
  slot?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<RoomSceneHandle | null>(null);
  const pausedRef = useRef(paused);
  const paperRef = useRef<0 | 1>(0);
  const [svgState, setSvgState] = useState<{
    w: number;
    h: number;
    paper: 0 | 1;
    paths: RoomPathSpec[];
  } | null>(null);

  pausedRef.current = paused;

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let raf = 0;
    const compute = () => {
      raf = 0;
      const el = host.parentElement ?? host;
      const w = Math.max(1, el.clientWidth || window.innerWidth);
      const h = Math.max(1, el.clientHeight || window.innerHeight);

      let paper: 0 | 1 = 0;
      if (ambient) {
        const idx = Math.min(
          chapters.length - 1,
          Math.max(0, Math.round(window.scrollY / (slot * window.innerHeight)))
        );
        paper = chapters[idx]?.theme === "light" ? 1 : 0;
      }
      paperRef.current = paper;
      setSvgState({
        w,
        h,
        paper,
        paths: staticRoomPaths(w, h, { paper }),
      });
    };
    compute();

    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(compute);
    });
    ro.observe(host.parentElement ?? host);

    // Only when WebGL is absent (fallback mode) sync SVG polarity to theme swaps
    let mo: MutationObserver | null = null;
    const stage = host.closest("[data-stage]");
    if (ambient && stage) {
      mo = new MutationObserver(() => {
        if (handleRef.current) return; // WebGL draws its own exact paperAt wipe
        if (!raf) raf = requestAnimationFrame(compute);
      });
      mo.observe(stage, { attributes: true, attributeFilter: ["style"] });
    }

    return () => {
      ro.disconnect();
      mo?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ambient, slot]);

  useEffect(() => {
    if (!ambient) return; // /assistant never loads Three.js or WebGL
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let local: RoomSceneHandle | null = null;

    import("./room/createRoomScene")
      .then(({ createRoomScene }) => {
        if (cancelled || !hostRef.current) return;
        local = createRoomScene(hostRef.current, {
          polarities: chapters.map((c) => (c.theme === "light" ? 1 : 0)),
          slot,
        });
        handleRef.current = local;
        if (local) local.setPaused(pausedRef.current);
      })
      .catch(() => {
        // Keep static SVG fallback if chunk/WebGL fails
      });

    return () => {
      cancelled = true;
      local?.dispose();
      if (handleRef.current === local) handleRef.current = null;
      local = null;
    };
  }, [ambient, slot]);

  useEffect(() => {
    handleRef.current?.setPaused(paused);
  }, [paused]);

  const w = svgState?.w ?? 1440;
  const h = svgState?.h ?? 900;
  const paper = svgState?.paper ?? 0;
  const stroke =
    paper === 1
      ? ROOM_INK_HEX
      : ambient
        ? ROOM_PAPER_HEX
        : "var(--scene-ink, #f3f3f0)";

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
      data-room-layer
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
      >
        {ambient && (
          <rect
            x="0"
            y="0"
            width={w}
            height={h}
            fill={paper === 1 ? ROOM_PAPER_HEX : ROOM_INK_HEX}
          />
        )}
        <g
          fill="none"
          stroke={stroke}
          strokeWidth={1}
          strokeLinecap="butt"
        >
          {(svgState?.paths ?? []).map((p) => (
            <path
              key={p.opacity}
              d={p.d}
              opacity={p.opacity}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      </svg>
      <div ref={hostRef} className="absolute inset-0" />
    </div>
  );
}
