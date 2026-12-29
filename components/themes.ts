/** Scene palettes — dark/light toggle per chapter (reference mechanic).
 *  Each theme has two background tints (SPEC-ANIM-DESIGN §B2): stops alternate
 *  A/B as they arrive, so consecutive scenes of the same polarity still shift.
 *  Blue color pass: violet/cyan identity from the assistant reference.
 *  Light stops use a deep cobalt-violet accent that reads on cool white,
 *  and both themes carry a soft accent glow that rides the stage background. */

export const THEMES = {
  dark: {
    bg: ["#040510", "#090b1c"],
    ink: "#eef0ff",
    dim: "rgba(238, 240, 255, 0.5)",
    hair: "rgba(150, 160, 255, 0.18)",
    accent: "#7c5cff",
    glow: "rgba(124, 92, 255, 0.07)",
    glow2: "rgba(56, 232, 255, 0.045)",
    card: "rgba(14, 16, 42, 0.52)",
    accentSoft: "rgba(124, 92, 255, 0.16)",
    vignette: "rgba(2, 3, 12, 0.42)",
    lineStrong: "rgba(150, 160, 255, 0.32)",
    paper: "transparent",
    elev: "0 24px 60px -28px rgba(4, 5, 16, 0.9)",
    pillBg: "#ffffff",
    pillInk: "#000000",
  },
  light: {
    bg: ["#eef0ff", "#e5e9fb"],
    ink: "#0b0d1f",
    dim: "rgba(11, 13, 31, 0.55)",
    hair: "rgba(11, 13, 31, 0.16)",
    accent: "#4438c9", // deep blue-violet — same identity, readable on white
    glow: "rgba(68, 56, 201, 0.07)",
    glow2: "rgba(56, 232, 255, 0.07)",
    card: "rgba(255, 255, 255, 0.62)",
    accentSoft: "rgba(68, 56, 201, 0.11)",
    vignette: "rgba(68, 56, 201, 0.05)",
    lineStrong: "rgba(11, 13, 31, 0.28)",
    /* Paper-blue wash + soft lift: light stops read as a material, not an
       inverted dark scene. */
    paper:
      "radial-gradient(110% 85% at 52% 28%, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.18) 48%, transparent 78%)",
    elev:
      "0 10px 26px -14px rgba(68, 56, 201, 0.22), 0 1px 0 rgba(255, 255, 255, 0.9)",
    pillBg: "#0b0d1f",
    pillInk: "#eef0ff",
  },
} as const;

export type ThemeName = keyof typeof THEMES;

/** Which tint (0/1) a stop uses: pairs of stops share a tint, then it flips. */
export function sceneTint(activeIndex: number): 0 | 1 {
  return (Math.floor(activeIndex / 2) % 2) as 0 | 1;
}

/** CSS custom properties for a theme, applied on the stage root. */
export function themeVars(name: ThemeName, tint: 0 | 1 = 0): Record<string, string> {
  const t = THEMES[name];
  return {
    "--scene-bg": t.bg[tint],
    "--scene-ink": t.ink,
    "--scene-dim": t.dim,
    "--scene-hair": t.hair,
    "--scene-accent": t.accent,
    "--scene-glow": t.glow,
    "--scene-glow2": t.glow2,
    "--scene-card": t.card,
    "--scene-accent-soft": t.accentSoft,
    "--scene-vignette": t.vignette,
    "--scene-line-strong": t.lineStrong,
    "--scene-paper": t.paper,
    "--scene-elev": t.elev,
    "--scene-pill-bg": t.pillBg,
    "--scene-pill-ink": t.pillInk,
    "--scene-dot": name === "dark" ? "rgba(238,240,255,0.06)" : "rgba(11,13,31,0.1)",
  };
}
