"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Lenis from "lenis";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { chapters, identity, navLinks } from "@/data";
import { themeVars, sceneTint } from "./themes";
import IntroPanel from "./IntroPanel";
import ChapterPanel from "./ChapterPanel";
import IndexRail from "./IndexRail";
import WireRoom from "./WireRoom";
import { warmAssistant } from "./aethraModule";

/**
 * Fixed full-viewport stage driven by a spacer of N × 120vh (reference model).
 * Lenis smooth scroll (1.5s expo glide for programmatic jumps) → active stop uses
 * arrival-based swapping with hysteresis: leave stop i only after travelling 0.8
 * of the interval toward the neighbour (SPEC-ANIM-DESIGN §A1).
 * Panels REMOUNT on swap (no crossfade) so entrance choreography replays;
 * only the scene palette crossfades (0.9s).
 */
export default function Stage({
  onOpenCase,
  paused = false,
}: {
  onOpenCase: (id: string) => void;
  /** True while a case sheet is open — pauses Lenis & chapter shortcuts */
  paused?: boolean;
}) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const activeRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const reduceRef = useRef(false);
  const knobRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const topProgressRef = useRef<HTMLDivElement>(null);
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

  /** Continuous rail progress: knob + fill track raw scroll (no re-render).
   *  Written as transforms — the old `left`/`width` writes dirtied layout on
   *  every scroll frame. The track width is cached on mount/resize so the hot
   *  path never reads layout. */
  const trackRef = useRef(0); // cached rail track width (px)
  const writeProgress = useCallback((y: number) => {
    const max = (SLOT * chapters.length - 1) * window.innerHeight;
    const p = Math.max(0, Math.min(y / Math.max(max, 1), 1));
    const fill = fillRef.current;
    if (fill) {
      const t = `scaleX(${p.toFixed(4)})`;
      if (fill.style.transform !== t) fill.style.transform = t;
    }
    const knob = knobRef.current;
    if (knob) {
      const x = (6 + p * Math.max(trackRef.current - 12, 0)).toFixed(1);
      const t = `translate3d(${x}px, 0, 0)`;
      if (knob.style.transform !== t) knob.style.transform = t;
    }
    const top = topProgressRef.current;
    if (top) {
      const t = `scaleX(${p.toFixed(4)})`;
      if (top.style.transform !== t) top.style.transform = t;
    }
  }, []);

  /** Measure the rail track + height (on mount, stop swap and resize) so the
      knob matches exact px and the Next button clears the real rail height. */
  useEffect(() => {
    const measure = () => {
      const el = knobRef.current;
      trackRef.current =
        el && el.offsetParent ? (el.offsetParent as HTMLElement).clientWidth : 0;
      const rail = rootRef.current?.querySelector('nav[aria-label="Timeline index"]');
      if (rail && rootRef.current) {
        rootRef.current.style.setProperty(
          "--rail-reserve",
          `${Math.ceil(rail.getBoundingClientRect().height)}px`
        );
      }
      writeProgress(window.scrollY);
    };
    measure();
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    const rail = rootRef.current?.querySelector('nav[aria-label="Timeline index"]');
    if (rail) ro.observe(rail);
    return () => {
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, [writeProgress]);

  /** Deep-link helpers: #intro, #education, #projects … or #1–#8.
   *  replaceState keeps the browser's back stack clean while scrolling. */
  const indexFromHash = useCallback(() => {
    const h = decodeURIComponent(window.location.hash.replace(/^#/, "")).toLowerCase();
    if (!h) return -1;
    const byId = chapters.findIndex((c) => c.id.toLowerCase() === h);
    if (byId >= 0) return byId;
    const n = Number(h);
    return Number.isInteger(n) && n >= 1 && n <= chapters.length ? n - 1 : -1;
  }, []);

  const writeHash = useCallback((index: number) => {
    const hash = `#${chapters[index].id}`;
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
    }
  }, []);

  /** Shared scroll handler: stop detection + rail progress + status + hash. */
  const onScrollAt = useCallback(
    (y: number) => {
      writeProgress(y);
      const idx = computeIndex(y, activeRef.current);
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
        setStatus(`Chapter ${idx + 1} of ${chapters.length}: ${chapters[idx].indexName}`);
        writeHash(idx);
      }
    },
    [computeIndex, writeProgress, writeHash]
  );

  const scrollToStop = useCallback(
    (index: number) => {
      const i = Math.max(0, Math.min(index, chapters.length - 1));
      const target = i * SLOT * window.innerHeight;
      writeHash(i);
      if (reduceRef.current) {
        window.scrollTo(0, target);
        onScrollAt(target);
        return;
      }
      if (lenisRef.current) {
        // force: true lets rail/keyboard jumps work while Lenis is stopped
        lenisRef.current.scrollTo(target, {
          duration: 1.35,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          force: true,
        });
      } else {
        window.scrollTo({ top: target, behavior: "smooth" });
      }
    },
    [onScrollAt, writeHash]
  );

  /** Jump instantly to the stop named in the URL hash on first load. */
  const applyHash = useCallback(
    (lenis: Lenis | null) => {
      const idx = indexFromHash();
      if (idx <= 0) return;
      const target = idx * SLOT * window.innerHeight;
      activeRef.current = idx;
      setActive(idx);
      setStatus(`Chapter ${idx + 1} of ${chapters.length}: ${chapters[idx].indexName}`);
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
      else window.scrollTo(0, target);
      onScrollAt(target);
    },
    [indexFromHash, onScrollAt]
  );

  /* ---- motion: honor OS reduced motion ---- */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reduceRef.current = mq.matches;
      document.documentElement.dataset.motion = mq.matches ? "off" : "on";
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* ---- warm /assistant before the user clicks it ----
     Route RSC/chunks + prefetched (non-applied) Aethra CSS/font + modulepreloaded
     JS fetch off the main thread right away; evaluating the Aethra ES module is
     deferred to an idle slot after the hero entrance so startup never drops a
     frame. Hover/focus/touch on the link warms immediately on user intent. */
  const warmAssistantNow = useCallback(() => {
    router.prefetch("/assistant");
    warmAssistant(true);
  }, [router]);

  useEffect(() => {
    router.prefetch("/assistant");
    warmAssistant(false); // network + modulepreload warm only (no main-thread eval)

    let cancelled = false;
    let idleId: number | null = null;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const run = () => {
      if (!cancelled) warmAssistant(true);
    };
    const timer = setTimeout(() => {
      if (cancelled) return;
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(run, { timeout: 1200 });
      else run();
    }, 1200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (idleId !== null && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
    };
  }, [router]);

  /* ---- Lenis smooth scroll + stop detection ---- */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceRef.current = mq.matches;

    let lenis: Lenis | null = null;
    if (!reduceRef.current) {
      // autoRaf: Lenis only schedules rAF while an animation is running —
      // no idle 60fps loop. Silky expo glide with a slightly longer tail.
      lenis = new Lenis({
        lerp: 0.08,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.25,
        autoRaf: true,
      });
      lenisRef.current = lenis;

      const onScroll = () => onScrollAt(lenis?.scroll ?? window.scrollY);
      lenis.on("scroll", onScroll);
      applyHash(lenis);
      onScrollAt(lenis.scroll); // sync restored scroll position
      return () => {
        lenis?.destroy();
        lenisRef.current = null;
      };
    }

    // reduced motion: native scroll, instant stops
    const onNative = () => onScrollAt(window.scrollY);
    window.addEventListener("scroll", onNative, { passive: true });
    applyHash(null);
    onNative();
    return () => window.removeEventListener("scroll", onNative);
  }, [onScrollAt, applyHash]);

  /* ---- pause Lenis while a case sheet is open ---- */
  useEffect(() => {
    const l = lenisRef.current;
    if (!l) return;
    if (paused) l.stop();
    else l.start();
  }, [paused]);

  /* ---- hash navigation (back/forward or manually edited URL) ---- */
  useEffect(() => {
    const onHash = () => {
      const idx = indexFromHash();
      if (idx >= 0 && idx !== activeRef.current) scrollToStop(idx);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [indexFromHash, scrollToStop]);

  /* ---- keyboard chapter navigation (paused while a case sheet is open) ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (
        t instanceof HTMLElement &&
        (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      ) return;
      const cur = activeRef.current;
      let next: number | null = null;
      if (e.key === "ArrowDown" || e.key === "PageDown") next = Math.min(cur + 1, chapters.length - 1);
      else if (e.key === "ArrowUp" || e.key === "PageUp") next = Math.max(cur - 1, 0);
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = chapters.length - 1;
      else if (/^[1-8]$/.test(e.key)) next = Number(e.key) - 1;
      if (next === null) return;
      e.preventDefault();
      scrollToStop(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, scrollToStop]);

  /* ---- cursor ghost: lerps toward the pointer and sleeps once it lands.
     Interactive hover state is a class on this one element (no body:has()
     style invalidation across the whole document on every hover). ---- */
  useEffect(() => {
    if (reduceRef.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ghost = ghostRef.current;
    if (!ghost) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, started = false;
    const loop = () => {
      cx += (tx - cx) * 0.13;
      cy += (ty - cy) * 0.13;
      const done = Math.abs(tx - cx) < 0.15 && Math.abs(ty - cy) < 0.15;
      if (done) { cx = tx; cy = ty; }
      ghost.style.transform = `translate3d(${cx - 5}px, ${cy - 5}px, 0)`;
      raf = done ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!started) {
        started = true;
        cx = tx;
        cy = ty;
        ghost.style.opacity = "0.85";
      }
      wake();
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target;
      ghost.classList.toggle(
        "cursor-hot",
        t instanceof Element && !!t.closest("a, button")
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      if (raf) cancelAnimationFrame(raf);
      ghost.classList.remove("cursor-hot");
    };
  }, []);

  const isLast = active === chapters.length - 1;
  const isLight = chapters[active].theme === "light";

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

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
        className={`fixed inset-0 z-10 overflow-hidden bg-[var(--scene-bg)] text-[var(--scene-ink)] ${
          isLight ? "light-material" : ""
        }`}
        style={
          {
            ...themeVars(chapters[active].theme, sceneTint(active)),
          } as React.CSSProperties
        }
      >
        {/* header — monogram + name + live stop counter + refined nav */}
        <header className="hud-in scene-fade absolute inset-x-0 top-0 z-30 mx-auto flex h-[72px] max-w-[1440px] items-start justify-between px-7 pt-6 font-mono text-[12px] leading-none">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToStop(0)}
              className="group flex items-center gap-2.5"
              aria-label={`${identity.name} — back to intro`}
            >
              <span className="brand-badge grid h-7 w-7 place-items-center rounded-[6px] text-[10px] font-bold tracking-[-0.04em] text-[#040510] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                {identity.shortName}
              </span>
              <span className="text-[12px] font-semibold tracking-[-0.01em] transition-colors duration-200 group-hover:text-[var(--scene-accent)]">
                {identity.name}
              </span>
            </button>
            <span
              aria-hidden
              className="hidden h-3.5 w-px bg-[var(--scene-hair)] sm:block"
            />
            <span className="hidden text-[11px] text-[var(--scene-dim)] sm:block">
              <span className="font-bold text-[var(--scene-accent)]">
                {String(active + 1).padStart(2, "0")}
              </span>
              {" / "}
              {String(chapters.length).padStart(2, "0")}
            </span>
          </div>
          <nav className="flex flex-col items-end gap-2 md:flex-row md:items-center md:gap-5">

            {navLinks.map((l) =>
              l.href === "/assistant" ? (
                <Link
                  key={l.label}
                  href={l.href}
                  onPointerEnter={warmAssistantNow}
                  onFocus={warmAssistantNow}
                  onTouchStart={warmAssistantNow}
                  className="ui-pill flex items-center gap-2 rounded-full px-3.5 py-[7px] text-[11px] font-semibold"
                >
                  <span
                    aria-hidden
                    className="h-[6px] w-[6px] rounded-full bg-[#38e8ff] shadow-[0_0_8px_#38e8ff]"
                  />
                  {l.label}
                </Link>
              ) : l.href.startsWith("/") ? (
                <Link key={l.label} href={l.href} className="ui-link">
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ui-link"
                >
                  {l.label}
                </a>
              )
            )}
          </nav>
        </header>

        {/* 3D grid room — andreysol.in's exact Three.js perspective room
            (paperAt polarity wipe + data-clear erasure behind text columns).
            Replaces the old paper-wash / aura / DotField layers; stage root
            bg-[var(--scene-bg)] remains only as the pre-mount/WebGL-less base. */}
        <WireRoom paused={paused} />

        {/* panel layer — remounts per stop so entrance choreography replays.
            (A scroll-velocity skewY used to lean this layer; removed on request
            — content must never tilt while scrolling) */}
        <main id="main-content" className="absolute inset-0 z-0">
          <section key={active} className="absolute inset-0">
            {/* content box: everything (columns, photo, diagram, ghost numeral)
                is positioned inside a centred 1440px frame, so viewports wider
                than the design width get equal margins instead of a dead right
                edge — the grid room still bleeds full-width behind it */}
            <div className="absolute inset-0 mx-auto max-w-[1440px]">
              {active === 0 ? (
                <IntroPanel onStart={() => scrollToStop(1)} onJump={scrollToStop} />
              ) : (
                <ChapterPanel
                  chapter={chapters[active]}
                  index={active}
                  total={chapters.length}
                  onOpenCase={onOpenCase}
                />
              )}
            </div>
          </section>
        </main>

        {/* continuous top-edge progress hairline + per-swap sweep */}
        <div
          ref={topProgressRef}
          aria-hidden
          data-top-progress
          className="top-progress pointer-events-none absolute inset-x-0 top-0 z-[44] h-[2px] origin-left"
        />
        <div
          key={`sweep-${active}`}
          aria-hidden
          className="swap-sweep pointer-events-none absolute inset-x-0 top-0 z-[46] h-[2px] origin-left bg-[var(--scene-accent)]"
        />

        {/* Next stop link — [28,788] on desktop (inside the same centred
            frame as the panel content, pointer-events pass-through on the rail) */}
        {active !== 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0 z-30 mx-auto max-w-[1440px]">
            <button
              type="button"
              onClick={() => scrollToStop(isLast ? 0 : active + 1)}
              className="next-stop rise pointer-events-auto absolute left-4 text-[13px] font-semibold leading-none transition-colors duration-200 underline-offset-4 hover:text-[var(--scene-accent)] hover:underline md:left-7 md:text-[15px]"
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
          </div>
        )}

        {/* bottom timeline index (HUD reveal + palette crossfade) */}
        <div className="hud-in scene-fade">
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

        {/* grain overlay — fixed texture over every scene, below the case sheet.
            Plain alpha (no mix-blend-mode) avoids a full-viewport cross-layer blend pass. */}
        <div
          aria-hidden
          className="grain pointer-events-none absolute inset-0 z-[45] opacity-[0.03]"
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
