import { chapters, identity } from "@/data";
import AgentGraph from "./AgentGraph";
import { Rise, Reveal, Scramble } from "./motion";

interface Props {
  onStart: () => void;
  onJump?: (index: number) => void;
}

/**
 * Intro stop: name + headline + lede + primary gradient CTA + secondary links +
 * scroll cue + a framed photo filling the right-side gap beside the agent-graph
 * hero (lg+). Entrance: HUD-gated, name letter-reveal, role scramble, blocks rise,
 * pill nudge, wheel cue. Surfaces are layered with static gradients/glows so
 * scrolling stays silky; everything settles statically under reduced motion.
 */
export default function IntroPanel({ onStart, onJump }: Props) {
  const intro = chapters[0];
  const firstYear = chapters[1].year.split("–")[0];
  const projectsIndex = chapters.findIndex((c) => c.id === "projects");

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
        {/* eyebrow: accent tick + NN / NN — hairline — INTRO */}
        <div
          className="rise mb-2.5 flex items-center gap-2.5 font-mono text-[9px] uppercase leading-none tracking-[0.08em] text-[var(--scene-dim)] md:mb-4 md:text-[11px]"
          style={{ animationDelay: "0.2s" }}
          data-eyebrow
        >
          <span className="h-[5px] w-[5px] rounded-[1px] bg-[var(--scene-accent)] shadow-[0_0_8px_var(--scene-accent)]" aria-hidden />
          <span>
            01 / {String(chapters.length).padStart(2, "0")}
          </span>
          <span className="h-px flex-1 bg-[var(--scene-hair)]" aria-hidden />
          <span className="text-[var(--scene-accent)]">{intro.indexName}</span>
        </div>

        <Reveal
          as="h1"
          text={intro.heading}
          delay={0.4}
          className="sweep display-type block text-[clamp(38px,4.5vw,64px)] font-extrabold leading-[0.92] tracking-[-0.025em]"
        />
        <div aria-hidden className="accent-rule mt-3 w-16 md:mt-4 md:w-24" />

        <Scramble
          text={intro.role}
          delay={0.38}
          className="mt-3 block font-mono text-[12px] uppercase leading-[18.2px] tracking-[0.06em] text-[color-mix(in_srgb,var(--scene-accent)_68%,var(--scene-ink))] md:mt-4 md:text-[13px]"
        />
        <Rise delay={0.28}>
          <p className="mt-4 text-[16px] font-medium leading-[1.35] text-[color-mix(in_srgb,var(--scene-ink)_84%,transparent)] md:mt-[18px] md:text-[22px] md:leading-[1.34]">
            {intro.lede}
          </p>
        </Rise>

        <Rise delay={0.36}>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 md:mt-7">
            <button
              type="button"
              onClick={onStart}
              className="cta-nudge btn-primary inline-flex items-center gap-2 rounded-full px-6 py-[13px] text-[15px] font-bold leading-none"
            >
              Start at {firstYear}
              <span aria-hidden className="text-[15px]">↓</span>
            </button>
            {projectsIndex >= 0 && (
              <button
                type="button"
                onClick={() => onJump?.(projectsIndex)}
                className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-[12px] font-mono text-[11px] font-semibold leading-none"
              >
                Projects <span aria-hidden>↗</span>
              </button>
            )}
          </div>
        </Rise>

        <Rise delay={0.44}>
          <div className="ui-pill mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10.5px] leading-none text-[var(--scene-dim)] md:mt-6">
            <span
              aria-hidden
              className="rail-beat h-[5px] w-[5px] rounded-full bg-[#38e8ff] shadow-[0_0_8px_#38e8ff]"
            />
            <span className="text-[var(--scene-ink)]">{identity.location}</span>
            <span aria-hidden className="opacity-40">·</span>
            <span className="[@media(pointer:fine)]:hidden">
              {chapters.length} stops — scroll or use the index
            </span>
            <span className="hidden [@media(pointer:fine)]:inline">
              {chapters.length} stops — scroll, index or ↑↓
            </span>
          </div>
        </Rise>
      </div>

      {/* right-side photo — fills the gap right of the agent graph (lg+),
          top-aligned with the left column and capped to the same height so all
          three intro columns share one top line. Matted frame: hairline ink
          border + blue corner ticks + soft rim light + caption bar. */}
      <div
        data-clear
        data-photo
        className="rise absolute right-7 top-[110px] hidden h-[min(430px,58vh)] w-[min(320px,20vw)] lg:block"
        style={{ animationDelay: "0.5s" }}
      >
        <figure className="photo-frame relative h-full w-full p-1.5">
          <img
            src="/yogi.jpg"
            alt="Yogeshwaran D"
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-[55%_30%]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-1.5 bottom-1.5 flex items-center justify-between bg-gradient-to-t from-[#040510]/85 via-[#040510]/45 to-transparent px-3 pb-2.5 pt-8 font-mono text-[10px] uppercase tracking-[0.08em] text-[#eef0ff]"
          >
            <span className="flex items-center gap-1.5">
              <span className="h-[5px] w-[5px] rounded-full bg-[#38e8ff] shadow-[0_0_8px_#38e8ff]" />
              {identity.nickname}
            </span>
            <span className="opacity-70">AI / LLM</span>
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute -left-px -top-px h-4 w-4 border-l-2 border-t-2 border-[#38e8ff]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2 border-[var(--scene-accent)]"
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
            <circle className="cue-wheel-dot" cx="7" cy="6" r="1.5" fill="var(--scene-accent)" />
          </svg>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.1em] leading-none text-[var(--scene-dim)] [@media(pointer:fine)]:block">
            Scroll down
          </span>
          <span className="block font-mono text-[10px] uppercase tracking-[0.1em] leading-none text-[var(--scene-dim)] [@media(pointer:fine)]:hidden">
            Swipe up
          </span>
        </Rise>
      </div>

      {/* vertical rail + haloed knob (intro position) */}
      <div
        aria-hidden
        className="absolute bottom-[160px] left-7 top-[560px] hidden w-px bg-[var(--scene-hair)] md:block"
      >
        <span className="rail-knob absolute -left-[5.5px] top-0 block h-3 w-3 rounded-full" />
      </div>
    </div>
  );
}
