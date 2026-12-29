# Yogeshwaran D — Portfolio

An editorial, stop-based portfolio site: one fixed full-viewport stage with eight
120vh "stops" (intro + education + projects + contact), a numbered timeline index,
case-study sheets that slide in from the right, and a dedicated **`/assistant`**
route with a living 3D orb chat assistant.

The home page was built as an original implementation inspired by the *structure
and interaction model* of andreysol.in — no source code, images, fonts or text
from that site were copied. The `/assistant` route is a **verbatim vendored copy**
of [dev3.tech's Aethra Living-Orb AI Chat Assistant demo](https://www.dev3.tech/demos/motion/ai-chat-assistant/chat.html),
used with the user's explicit permission, recoloured from lime to the reference
assistant's **blue/violet `#7c5cff` + cyan `#38e8ff`** palette and personalized
with Yogeshwaran D's real portfolio facts. All content is Yogeshwaran's own.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS v4** (tokens in `app/globals.css`) + **Lenis** smooth scroll
- **Motion primitives** (`components/motion.tsx`): `Rise`, `Reveal`, `Scramble` — pure CSS/rAF, no animation library
- **Grid room background** (`components/WireRoom.tsx`): canvas-2D perspective box (back/side walls, floor, ceiling), non-square landscape cells, 30px dot lattice, scroll drift, horizontal-only pointer yaw, brightness burst on every stop swap, `data-clear` erasure behind text columns, one static frame under reduced motion. Also mounted behind the orb on `/assistant` using the same dark scene palette as home.
- **Agent-graph hero** (`components/AgentGraph.tsx`): rotating wireframe hub + seven satellites with accent packets and ping rings; reads `--scene-*` palette values and erases behind text columns.
- **Per-chapter diagrams** (`components/ChapterDiagram.tsx`): staged SVG schematics (coursework orbit, QLoRA VRAM gauge, 5-agent LangGraph fan-out, request/response lanes, ERP wave, case glyphs, availability sonar) in the restrained dot-cloud / hairline visual language of andreysol.in — theme-adaptive ink, a soft radial 18px dot lattice, gentle point-field motes, and **one periwinkle accent `#7c5cff` that reads on both black (`#040510`, 4.67:1) and white (`#eef0ff`, 3.84:1)**; accent text uses higher-contrast `#b4a2ff` (dark) / `#4438c9` (light). Built from shared CSS motion primitives; static schematics under reduced motion.
- **Scene flourishes**: top-edge swap sweep, soft accent glow wash, glowing rail knob/fill, heading sheen, transform-driven cursor ghost, accent arrow on project rows.
- **Vendored assistant runtime** (`public/aethra/`): dev3.tech's shipped HTML/CSS/JS, three.js + GSAP + site-kit, served locally with bare specifiers rewritten to relative paths. Only colors, chat width (`min(620px, 52vw)`), content/personalization, transparency for the grid behind the orb, and lifecycle/reduced-motion fixes were changed; structure, shaders, timings and interactions remain the reference's.
- **Case architecture visuals** (`components/CaseVisual.tsx`): static SVG flow schematics at the top of each case sheet, one per project, derived from the approach steps in `data.ts`; animated dashed edges use the shared `.flow` primitive (static under reduced motion).
- **Social share card** (`app/opengraph-image.tsx`): locally generated 1200×630 PNG via `next/og`, wired into `openGraph`/`twitter` metadata with `metadataBase` configurable via `NEXT_PUBLIC_SITE_URL`.
- **Fonts**: Archivo (with `wdth` axis) + JetBrains Mono via `next/font` on the portfolio; Inter vendored locally for `/assistant`.

## Color system

Palette derived from the reference assistant (`#7c5cff` violet-blue, `#38e8ff`
cyan, `#040510` deep indigo-black), applied site-wide:

| Location | Dark stops / assistant | Light stops |
| --- | --- | --- |
| Background | `#040510` (alt `#090b1c`) | `#eef0ff` (alt `#e5e9fb`) |
| Ink | `#eef0ff` | `#0b0d1f` |
| Accent | `#7c5cff` | `#4438c9` (deep blue-violet for contrast on white) |
| Glow | `rgba(124, 92, 255, 0.07)` | `rgba(68, 56, 201, 0.07)` |
| Hairlines | `rgba(150, 160, 255, 0.18)` | `rgba(11, 13, 31, 0.16)` |
| Assistant UI | `--c1: #7c5cff`, `--c2: #38e8ff`, `--bg: #040510`, `--panel: rgba(10,12,32,.62)` | — |

Single source for scene palettes: `components/themes.ts`; global tokens:
`app/globals.css`; assistant CSS tokens: `public/aethra/chat.css`; orb palettes
(models/skills) and scene uniform colors: `public/aethra/app.js`.

## UI polish & smoothness

Visual hierarchy and surface polish added on top of the reference structure:

- **Header**: `YD` gradient monogram badge, live `01 / 08` stop counter,
  header scrim for contrast, underlined nav links and a glowing cyan-dot
  **AI Assistant** pill.
- **Intro**: accent eyebrow tick, growing blue→cyan accent rule under the name,
  gradient primary CTA + ghost "Projects" jump, location/stops status pill,
  rim-lit photo with a caption bar, and haloed scroll indicators.
- **Chapters**: accent-tinted headings and ghost numerals, custom square bullet
  markers, interactive project rows (hover surface + accent tag), surfaced
  skill cards, hairline-separated detail rows, and real clickable contact links.
- **Timeline rail**: gradient fill + haloed knob driven by transform-only writes,
  active-stop tint, accent year, and a refined hover preview card.
- **Case sheet**: blue-black tinted shade, gradient top hairline, architecture
  flow schematic, circular nav buttons, tinted stack pills, numbered section
  headings, and a gradient repo CTA.
- **Atmosphere**: light-mode `.paper-wash` + `.ambient-aura` radial washes +
  `.ambient-vignette` + `.grain` texture overlay (pure CSS, no per-frame JS)
  layered behind content.
- **Stage dot curtain** (`components/DotField.tsx`): an 18–26px dot lattice with
  a radial mask, 24 breathing accent motes and a slow 18s drift; translates
  between stops with a 1.4s expo glide so the field gently reorganizes. One
  SVG pattern + one mask, no per-dot JS.
- **Editorial display type**: oversized condensed headings
  (`clamp(38px,4.5vw,64px)` intro / `clamp(28px,4.6vw,66px)` chapters),
  `text-wrap: balance`, and a subtle Archivo `wdth` 72→82 arrival.
- **Light-stop material**: a paper-blue radial wash, stronger hairlines and
  soft card elevation on interactive surfaces (`--scene-paper`, `--scene-elev`,
  `--scene-line-strong` in `components/themes.ts`).
- **Interactive diagram nodes**: CSS-only `.fig-node` hover/focus states on
  key SVG groups (brighten the node stroke, connected `.flow` edges, and speed
  up packets along the link); no JS, static under reduced motion / motion-off.
- **Progress & keyboard cue**: a continuous blue→cyan top-edge hairline
  (`scaleX` transform written in the scroll handler) plus an `↑↓ · 1–8` hint
  above the timeline rail.
- **Case sheet continuations**: radial dot-lattice backdrop and a "Next case"
  preview card at the end of each sheet that switches via the existing ←/→ flow.
- **Motion agency & contrast**: a header `Motion on/off` toggle persisted in
  `localStorage` and mirrored to `html[data-motion]`; it disables CSS
  animations/transitions, Lenis, the cursor ghost, and canvas loops (canvases
  remount in static mode). OS `prefers-reduced-motion` remains authoritative.
  `@media (prefers-contrast: more)` strengthens hairlines and muted copy.

Smoothness work:

- **Lenis** uses `autoRaf: true` (no idle 60fps loop), `lerp: 0.08`,
  `wheelMultiplier: 0.95`, `touchMultiplier: 1.25`, and a 1.35s expo `scrollTo`
  easing; scroll progress still writes transforms directly without React renders.
- **Cursor ghost** sleeps when it reaches the pointer and uses a single class
  on itself for interactive hover instead of a document-wide `body:has()` query.
- **Canvases** (`WireRoom`, `AgentGraph`) skip draws on hidden canvases/tabs and
  wake on `visibilitychange`; `WireRoom` still keeps palette/mask reads off the
  hot path. Entrance curves were softened (0.78s expo `rise`, 0.82s `letter`)
  without changing their stagger.
- **Bottom-left button & short-viewport layout**: the "Next:" link uses a
  `.next-stop` slot whose bottom offset is `calc(var(--rail-reserve) + 28px)`
  (`--rail-reserve` is the measured timeline rail height, updated by
  `ResizeObserver`; 28px matches `.rise`'s initial `translateY(28px)` so it
  never enters the rail box even at its pre-rise offset). Short viewports
  (`max-height: 760px` / `680px`) compact the chapter columns and mobile
  index rails so long copy — including the PrepInsta certifications list,
  project rows and skill chips — clears both the Next link and the index.
- **Animation behavior (restored to pre-max-FPS choreography)**: stage
  `DotField` (24 `.mote` motes + `.dot-drift` `dotDrift` loop, per-stop
  translate reorganization), SVG `<pattern id="fig-dots">` + `#fig-mask` dot
  lattice, 18 individual `circle.mote` diagram motes, 120 `.heat` cell loops
  on the heatmap figure, `wdth-settle` + `.sweep::after` `sheen` on display
  headings, per-rAF `Scramble` text writes, `0.78s` `.rise` and `0.82s`
  `letter` entrances that start immediately on mount (no scroll-idle hold),
  canvases drawing every rAF, and no `data-interacting` loop pausing during
  scroll. Overlap fixes above are the only layout delta on top of that state.

## `/assistant` details

- `app/assistant/page.tsx` — route shell, metadata, vendored stylesheets,
  `[data-stage]` with `WireRoom` + `themeVars("dark", 0)` behind the orb,
  `AETHRA_BODY`, and `AethraMount`.
- `app/assistant/aethra-body.ts` — vendored markup with top-left **Home** link
  in place of the brand (`ac-brand ac-brand-home`), personalized header/copy/
  placeholder; the reference's bottom dock (extra Home button) was removed.
- `components/AethraMount.tsx` — sole boot path: tears down any previous live
  instance on mount/unmount and loads `/aethra/app.js?_=${Date.now()}` so every
  client-side revisit evaluates a fresh module against the current DOM.
- `public/aethra/app.js` — exposes `window.__aethraTeardown()` (marks instance
  dead, stops streaming, disposes three.js scene/renderer), guards async flows,
  handles `pagehide`/`pageshow` (bfcache), and holds local replies grounded in
  `data.ts` (intro, projects, stack, experience, contact, hello); `MODELS` and
  `SKILLS` palettes are blue/violet/cyan. No backend, LLM, API or DB.
- `public/aethra/js/scene.js` — `alpha: true` WebGL renderer (grid shows through),
  visibility resume when the loop was running before hide, listener cleanup in
  `dispose()`, reduced-motion TDZ fix (`frames` declared before `resize()`).

**Revisit-freeze fix:** the reference boots its scene once with `autoStart: false`
and never resumes after tab hide; combined with client-side navigation that
re-renders the DOM without re-evaluating the ES module, revisiting `/assistant`
left a dead canvas. Both were fixed in the vendored runtime.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build & production preview

```bash
npm run build
npm run start      # serves the production build on :3000
```

`next.config.mjs` gives `next dev` its own build directory (`.next-dev`, also
gitignored) while `next build` / `next start` use `.next`, so `npm run dev` can
run alongside `npm run start` (on `:3001` when `:3000` is taken) without
overwriting production chunks.

## Deploy to Vercel

1. Push the repository to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Framework preset auto-detects **Next.js**; no environment variables needed.
4. **Deploy** — every push to the default branch redeploys automatically.

(Any other Node host works too: `npm run build` then `npm run start`.)

## Project structure

```
app/
  layout.tsx          # fonts (Archivo wdth axis) + SEO/OG/twitter metadata
  page.tsx            # owns Stage + case-overlay state
  assistant/
    page.tsx          # /assistant route + WireRoom stage + metadata
    aethra-body.ts    # vendored assistant markup (personalized, Home link)
  globals.css         # Tailwind v4 tokens, entrance keyframes, reduced-motion,
                      # smooth scrolling + font smoothing
  icon.svg            # YD favicon
  opengraph-image.tsx # generated 1200x630 social share card (next/og)
components/
  Stage.tsx           # fixed stage: Lenis engine, 120vh stops, 0.8-swap with
                      # hysteresis, remount-on-swap, hash deep links, keyboard
                      # navigation, rail progress, cursor ghost
  motion.tsx          # Rise / Reveal / Scramble animation primitives
  IntroPanel.tsx      # stop 0: eyebrow, name, headline, CTA, graph, photo
  ChapterPanel.tsx    # stops 1–7: eyebrow + ghost numeral + two columns
  IndexRail.tsx       # timeline index: continuous knob/fill, hover preview
  CaseOverlay.tsx     # case-study sheet (shade + slide, Esc/arrows to navigate)
  CaseVisual.tsx      # per-case static SVG architecture flow schematic
  WireRoom.tsx        # grid-room 3D box background (also used on /assistant)
  AgentGraph.tsx      # rotating agent-wireframe hero canvas
  ChapterDiagram.tsx  # seven staged SVG scenes
  RobotMascot.tsx     # RobotGlyph chat avatar (mascot itself no longer mounted)
  Portrait3D.tsx      # RETAINED, NOT MOUNTED: earlier WebGL point-cloud portrait
  AethraMount.tsx     # client boot/teardown for vendored /assistant runtime
  themes.ts           # dark/light palettes + A/B scene tints as CSS custom props
public/aethra/        # vendored demo (chat.css, app.js, js/, vendor/, fonts/)
data.ts               # single source of all content (edit this to update the site)
reference/            # phase-1/2 structural and animation studies of the source
```

## Editing content

Everything on the portfolio — name, headline, the 8 stops, 6 case studies,
skills, nav links — lives in **`data.ts`**. Case-study links point at real
repositories on `github.com/Yogeshwaran197` (HybridRAG Agent, TripMate AI,
Corrective RAG, MailMind, ReviewCrew, TriageGraph).

The assistant's `REPLIES`, `CHIPS`, `MODELS` and `SKILLS` are local strings in
`public/aethra/app.js`, grounded in `data.ts`. Switching to a real model later
means replacing the `reply()`/`ask()` flow in that file.

## Accessibility & motion

- `prefers-reduced-motion: reduce` is honored globally and strictly: blanket
  `animation/transition: none` in `app/globals.css`, final/visible base states,
  instant tab switches, one static frame for the grid room, agent graph and
  three.js orb (no rAF loop), complete replies with no typewriter, and
  `scroll-behavior: auto` (the global `scroll-behavior: smooth` is disabled).
- Stop changes are announced through a `role="status"` live region, and a
  "Skip to content" link focuses `<main id="main-content">`.
- Keyboard chapter navigation: ↑/↓ or PageUp/PageDown for adjacent stops,
  `1`–`8` to jump, `Home`/`End` for first/last; paused while a case sheet is
  open and ignored inside editable fields.
- The case overlay is a real `role="dialog"` with `aria-modal`, focus on open,
  Escape to close, ←/→ to switch cases; the timeline index uses `aria-current`.
  Case schematics expose `role="img"` with a descriptive `aria-label`.
- Pointer-only flourishes (cursor ghost, rail preview) activate only on fine
  pointers.

## Verification

`npm run build` passes (`/`, `/assistant`, `/opengraph-image` prerendered static). Playwright
(real Chromium, production server) verified:

- **Home**: dark background `rgb(4, 5, 16)`, `--scene-accent: #7c5cff`, light
  stop `bg #eef0ff` (chapter accent `#4438c9`), grid canvas mounted and
  animated, zero page/console errors. UI polish verified (monogram badge,
  stop counter, gradient CTA, ambient aura, 6 project rows, case sheet +
  Escape close); geometry checked at 1440×900, 1280×800/720, 1024×768,
  390×844 and 360×640 with no overlap and no horizontal overflow; diagrams
  use `#7c5cff` (`--scene-accent`) on both dark and light stops with
  theme-adaptive accent text (`#b4a2ff` / `#4438c9`). UI upgrade pass
  verified: dot curtain (24 motes, `dotDrift`), 64px intro heading with
  `"wdth" 82` and `text-wrap: balance`, top-edge progress scaling
  `0.1395 → 0.9767` across stops, `↑↓ · 1–8` rail hint, figure-node hover
  (`rect`/`flow` stroke `rgb(124, 92, 255)`, `.flow` `1.2s`, `.packet` `1.6s`),
  light-stop paper wash (`opacity: 1`) and `.ui-pill` elevation shadow
  (`rgba(68, 56, 201, 0.22) 0px 10px 26px -14px`), case-sheet dot backdrop +
  working "Next case" card (HybridRAG → TripMate AI → CRAG), motion toggle
  (`data-motion: off` kills `dotDrift`/`mote`, restores `on`), `@media
  (prefers-contrast: more)` hairlines `38%` / dim `80%`, zero errors.
- **Overlap fixes (with restored animations)**: 0 overlaps between Next
  button, rail (wrapper box, track hairline and `.rail-item` buttons),
  chapter text and PrepInsta certifications across 35 size×stop
  combinations (5 viewports × 7 chapter stops) checked repeatedly through
  the entrance rise and at rest, plus 21/21 clean in the 3-viewport audit;
  mobile same-document `hashchange` navigation across all 7 stops clean at
  390×844 and 360×640. At 360×640 `--rail-reserve` measures `152px` and
  `.next-stop` rests 28px above the rail (`y 455–468` vs rail top `488`).
- **Restored pre-max-FPS animations**: `AgentGraph` canvas changed pixels on
  100% of sampled rAF frames (18/18, 39/39); during wheel scroll 0 frames
  with `data-interacting` and 0 frames with `dotDrift` or `.mote` paused;
  DotField translate changed on chapter arrival (`translate3d(26px, -18px, 0)`).
  All 7 chapter SVGs have `#fig-dots` + `rect[mask="url(#fig-mask)"]`, 18
  `circle.mote` with distinct delays, `wdth-settle` + `sheen` on `.display-type`;
  heatmap stop has 120 `.heat` loops (`heat`, 0 `.heat-sweep`). Entrance
  `.rise` animations are `playState: running` 5/5 on the first mounted frame
  (keyboard jump `firstStart` 85ms after mount while glide runs to ~1.5s;
  wheel glide `firstStart` 744ms vs `lastScroll` 1896ms); nominal `0.55s`
  Scramble wrote DOM text on 12/13 and 13/14 rAF ticks (every frame it ran,
  no timer throttle) and settled to exact role text. Note: headless rAF
  frame rate on this Windows host fluctuates with system load (sampled
  settled-intro median ~34.7ms with all restored loops running); code
  applies no FPS cap or draw throttle.
- **Strict reduced motion (restored loops)**: `animationName: none` on
  `.dot-drift`, `.mote`, `circle.mote`, `.flow`, `.display-type`, `.sweep::after`,
  `.rise`, and letter spans; transition durations `0s`; `Scramble` renders
  final role text without animating; `.rise` opacity `1`; motion toggle
  disabled; `WireRoom` canvas pixels unchanged over 400ms; zero errors.
- **Deep links & keyboard**: `/#projects`, `/#3`, `/#contact` land on the right
  stop (y=6480 at `#projects` on 900px viewport); ↑/↓, `1`–`8`, `Home`/`End`
  and `hashchange` all update the hash and active stop; Lenis pauses while a
  case sheet is open and ←/→ switch cases instead.
- **Share card & case visuals**: `/opengraph-image` returns `image/png` at
  1200×630 and is wired into `og:image` / `twitter:image`; all 6 case sheets
  render their architecture schematic, 0 page/console errors.
- **Assistant**: `--c1: #7c5cff`, `--c2: #38e8ff`, `--bg: #040510`, top-left
  `Home` link to `/` at `[32, 29]`, `.ac-dock` removed, `WireRoom` grid behind
  the orb, personalized chips + Yogi replies (projects chip returns HybridRAG
  etc. from `data.ts`), zero errors.
- **Revisit / tab visibility**: home → `/assistant` → home → `/assistant` ×2 —
  orb canvas frame diff over 450ms confirmed on every visit (`[true, true]`).
- **Mobile (390×844)**: dock absent, Home link present, chat width 366px, no
  horizontal overflow, zero errors.
- **Reduced motion**: `html[data-motion="off"]`, dot curtain/heading/motes
  animations `none`, motion toggle disabled; assistant reply completes
  (3 messages, 2 replies, 0 caret), `scroll-behavior: auto`, zero errors.

Earlier home suites (`verify-anim.js`, `shot-intro.js`, `shot-room2.js`,
`diag-diagrams.js`, `diag-prims.js`, `case-links.js`, `shot-wide.js`) validated
the port's geometry, timings and reduced-motion behavior; `test-assistant.js`
is a stale contract from before the Yogi chip/copy personalization (it expects
unpersonalized demo chips such as "Show the refund webhook payload") and fails
on that chip lookup; `_asst.js` verifies the personalized vendored runtime.

## Unverified reference items

Observed behavior that could not be confirmed exactly during the reference
study (recreated with judgment; listed for transparency). Numbers extracted
from shipped CSS/JS or live probes live in `reference/SPEC-ANIM-DESIGN.md`.

1. **Per-chapter dark/light sequence** — the reference flips palette per stop;
   the exact sequence across all 9 of its stops was sampled, not exhaustively
   documented, so ours approximates it. The A/B tints within each polarity are
   our own addition.
2. **Hover micro-states** — exact hover treatments (index items, links, pills)
   were not measured pixel-by-pixel; ours use opacity/underline/color transitions.
3. **Intro lock duration** — the reference's intro art lock varies (~9.5s,
   releases on first wheel/touch); this build has no lock.
4. **Mobile close-button tap behavior** — full-screen sheet confirmed at
   390×844, but exact tap-target sizes and swipe-to-close were not verified.
5. **Rail hover preview card** — animation timings were extracted, but card
   content, exact position and trigger area were not captured; ours shows
   year + name above the hovered stop, desktop only.
6. **Cursor ghost & status tip** — the reference ships a pointer follower and
   an `aria-live` status element; exact size, color and tip copy were not
   captured. Ours: 10px scene-ink dot at 40% opacity plus sr-only announcements.
7. **Scroll cue placement** — copy and timings were extracted, exact position
   was not; ours sits bottom-center on desktop.
8. **Start-pill nudge keyframes** — name/duration captured (1.6s ease-in-out
   infinite) but not the keyframe values; ours nudges 2px downward and pauses
   on hover.
9. **Rail fill styling** — the `--x` scroll-progress mechanic was confirmed
   live, but the fill's color and thickness were not; ours is a 1px accent line.
10. **Programmatic multi-jump swaps** — passive scrolling pins the swap at 0.8
    of the interval; during rail-click glides the reference's intermediate flips
    landed later (0.61 / 0.31 / 0.84) and the mechanism was not identified.
11. **Intro boundary** — first down-flip measured ~0.89 of the interval (vs
    0.8 elsewhere), possibly Lenis sampling lag; ours uses 0.8 uniformly.
12. **HUD `data-ready` gate** — what sets `data-ready` in the reference was not
    identified; ours fades the header/rail 0.2s after mount.
13. **Case-study page stage wipe** — the reference's separate case pages use a
    `clip-path` stage wipe; this build opens cases as a sheet instead.
14. **Portrait arrival + letter physics / source geometry** — shader terms were
    found, but spring constants, easing and the offline 3D scan data were not;
    nothing is recreated (the hero runs the agent graph; `Portrait3D.tsx` is
    retained but unmounted).
15. **Dot-lattice tone / raised letter position** — dots were measured from
    captures (~30px pitch, ~2px dots, ~6% ink) and recreated at 6% of the
    current theme's ink; the reference's raised middle initial is not recreated.
16. **Swap-time frame pacing & palette crossfade mechanics** — not
    instrumented on the reference; ours was profiled locally (palette/mask
    reads cached behind a MutationObserver, `color` transition scoped to
    persistent chrome) and a structural hitch at panel remount is masked by the
    top-edge sweep.

### Aethra chat reference (dev3.tech/demos/motion/ai-chat-assistant)

1. **Verbatim vendoring** — the shipped `chat.html` CSS/JS/HTML and three.js +
   GSAP + site-kit are copied into `public/aethra/` (permission granted), with
   bare module specifiers rewritten to relative paths. The only intentional
   deviations are the blue palette, `min(620px, 52vw)` chat width, Yogeshwaran
   content, top-left `Home` link, removed bottom dock, transparent orb canvas
   (so the home `WireRoom` grid shows behind it), and the teardown/visibility/
   reduced-motion fixes.
2. **Palette mapping** — the assistant uses the reference's own blue/violet
   (`--c1: #7c5cff`, `--c2: #38e8ff`, `--bg: #040510`) for UI and orb; model
   and skill palettes stay within the blue/violet/cyan family instead of the
   reference's pink/orange/green accents, so the whole site reads blue.
3. **Skipped host-site pieces** — `experience({protect:true})` auth gate, dev3
   promo/demo bar, admin dashboard and `?embed` host extras were skipped; the
   page is public by design.
4. **Reduced motion & bfcache** — the reference does not honor
   `prefers-reduced-motion` and freezes its orb after tab hide/revisit; this
   build does both strictly (blanket `animation/transition: none`, static orb
   frame, complete replies, resume on show, fresh module boot per mount).
5. **Local knowledge only** — the reference's Aethra demo copy was replaced
   with local mock replies grounded in `data.ts`; there is no server, LLM, API
   or database, and no claim of live generation.
