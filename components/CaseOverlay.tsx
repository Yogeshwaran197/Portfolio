"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseStudy } from "@/data";
import { Rise, Reveal } from "./motion";
import CaseVisual from "./CaseVisual";

interface Props {
  caseStudy: CaseStudy;
  index: number;
  total: number;
  nextCase: CaseStudy | null;
  onClose: () => void;
  onNavigate: (direction: 1 | -1) => void;
}

/**
 * Case overlay — tinted shade (0.4s ease) + right-side sheet
 * (700px desktop / full-screen mobile, slide 0.55s cubic-bezier(.2,.8,.2,1)),
 * light #eef0ff with blue accent chrome. Closes via ✕ / shade / Escape,
 * with slide-out before unmount.
 */
export default function CaseOverlay({
  caseStudy,
  index,
  total,
  nextCase,
  onClose,
  onNavigate,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [exiting, setExiting] = useState(false);
  const exitingRef = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestClose = () => {
    if (exitingRef.current) return;
    // reduced motion: no slide-out — close immediately
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    exitingRef.current = true;
    setExiting(true);
    exitTimer.current = setTimeout(onClose, 550); // match sheet-out duration
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (exitingRef.current) return;
      if (e.key === "Escape") requestClose();
      if (e.key === "ArrowRight") onNavigate(1);
      if (e.key === "ArrowLeft") onNavigate(-1);
    };
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      if (exitTimer.current) clearTimeout(exitTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, onNavigate]);

  /* lock background scroll while open */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  /* reset internal scroll when switching case */
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [caseStudy.id]);

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={caseStudy.title}
    >
      {/* tinted shade — 0.4s ease */}
      <div
        className={`case-shade absolute inset-0 ${exiting ? "animate-shade-out" : "animate-shade-in"}`}
        onClick={requestClose}
        aria-hidden
      />

      {/* sheet — full-width mobile, 700px right side desktop */}
      <div
        className={`absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden bg-[#eef0ff] text-[#0b0d1f] md:w-[700px] ${
          exiting ? "animate-sheet-out" : "animate-sheet-in"
        }`}
      >
        {/* quiet dot lattice — same visual language as the chapter diagrams */}
        <div aria-hidden className="case-dots pointer-events-none absolute inset-0" />

        {/* accent top hairline */}
        <div aria-hidden className="case-topbar relative z-10 h-[3px] shrink-0" />

        {/* bar: h54, mono 12px, px40 desktop */}
        <div className="relative z-10 flex h-[54px] shrink-0 items-center justify-between border-b border-black/10 bg-[#eef0ff]/90 px-5 font-mono text-[12px] md:px-10">
          <span className="flex items-center gap-2">
            <span className="h-[5px] w-[5px] rounded-[1px] bg-[#4438c9]" aria-hidden />
            Case {index + 1} / {total}
            <span className="text-black/40">·</span>
            <span className="text-[#4438c9] font-semibold">{caseStudy.year}</span>
          </span>
          <div className="flex items-center gap-2.5 md:gap-3">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              disabled={index === 0}
              className="case-btn grid h-8 w-8 place-items-center rounded-full text-[14px] disabled:opacity-25"
              aria-label="Previous case"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => onNavigate(1)}
              disabled={index === total - 1}
              className="case-btn grid h-8 w-8 place-items-center rounded-full text-[14px] disabled:opacity-25"
              aria-label="Next case"
            >
              →
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={requestClose}
              className="case-btn ml-1 flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold"
            >
              Close <span aria-hidden className="text-[13px]">✕</span>
            </button>
          </div>
        </div>

        {/* internal scroll region */}
        <div
          ref={scrollRef}
          className="relative z-10 min-h-0 flex-1 overflow-y-auto px-5 py-8 md:px-10 md:py-10"
        >
          <Reveal
            as="h2"
            text={caseStudy.title}
            delay={0.22}
            step={0.025}
            className="block text-[28px] font-extrabold leading-[0.95] tracking-[-0.02em] md:text-[40px]"
          />
          <div aria-hidden className="mt-4 h-[2px] w-14 bg-gradient-to-r from-[#4438c9] to-[#38e8ff]" />

          {/* architecture schematic derived from the approach steps */}
          <Rise delay={0.3}>
            <div className="mt-6 overflow-hidden rounded-[6px] border border-black/10 bg-white/75 p-2 md:p-3">
              <p className="mb-1 flex items-center gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#4438c9]">
                <span aria-hidden className="h-[4px] w-[4px] rounded-[1px] bg-[#4438c9]" />
                System flow
              </p>
              <CaseVisual id={caseStudy.id} title={caseStudy.title} />
            </div>
          </Rise>

          {/* stack pills — child rise .25 */}
          <Rise delay={0.25}>
            <ul className="mt-4 flex flex-wrap gap-1.5 md:mt-5">
              {caseStudy.stack.map((s) => (
                <li
                  key={s}
                  className="case-pill rounded-[4px] px-2.5 py-[4px] font-mono text-[10px] font-semibold leading-[1.4] md:text-[11px]"
                >
                  {s}
                </li>
              ))}
            </ul>
          </Rise>

          {/* Role / Year / Stack meta grid — child rise .32 */}
          <Rise delay={0.32}>
            <dl className="mt-7 grid grid-cols-[70px_1fr] gap-x-4 gap-y-2.5 border-y border-black/10 py-5 font-mono text-[12px] leading-[1.5] md:mt-9 md:grid-cols-[90px_1fr] md:text-[13px]">
              <dt className="text-black/50">Role</dt>
              <dd>{caseStudy.role}</dd>
              <dt className="text-black/50">Year</dt>
              <dd>{caseStudy.year}</dd>
              <dt className="text-black/50">Stack</dt>
              <dd>{caseStudy.stack.join(", ")}</dd>
            </dl>
          </Rise>

          {/* problem — child rise .4 */}
          <Rise delay={0.4}>
            <p className="mt-7 text-[16px] font-medium leading-[1.5] md:mt-9 md:text-[20.16px] md:leading-[1.45]">
              {caseStudy.problem}
            </p>
          </Rise>

          {/* approach — part head .38, list .44 */}
          <Rise delay={0.38} duration={0.7}>
            <div className="mt-7 flex items-center gap-2.5 md:mt-9">
              <span className="font-mono text-[10px] font-bold text-[#4438c9]">01</span>
              <span className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] md:text-[13px]">
                How it works
              </span>
              <span aria-hidden className="h-px flex-1 bg-black/10" />
            </div>
          </Rise>
          <Rise delay={0.44}>
            <ul className="bullet-list ml-4 space-y-2 marker:text-black/40 md:ml-[18px] md:space-y-2.5">
              {caseStudy.approach.map((a) => (
                <li
                  key={a}
                  className="text-[13.5px] leading-[1.5] md:text-[15.552px] md:leading-[20.84px]"
                >
                  {a}
                </li>
              ))}
            </ul>
          </Rise>

          {/* outcome — part head .46, list .52 */}
          <Rise delay={0.46} duration={0.7}>
            <div className="mt-7 flex items-center gap-2.5 md:mt-9">
              <span className="font-mono text-[10px] font-bold text-[#4438c9]">02</span>
              <span className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] md:text-[13px]">
                Outcome
              </span>
              <span aria-hidden className="h-px flex-1 bg-black/10" />
            </div>
          </Rise>
          <Rise delay={0.52}>
            <ul className="bullet-list ml-4 space-y-2 marker:text-black/40 md:ml-[18px] md:space-y-2.5">
              {caseStudy.outcome.map((o) => (
                <li
                  key={o}
                  className="text-[13.5px] leading-[1.5] md:text-[15.552px] md:leading-[20.84px]"
                >
                  {o}
                </li>
              ))}
            </ul>
          </Rise>

          {/* repo link — real repository URL from data.ts */}
          <Rise delay={0.58}>
            <a
              href={caseStudy.github}
              target="_blank"
              rel="noopener noreferrer"
              className="case-repo mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold leading-none md:mt-10 md:text-[15px]"
            >
              View repository <span aria-hidden>↗</span>
            </a>
          </Rise>

          {nextCase && (
            <Rise delay={0.64}>
              <button
                type="button"
                onClick={() => onNavigate(1)}
                className="case-next group mt-10 flex w-full items-center gap-4 rounded-[6px] px-4 py-3.5 text-left md:mt-12 md:px-5 md:py-4"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4438c9]">
                    Next case · {nextCase.year}
                  </span>
                  <span className="mt-0.5 block truncate text-[15px] font-bold leading-[1.25] md:text-[17px]">
                    {nextCase.title}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="font-mono text-[18px] text-[#4438c9] transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </button>
            </Rise>
          )}

          <Rise delay={0.68}>
            <p className="mt-6 pb-2 font-mono text-[11px] text-black/40">
              ← → to switch cases · Esc to close
            </p>
          </Rise>
        </div>
      </div>
    </div>
  );
}
