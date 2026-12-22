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
 * Knob + fill follow raw scroll progress continuously (reference `--x` mechanic);
 * inactive opacity 0.55 → 1 (0.25s), active name bold. Hovering a stop on
 * desktop shows a preview card (scale .9 rotate -2deg → 1, 0.35s).
 * Mobile: 2-column grid, no track.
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
      className="absolute inset-x-0 bottom-0 z-30 select-none"
    >
      {/* desktop track + continuous fill + knob */}
      <div className="relative mx-7 hidden h-6 md:block" aria-hidden>
        {/* continuous fill + knob — both driven by transform (Stage writes
            scaleX / translate3d), so scrolling never dirties layout */}
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--scene-hair)]" />
        <span
          ref={fillRef}
          data-fill
          className="absolute left-0 top-1/2 mt-[-0.5px] h-px w-full origin-left bg-[var(--scene-accent)] opacity-70"
        />
        <span
          ref={knobRef}
          data-knob
          className="absolute left-0 top-1/2 mt-[-6px] block h-3 w-3 rounded-full bg-[var(--scene-accent)]"
        />

        {/* hover preview card */}
        {hover !== null && (
          <div
            className="absolute bottom-full mb-2"
            style={{ left: `${((hover + 0.5) / chapters.length) * 100}%`, transform: "translateX(-50%)" }}
          >
            <div
              key={hover}
              className="preview-in whitespace-nowrap rounded-[4px] border border-[var(--scene-hair)] bg-[var(--scene-bg)] px-3 py-2 font-mono text-[11px] leading-[1.4]"
            >
              <span className="block text-[var(--scene-dim)]">{chapters[hover].year}</span>
              <span className="block font-bold">{chapters[hover].indexName}</span>
            </div>
          </div>
        )}
      </div>

      {/* desktop row */}
      <ul className="mx-7 hidden gap-0 md:flex">
        {chapters.map((c, i) => (
          <li
            key={c.id}
            className="flex-1"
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
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 px-4 pb-4 pt-2 md:hidden">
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
      className={`w-full text-left font-mono text-[12px] leading-[16.2px] transition-[opacity,font-weight,translate,color] duration-[250ms] ease-out hover:-translate-y-0.5 hover:text-[var(--scene-accent)] hover:opacity-100 ${
        active ? "opacity-100" : "opacity-55"
      }`}
    >
      <span className="flex items-center gap-1">
        {active && (
          <span
            aria-hidden
            className="inline-block h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--scene-accent)]"
          />
        )}
        <span>{chapter.year}</span>
      </span>
      <span className={`block ${active ? "font-bold" : ""}`}>{chapter.indexName}</span>
    </button>
  );
}
