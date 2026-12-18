# Reference Spec — andreysol.in (observed 2026-12-17)

Phase 1 deliverable. All values **measured** from the live site at 1440×900 and 390×844 via
headless Chrome (CDP computed styles + screenshots). Nothing was copied from his source code.
Screenshots live in this folder (`shot-*.png` desktop, `m*.png` mobile, `c-*.png` mobile crops);
the accessibility tree dump is `a11y-tree.txt`.

Conventions: box = `left,top width×height` in CSS px at 1440×900 unless stated.
"sr" = visually hidden element (1×1 / clip). Class names are his hashed module names
(`dots-module__CJz_gW__X`), abbreviated here as `.X`.

---

## 1. Page flow & scroll model

**Free scroll, no snapping.** `scroll-behavior: auto`, `scroll-snap-type: none`.
The document is one tall spacer (`.dots`, `height: calc(100svh + 960vh)` → 9540px @900vh,
8946px @844vh mobile). Everything visible lives in **fixed layers** inside it:

```
.dots (spacer, provides scroll length)
├─ .loader      fixed, full viewport (initial load layer)
├─ .canvas      fixed 1440×900, transparent — Three.js scene painter (__THREE__),
│               one scene per chapter + intro + contact
├─ .preview     fixed, z=2
├─ .case        fixed, z=5 (case-study overlay, inert when closed)
└─ .hud         fixed, full viewport — ALL text/UI (header, columns, next, rail)
```

A separate sr-only `<section aria-label="Career in text">` holds 7 `<article>`s (absolute, 1×1)
so the career story exists as real text for screen readers/SEO.

**Scroll ↔ chapter mapping (linear):** stop *i* (i = 0…8) ↔ `scrollY = i × 1080`
(9540 − 900 = 8640 = 8 × 1080). Measured exactly: 0, 1080, 2160 … 8640.

**Active stop** flips slightly past the halfway point of a segment (between y=541 and y=600 of
the first 1080px segment). The HUD cross-fades its content when the active stop changes.

**Programmatic navigation** (all smooth/an):
- rail stop click → `scrollY = i × 1080`
- `Start at 2017 ↓` button (intro) → 1080 (first chapter)
- `.nextButton` (bottom-left) → next stop; label = `Next: <chapter>` pattern; at the final
  stop it reads **`Back to start ↑`** and scrolls to 0.

**Page states in order:** Intro (dark) → 7 numbered timeline chapters → Contact (last stop,
scroll ends exactly at its top; no content below). Light/dark canvas per chapter
(Citymobil, fatstack are light; others dark) — see §5 theme mechanism.

**Contact/"footer":** there is **no `<footer>` element**. The last stop *is* the footer:
sr-only text "If you want to talk, message me. `mailto:…`", the visible contact details are
rendered inside the 3D canvas scene (3D email text + social chips), plus `Back to start ↑`.
Header nav persists everywhere.

---

## 2. Timeline index (rail) & active-chapter highlight

Fixed to the bottom: `.rail` box `0,816 1440×84`, padding `0 28px 28px`.

- **`.track`** — `role="slider"`, box `28,816 1384×24`. Contains the progress line and a
  **knob**: 12×12 white circle, positioned by inline `--x`, `transition: transform .2s`.
- **`ol`** — CSS grid, **9 equal columns, gap 8px** (each ≈146.67×32.4), directly under the
  track (`28,840 1384×32`).
- **Each stop** is a `<button>`: `stopLabel > stopYear + stopName` (mono 12px).
  Year like `2019–21`, name like `Beta Digital`; first stop `Hi / Intro`, last `Now / Contact`.
- **Highlight:** default `opacity .55`; active stop `opacity 1` + `data-on="true"` +
  `aria-current="step"`. `transition: opacity .25s`. `cursor: pointer`.
  Measured: no other hover change on stops (opacity only).
- Hover/active feedback on the track is driven by the knob's `transform .2s`.

---

## 3. Chapter anatomy

Left column `.left` at `28,180 360×311` (grows/shrinks with content), right column `.right`
at `1052,180 360×402`.

**Left (identity):**
| element | content | style |
|---|---|---|
| `h2.sr` | company name | sr-only, Archivo 24px |
| `.years` | e.g. `2019 — 2021` (visible span + sr duplicate) | Archivo **800, 51.84px/46.66, ls −0.52px, mb 10px** |
| `.role` | role title, e.g. `Frontend developer → team lead` | **JetBrains Mono 13px** |
| `.about` | one-line company description | Archivo **500, 20.16px/24.6, mt 18px** |
| `.work` | narrative paragraph | Archivo **400, 15px/21, mt 14px** |
| `.team` (optional) | e.g. `5 devs · 2 QA · product designer · PM` | JetBrains Mono 12px |

**Right (work):**
| element | content | style |
|---|---|---|
| `.label` ×2 | `What I did`, `Projects` | mono 13px, mb 7px |
| `ul.did` | bullets | li Archivo **400, 15.55px/20.84, pl 15px, mb 6px** |
| `p.sr` | `Stack: Vue, Nuxt, GSAP, …` | **sr-only** (stack is not visible!) |
| `ul.projects` | project rows | see below |

**Project row markup:** `<li><button class="projectOpen" aria-haspopup="dialog">fatstack<span
class="projectTag">case</span></button><span class="projectNote"> — iOS app and web</span></li>`
- `.projectOpen`: Archivo 400 15.55px, **underline**, `cursor:pointer`
- `.projectTag`: JetBrains Mono **11px**, `border 1px solid`, `radius 3px`, `padding 1px 5px 0`,
  `margin-left 6px` (a little outlined "case" chip)
- `.projectNote`: 15.55px, `opacity .68`

**Intro state** (stop 0): sr `h1`; `.lead` Archivo **500 25.92px/30.07** box `28,180 360×60`;
`.note` Archivo 400 15px, mt 14, box `28,254 344×61`; `.begin` = `button.start`
**"Start at 2017 ↓"** (Archivo 600 15px, black on white, `radius 999px`, `padding 13px 20px`,
box `141×42`, `transition transform .2s`) + `.beginHint` mono 12px opacity .75
("or scroll down" / "or swipe up" spans).

**Contact state:** visible UI is the 3D scene; HUD shows only `Back to start ↑` + header + rail.

---

## 4. Case-study overlay

Root `.case` — fixed, full viewport, `z=5`, attributes `data-tone="paper|ink"`,
`data-open="true|false"` (closed = inert/hidden).

**Open:** click `.projectOpen` → sheet slides in from the right, backdrop fades in.
**Close:** `button.caseShade` (full-screen backdrop, `aria-label="Close the case"`, `tabindex=-1`)
or the `Close ✕` button in the bar; `Escape` assumed (not verified).

**Parts:**

| part | spec |
|---|---|
| `.caseShade` | full-screen `rgba(0,0,0,.5)`, `transition opacity .4s` |
| `.caseSheet` | absolute, **right-anchored, full height**; width = `min(caseWidth, 100vw − 320px)` where caseWidth = **700px if it has media, 860px if text-only** (measured 700@1440 media, 860@1440 text, 720@1040 text); **mobile: full-screen 390×844, no transform**. `role=dialog aria-modal=true data-rich=true`. `transition: transform .55s cubic-bezier(.2,.8,.2,1)` (slides from right; closed position = translated 100%) |
| tones | **paper:** bg `#f3f3f0`, text `#0C0C0D`, hairlines `rgba(12,12,13,.16)` · **ink:** bg `#0c0c0d`, text `#f3f3f0`, hairlines `rgba(243,243,240,.2)` |
| `.caseBar` | h 54, padding `18px 40px` (mobile `18px 20px`), flex space-between; left mono 12px `Case 1 / 3 · 2021` (or `Case · 2026` when the chapter has 1 case); right `Close ✕` button mono 12px, box ≈53×17; `border-bottom` hairline |
| `.caseScroll` | `padding 40px 40px 56px` (mobile `22px 22px 56px`), `overflow-y auto` |
| `h2.caseTitle` | Archivo **800, 69.12px**, mb 22 (mobile 40px); visible span + 1×1 sr span |
| `.caseMedia` | **620×349** (16:9), `radius 4px`, bg `rgba(12,12,13,.16)`; `img` inside; optional `button.casePlay` = orange `#e85d00` pill, radius 999, pad 11/16/10, Archivo 600 14px, `▶ Play the recording`. Text-only cases omit this block entirely (and get the 860px sheet) |
| `dl.caseFacts` | grid **3 columns** (Role / Year / Stack; mobile **2 cols** 165+165), `border-bottom` hairline; `dt` mono 11.5px, `dd` mono 12px |
| `.caseStory` | mt 22; lead `p` **Archivo 500 26px, mb 18**; body `p` 16px, mb 12 |
| `.caseFoot` | `border-top 1px` hairline, pt 18, mt 28, flex; left link Archivo **600 15px** ("Go online ↗" / "Open the site ↗"); right = next-case button (only when the chapter has >1 case) |

Which chapters have cases (measured): Beta Digital ×3 (`Case 1/3 · 2021`, `2/3 · 2019`,
`3/3 · 2020`, all paper + media), Freelance ×1 (`Case · 2022`, paper + media),
fatstack ×1 (`Case · 2026`, **ink**, text-only). Others: no case buttons.

---

## 5. Typography, colors, spacing, borders, buttons

**Fonts:** Archivo (variable 100–900, Google Fonts) for UI/body; JetBrains Mono for
labels/meta/rail. Fallbacks `system-ui`. (Fonts are safe to reuse; his CSS/text is not.)

**Colors (CSS vars on html):**
```
--ink: #ece9e3    --bg: #0b0b0c    --hair: #ece9e32e    --dim: #ece9e380
case paper: #f3f3f0 / text #0C0C0D      case ink: #0c0c0d / text #f3f3f0
accent (orange, MUST BE REPLACED): #e85d00   backdrop: rgba(0,0,0,.5)
```
**Theme flip mechanism:** `.hud` uses **`mix-blend-mode: difference` with white text** —
it auto-inverts over the canvas. The Three.js canvas paints a light background for light
chapters (Citymobil, fatstack) and dark otherwise; html/body vars never change.

**Type scale (desktop → mobile):**
| role | desktop | mobile |
|---|---|---|
| years | Archivo 800 51.84/46.66 | 30px |
| lead (intro) | 500 25.92/30.07 | 19px |
| about | 500 20.16/24.6 | 15px |
| work | 400 15/21 | 13.5px |
| bullets / project rows | 400 15.55/20.84 | (bullets hidden) |
| role, labels, rail, header | mono 12–13 | mono 11.5–13 |
| case title | 800 69.12 | 40px |
| case lead / body | 500 26 / 400 16 | same-ish |

**Spacing/geometry (desktop):** page gutter **28px** (header pad 28, columns at x=28/1052,
rail pad 28); header height **72**; columns start y=**180**; next button y=**788**;
rail y=**816**. Column width **360**. Mobile: gutter **16px**, header **48**, rail y=**786**.

**Borders/hairlines:** 1px `--hair` (`#ece9e32e`) dividers in HUD; overlay hairlines are
tone-relative (`rgba(ink,.16)` / `rgba(paper,.2)`); project tag `1px solid` radius 3;
media radius 4; pill buttons radius 999.

**Buttons/links:**
- Pill primary (`Start at 2017`): white bg, black text, radius 999, pad 13/20, Archivo 600 15,
  `transition transform .2s` (hover = transform only, measured).
- Text buttons (`.nextButton`, `.projectOpen`): Archivo 15–15.5, underline, no border/bg.
- Header links: mono 12, plain; `transition: all` (hover micro-state not captured — see §8).
- Focus: default outline (no custom `:focus-visible` styles observed).

---

## 6. Animation catalog (trigger → what → duration/easing)

**Shared `rise` keyframe** (content reveal):
`0% { opacity: 0; transform: translateY(12px) } → 100% { opacity: 1; transform: none }`,
**0.6s, `cubic-bezier(0.2, 0.7, 0.1, 1)`, `fill-mode: both`**, staggered by `animation-delay`:

| elements | delay |
|---|---|
| `.years`, `.label`, `.lead` | **.28s** |
| `.role`, `.did`, `.note` | **.36s** |
| `.about`, `.work`, `.begin` | **.44s** |

`rise` re-triggers on every chapter/state change (content is re-mounted per stop).

| # | trigger | animation | timing |
|---|---|---|---|
| 1 | chapter/state change | `.panel` **cross-fade** (old out, new in) + `rise` stagger above | opacity **.9s**; rise .6s @ .28/.36/.44 |
| 2 | active stop changes | rail stops opacity `.55 → 1` (and back) | **opacity .25s** |
| 3 | knob position follows active stop | `transform` (left from inline `--x`) | **.2s** |
| 4 | stop / Start / Next click | smooth scroll to `i×1080` | browser smooth scroll (≈0.6–1s) |
| 5 | overlay open | sheet slides from right (`translateX(100%) → 0`) | **transform .55s `cubic-bezier(.2,.8,.2,1)`** |
| 6 | overlay open | backdrop fade-in | **opacity .4s** |
| 7 | overlay open | sheet content `rise`: title/media **.25s**, facts **.32s**, story/foot **.4s** delay | rise .6s same curve |
| 8 | overlay close | reverse of 5–6 | same |
| 9 | hover on pill buttons (Start, Play) | `transform` (scale/translate) | **.2s** |
| 10 | pointer move | custom cursor: `.ghost` 30×30 white ring (opacity 0→1) + `.tip` mono tooltip (`radius 6`, white bg, black text, pad 5/9/6), both follow cursor | JS-driven, opacity transitions |
| 11 | initial load | `.loader` layer (exists; exact sequence not captured) | — |

**Not motion:** scroll itself is native/free — no pinning, no snap, no scroll-hijack observed;
no GSAP/lenis/ScrollTrigger globals in his page (only Three.js). Chapter changes are
state-swaps driven by scroll position, not scroll-triggered tweens.

---

## 7. Mobile behaviour (390×844) & footer

**Breakpoints observed** (width scan 1440→360): stacked single-column layout kicks in
around **≤1040px** (left column drops below y=527, columns stop being side-by-side);
"What I did" bullets (`.label`+`.did`) are **`display:none` on mobile**; contact header
links condense (`data-more`): **Email + Instagram hidden** at 390 (Photos, Telegram,
LinkedIn remain); sheet goes full-bleed at mobile widths. Exact media-query values not
read from CSS — see §8.

**Mobile geometry (390×844):**
- document height 8946 (= 100svh + 960vh, same formula); stop *i* ↔ `scrollY = i × 960` scaled.
- header `0,0 390×48`, pad 16; home link `16,6 86×36` (mono 12); contacts `192,16 182×16`.
- **intro:** `.lead` `16,597 358×22` **19px**; `.note` `16,633 321×57` 14px;
  `.begin` `16,702 358×42`; start button `141×42` — intro copy is **bottom-anchored**
  above the rail (canvas owns the upper 2/3).
- **chapter:** `.left` starts y≈453–554, width 358 (gutter 16); years **30px**, role mono 13,
  about 15, work 13.5; `.team` hidden; `.right`: labels + `ul.did` **hidden**,
  `ul.projects` visible as a flex row at y≈703 (`16,703 358×41`);
  `.nextButton` at `16,760`.
- **rail:** `0,786 390×58`; track `16,786 358×24`; `ol` 9 equal cols, **gap 4**, cells
  **36×30**, font **11.5px**, **stop names hidden (`display:none`) — year only**;
  knob unchanged.
- **overlay:** sheet is **full-screen `0,0 390×844`, no slide transform** (paper tone);
  bar `0,0 390×54` pad `18px 20px`; scroll pad `22px 22px 56px`; title **40px**;
  media `22,136 346×195`; facts **2-col grid** (`165px 165px`, wraps to 129px tall);
  `Close ✕` at `317,18`.
- HUD keeps `mix-blend-mode: difference`; canvas is full-viewport; `hud` swaps are identical.
- Footer on mobile = same as desktop: final `Now · Contact` stop, contact links in the 3D
  scene, `Back to start ↑`. No footer element, nothing below the contact stop.

---

## 8. Unverifiable / not captured (do not assume)

1. **Exact media queries** — only the resulting layouts at sampled widths were measured,
   not the `@media` values in his CSS.
2. **Hover micro-states** of header links, rail stops (only opacity verified), project
   rows, and the custom-cursor `data-k` tooltip contents (tooltip stayed empty in probes).
3. **`.loader` initial sequence** (exists as a fixed layer; timing/content not captured).
4. **`prefers-reduced-motion` behaviour** — his page was probed with the query
   `false`; how he degrades animations is unknown (our build must implement it ourselves).
5. **Escape-key close / focus trap / focus return** in the overlay (plausible, untested).
6. **Per-chapter 3D scenes** (exact geometry/particles of each canvas scene) — ours is
   replaced by the LangGraph-style node graph anyway.
7. **OG image, favicon, meta tags, footer link specifics** — deliberately not downloaded.
8. **Scroll-to-stop easing** for programmatic jumps (measured end positions only).
9. **Whether active-stop flip threshold is exactly 50%+ε** (bracketed between y=541/600
   of a 1080px segment — likely `round` or `+540`, not resolved).
10. **Exact `rise` replay mechanism** (re-mount vs. class re-add) — observable behaviour
    (replay per chapter change) is what matters.
