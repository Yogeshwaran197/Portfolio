# Yogeshwaran D — Portfolio

An editorial, stop-based portfolio site: one fixed full-viewport stage with eight
120vh "stops" (intro + education + projects + contact), a numbered timeline index,
case-study sheets that slide in from the right, and a dedicated **`/assistant`**
route with a living 3D orb chat assistant.

The home page's layout and content were built as an original implementation
inspired by the structure and interaction model of andreysol.in. Its **3D grid
room background is ported from andreysol.in** — the exact room shaders,
uniforms, 5-quad room geometry and frame math, retrieved and verified with REA
with the site owner's explicit permission. The `/assistant` route is a
**verbatim vendored copy** of [dev3.tech's Aethra Living-Orb AI Chat Assistant demo](https://www.dev3.tech/demos/motion/ai-chat-assistant/chat.html),
used with the user's explicit permission, recoloured from lime to the reference
assistant's **blue/violet `#7c5cff` + cyan `#38e8ff`** palette and personalized
with Yogeshwaran D's real portfolio facts. All content is Yogeshwaran's own.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS v4** (tokens in `app/globals.css`) + **Lenis** smooth scroll
- **Motion primitives** (`components/motion.tsx`): `Rise`, `Reveal`, `Scramble` — pure CSS/rAF, no animation library
- **3D grid room background** (`components/WireRoom.tsx` + `components/room/`): Andrey's exact room from andreysol.in on **Three.js r186** (`three@0.186.0`, plain WebGL renderer without R3F), dynamically imported on Home only so Three never enters initial route bundles or `/assistant`:
  - `room/shaders.ts` — verbatim GLSL: background vertex `X` + fragment `K` (paper/ink palette swap, `paperAt` cell wipe via `uProgress`, `uPolA`/`uPolB`, `uCenter`/`uCell`) and room vertex `eS` + fragment `eA` (`uRoom`, `uLean`, `uPush`, `uDrift`, `uAlpha`, `uPixel`, `uClear` text-column erasure, `M` fade helpers).
  - `room/createRoomScene.ts` — Three scene with a `2×2` background quad (`renderOrder = -1`, opaque `alpha: false` canvas) and the exact 5-quad room geometry (`renderOrder = -0.9`). Runs Andrey's `Q`/`eP`/`H` math on every rAF tick (station `clamp(scrollY / (1.2 * innerHeight), 0, N-1)`, `u.smooth` damped at λ7, `T = min(floor(smooth), N-2)`, `uProgress = smoothstep(k, .06, .94)`, pointer lean λ4 + spin λ6 → `uDrift`, `uAlpha` intro, `data-clear` damping at λ10) and calls `renderer.render()` only when a uniform or clear-rect actually changes (the shaders have no time uniform, so settled frames are bit-identical). Pauses on case-sheet open (`paused`), `document.hidden` and context loss; releases the GL context on unmount.
  - `room/staticRoom.ts` — pure-JS projection of the settled room (`uPush=1`, pitch `0.30`, exact face shades and mouth melt, opacity-bucketed SVG paths) used for the instant pre-mount / WebGL-failure fallback on Home (theme-synced) and as the **entire** room on `/assistant` (`<WireRoom ambient={false} />` inside `#040510`, light `#eef0ff` lines — never imports Three, creates no WebGL context and starts no rAF).
  - Under OS `prefers-reduced-motion` or `html[data-motion="off"]` Home renders one settled frame at the nearest stop's polarity (`uPush=1, uAlpha=1, uLean=0, uDrift=0, uProgress=0`) and redraws only on scroll/resize/motion change — no continuous loop.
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
| Background | Home room: `#0c0c0d` (Andrey's exact dark paper, opaque WebGL canvas); `/assistant`: `#040510` (alt `#090b1c`) behind SVG lines | Home room: `#f3f3f0` (Andrey's exact light paper) |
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
  underlined nav links and a glowing cyan-dot **AI Assistant** pill. (The old
  `.header-scrim` was removed with the room port: it sat above the opaque room
  canvas and snapped mid-wipe.)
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
- **Atmosphere**: the opaque Three.js room canvas now paints Andrey's exact
  dark/paper room, face shading and mouth melt on Home, replacing the old
  `.paper-wash`, `.ambient-aura`, `.ambient-vignette` washes and the stage
  `DotField` dot curtain on Home (`components/DotField.tsx` is retained in the
  repo but no longer mounted on Home — the washes and dot curtain were hidden
  under or snapped against the opaque room canvas). The 3% `.grain` texture
  overlay (`z-[45]`) remains above everything, and `--scene-paper`,
  `--scene-elev`, `--scene-line-strong` still style cards.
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
- **Motion & contrast**: OS `prefers-reduced-motion` is respected (CSS
  animations/transitions disabled, Lenis/cursor ghost off, canvases held to a
  static frame). `@media (prefers-contrast: more)` strengthens hairlines and
  muted copy.

Smoothness work:

- **Lenis** uses `autoRaf: true` (no idle 60fps loop), `lerp: 0.08`,
  `wheelMultiplier: 0.95`, `touchMultiplier: 1.25`, and a 1.35s expo `scrollTo`
  easing; scroll progress still writes transforms directly without React renders.
- **Cursor ghost** sleeps when it reaches the pointer and uses a single class
  on itself for interactive hover instead of a document-wide `body:has()` query.
- **Canvases & room loop**: `AgentGraph` skips draws on hidden canvases/tabs and
  wakes on `visibilitychange`. Home's `WireRoom` keeps Andrey's exact math on
  every rAF tick and only issues `renderer.render()` when a uniform/clear-rect
  changes (measured Home idle ~143–144 fps, p50 ~6.9 ms). Entrance curves were
  softened (0.78s expo `rise`, 0.82s `letter`) without changing their stagger.
- **Bottom-left button & short-viewport layout**: the "Next:" link uses a
  `.next-stop` slot whose bottom offset is `calc(var(--rail-reserve) + 28px)`
  (`--rail-reserve` is the measured timeline rail height, updated by
  `ResizeObserver`; 28px matches `.rise`'s initial `translateY(28px)` so it
  never enters the rail box even at its pre-rise offset). Short viewports
  (`max-height: 760px` / `680px`) compact the chapter columns and mobile
  index rails so long copy — including the PrepInsta certifications list,
  project rows and skill chips — clears both the Next link and the index.
- **Animation behavior (restored to pre-max-FPS choreography)**: SVG
  `<pattern id="fig-dots">` + `#fig-mask` dot lattice, 18 individual
  `circle.mote` diagram motes, 120 `.heat` cell loops on the heatmap figure,
  `wdth-settle` + `.sweep::after` `sheen` on display headings, per-rAF
  `Scramble` text writes, `0.78s` `.rise` and `0.82s` `letter` entrances that
  start immediately on mount (no scroll-idle hold), and no
  `data-interacting` loop pausing during scroll. (The stage-level `DotField`
  curtain and washes were retired when Andrey's opaque room canvas replaced
  them; `--rail-reserve` and `.next-stop` clearance above are unchanged.)

## `/assistant` details

- `app/assistant/page.tsx` — route shell, metadata, vendored stylesheets +
  `modulepreload` + Inter font preload, `[data-stage]` (`#040510`) with pure-JS
  static SVG `WireRoom` (`ambient={false}`, `themeVars("dark", 0)` → light
  `#eef0ff` lines on `#040510`, zero Three/WebGL/rAF) behind the orb,
  `AETHRA_BODY`, and `AethraMount`.
- `app/assistant/aethra-body.ts` — vendored markup with top-left **Home** link
  in place of the brand (`ac-brand ac-brand-home`), personalized header/copy/
  placeholder, and pre-populated initial welcome bubble, suggestion chips,
  skill cards and model buttons so the first HTML paint is already complete;
  the reference's bottom dock (extra Home button) was removed.
- `components/aethraModule.ts` + `components/AethraMount.tsx` — sole boot path:
  loads `/aethra/app.js` once via shared `import()` (browser module map caches
  it; no `?_=Date.now()` cache-busting or re-download/re-parse on revisit).
  Home `Stage` prefetches the route + Aethra CSS/font and modulepreloads JS
  during idle, and evaluates the module early on idle or Assistant hover/focus/
  touch. Once evaluated, `AethraMount` calls `startAssistant()` synchronously
  in `useLayoutEffect` (before first paint, no `await` hop); otherwise it boots
  via `loadAethraModule()` once ready. Unmounts call `__aethraTeardown()`.
- `public/aethra/app.js` — chat UI, welcome reply, chips, skill cards and model
  buttons boot synchronously (skill/model containers are cleared before their
  loops, chat containers before chat boot, so re-entry never duplicates or wipes
  cards); WebGL boot (`initScene`) is deferred past first paint via one rAF plus a
  tracked 650ms timer (cancelled on teardown) so GL context creation never blocks
  the chat's first paint or entrance. Shaders are pre-linked asynchronously via
  `renderer.compileAsync` (`KHR_parallel_shader_compile`) before starting the loop
  to avoid a main-thread shader-link freeze. Its promise is tracked on the scene
  context so unmounting mid-compile stops rendering immediately but defers
  material/context disposal until the internal `compileAsync` poll settles
  (prevents Three's `currentProgram.isReady()` TypeError when navigating away
  during shader compilation). Tab switches queue the latest click
  during `busy` transitions instead of dropping rapid clicks, and streaming batches
  DOM commits to ~30fps. Exposes `startAssistant()` and
  `window.__aethraTeardown()` (stops streaming, disposes scene geometries/
  materials/composer/renderer and forces GL context loss, aborts view transitions,
  kills instance GSAP tweens, cancels rAFs/timers and clears body datasets), skips
  teardown on bfcache entry, and holds local replies grounded in `data.ts` (intro,
  projects, stack, experience, contact, hello); `MODELS` and `SKILLS` palettes are
  blue/violet/cyan. No backend, LLM, API or DB. `/aethra/*` responses get long
  `Cache-Control` freshness in `next.config.mjs` (`no-cache` in dev).
- `public/aethra/js/scene.js` — `alpha: true` WebGL renderer (grid shows through)
  created directly without a throwaway `webglAvailable()` probe context,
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
  WireRoom.tsx        # room wrapper: SVG fallback / ambient={false} static SVG + lazy Three mount
  room/
    shaders.ts        # Andrey's verbatim GLSL (X/K background + eS/eA room, M helpers)
    createRoomScene.ts # Three r186 room factory: exact uniforms/frame math, demand draws, dispose
    staticRoom.ts     # pure-JS settled-room SVG projection (fallback + /assistant, no Three)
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

`npm run build` passes (`/`, `/assistant`, `/opengraph-image` prerendered static;
Three r186 is isolated in a lazy Home-only async chunk). Playwright (real Chromium
on Intel UHD D3D11 WebGL2, production server) verified the **Andrey room port**:

- **Home room**: dark stop 0 background `[15, 15, 16]` (`#0c0c0d` + 3% `.grain`)
  and light stop 1 background `[242, 242, 239]` (`#f3f3f0` + grain) with grid
  lines present; `data-clear` erasure exact (`0` grid-line samples inside text
  rects, `gridLineFrac` ~0.058 outside); pointer move re-renders the lean.
  Deterministic native scroll at `station = 0.5` (`uProgress ≈ 0.5`) shows
  dark and paper regions coexisting (139k dark / 115k paper samples) and paper
  share rises monotonically (`0.009 → 0.453 → 0.992` across `0.25/0.5/0.75`).
  Home idle FPS **~143–144 fps** (`p50 6.9 ms`, matching/beating the pre-port
  `137.8 fps`), Home wheel-scroll + wipe FPS **~65 fps** (>55).
- **Room reduced motion**: settled static frame with **0 px byte diff** across
  time and across a full pointer sweep; scrolling to stop 1 settles to static
  paper polarity (`paperShare 0.994`) and then rests with **0 px diff**.
- **Room on mobile & overlays**: at 390×844 (dpr 2) canvas buffer `[780, 1688]`,
  `.next-stop` clears the timeline rail (`618 < 646.4`), 0 rail overlaps, no
  horizontal overflow; `CaseOverlay` opens (`z-50` dialog, `paused` freezes the
  room loop) and closes on Escape.
- **Room on `/assistant`**: cold direct load fetches **zero** Three room chunks
  and mounts **zero** `canvas[data-room]` WebGL contexts (only the orb's single
  `<canvas>`); renders 23 static SVG paths with `stroke: rgb(238, 240, 255)`
  (`#eef0ff`) on `rgb(4, 5, 16)` (`#040510`) — pixel-verified light lines on dark
  around the UI/orb. Click→painted chat **11–35 ms** (revisits **3–37 ms**,
  all `<80 ms`), `/aethra/app.js` fetched at most once, orb WebGL2 live
  (~58–61 fps settled when not CPU-contended), `errorCount: 0` across runs
  (including leaving mid-`compileAsync`), clean teardown back on Home (0 Aethra
  CSS/canvas/`window.__aethra` leftovers).
  Note: the 1.2 s "chat entrance FPS" window in `verify-final` samples right
  across Aethra's fixed 650 ms-delayed `initScene`/`bootScene` shader compile;
  whether those ~120–180 ms `scene.js` LoAFs fall inside the sample depends on
  Playwright round-trip timing and external host CPU load (an interleaved A/B
  with the Home room chunk blocked measured *lower* mean entrance FPS, 29.1,
  than with the room enabled, 46.0).

Older pre-port Home bullets below mention `rgb(4, 5, 16)` / `#eef0ff` Home
backgrounds, `.paper-wash`, `ambient-aura` or the stage `DotField` dot curtain —
those layers were retired on Home when Andrey's opaque room canvas replaced
them and describe the earlier backdrop, not the current Home room.

Earlier pre-port Home checks had recorded:

- **Home (pre-port backdrop)**: dark background `rgb(4, 5, 16)`, `--scene-accent: #7c5cff`, light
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
  working "Next case" card (HybridRAG → TripMate AI → CRAG), and
  `@media (prefers-contrast: more)` hairlines `38%` / dim `80%`, zero errors.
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
  final role text without animating; `.rise` opacity `1`; `WireRoom` canvas
  pixels unchanged over 400ms; zero errors.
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
- **Reduced motion**: `prefers-reduced-motion` renders a static experience
  (dot curtain/heading/motes animations `none`, no cursor ghost/Lenis); assistant reply completes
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
   frame, complete replies, resume on show, cached-module re-boot per mount).
5. **Local knowledge only** — the reference's Aethra demo copy was replaced
   with local mock replies grounded in `data.ts`; there is no server, LLM, API
   or database, and no claim of live generation.
