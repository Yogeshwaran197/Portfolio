import { chapters } from "@/data";
import AgentGraph from "./AgentGraph";
import { Rise, Reveal, Scramble } from "./motion";

interface Props {
  onStart: () => void;
}

/**
 * Intro stop: name + headline + lede + white pill CTA + scroll cue + a framed
 * photo filling the right-side gap beside the agent-graph hero (lg+).
 * Entrance: HUD-gated, name letter-reveal (0.7s, step 35ms), role scramble
 * (0.55s @ .38), blocks rise (.28/.36/.44), pill nudge 1.6s, wheel cue 1.5s.
 */
export default function IntroPanel({ onStart }: Props) {
  const intro = chapters[0];
  const firstYear = chapters[1].year.split("–")[0];

  return (
    <div className="absolute inset-0">
      {/* centered hero animation — rotating wireframe agent system.
          Sits before the text column so type always paints above it; the
          canvas additionally erases itself inside [data-clear] boxes.
          Desktop: dead-center at lg+, nudged right at md (768–1023px) so
          the hub never lands under the headline; mobile: under the copy. */}
      <div
        aria-hidden
        className="hud-in pointer-events-none absolute left-1/2 top-[110px] hidden h-[min(430px,58vh)] w-[min(560px,56vw)] -translate-x-1/2 md:left-[60%] md:block lg:left-1/2"
      >
        <AgentGraph />
      </div>
      <div
        aria-hidden
        className="hud-in pointer-events-none absolute inset-x-6 top-[430px] h-[270px] md:hidden"
      >
        <AgentGraph />
      </div>

      {/* left column — top-aligned with the graph/photo (md:top-110) so all
          three intro columns share one top line */}
      <div
        data-clear
        className="absolute left-4 top-[120px] w-[calc(100%-32px)] md:left-7 md:top-[110px] md:w-[400px]"
      >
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

      {/* right-side photo — fills the gap right of the agent graph (lg+),
          top-aligned with the left column and capped to the same height so all
          three intro columns share one top line (and near-equal bottoms).
          Matted frame: hairline ink border + 6px matte + lime corner ticks +
          soft drop shadow, so it reads as deliberately placed. Joins the
          content cascade (rise, .5s). data-clear: the room grid erases behind
          it. Placed after the left column so [data-clear] #1 stays the text box. */}
      <div
        data-clear
        data-photo
        className="rise absolute right-7 top-[110px] hidden h-[min(430px,58vh)] w-[min(320px,20vw)] lg:block"
        style={{ animationDelay: "0.5s" }}
      >
        <figure className="relative h-full w-full border border-[color-mix(in_srgb,var(--scene-ink)_28%,transparent)] bg-[color-mix(in_srgb,var(--scene-ink)_5%,transparent)] p-1.5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]">
          <img
            src="/yogi.jpg"
            alt="Yogeshwaran D"
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-[55%_30%]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -left-px -top-px h-3.5 w-3.5 border-l-2 border-t-2 border-[var(--scene-accent)]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 border-[var(--scene-accent)]"
          />
        </figure>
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
