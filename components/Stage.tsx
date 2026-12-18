"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Lenis from "lenis";
import { chapters, identity, navLinks } from "@/data";
import { themeVars, sceneTint } from "./themes";
import IntroPanel from "./IntroPanel";
import ChapterPanel from "./ChapterPanel";
import IndexRail from "./IndexRail";
import GridTunnel from "./GridTunnel";

/**
 * Fixed full-viewport stage driven by a spacer of N × 120vh (reference model).
 * Lenis smooth scroll (1.5s expo glide for programmatic jumps) → active stop uses
 * arrival-based swapping with hysteresis: leave stop i only after travelling 0.8
 * of the interval toward the neighbour (SPEC-ANIM-DESIGN §A1).
 * Panels REMOUNT on swap (no crossfade) so entrance choreography replays;
 * only the scene palette crossfades (0.9s).
 */
export default function Stage({ onOpenCase }: { onOpenCase: (id: string) => void }) {
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const activeRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const reduceRef = useRef(false);
  const knobRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const SLOT = 1.2; // stop interval in viewport heights

  /** Arrival-based active index with ±0.8 interval hysteresis. */
  const computeIndex = useCallback((y: number, prev: number) => {
    const s = SLOT * window.innerHeight;
    let idx = prev;
    while (idx < chapters.length - 1 && y > idx * s + 0.8 * s) idx++;
    while (idx > 0 && y < idx * s - 0.8 * s) idx--;
    return idx;
  }, []);

  /** Continuous rail progress: knob + fill track raw scroll (no re-render). */
  const writeProgress = useCallback((y: number) => {
    const max = (SLOT * chapters.length - 1) * window.innerHeight;
    const p = Math.max(0, Math.min(y / Math.max(max, 1), 1));
    const x = `calc(6px + (100% - 12px) * ${p})`;
    if (knobRef.current) knobRef.current.style.left = x;
    if (fillRef.current) fillRef.current.style.width = x;
  }, []);

  /** Shared scroll handler: stop detection + rail progress + status. */
  const onScrollAt = useCallback(
    (y: number) => {
      writeProgress(y);
      const idx = computeIndex(y, activeRef.current);
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
        setStatus(`Chapter ${idx + 1} of ${chapters.length}: ${chapters[idx].indexName}`);
      }
    },
    [computeIndex, writeProgress]
  );

  const scrollToStop = useCallback(
    (index: number) => {
      const target = index * SLOT * window.innerHeight;
      if (reduceRef.current) {
        window.scrollTo(0, target);
        onScrollAt(target);
        return;
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: 1.5, force: true });
      } else {
        window.scrollTo({ top: target, behavior: "smooth" });
      }
    },
    [onScrollAt]
  );

  /* ---- Lenis smooth scroll + stop detection ---- */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceRef.current = mq.matches;

    let lenis: Lenis | null = null;
    if (!mq.matches) {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.5 });
      lenisRef.current = lenis;
      let raf = 0;
      let skew = 0; // scroll-velocity skew, eases back to 0 when idle
      const loop = (time: number) => {
        lenis!.raf(time);
        const target = Math.max(-3, Math.min(3, (lenis!.velocity || 0) * 0.05));
        skew += (target - skew) * 0.14;
        if (Math.abs(skew) < 0.004) skew = 0;
        const v = `${skew.toFixed(3)}deg`;
        const root = rootRef.current;
        if (root && root.style.getPropertyValue("--skew") !== v) {
          root.style.setProperty("--skew", v);
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      const onScroll = () => onScrollAt(lenis?.scroll ?? window.scrollY);
      lenis.on("scroll", onScroll);
      onScrollAt(lenis.scroll); // sync restored scroll position
      return () => {
        cancelAnimationFrame(raf);
        lenis?.destroy();
        lenisRef.current = null;
      };
    }

    // reduced motion: native scroll, instant stops
    const onNative = () => onScrollAt(window.scrollY);
    window.addEventListener("scroll", onNative, { passive: true });
    onNative();
    return () => window.removeEventListener("scroll", onNative);
  }, [onScrollAt]);

  /* ---- cursor ghost: lerp 0.16 toward pointer (fine pointers only) ---- */
  useEffect(() => {
    if (reduceRef.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ghost = ghostRef.current;
    if (!ghost) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, started = false;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!started) {
        started = true;
        cx = tx;
        cy = ty;
        ghost.style.opacity = "0.85";
      }
    };
    const loop = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      ghost.style.transform = `translate3d(${cx - 5}px, ${cy - 5}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const isLast = active === chapters.length - 1;

  return (
    <>
      {/* scroll spacer: N stops × 120vh */}
      <div
        aria-hidden
        style={{ height: `${chapters.length * SLOT * 100}vh` }}
        className="w-full"
      />

      {/* fixed stage */}
      <div
        ref={rootRef}
        data-stage
        className="fixed inset-0 z-10 overflow-hidden bg-[var(--scene-bg)] text-[var(--scene-ink)]"
        style={
          {
            ...themeVars(chapters[active].theme, sceneTint(active)),
            transition: "background-color 0.9s ease, color 0.9s ease",
          } as React.CSSProperties
        }
      >
        {/* header (HUD reveal 0.9s) */}
        <header className="hud-in absolute inset-x-0 top-0 z-30 flex h-[72px] items-start justify-between px-7 pt-7 font-mono text-[12px] leading-none">
          <button
            type="button"
            onClick={() => scrollToStop(0)}
            className="transition-opacity duration-200 hover:opacity-60"
          >
            {identity.name}
          </button>
          <nav className="flex flex-col items-end gap-1 md:flex-row md:gap-4">
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-opacity duration-200 hover:opacity-60"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </header>

        {/* 3D wireframe grid tunnel — perspective box converging on a vanishing point */}
        <GridTunnel />

        {/* ambient drifting dot field — quiet background motion under every scene */}
        <div
          aria-hidden
          className="drift pointer-events-none absolute inset-0 z-0 opacity-70"
        />

        {/* panel layer — remounts per stop so entrance choreography replays.
            skewY(var(--skew)) leans the scene with scroll velocity (Lenis loop) */}
        <section
          key={active}
          className="absolute inset-0 z-0"
          style={{ transform: "skewY(var(--skew, 0deg))" }}
        >
          {active === 0 ? (
            <IntroPanel onStart={() => scrollToStop(1)} />
          ) : (
            <ChapterPanel
              chapter={chapters[active]}
              index={active}
              total={chapters.length}
              onOpenCase={onOpenCase}
            />
          )}
        </section>

        {/* scene-change sweep — an accent hairline races the top edge on every stop swap */}
        <div
          key={`sweep-${active}`}
          aria-hidden
          className="swap-sweep pointer-events-none absolute inset-x-0 top-0 z-[46] h-[2px] origin-left bg-[var(--scene-accent)]"
        />

        {/* Next stop link — [28,788] on desktop */}
        {active !== 0 && (
          <button
            type="button"
            onClick={() => scrollToStop(isLast ? 0 : active + 1)}
            className="rise absolute bottom-[184px] left-4 z-30 text-[13px] font-semibold leading-none transition-colors duration-200 underline-offset-4 hover:text-[var(--scene-accent)] hover:underline md:bottom-[96px] md:left-7 md:text-[15px]"
            style={{ animationDelay: "0.44s" }}
          >
            {isLast ? (
              <>
                Back to start <span className="ml-1">↑</span>
              </>
            ) : (
              <>
                Next: {chapters[active + 1].indexName} <span className="ml-1">↓</span>
              </>
            )}
          </button>
        )}

        {/* bottom timeline index (HUD reveal) */}
        <div className="hud-in">
          <IndexRail
            chapters={chapters}
            activeIndex={active}
            onSelect={scrollToStop}
            knobRef={knobRef}
            fillRef={fillRef}
          />
        </div>

        {/* stop announcements (tip) */}
        <p role="status" aria-live="polite" className="sr-only">
          {status}
        </p>

        {/* grain overlay — fixed texture over every scene, below the case sheet */}
        <div
          aria-hidden
          className="grain pointer-events-none absolute inset-0 z-[45] opacity-[0.035] mix-blend-overlay"
        />

        {/* cursor ghost — accent block that tumbles and swells over targets */}
        <span
          ref={ghostRef}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-40 h-3 w-3 opacity-0 transition-opacity duration-150"
        >
          <span className="cursor-scale">
            <span className="cursor-spin" />
          </span>
        </span>
      </div>
    </>
  );
}
