import type { ChapterStop } from "@/data";
import { skills } from "@/data";
import ChapterDiagram from "./ChapterDiagram";
import { Rise, Reveal, Scramble } from "./motion";

interface Props {
  chapter: ChapterStop;
  index: number;
  total: number;
  onOpenCase?: (caseId: string) => void;
}

/**
 * Chapter content: two 360px columns (left = narrative, right = team/projects).
 * Left column x=28, right column x=1052, both y=180 — measured from reference.
 * Entrance: heading letter-reveal, role scramble, labels scramble, blocks rise.
 * Design: mono eyebrow (NN / NN · name) with hairline, condensed year stamps
 * (font-stretch 75%, wdth axis), ghost chapter numeral behind the right column.
 * Diagram uses one dual-background periwinkle accent via ChapterDiagram.
 */
export default function ChapterPanel({ chapter, index, total, onOpenCase }: Props) {
  /* left-column block stagger: .28 / .36 / .44 / .52 */
  let li = 0;
  const ld = () => 0.28 + 0.08 * li++;

  /* right-column block stagger */
  let ri = 0;
  const rd = () => 0.28 + 0.08 * ri++;

  /** Contact values that are real links from data.ts. */
  const hrefFor = (label: string, value: string): string | null => {
    const l = label.toLowerCase();
    if (l === "email") return `mailto:${value}`;
    if (l === "phone") return `tel:${value.replace(/[^+\d]/g, "")}`;
    if (l === "github" || l === "linkedin") {
      return `https://${value.replace(/^https?:\/\//, "")}`;
    }
    return null;
  };

  return (
    <div className="absolute inset-0">
      {/* ghost chapter numeral — scene furniture, behind content (§B1) */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[110px] right-7 hidden select-none text-[180px] font-extrabold leading-none tracking-[-0.04em] text-[color-mix(in_srgb,var(--scene-accent)_55%,var(--scene-ink))] opacity-[0.055] md:block"
        style={{ fontStretch: "75%" }}
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* ---------------- left column ---------------- */}
      <div data-clear className="chapter-col absolute left-4 top-[120px] w-[174px] md:left-7 md:top-[180px] md:w-[360px]">
        {/* eyebrow: accent tick + NN / NN — hairline — NAME */}
        <div
          className="rise mb-2.5 flex items-center gap-2.5 font-mono text-[9px] uppercase leading-none tracking-[0.08em] text-[var(--scene-dim)] md:mb-4 md:text-[11px]"
          style={{ animationDelay: "0.2s" }}
          data-eyebrow
        >
          <span className="h-[5px] w-[5px] rounded-[1px] bg-[var(--scene-accent)] shadow-[0_0_8px_var(--scene-accent)]" aria-hidden />
          <span>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <span className="h-px flex-1 bg-[var(--scene-hair)]" aria-hidden />
          <span className="text-[var(--scene-accent)]">{chapter.indexName}</span>
        </div>

        <Reveal
          as="h2"
          text={chapter.heading}
          delay={0.3}
          className="sweep display-type block text-[clamp(28px,4.6vw,66px)] font-extrabold leading-[0.9] tracking-[-0.02em]"
        />
        <div aria-hidden className="accent-rule mt-3 w-12 md:mt-4 md:w-20" />
        <Scramble
          text={chapter.role}
          delay={0.38}
          className="chapter-role mt-2.5 block font-mono text-[11px] uppercase leading-[1.45] tracking-[0.06em] text-[color-mix(in_srgb,var(--scene-accent)_62%,var(--scene-ink))] md:mt-3 md:text-[13px] md:leading-[18.2px]"
        />

        {chapter.lede && (
          <Rise delay={ld()}>
            <p className="chapter-lede mt-3 text-[12.24px] font-medium leading-[1.3] md:mt-[18px] md:text-[20.16px] md:leading-[24.6px]">
              {chapter.lede}
            </p>
          </Rise>
        )}
        {chapter.body && (
          <Rise delay={ld()}>
            <p className="mt-3 text-[11px] leading-[1.4] text-[color-mix(in_srgb,var(--scene-ink)_82%,transparent)] md:mt-3.5 md:text-[15px] md:leading-[21px]">
              {chapter.body}
            </p>
          </Rise>
        )}

        {chapter.did && chapter.did.length > 0 && (
          <Rise delay={ld()}>
            <div className="chapter-did mt-4 md:mt-5">
              <p className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--scene-dim)] md:mb-2.5 md:text-[13px]">
                <span aria-hidden className="h-px w-4 bg-[var(--scene-accent)]" />
                <Scramble text={chapter.didLabel ?? "What I did"} delay={0.42} />
              </p>
              <ul className="bullet-list ml-4 space-y-1.5 md:ml-[18px] md:space-y-2">
                {chapter.did.map((b) => (
                  <li
                    key={b}
                    className="text-[9.6px] leading-[1.33] md:text-[15.552px] md:leading-[20.84px]"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </Rise>
        )}

        {/* contact details live in the left column on the contact stop */}
        {chapter.details && chapter.id === "contact" && (
          <Rise delay={ld()}>
            <dl className="mt-4 space-y-0 md:mt-6">
              {chapter.details.map((d) => {
                const href = hrefFor(d.label, d.value);
                return (
                  <div
                    key={d.label}
                    className="detail-row flex flex-col py-1.5 md:flex-row md:items-baseline md:gap-3 md:py-2"
                  >
                    <dt className="w-[70px] shrink-0 font-mono text-[9.6px] uppercase leading-[1.4] tracking-[0.06em] text-[var(--scene-dim)] md:text-[12px] md:leading-[18px]">
                      {d.label}
                    </dt>
                    <dd className="font-mono text-[10.5px] leading-[1.4] break-all md:text-[13px] md:leading-[18.2px]">
                      {href ? (
                        <a
                          href={href}
                          target={href.startsWith("http") ? "_blank" : undefined}
                          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="detail-link"
                        >
                          {d.value}
                        </a>
                      ) : (
                        d.value
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Rise>
        )}
      </div>

      {/* ---------------- center-right: chapter diagram ---------------- */}
      <div
        className="rise absolute bottom-[130px] left-[412px] right-[412px] top-[156px] hidden md:block"
        style={{ animationDelay: "0.44s" }}
        data-diagram={chapter.id}
      >
        <ChapterDiagram id={chapter.id} theme={chapter.theme} />
      </div>

      {/* ---------------- right column ---------------- */}
      <div data-clear className="chapter-col absolute left-[202px] top-[120px] w-[174px] md:left-[1052px] md:top-[180px] md:w-[360px]">
        {chapter.team && (
          <Scramble
            text={chapter.team}
            delay={0.5}
            className="block font-mono text-[10px] leading-[1.5] text-[var(--scene-dim)] md:text-[12px] md:leading-[18px]"
          />
        )}

        {chapter.details && chapter.id !== "contact" && (
          <Rise delay={rd()}>
            <dl className="space-y-0">
              {chapter.details.map((d) => (
                <div key={d.label} className="detail-row py-2">
                  <dt className="flex items-center gap-1.5 font-mono text-[9.6px] uppercase leading-[1.4] tracking-[0.06em] text-[var(--scene-dim)] md:text-[12px] md:leading-[18px]">
                    <span aria-hidden className="h-[4px] w-[4px] rounded-[1px] bg-[var(--scene-accent)]" />
                    <Scramble text={d.label} delay={0.42} />
                  </dt>
                  <dd className="mt-1 text-[10.5px] leading-[1.4] md:mt-1.5 md:text-[15px] md:leading-[21px]">
                    {d.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Rise>
        )}

        {chapter.projects && chapter.projects.length > 0 && (
          <Rise delay={rd()}>
            <div className="mt-4 md:mt-6">
              <p className="mb-2.5 flex items-center gap-2 font-mono text-[9.6px] uppercase tracking-[0.08em] text-[var(--scene-dim)] md:mb-3 md:text-[13px]">
                <span aria-hidden className="h-px w-4 bg-[var(--scene-accent)]" />
                <Scramble text="Projects" delay={0.42} />
              </p>
              <ul className="space-y-1.5 md:space-y-2">
                {chapter.projects.map((p) => (
                  <li key={p.caseId}>
                    <button
                      type="button"
                      onClick={() => onOpenCase?.(p.caseId)}
                      className="project-row group flex w-full items-center gap-2 rounded-[5px] px-2 py-2 text-left"
                    >
                      <span className="text-[12px] font-semibold leading-tight underline-offset-4 transition-colors duration-200 group-hover:text-[var(--scene-accent)] md:text-[16px] md:leading-[1.25]">
                        {p.title}
                      </span>
                      {p.tag && (
                        <span className="project-tag shrink-0 rounded-[3px] px-[6px] py-[2px] font-mono text-[9px] font-semibold leading-[1.4] md:text-[10px]">
                          {p.tag}
                        </span>
                      )}
                      <span
                        aria-hidden
                        className="ml-auto translate-x-[-6px] font-mono text-[12px] leading-none text-[var(--scene-dim)] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-[var(--scene-accent)] group-hover:opacity-100 md:text-[14px]"
                      >
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Rise>
        )}

        {/* skills block on the contact stop — groups cascade in */}
        {chapter.id === "contact" && (
          <div className="mt-4 md:mt-6">
            <p className="mb-2.5 flex items-center gap-2 font-mono text-[9.6px] uppercase tracking-[0.08em] text-[var(--scene-dim)] md:mb-3 md:text-[13px]">
              <span aria-hidden className="h-px w-4 bg-[var(--scene-accent)]" />
              <Scramble text="Skills" delay={0.42} />
            </p>
            <div className="space-y-2 md:space-y-2.5">
              {skills.map((g, gi) => (
                <Rise key={g.label} delay={0.28 + gi * 0.06}>
                  <div className="skill-chip rounded-[5px] px-2.5 py-2">
                    <p className="font-mono text-[9.6px] font-bold leading-[1.4] text-[var(--scene-accent)] md:text-[12px] md:leading-[18px]">
                      {g.label}
                    </p>
                    <p className="mt-0.5 text-[9.6px] leading-[1.4] text-[var(--scene-dim)] md:text-[13px] md:leading-[18px]">
                      {g.items.join(" · ")}
                    </p>
                  </div>
                </Rise>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
