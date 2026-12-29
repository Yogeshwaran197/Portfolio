"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Motion primitives — timings extracted from the reference (SPEC-ANIM-DESIGN §A2),
 * softened in the smoothness pass:
 *   Rise   — staggered block entrance: 0.72s cubic-bezier(.16,1,.3,1) from translateY(28px)
 *   Reveal — letter-mask heading: 0.78s cubic-bezier(.2,.85,.3,1.06), step 35ms/letter
 *   Scramble — decode effect: 0.55s over charset, spaces preserved (DOM writes, no re-render)
 * All degrade to static content under prefers-reduced-motion (CSS kills animations;
 * Scramble checks the media query in JS).
 */

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/* Rise — staggered block entrance                                      */
/* ------------------------------------------------------------------ */

interface RiseProps {
  /** Entrance delay in seconds (reference: .28 / .36 / .44) */
  delay?: number;
  /** Override duration in seconds (cue uses 0.8) */
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export function Rise({ delay = 0.28, duration, className = "", style, children }: RiseProps) {
  return (
    <div
      className={`rise ${className}`}
      style={{
        animationDelay: `${delay}s`,
        ...(duration ? { animationDuration: `${duration}s` } : null),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reveal — letter-mask heading                                        */
/* ------------------------------------------------------------------ */

interface RevealProps {
  text: string;
  /** Base delay (reference: headings .4, years .3, case title .22) */
  delay?: number;
  /** Per-letter step (reference: 35ms, case title 25ms) */
  step?: number;
  className?: string;
  style?: React.CSSProperties;
  /** Rendered as this element (default: span) */
  as?: "h1" | "h2" | "span";
}

export function Reveal({
  text,
  delay = 0.4,
  step = 0.035,
  className = "",
  style,
  as: Tag = "span",
}: RevealProps) {
  const words = text.split(" ");
  let n = 0; // global letter index across words

  return (
    <Tag className={className} style={style} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {Array.from(word).map((ch, ci) => {
            const i = n++;
            return (
              <span
                key={ci}
                /* mask: padding-bottom lets descenders show at rest,
                   negative margin keeps the line box unchanged */
                className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom"
              >
                <span
                  className="inline-block"
                  style={{
                    animation: `letter 0.82s cubic-bezier(0.19, 1, 0.22, 1) ${
                      delay + i * step
                    }s both`,
                  }}
                >
                  {ch}
                </span>
              </span>
            );
          })}
          {wi < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Scramble — decode effect                                            */
/* ------------------------------------------------------------------ */

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>—?";

interface ScrambleProps {
  text: string;
  /** Start delay (reference: base .3, role .38, team .5, label .42) */
  delay?: number;
  /** Decode duration (reference: .55s) */
  duration?: number;
  className?: string;
}

export function Scramble({ text, delay = 0.3, duration = 0.55, className = "" }: ScrambleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  /* Writes go straight to the DOM node: a setState per frame re-rendered the
     whole subtree for every Scramble on screen, which was a real jank source
     while several of them ran at a stop arrival. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = text;
      return;
    }
    let raf = 0;
    let start = 0;
    let last = text;
    const chars = Array.from(text);

    const write = (s: string) => {
      if (s !== last) {
        el.textContent = s;
        last = s;
      }
    };

    const tick = (now: number) => {
      if (!start) start = now;
      const elapsed = (now - start) / 1000;
      if (elapsed < delay) {
        write(text); // hold final text until the scramble begins (no redundant DOM writes)
      } else {
        const p = Math.min((elapsed - delay) / duration, 1);
        if (p >= 1) {
          write(text);
          return;
        }
        const revealed = Math.floor(p * chars.length);
        let out = "";
        for (let i = 0; i < chars.length; i++) {
          const c = chars[i];
          out +=
            c === " " || i < revealed ? c : CHARSET[(Math.random() * CHARSET.length) | 0];
        }
        write(out);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delay, duration, reduced]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
