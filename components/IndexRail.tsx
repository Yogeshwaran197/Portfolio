"use client";

import { useEffect, useState } from "react";
import type { ChapterStop } from "@/data";

interface Props {
  chapters: ChapterStop[];
  activeIndex: number;
  onSelect: (index: number) => void;
  /** Stage writes continuous scroll progress straight to these (no re-render) */
  knobRef: React.RefObject<HTMLSpanElement | null>;
  fillRef: React.RefObject<HTMLSpanElement | null>;
}

/**
 * Bottom timeline index — two-line year/name buttons on a hairline track.
 * Knob + fill follow raw scroll progress continuously (transform-only writes,
 * no layout on scroll). Hovering a stop on desktop shows a preview card.
 * Mobile: 2-column grid with active-tint surfaces, no track.
 */
export default function IndexRail({ chapters, activeIndex, onSelect, knobRef, fillRef }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  const onEnter = (i: number) => canHover && setHover(i);
  const onLeave = () => setHover(null);

  return (
    <nav
      aria-label="Timeline index"
      className="absolute inset-x-0 bottom-0 z-30 mx-auto max-w-[1440px] select-none"
    >
      {/* desktop track + continuous gradient fill + haloed knob */}
      <div className="relative mx-7 hidden h-6 md:block" aria-hidden>
        <span className="absolute right-0 -top-3 hidden font-mono text-[9px] tracking-[0.08em] text-[var(--scene-dim)] [@media(pointer:fine)]:block">
          ↑↓ · 1–8
        </span>
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--scene-hair)]" />
        <span
          ref={fillRef}
          data-fill
          className="rail-fill absolute left-0 top-1/2 mt-[-1px] h-[2px] w-full origin-left opacity-85"
        />
        <span
          ref={knobRef}
          data-knob
          className="rail-knob absolute left-0 top-1/2 mt-[-6px] block h-3 w-3 rounded-full"
        />

        {/* hover preview card */}
        {hover !== null && (
          <div
            className="absolute bottom-full mb-2"
            style={{ left: `${((hover + 0.5) / chapters.length) * 100}%`, transform: "translateX(-50%)" }}
          >
            <div
              key={hover}
              className="rail-preview preview-in relative overflow-hidden whitespace-nowrap rounded-[5px] px-3 py-2 pt-2.5 font-mono text-[11px] leading-[1.4]"
            >
              <span className="block text-[var(--scene-accent)]">{chapters[hover].year}</span>
              <span className="block font-bold">{chapters[hover].indexName}</span>
            </div>
          </div>
        )}
      </div>

      {/* desktop row */}
      <ul className="mx-7 hidden gap-0 pb-2 md:flex">
        {chapters.map((c, i) => (
          <li
            key={c.id}
            className="flex-1 px-1"
            onMouseEnter={() => onEnter(i)}
            onMouseLeave={onLeave}
          >
            <IndexButton
              chapter={c}
              active={i === activeIndex}
              onClick={() => onSelect(i)}
            />
          </li>
        ))}
      </ul>

      {/* mobile grid */}
      <ul className="rail-mobile-grid grid grid-cols-2 gap-x-3 gap-y-1 px-4 pb-4 pt-2 md:hidden">
        {chapters.map((c, i) => (
          <li key={c.id}>
            <IndexButton
              chapter={c}
              active={i === activeIndex}
              onClick={() => onSelect(i)}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function IndexButton({
  chapter,
  active,
  onClick,
}: {
  chapter: ChapterStop;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "step" : undefined}
      data-active={active}
      className={`rail-item w-full px-1.5 py-1 text-left font-mono text-[12px] leading-[16.2px] hover:opacity-100 ${
        active ? "opacity-100" : "opacity-55"
      }`}
    >
      <span className="flex items-center gap-1.5">
        {active && (
          <span
            aria-hidden
            className="rail-beat inline-block h-[5px] w-[5px] shrink-0 rounded-full bg-[#38e8ff] shadow-[0_0_8px_#38e8ff]"
          />
        )}
        <span className={active ? "font-bold text-[var(--scene-accent)]" : ""}>{chapter.year}</span>
      </span>
      <span className={`block ${active ? "font-bold" : ""}`}>{chapter.indexName}</span>
    </button>
  );
}
