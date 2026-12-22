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
- **Agent-graph hero animation** (`components/AgentGraph.tsx`): the centred
  canvas-2D figure that fills the intro's hero slot — a slowly rotating
  wireframe "agent system": one hub, seven satellites with neighbour links,
  two orbit rings, accent packets travelling hub⇄agents and ping rings
  expanding from the hub. It reads its colours from the current stop's
  `--scene-*` palette, erases itself behind every text column (`data-clear`),
  sits centred (0px offset at 1068/1440/375) so the headline never overlaps
  it, and renders one static frame under reduced motion. (An earlier WebGL
  point-cloud portrait — `components/Portrait3D.tsx` — was built in a previous
  phase and is kept on disk, but it is no longer mounted anywhere.)
- **Intro photo** (`public/yogi.jpg`, mounted in `IntroPanel`): his portrait
  fills the gap right of the agent graph on large screens (lg+, hidden on
  tablet/mobile where the gap doesn't exist) — top-aligned with the left copy
  column and the graph (all three intro columns now share one top line at
  110px) and capped to the same `min(430px, 58vh)` height, width
  `min(320px, 20vw)`, so the three read as a set. It sits in a matted frame —
  hairline ink border at 28%, a 6px matte, lime corner ticks (top-left /
  bottom-right) and a soft drop shadow — enters on the content cascade
  (`rise`, .5s delay), and uses `object-cover` at `55% 30%` (a face-first
  crop of the 688×1081 original). It carries `data-clear` so the room grid
  erases behind its frame like every text column.
- **Grid room background** (`components/WireRoom.tsx`): a canvas-2D
  perspective box drawn to the reference's measured shader (fov 30, opening
  at z 0.8, grid pitch 0.30, line alpha 0.17, face shades 0.60 back / 0.32
  sides / 0.90 floor / 0.50 ceiling, 30% seams at the wall junctions) plus
  the screen-space dot lattice the reference layers underneath (30px pitch,
  2px dots at 6% ink). The room depth (1.3) and the 2× frustum mouth were
  tuned so the back wall reads as a clean rectangle ≈90% × 80% of the
  viewport with only faint side walls at the edges — matching the reference
  capture. Lines fade where perspective compresses them, melt into depth,
  drift with scroll, lean **horizontally only** (yaw clamped to ±2.9°, so the
  room never moves up/down), and are erased behind every text column
  (`data-clear`) so content stays readable. Palette and mask reads are
  event-driven (MutationObserver on the stage + a 4-frame mask cadence),
  never per-frame — one static frame under reduced motion
- **Per-chapter diagrams** (`components/ChapterDiagram.tsx`): seven animated
  SVG scenes — coursework orbit, QLoRA pipeline with a collapsing VRAM gauge,
  5-agent LangGraph fan-out, request/response lanes, ERP module wave, case
  glyphs, availability sonar. Each scene is **staged**: on mount the boxes
  rise in, the edges draw themselves (`stroke-dashoffset`), and the labels
  fade in as one-shot assembly (re-entering a stop replays the build), then
  the loops power on ~1.2s later. The motion layer is built from shared
  pure-CSS primitives — accent packets travelling every edge, offset-path
  runners lapping the loss curve / sprint loops, trailing comet packets,
  attention heat cells rippling in a diagonal wave, a marquee data ticker,
  clipped radar sweeps inside hubs, expanding thinking rings, staggered
  "processing" box pulses, region scanners, progress meters filling from the
  left, a confidence-gate needle, rerank bars trading slots, and a card
  sheen — every base state is the final/visible frame, so reduced motion
  renders them as static schematics
- **Scene flourishes**: an accent hairline sweeps the top edge on every stop
  swap (1.3s, strong ease-in/out), a light-bar crosses each heading after its
  letters land, blocks rise on a 0.72s expo-out, letters rise into their mask
  on a 0.78s expo with a trimmed overshoot, project rows slide an accent arrow
  in on hover, and the cursor block glides to the pointer on a 0.11 lerp.
  Content never tilts: both the scroll-velocity `skewY` lean and the letter
  entrance skew were removed on request — motion is translation only. The smoothness pass also removed the
  per-frame `filter: blur()` entrance, the per-letter `will-change` layers and
  the per-frame React re-render behind `Scramble`, and moved the rail's
  knob/fill to transform-only writes so scrolling dirties no layout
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
  IntroPanel.tsx    # stop 0: eyebrow, name, headline, CTA, cue, agent-graph hero, right-side photo
  ChapterPanel.tsx  # stops 1–7: eyebrow + ghost numeral + two-column chapter
  IndexRail.tsx     # timeline index: continuous knob/fill, hover preview card
  CaseOverlay.tsx   # case-study sheet (shade + slide, Esc/arrows to navigate)
  WireRoom.tsx      # grid-room background: reference camera, data-clear erase
  AgentGraph.tsx    # centred rotating agent-wireframe hero canvas (intro only)
  Portrait3D.tsx    # RETAINED, NOT MOUNTED: earlier WebGL point-cloud portrait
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
  starts, and the grid room and the agent-graph hero each render a single
  static frame. (The reference site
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
in both directions, remount-on-swap, every entrance timing (letter reveal
0.78s @0.4s, scramble mid-decode, rise staggers, HUD/cue/nudge loops),
continuous rail knob/fill (transform-driven), hover preview card, case-sheet
choreography, scene A/B tint crossfade (polled until the palette settles),
condensed year stamps, grain/eyebrow/ghost furniture, the grid room (full-stage
canvas mounted, grid lines present beside the text columns and erased behind
them via `data-clear`, one static frame under reduced motion), the centred
agent-graph hero (no `[data-portrait]` nodes left on the page, visible canvas
≥300×200, non-empty render counted as alpha-lit pixels from the canvas itself,
frames differ while animating, static under reduced motion), the intro photo
(right-side gap ≥180×300 at >60% of the viewport width, matted frame present,
`data-clear` marked, image actually decoded, left column top-aligned with it
within 10px), scene flourishes
(top-edge sweep, heading sheen, a panel that stays level through every scroll,
tumbling cursor block), reduced-motion static frames for all of the above, mobile
room/graph geometry, and zero page errors: **80/80 checks pass**. Two focused
suites back this up: `shot-intro.js` (**15/15** — agent-graph centering at
1068/1440/375, lit-pixel floors, animation, reduced-motion stillness) and
`shot-room2.js` (**6/6** — no vertical lean, yaw-only pointer response at
6.2% pixel shift, back wall ≈89.9% × 80.1% of the viewport), plus
`diag-diagrams.js` (**24/24** — at every chapter stop the diagram mounts with
≥8 running animations whose clock advances across samples, the new motion
primitives are present per scene, reduced motion renders 0 animations with
all nodes intact, and zero console/page errors), plus `diag-prims.js`
(**24/24** — every new figure primitive present per stop: heat cells,
offset-path runners that actually move and stay inside the diagram box, draw-once
edges, ticker, sheen, needle, meters, scanners; runners parked at their path
start under reduced motion with 0 running animations).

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
14. **Portrait arrival + letter physics** — the reference's bust arrives as a
    point avalanche (`uMix` staggered per point) and its extruded letters hop
    and roll on springs; the shader terms were found, but the spring constants
    and easing were not. Nothing is recreated here: the hero slot now runs the
    agent-graph animation (the portrait built against these notes was retired
    and is no longer mounted).
15. **Portrait source geometry** — the reference pre-bakes 100k–200k point
    clouds from an offline 3D scan (`.bin` uploads → float textures). Not
    recreated either; for the record, the retired `Portrait3D.tsx` sampled his
    2D photo at runtime with head/torso ellipse relief rather than a true scan.
16. **Dot-lattice tone** — the reference's screen-space dots were measured from
    captures (~30px pitch, ~2px dots, rgb(36,36,36) on `#0C0C0D` ≈ 6% ink) and
    the room shader discards between its lines; ours draws the same 30px
    lattice in canvas at 6% of the current theme's ink.
17. **Raised letter position** — the reference raises its middle initial in a
    gap between first and last name. Not recreated (this name is a single word
    and the nameplate lives only in the retired portrait); the earlier build
    adapted the same "breaks the line" gesture by floating the final **D**
    above the centre.
18. **Swap-time frame pacing** — the reference's smoothness was observed by
    eye, never instrumented, so its per-swap cost is unknown. Our own profiling
    (CDP timeline + sampling) drove the smoothness pass: `getPropertyValue`
    fell from 26% to 2% of JS by caching palette/mask reads behind a
    MutationObserver, and the stage's inherited `color` transition (which
    revalidated the entire remounting panel subtree every frame — 846ms vs
    328ms of style recalc per scroll window) was scoped to the persistent
    chrome. A structural hitch remains at each stop swap (the panel remounts
    by design) and is masked by the top-edge sweep.
19. **Palette crossfade mechanics** — the reference crossfades scene colors
    on every swap, but whether it transitions the inherited `color` on the
    root or scopes the transition was not identified. Ours transitions
    `background-color` on the stage root and `color` only on the persistent
    chrome (`.scene-fade`); the panel itself is replaced at that instant.

Not reference behavior — deliberate original choices: the SVG grain overlay,
mono eyebrows (`NN / NN — NAME`), ghost chapter numerals, uppercase mono labels,
the centred agent-graph hero animation, and the electric-lime `#C8FF00`
accent.
