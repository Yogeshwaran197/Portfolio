import { chapters } from "@/data";
import NodeGraph from "./NodeGraph";
import { Rise, Reveal, Scramble } from "./motion";

interface Props {
  onStart: () => void;
}

/**
 * Intro stop: name + headline + lede + white pill CTA + scroll cue.
 * Entrance: HUD-gated, name letter-reveal (0.7s, step 35ms), role scramble
 * (0.55s @ .38), blocks rise (.28/.36/.44), pill nudge 1.6s, wheel cue 1.5s.
 */
export default function IntroPanel({ onStart }: Props) {
  const intro = chapters[0];
  const firstYear = chapters[1].year.split("–")[0];

  return (
    <div className="absolute inset-0">
      {/* left column */}
      <div className="absolute left-4 top-[120px] w-[calc(100%-32px)] md:left-7 md:top-[180px] md:w-[400px]">
        {/* eyebrow: 01 / NN — hairline — INTRO (rise .2, joins the cascade) */}
        <div
          className="rise mb-2.5 flex items-center gap-2.5 font-mono text-[9px] uppercase leading-none tracking-[0.06em] text-[var(--scene-dim)] md:mb-4 md:text-[11px]"
          style={{ animationDelay: "0.2s" }}
          data-eyebrow
        >
          <span>
            01 / {String(chapters.length).padStart(2, "0")}
          </span>
          <span className="h-px flex-1 bg-[var(--scene-hair)]" aria-hidden />
          <span>{intro.indexName}</span>
        </div>

        <Reveal
          as="h1"
          text={intro.heading}
          delay={0.4}
          className="sweep block text-[36px] font-extrabold leading-[0.95] tracking-[-0.02em] md:text-[51.84px] md:leading-[0.9]"
        />
        <Scramble
          text={intro.role}
          delay={0.38}
          className="mt-2.5 block font-mono text-[13px] uppercase leading-[18.2px] tracking-[0.06em]"
        />
        <Rise delay={0.28}>
          <p className="mt-4 text-[17px] font-medium leading-[1.25] md:mt-[18px] md:text-[25.92px] md:leading-[1.22]">
            {intro.lede}
          </p>
        </Rise>

        <Rise delay={0.36}>
          <button
            type="button"
            onClick={onStart}
            className="cta-nudge mt-[22px] rounded-full bg-[var(--scene-pill-bg)] px-6 py-[13px] text-[15px] font-semibold leading-none text-[var(--scene-pill-ink)] hover:bg-[var(--scene-accent)] hover:text-[#0b0b0c]"
          >
            Start at {firstYear} ↓
          </button>
        </Rise>

        <Rise delay={0.44}>
          <p className="mt-4 font-mono text-[12px] leading-[1.5] text-[var(--scene-dim)]">
            {chapters.length} stops · scroll or use the index
          </p>
        </Rise>
      </div>

      {/* right column — hero node graph (desktop); compact strip on mobile */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[120px] right-6 top-[150px] hidden w-[600px] md:block"
      >
        <NodeGraph />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-4 top-[440px] h-[200px] md:hidden"
      >
        <NodeGraph />
      </div>

      {/* scroll cue — rise 0.8s @ .6, wheel loop 1.5s (desktop) */}
      <div
        aria-hidden
        data-cue
        className="absolute bottom-[104px] left-1/2 hidden -translate-x-1/2 md:block"
      >
        <Rise delay={0.6} duration={0.8} className="flex flex-col items-center gap-1.5">
          <svg width="14" height="20" viewBox="0 0 14 20" fill="none" className="text-[var(--scene-dim)]">
            <rect x="0.5" y="0.5" width="13" height="19" rx="6.5" stroke="currentColor" />
            <circle className="cue-wheel-dot" cx="7" cy="6" r="1.5" fill="currentColor" />
          </svg>
          <span className="hidden font-mono text-[11px] leading-none text-[var(--scene-dim)] [@media(pointer:fine)]:block">
            Scroll down
          </span>
          <span className="block font-mono text-[11px] leading-none text-[var(--scene-dim)] [@media(pointer:fine)]:hidden">
            Swipe up
          </span>
        </Rise>
      </div>

      {/* vertical rail + knob (intro position) */}
      <div
        aria-hidden
        className="absolute bottom-[160px] left-7 top-[560px] hidden w-px bg-[var(--scene-hair)] md:block"
      >
        <span className="absolute -left-[5.5px] top-0 block h-3 w-3 rounded-full bg-[var(--scene-accent)]" />
      </div>
    </div>
  );
}
