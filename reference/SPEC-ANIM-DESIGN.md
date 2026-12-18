# Animation + Design Spec — Phase 2 (extracted 2026-12-18)

Companion to `SPEC.md` (phase 1). Numbers here were extracted from the reference's
shipped CSS/JS and live probes — they supersede phase-1 observations where they differ.
Implementation is our own code; only measurements are reused.

---

## A. Animation spec (reference-extracted, authoritative)

### A1. Scroll model (measured live)

- **Stop interval = 120vh** (stop i target = `i × 1.2 × innerHeight`; measured stop1 = 1080px, stop8 = 8640px at vh=900).
- **Content swap is arrival-based at 0.8 of the interval**, not midpoint:
  down-flip measured at y=1953 (pred. 1944 = 1080+0.8·1080), up-flip at y=1309 (pred. 1296 = 2160−0.8·1080).
  Formula: `active = floor((y + 0.2·S) / S)` where `S = 1.2·vh`. Intro is slightly stickier (first boundary flipped ≈0.89).
- **Programmatic nav** (rail click / Start): Lenis `scrollTo(target, {duration: 1.5, force: true})` — expo-out glide ≈1.5s (measured settle ≈1.85s incl. trailing ease).
- **Panel remounts per stop**: old content **vanishes instantly** (no fade-out); only the background color crossfades (~0.9s).
  New content animates in. This is the key mechanic that replaced our Phase-1
  opacity crossfade (implemented in Step C).
- Reduced motion: `scrollTo(..., {immediate: true})`.

### A2. Entrance choreography (panel swap)

| Element | Animation | Timing |
|---|---|---|
| Staggered rise (blocks) | `translateY(12px) → 0`, opacity 0→1 | `0.6s cubic-bezier(.2,.7,.1,1)`, delays **.28 / .36 / .44s** |
| Letter-mask reveal (headings) | per-letter `translateY(110%) → 0` inside `overflow:hidden` | `0.7s cubic-bezier(.2,.9,.25,1.12)`, **step 35ms**/letter, base delay **.4s** |
| … years (education) | same | delay **.3s** |
| … case-study title | same | delay **.22s**, step **25ms** |
| Text scramble (role/label) | charset `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>—?`, spaces preserved, mid-decode | duration **.55s**; delays: base **.3s**, role **.38s**, team **.5s**, label **.42s** |
| HUD / chrome reveal | opacity 0→1 | `0.9s`, gated on `data-ready` |

### A3. Case-study overlay (align our timings to these)

- Sheet: `transform 0.55s cubic-bezier(.2,.8,.2,1)` from `translate(102%)` (mobile `translateY(102%)`); shade `0.4s`.
- Stage wipe: `clip-path 0.95s cubic-bezier(.2,.8,.2,1)`; image `transform 1.05s cubic-bezier(.2,.9,.25,1.06) 0.14s`, `opacity 0.45s 0.14s`.
- Case-scroll children: rise `0.6s` delays **.25 / .32 / .4s** (nth-child).
- Part headings / captions: `transform 0.7s cubic-bezier(.2,.7,.1,1) 0.3s` + `opacity 0.5s 0.3s` from `translateY(16px)`, nth delays **.38 / .46s**.

### A4. Rail (timeline index)

- Stop items: opacity **0.55 → 1, 0.25s**; active name becomes **bold**.
- Knob: glides to active stop, active state `scale(1.5) 0.2s`.
- Track has a **continuous `--x` fill** tied to raw scroll progress (measured 18px at y=0 → ~190px at stop1) — fill is continuous, knob is stepped.
- **Preview card** on stop hover (desktop/fine pointer): `opacity 0.25s`, `transform 0.35s cubic-bezier(.2,.8,.2,1)` from `scale(.9) rotate(-2deg)`.

### A5. Chrome details

- Start pill: hover `translateY(2px) 0.2s`; idle **nudge `1.6s ease-in-out infinite`**.
- Scroll cue: rise `0.8s 0.6s`; wheel glyph `1.5s cubic-bezier(.5,0,.2,1) infinite`.
- Cursor **ghost** dot: lerp factor **0.16** per frame (fine pointer only).
- **Tip**: `role="status" aria-live="polite"`, `opacity 0.15s` — used for stop announcements.
- Next affordance: `Next: {place} →` button (or `Next: get in touch` on last stop).
- Gutter: `clamp(16px, 2vw, 28px)`.

### A6. Reduced motion (ours — stricter than reference)

Reference sets `animation: none; transition: none` globally under RM. We additionally:
skip scramble (final text), skip letter masks (static text), instant scroll, no cursor ghost,
no preview card transform, overlay appears without slide (opacity only).

---

## B. Design spec (Step B)

### B1. Type

- Keep **Archivo** (variable) + **JetBrains Mono**. Load Archivo with `axes: ["wdth"]` so the
  **width axis** is available: display/years use `font-stretch: 75–85%` (reference years: `font-stretch:75% w800 ls-.025em`).
- Hierarchy (refined, not copied):
  - **Display** (chapter h2): 51.84px desktop / 25.92px mobile, `w800`, `leading .9`, `ls -.01em`.
  - **Lede**: 25.92px / 17px, `w500`, `leading ~1.22`.
  - **Mono labels** (role, years, eyebrows): uppercase, `ls +0.06em`, JetBrains 11–13px.
  - **Eyebrow/numeral**: condensed (`font-stretch:75%`), `w800`, used for `01/08` chapter numerals and year stamps.
- New: **big ghost chapter numeral** (e.g. `03` at ~180px, `w800`, `font-stretch:75%`, ink at ~4–6% opacity) as scene furniture, right side.

### B2. Color & depth (keep lime, refine system)

- Base stays: bg `#0b0b0c`, ink `#ece9e3`, dim `rgba(236,233,227,.5)`, hair `rgba(236,233,227,.18)`.
- **Per-stop scene variety** (no new hues): dark stops alternate `#0b0b0c` / `#101012`; light stops `#f3f3f0` / `#edece8`.
  Background still crossfades 0.9s on swap.
- **Grain**: fixed SVG feTurbulence overlay, opacity ≈0.035, `mix-blend-mode: overlay`, pointer-events none; static under RM.
- **Hairlines**: 1px `--scene-hair` rules under eyebrows, above rail, between case parts.
- Accent rules: lime only for knob, selection, active markers, link hover underline, focus ring. Light theme keeps `#0c0c0d` accent.

### B3. Layout furniture (per stop)

- Keep two-column geometry (left x=28/400w, right x=1052/360w, y=180).
- Add **eyebrow** (mono, uppercase: `year · chapter type`) above each heading with hairline.
- Add **`Next: {place} →`** button bottom-left (desktop) / in-flow (mobile) — advances one stop.
- Intro keeps pill CTA + adds nudge + scroll cue (wheel loop).
- Rail gains: continuous fill, preview card (desktop), bold active.

### B4. Motion ↔ content mapping (every scroll = an animation tied to his resume)

| Stop | Signature entrance |
|---|---|
| Intro | HUD fade .9s, name letter-reveal, pill nudge, cue wheel, node-graph canvas |
| Education | years letter-reveal (delay .3), institutions rise .28/.36/.44 |
| LLM Fine-Tuning | role scramble (.38), skill chips rise-stagger, metric labels scramble (.42) |
| Hackathon | team line scramble (.5), bullet rise |
| Experience (Vdarts/Odoo) | heading letter-reveal, role scramble, bullets rise |
| Projects | case cards: preview-card transform on hover; overlay = wipe + image scale |
| Contact | heading letter-reveal, links rise, mail cue |

All swaps share the A2 choreography (rise → letter-mask → scramble), so the site reads as one system.

---

## C. Implementation plan

- **Step C (animations):** `Scramble` + `Reveal` (letter mask) + `Rise` (stagger) primitives;
  Stage rewrite → 120vh slots, 0.8-threshold active, remount-on-swap, Lenis 1.5s, aria-live tip;
  rail upgrade (fill/knob/preview/next), pill nudge + cue, cursor ghost, overlay timing alignment,
  full RM fallbacks.
- **Step D (design + regression):** Archivo wdth axis, ghost numeral, grain, hairlines, per-stop bg,
  eyebrows + Next button; then production-build regression (desktop/mobile/RM) + README update.
