"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseStudy } from "@/data";
import { Rise, Reveal } from "./motion";

interface Props {
  caseStudy: CaseStudy;
  index: number;
  total: number;
  onClose: () => void;
  onNavigate: (direction: 1 | -1) => void;
}

/**
 * Case overlay — shade (0.4s ease) + right-side sheet
 * (700×900 desktop / full-screen mobile, slide 0.55s cubic-bezier(0.2,0.8,0.2,1)),
 * light #f3f3f0. Closes via ✕ / shade / Escape, with slide-out before unmount.
 */
export default function CaseOverlay({
  caseStudy,
  index,
  total,
  onClose,
  onNavigate,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [exiting, setExiting] = useState(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestClose = () => {
    if (exiting) return;
    // reduced motion: no slide-out — close immediately
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setExiting(true);
    exitTimer.current = setTimeout(onClose, 550); // match sheet-out duration
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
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
      {/* shade — 0.4s ease */}
      <div
        className={`absolute inset-0 bg-black/50 ${exiting ? "animate-shade-out" : "animate-shade-in"}`}
        onClick={requestClose}
        aria-hidden
      />

      {/* sheet — full-width mobile, 700px right side desktop */}
      <div
        className={`absolute inset-y-0 right-0 flex w-full flex-col bg-[#f3f3f0] text-[#0c0c0d] md:w-[700px] ${
          exiting ? "animate-sheet-out" : "animate-sheet-in"
        }`}
      >
        {/* bar: h54, mono 12px, px40 desktop */}
        <div className="flex h-[54px] shrink-0 items-center justify-between border-b border-black/10 px-5 font-mono text-[12px] md:px-10">
          <span>
            Case {index + 1} / {total} · {caseStudy.year}
          </span>
          <div className="flex items-center gap-4 md:gap-5">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              disabled={index === 0}
              className="transition-opacity duration-200 hover:opacity-50 disabled:opacity-25"
              aria-label="Previous case"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => onNavigate(1)}
              disabled={index === total - 1}
              className="transition-opacity duration-200 hover:opacity-50 disabled:opacity-25"
              aria-label="Next case"
            >
              →
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={requestClose}
              className="flex items-center gap-1.5 transition-opacity duration-200 hover:opacity-50"
            >
              Close <span aria-hidden>✕</span>
            </button>
          </div>
        </div>

        {/* internal scroll region */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto px-5 py-8 md:px-10 md:py-10"
        >
          <Reveal
            as="h2"
            text={caseStudy.title}
            delay={0.22}
            step={0.025}
            className="block text-[28px] font-extrabold leading-[0.95] tracking-[-0.02em] md:text-[40px]"
          />

          {/* stack pills — child rise .25 */}
          <Rise delay={0.25}>
            <ul className="mt-4 flex flex-wrap gap-1.5 md:mt-5">
              {caseStudy.stack.map((s) => (
                <li
                  key={s}
                  className="rounded-[3px] border border-black/25 px-2 py-[3px] font-mono text-[10px] leading-[1.4] md:text-[11px]"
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
            <div className="mt-7 md:mt-9">
              <p className="mb-2.5 font-mono text-[12px] md:mb-3 md:text-[13px]">
                How it works
              </p>
            </div>
          </Rise>
          <Rise delay={0.44}>
            <ul className="ml-4 list-disc space-y-2 marker:text-black/40 md:ml-[18px] md:space-y-2.5">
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
            <div className="mt-7 md:mt-9">
              <p className="mb-2.5 font-mono text-[12px] md:mb-3 md:text-[13px]">
                Outcome
              </p>
            </div>
          </Rise>
          <Rise delay={0.52}>
            <ul className="ml-4 list-disc space-y-2 marker:text-black/40 md:ml-[18px] md:space-y-2.5">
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

          {/* repo link — PLACEHOLDER url from data.ts */}
          <Rise delay={0.58}>
            <a
              href={caseStudy.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-[#0c0c0d] px-5 py-3 text-[14px] font-semibold leading-none text-[#f3f3f0] transition-colors duration-200 hover:bg-black md:mt-10 md:text-[15px]"
            >
              View repository ↗
            </a>
          </Rise>

          <Rise delay={0.64}>
            <p className="mt-6 pb-2 font-mono text-[11px] text-black/40">
              ← → to switch cases · Esc to close
            </p>
          </Rise>
        </div>
      </div>
    </div>
  );
}
