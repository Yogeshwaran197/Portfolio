/**
 * RobotMascot — the assistant page's hero figure (pure SVG, no images).
 *
 * Built to read as a premium hovering machine, not a cartoon:
 *   • layered steel gradients + right-side depth shade + rim strokes give
 *     the plates a 3D read; a blue visor with dark eye windows and a slow
 *     scan line carries the accent
 *   • the robot hovers over a blue underglow (no legs), arms float as
 *     detached armour segments
 *   • two dashed orbit rings (one tilted into an ellipse via a static
 *     parent transform) plus a travelling accent arc circle the figure —
 *     the dash travel is a CSS rotation on the circle itself
 *   • HTML mono chips (LLM / RAG / MCP / { }) and a 13-dot twinkle field
 *     float around it
 *
 * All loops are CSS with final-state base frames: under
 * prefers-reduced-motion the blanket rule strips them and the figure rests
 * fully assembled.
 */

const CHIPS = [
  { label: "LLM", pos: "left-[-2%] top-[15%]", dur: "6.5s", d: "0s" },
  { label: "RAG", pos: "right-[-2%] top-[8%]", dur: "7.5s", d: "1.2s" },
  { label: "MCP", pos: "left-[1%] bottom-[25%]", dur: "7s", d: "0.6s" },
  { label: "{ }", pos: "right-[1%] bottom-[21%]", dur: "8s", d: "1.8s" },
] as const;

const DOTS = [
  { x: 6, y: 8, s: 4, accent: true, dur: "4.2s", d: "0s" },
  { x: 12, y: 22, s: 3, accent: false, dur: "5.1s", d: ".8s" },
  { x: 4, y: 38, s: 3, accent: true, dur: "4.6s", d: "1.6s" },
  { x: 10, y: 56, s: 4, accent: false, dur: "5.4s", d: ".4s" },
  { x: 6, y: 74, s: 3, accent: true, dur: "4.9s", d: "2.1s" },
  { x: 14, y: 88, s: 3, accent: true, dur: "5.6s", d: "1.1s" },
  { x: 93, y: 12, s: 3, accent: true, dur: "4.4s", d: ".6s" },
  { x: 88, y: 28, s: 4, accent: false, dur: "5.2s", d: "1.9s" },
  { x: 96, y: 46, s: 3, accent: true, dur: "4.7s", d: "2.6s" },
  { x: 90, y: 64, s: 3, accent: false, dur: "5.5s", d: ".2s" },
  { x: 94, y: 80, s: 4, accent: true, dur: "4.3s", d: "1.4s" },
  { x: 50, y: 3, s: 3, accent: true, dur: "5s", d: "2.2s" },
  { x: 57, y: 95, s: 3, accent: false, dur: "4.8s", d: ".9s" },
] as const;

/** Mini robot head — chat header avatar + assistant message avatar. */
export function RobotGlyph({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <line x1="24" y1="9.5" x2="24" y2="14.5" stroke="#4a4d52" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="7" r="2.6" fill="#7c5cff" />
      <rect x="8" y="14" width="32" height="26" rx="9" fill="#26282c" stroke="rgba(255,255,255,0.14)" />
      <rect x="4.5" y="20" width="4" height="11" rx="2" fill="#1a1c1f" />
      <rect x="39.5" y="20" width="4" height="11" rx="2" fill="#1a1c1f" />
      <rect x="13" y="21.5" width="22" height="11" rx="5.5" fill="#7c5cff" />
      <rect x="16.5" y="24" width="6" height="5.5" rx="2.75" fill="#040510" opacity="0.85" />
      <rect x="25.5" y="24" width="6" height="5.5" rx="2.75" fill="#040510" opacity="0.85" />
    </svg>
  );
}

export default function RobotMascot() {
  return (
    <div className="relative mx-auto w-full max-w-[300px] md:max-w-[320px]" aria-hidden="true">
      <svg viewBox="0 0 360 420" className="block h-auto w-full" fill="none">
        <defs>
          <linearGradient id="ym-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#45484e" />
            <stop offset="45%" stopColor="#2b2d31" />
            <stop offset="100%" stopColor="#1a1c1f" />
          </linearGradient>
          <linearGradient id="ym-steel2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#33363b" />
            <stop offset="100%" stopColor="#17181b" />
          </linearGradient>
          <linearGradient id="ym-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="55%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.38)" />
          </linearGradient>
          <linearGradient id="ym-visor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e9ff7a" />
            <stop offset="52%" stopColor="#7c5cff" />
            <stop offset="100%" stopColor="#9fd400" />
          </linearGradient>
          <radialGradient id="ym-core" cx="0.42" cy="0.38" r="0.75">
            <stop offset="0%" stopColor="#f7ffda" />
            <stop offset="42%" stopColor="#7c5cff" />
            <stop offset="100%" stopColor="#7ea600" />
          </radialGradient>
          <radialGradient id="ym-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="rgba(124,92,255,0.55)" />
            <stop offset="58%" stopColor="rgba(124,92,255,0.16)" />
            <stop offset="100%" stopColor="rgba(124,92,255,0)" />
          </radialGradient>
        </defs>

        {/* — orbits (behind the robot) — */}
        <circle
          cx="180"
          cy="210"
          r="168"
          stroke="#7c5cff"
          strokeOpacity="0.24"
          strokeWidth="1"
          strokeDasharray="2 12"
          className="orbit-travel"
          style={{ animationDuration: "30s" }}
        />
        <g transform="translate(180 210) rotate(-15) scale(1 0.42)">
          <circle
            cx="0"
            cy="0"
            r="160"
            stroke="rgba(238,240,255,0.2)"
            strokeWidth="1"
            strokeDasharray="10 14"
            vectorEffect="non-scaling-stroke"
            className="orbit-travel"
            style={{ animationDuration: "20s", animationDirection: "reverse" }}
          />
        </g>
        <circle
          cx="180"
          cy="210"
          r="132"
          stroke="#7c5cff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeDasharray="70 759"
          className="orbit-travel"
          style={{ animationDuration: "16s" }}
        />

        {/* — the robot — */}
        <g className="bob" style={{ animationDuration: "5.5s" }}>
          {/* underglow + thrusters */}
          <ellipse cx="180" cy="378" rx="92" ry="16" fill="url(#ym-glow)" />

          {/* antenna */}
          <line x1="180" y1="80" x2="180" y2="58" stroke="#3a3d42" strokeWidth="3" strokeLinecap="round" />
          <circle cx="180" cy="53" r="5" fill="#7c5cff" style={{ filter: "drop-shadow(0 0 6px rgba(124,92,255,0.85))" }} />
          <circle cx="180" cy="53" r="6" fill="none" stroke="#7c5cff" strokeWidth="1.5" className="pulse-ring" />

          {/* ear pods */}
          <rect x="104" y="106" width="16" height="44" rx="8" fill="url(#ym-steel2)" />
          <rect x="240" y="106" width="16" height="44" rx="8" fill="url(#ym-steel2)" />
          <rect x="107.5" y="116" width="3" height="24" rx="1.5" fill="#7c5cff" opacity="0.7" />
          <rect x="249.5" y="116" width="3" height="24" rx="1.5" fill="#7c5cff" opacity="0.7" />

          {/* head */}
          <rect x="120" y="78" width="120" height="96" rx="28" fill="url(#ym-steel)" stroke="rgba(255,255,255,0.14)" />
          <rect x="120" y="78" width="120" height="96" rx="28" fill="url(#ym-shade)" />
          <path d="M150 87 h60" stroke="rgba(255,255,255,0.24)" strokeWidth="3" strokeLinecap="round" />
          <rect x="136" y="96" width="88" height="60" rx="18" fill="#0d0e10" />
          <rect
            x="148"
            y="112"
            width="64"
            height="28"
            rx="14"
            fill="url(#ym-visor)"
            style={{ filter: "drop-shadow(0 0 10px rgba(124,92,255,0.5))" }}
          />
          <rect x="157" y="119" width="18" height="14" rx="7" fill="#040510" opacity="0.85" />
          <rect x="185" y="119" width="18" height="14" rx="7" fill="#040510" opacity="0.85" />
          {/* scan seam — rests centred under reduced motion */}
          <rect x="178.5" y="115" width="3" height="22" rx="1.5" fill="#f6ffd9" className="vis-scan" />

          {/* neck */}
          <rect x="166" y="172" width="28" height="16" rx="7" fill="url(#ym-steel2)" />

          {/* torso */}
          <rect x="116" y="186" width="128" height="116" rx="30" fill="url(#ym-steel)" stroke="rgba(255,255,255,0.12)" />
          <rect x="116" y="186" width="128" height="116" rx="30" fill="url(#ym-shade)" />
          <rect x="140" y="204" width="80" height="58" rx="16" fill="#0e0f11" stroke="rgba(255,255,255,0.08)" />
          <circle
            cx="180"
            cy="233"
            r="17"
            fill="url(#ym-core)"
            style={{ filter: "drop-shadow(0 0 12px rgba(124,92,255,0.6))" }}
          />
          <circle cx="180" cy="233" r="17" fill="none" stroke="#7c5cff" strokeWidth="1.5" className="pulse-ring" />
          <path
            d="M156 278 h48 M156 287 h48"
            stroke="rgba(238,240,255,0.25)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* shoulders (detached — floating armour) */}
          <rect x="66" y="196" width="42" height="36" rx="16" fill="url(#ym-steel2)" stroke="rgba(255,255,255,0.1)" />
          <rect x="252" y="196" width="42" height="36" rx="16" fill="url(#ym-steel2)" stroke="rgba(255,255,255,0.1)" />

          {/* arms — left */}
          <rect x="72" y="240" width="30" height="50" rx="14" fill="url(#ym-steel)" />
          <rect x="76" y="298" width="24" height="42" rx="11" fill="url(#ym-steel2)" />
          <rect x="73" y="346" width="30" height="24" rx="10" fill="url(#ym-steel)" />
          {/* arms — right (mirrored) */}
          <rect x="258" y="240" width="30" height="50" rx="14" fill="url(#ym-steel)" />
          <rect x="260" y="298" width="24" height="42" rx="11" fill="url(#ym-steel2)" />
          <rect x="257" y="346" width="30" height="24" rx="10" fill="url(#ym-steel)" />

          {/* hover skirt + thrusters */}
          <rect x="148" y="310" width="64" height="22" rx="11" fill="url(#ym-steel2)" />
          <circle cx="164" cy="341" r="4" fill="#7c5cff" opacity="0.9" />
          <circle cx="180" cy="343" r="4.5" fill="#7c5cff" />
          <circle cx="196" cy="341" r="4" fill="#7c5cff" opacity="0.9" />
        </g>
      </svg>

      {/* floating AI chips */}
      {CHIPS.map((c) => (
        <span
          key={c.label}
          className={`bob absolute ${c.pos} inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] tracking-wider text-white/75 backdrop-blur-sm`}
          style={{ animationDuration: c.dur, animationDelay: c.d }}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7c5cff]" />
          {c.label}
        </span>
      ))}

      {/* twinkle field */}
      {DOTS.map((p, i) => (
        <span
          key={i}
          className="twinkle absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.s,
            height: p.s,
            background: p.accent ? "#7c5cff" : "rgba(238,240,255,0.7)",
            boxShadow: p.accent ? "0 0 8px rgba(124,92,255,0.8)" : "none",
            animationDuration: p.dur,
            animationDelay: p.d,
          }}
        />
      ))}
    </div>
  );
}
