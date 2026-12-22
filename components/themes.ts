/** Scene palettes — dark/light toggle per chapter (reference mechanic).
 *  Each theme has two background tints (SPEC-ANIM-DESIGN §B2): stops alternate
 *  A/B as they arrive, so consecutive scenes of the same polarity still shift. */

export const THEMES = {
  dark: {
    bg: ["#0b0b0c", "#101012"],
    ink: "#ece9e3",
    dim: "rgba(236, 233, 227, 0.5)",
    hair: "rgba(236, 233, 227, 0.18)",
    accent: "#c8ff00",
    pillBg: "#ffffff",
    pillInk: "#000000",
  },
  light: {
    bg: ["#f3f3f0", "#edece8"],
    ink: "#0c0c0d",
    dim: "rgba(12, 12, 13, 0.55)",
    hair: "rgba(12, 12, 13, 0.16)",
    accent: "#0c0c0d",
    pillBg: "#0c0c0d",
    pillInk: "#f3f3f0",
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
    "--scene-pill-bg": t.pillBg,
    "--scene-pill-ink": t.pillInk,
    "--scene-dot": name === "dark" ? "rgba(236,233,227,0.06)" : "rgba(12,12,13,0.06)",
  };
}
