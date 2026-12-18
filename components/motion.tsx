"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Motion primitives — timings extracted from the reference (SPEC-ANIM-DESIGN §A2):
 *   Rise   — staggered block entrance: 0.6s cubic-bezier(.2,.7,.1,1) from translateY(12px)
 *   Reveal — letter-mask heading: 0.7s cubic-bezier(.2,.9,.25,1.12), step 35ms/letter
 *   Scramble — decode effect: 0.55s over charset, spaces preserved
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
                  className="inline-block will-change-transform"
                  style={{
                    animation: `letter 0.7s cubic-bezier(0.2, 0.9, 0.25, 1.12) ${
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
  const [display, setDisplay] = useState(text);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      setDisplay(text);
      return;
    }
    let raf = 0;
    let start = 0;
    const chars = Array.from(text);

    const tick = (now: number) => {
      if (!start) start = now;
      const elapsed = (now - start) / 1000;
      if (elapsed < delay) {
        setDisplay(text); // hold final text until the scramble begins
      } else {
        const p = Math.min((elapsed - delay) / duration, 1);
        const revealed = Math.floor(p * chars.length);
        setDisplay(
          chars
            .map((c, i) => {
              if (c === " " || i < revealed) return c;
              return CHARSET[(Math.random() * CHARSET.length) | 0];
            })
            .join("")
        );
        if (p >= 1) {
          setDisplay(text);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delay, duration, reduced]);

  return <span className={className}>{display}</span>;
}
