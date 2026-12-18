# Yogeshwaran D — Portfolio

A dark, editorial, stop-based portfolio site: one fixed full-viewport stage, eight
120vh "stops" you scroll through (intro → education → projects → contact), a
numbered timeline index pinned to the bottom, and case-study sheets that slide in
from the right. Built as an original implementation inspired by the *structure and
interaction model* of andreysol.in — no source code, images, fonts or text from
that site were copied. All content is Yogeshwaran D's own.

Every stop swap runs a choreographed entrance (staggered rise → letter-mask
heading → text-scramble labels) with numbers extracted from the reference by
static/dynamic analysis (`reference/SPEC-ANIM-DESIGN.md`); scroll uses
arrival-based stop swapping at 0.8 of each 120vh interval with hysteresis, so
content changes late in the glide, exactly like the reference.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS v4** (tokens in `app/globals.css`)
- **Lenis** smooth scroll (1.5s expo glide for programmatic jumps, skipped under
  `prefers-reduced-motion`)
- **Motion primitives** (`components/motion.tsx`): `Rise` (staggered block
  entrance), `Reveal` (per-letter mask), `Scramble` (decode effect) — pure
  CSS/rAF, no animation library
- **Canvas** hero: an animated node graph echoing a LangGraph workflow
  (`components/NodeGraph.tsx`)
- **Per-chapter diagrams** (`components/ChapterDiagram.tsx`): seven animated
  SVG scenes — coursework orbit, QLoRA pipeline with a collapsing VRAM gauge,
  5-agent LangGraph fan-out, request/response lanes, ERP module wave, case
  glyphs, availability sonar — all pure CSS keyframes (so reduced-motion
  renders them as static schematics), plus an ambient drifting dot field
  behind every scene
- **3D wireframe grid tunnel** (`components/GridTunnel.tsx`): a perspective
  grid box whose lines converge on a vanishing point (the inside of a long
  room) — rings travel forward through the camera on exponential scale
  steps, depth lines hold the walls, dashed sparks crawl outward along them;
  the camera nudges with the pointer and drifts with scroll, and the whole
  scene is painted with the current `--scene-*` palette so it crossfades with
  every stop (one static frame under reduced motion)
- **Scene flourishes**: an accent hairline sweeps the top edge on every stop
  swap, a light-bar crosses each heading after its letters land, panels lean
  with scroll velocity (`skewY` eased back to 0 when idle), blocks rise
  further and un-blur into place, letters swing in on a skew, project rows
  slide an accent arrow in on hover, and the cursor block tumbles and swells
  over targets
- Fonts: **Archivo** (with the `wdth` width axis — condensed year stamps at
  `font-stretch: 75%`) + **JetBrains Mono** via `next/font` (self-hosted, no
  external requests)

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build & production preview

```bash
npm run build
npm run start      # serves the production build
```

## Deploy to Vercel

1. Push the repository to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Framework preset auto-detects **Next.js**; no environment variables needed.
4. **Deploy** — every push to the default branch redeploys automatically.

(Any other Node host works too: `npm run build` then `npm run start`.)

## Project structure

```
app/
  layout.tsx        # fonts (Archivo wdth axis) + SEO/OG/twitter metadata
  page.tsx          # owns Stage + case-overlay state
  globals.css       # Tailwind v4 tokens, entrance keyframes, reduced-motion
  icon.svg          # YD favicon
components/
  Stage.tsx         # fixed stage: Lenis engine, 120vh stops, 0.8-swap with
                    #   hysteresis, remount-on-swap, rail progress, cursor ghost
  motion.tsx        # Rise / Reveal / Scramble animation primitives
  IntroPanel.tsx    # stop 0: eyebrow, name, headline, CTA, cue, node-graph hero
  ChapterPanel.tsx  # stops 1–7: eyebrow + ghost numeral + two-column chapter
  IndexRail.tsx     # timeline index: continuous knob/fill, hover preview card
  CaseOverlay.tsx   # case-study sheet (shade + slide, Esc/arrows to navigate)
  NodeGraph.tsx     # canvas LangGraph-style hero animation
  themes.ts         # dark/light palettes × A/B scene tints as CSS custom props
data.ts             # ← single source of all content (edit this to update the site)
reference/
  SPEC.md           # phase-1 structural study of the reference site
  SPEC-ANIM-DESIGN.md  # phase-2 extracted animation numbers + design spec
```

## Editing content

Everything you see — name, headline, the 8 timeline stops, the 3 case studies,
skills, nav links — lives in **`data.ts`**. Placeholder GitHub URLs are marked
`// PLACEHOLDER`; replace them with real repository links.

## Environment notes (this machine)

- The SWC native binary in `node_modules` is corrupt for this platform, so Next
  falls back to WASM: `npm run dev` takes ~75s to reach *Ready* (builds are
  unaffected). Reinstalling `next` may restore the native binary.
- `npm audit` reports 1 moderate + 1 high advisory (in `next`'s `postcss`
  chain). Resolving them requires breaking major upgrades, which were not forced;
  they do not affect the generated static site.
- `next.config.mjs` pins `outputFileTracingRoot` to the project (a stray
  `package-lock.json` in the user home otherwise confuses workspace detection)
  and, in dev on Windows, ignores drive-root paths — module resolution probes
  `C:\node_modules`, and watching `C:\` floods the log with `pagefile.sys` stat
  errors and stalls compiles. Neither affects production builds.

## Accessibility & motion

- `prefers-reduced-motion: reduce` is honored globally and strictly: all CSS
  animations/transitions are disabled outright (`animation: none`), text-scramble
  renders static final text, Lenis is skipped, stop jumps are instant, the case
  sheet appears without sliding (and closes instantly), the cursor ghost never
  starts, and the node graph renders a single static frame. (The reference site
  does *not* honor it; this build does.)
- Stop changes are announced through a `role="status"` live region
  ("Chapter 3 of 8: …") without spamming screen readers with full panel content.
- The case overlay is a real `role="dialog"` with `aria-modal`, focus on open,
  Escape to close, ←/→ to switch cases; the timeline index uses `aria-current`.
- The cursor ghost and rail preview card only activate on fine pointers
  (`hover: hover and pointer: fine`); the scroll cue is desktop-only.

## Verification

The production build was regression-tested with Playwright across three
profiles — desktop 1440×900, mobile 390×844 (touch), and reduced-motion —
covering: 120vh spacer geometry, the 0.8-arrival swap thresholds and hysteresis
in both directions, remount-on-swap, every entrance timing (letter reveal,
scramble mid-decode, rise staggers, HUD/cue/nudge loops), continuous rail
knob/fill, hover preview card, case-sheet choreography, scene A/B tint
crossfade, condensed year stamps, grain/eyebrow/ghost furniture, and zero page
errors: **47/47 checks pass**.

## Unverified reference items

Observed behavior that could not be confirmed exactly during the reference
study (recreated with judgment; listed for transparency). Numbers that *were*
extracted from shipped CSS/JS or live probes live in
`reference/SPEC-ANIM-DESIGN.md`.

1. **Per-chapter dark/light sequence** — the reference flips palette per stop;
   the exact sequence across all 9 of its stops was sampled, not exhaustively
   documented, so ours approximates it (dark intro → alternating → dark finish).
   The A/B background tints within each polarity are our own addition.
2. **Hover micro-states** — exact hover treatments (index items, links, pills)
   were not measured pixel-by-pixel; ours use opacity/underline/color transitions.
3. **Intro lock duration** — the reference's intro art lock varies (~9.5s,
   releases on first wheel/touch); this build has no lock (scroll works at once).
4. **Mobile close-button tap behavior** — full-screen sheet confirmed at
   390×844, but exact tap-target sizes and swipe-to-close were not verified;
   ours uses an explicit Close ✕ button.
5. **Rail hover preview card** — the animation was extracted (`opacity .25s`,
   `transform .35s` from `scale(.9) rotate(-2deg)`), but the card's content,
   exact position and trigger area were not captured; ours shows year + name
   above the hovered stop, desktop only.
6. **Cursor ghost & status tip** — the reference ships a pointer follower
   (lerp 0.16) and an `aria-live` status element; their visual size, color and
   tip copy were not captured. Ours: a 10px scene-ink dot at 40% opacity, plus
   sr-only stop announcements.
7. **Scroll cue placement** — cue copy (`Scroll down` / `Swipe up`) and timings
   were extracted (rise .8s @ .6, wheel loop 1.5s), but its exact position was
   not measured; ours sits bottom-center on desktop (the mobile index grid
   occupies that space, so the cue is desktop-only).
8. **Start-pill nudge keyframes** — name/duration captured (1.6s ease-in-out
   infinite) but not the keyframe values; ours nudges 2px downward and pauses
   the loop on hover.
9. **Rail fill styling** — the continuous `--x` scroll-progress mechanic was
   confirmed live (18px at rest → ~190px at stop 1), but the fill's color and
   thickness were not captured; ours is a 1px accent line under the knob.
10. **Programmatic multi-jump swaps** — passive scrolling pins the swap at 0.8
    of the interval in both directions; during rail-click glides the reference's
    intermediate flips landed later than those thresholds (sampled at 0.61 / 0.31
    / 0.84 of intervals) and the mechanism was not identified. Ours applies the
    same 0.8 rule uniformly.
11. **Intro boundary** — the first down-flip measured ≈0.89 of the interval
    (vs 0.8 elsewhere), possibly Lenis sampling lag; ours uses 0.8 uniformly.
12. **HUD `data-ready` gate** — the HUD fade (0.9s) is gated on a `data-ready`
    attribute in the reference; what sets it (load state vs. intro timing) was
    not identified. Ours fades the header/rail 0.2s after mount.
13. **Case-study page stage wipe** — the reference's separate case pages use a
    `clip-path` stage wipe (0.95s) with a scaled image (1.05s @ .14s delay).
    This build has no case pages (case studies open as a sheet instead), so the
    wipe was not recreated; the sheet itself matches the extracted timings.

Not reference behavior — deliberate original choices: the SVG grain overlay,
mono eyebrows (`NN / NN — NAME`), ghost chapter numerals, uppercase mono labels,
the LangGraph node-graph hero, and the electric-lime `#C8FF00` accent.
