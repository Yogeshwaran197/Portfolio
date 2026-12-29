/**
 * Per-chapter diagrams — animated SVG point-field schematics that fill the
 * center-right slot of each stop. Visual language follows andreysol.in's
 * restrained monochrome dot/line motion: theme-adaptive ink + hairlines, a
 * soft radial dot cloud, and a single periwinkle accent that reads on both
 * black and white backgrounds. Every motion is a CSS animation from
 * globals.css, so prefers-reduced-motion renders a static schematic.
 * Content is limited to facts stated in data.ts.
 */

const HAIR = "stroke-[var(--scene-hair)]";
const DIM = "fill-[var(--scene-dim)]";
const INK = "fill-[var(--scene-ink)]";
const ACCENT_S = "stroke-[var(--scene-accent)]";
const ACCENT_F = "fill-[var(--scene-accent)]";
/* Accent text uses a higher-contrast value than the 3:1 graphic accent so
   small labels stay AA-legible on both dark and light stops. */
const ACCENT_T = "fill-[var(--diagram-accent-text)]";
const BOX = "fill-[var(--scene-bg)] stroke-[var(--scene-hair)]";
const TXT = "font-mono";

/* One periwinkle violet for diagram shapes on BOTH polarities:
   4.67:1 on #040510 and 3.84:1 on #eef0ff (WCAG non-text >= 3:1). */
const DIAGRAM_ACCENT = "#7c5cff";

type Props = { id: string; theme?: "dark" | "light" };

export default function ChapterDiagram({ id, theme = "dark" }: Props) {
  const body = (() => {
    switch (id) {
      case "education":
        return <Education />;
      case "llm-finetuning":
        return <FineTuning />;
      case "hackathon":
        return <Hackathon />;
      case "vdart":
        return <Vdart />;
      case "odoo":
        return <Odoo />;
      case "projects":
        return <Projects />;
      case "contact":
        return <Contact />;
      default:
        return null;
    }
  })();

  if (!body) return null;
  return (
    <svg
      viewBox="0 0 560 440"
      className="h-full w-full"
      style={
        {
          "--scene-accent": DIAGRAM_ACCENT,
          "--diagram-accent-text": theme === "dark" ? "#b4a2ff" : "#4438c9",
        } as React.CSSProperties
      }
      aria-hidden
    >
      <DiagramField />
      {body}
    </svg>
  );
}

/* Shared point-cloud field — a 18px dot lattice radially faded into the
   background plus a few slowly breathing accent motes. Pure SVG pattern +
   one mask, so it adds the reference's dotted depth without per-dot JS. */
const MOTES = [
  [52, 72, 1.6, 0], [118, 128, 1.2, 1.1], [186, 60, 1.8, 2.2],
  [254, 104, 1.3, 0.6], [332, 66, 1.7, 3.1], [408, 118, 1.4, 1.7],
  [486, 82, 1.9, 2.6], [74, 214, 1.5, 3.6], [146, 292, 1.7, 0.9],
  [224, 348, 1.3, 2.9], [304, 312, 1.8, 1.4], [382, 366, 1.4, 3.3],
  [462, 282, 1.6, 0.4], [512, 208, 1.3, 2.1], [96, 378, 1.5, 1.9],
  [278, 32, 1.2, 3.9], [442, 398, 1.4, 0.7], [32, 318, 1.3, 2.4],
];

function DiagramField() {
  return (
    <g aria-hidden>
      <defs>
        <pattern id="fig-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.1" fill="var(--scene-dim)" opacity="0.3" />
        </pattern>
        <radialGradient id="fig-fade">
          <stop offset="0%" stopColor="white" stopOpacity="0.95" />
          <stop offset="58%" stopColor="white" stopOpacity="0.48" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="fig-mask">
          <rect width="560" height="440" fill="url(#fig-fade)" />
        </mask>
      </defs>
      <rect width="560" height="440" fill="url(#fig-dots)" mask="url(#fig-mask)" />
      {MOTES.map(([x, y, r, delay], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          className={`${ACCENT_F} mote`}
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Education — coursework orbit + certification pings                   */
/* ------------------------------------------------------------------ */

const COURSES = [
  { label: "ML", a: 0 },
  { label: "DL", a: 60 },
  { label: "NLP", a: 120 },
  { label: "DS", a: 180 },
  { label: "STAT", a: 240 },
  { label: "DBMS", a: 300 },
];

const CERTS = [
  { label: "NLP & DL · 2024", x: 24 },
  { label: "Cloud · 2024", x: 214 },
  { label: "Data Sci · 2023", x: 394 },
];

function Education() {
  const cx = 280;
  const cy = 196;
  const r = 130;
  return (
    <g>
      {/* orbit ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        className={`fill-none ${HAIR} fig-in`}
        strokeDasharray="3 7"
        style={{ animationDelay: "0.1s" }}
      />

      {/* radar sweep — a knowledge scan rotating inside the orbit, with a
          faint trailing beam behind it (wrapped for the entrance fade so the
          spin class keeps its own animation shorthand) */}
      <g className="fig-in" style={{ animationDelay: "0.18s" }}>
        <path
          d="M280 196 L280 84 A112 112 0 0 1 366 124 Z"
          className={`${ACCENT_F} spin`}
          opacity={0.09}
          style={{ transformOrigin: "280px 196px" } as React.CSSProperties}
        />
      </g>
      <path
        d="M280 196 L280 84 A112 112 0 0 1 366 124 Z"
        className={`${ACCENT_F} spin`}
        opacity={0.05}
        style={
          { transformOrigin: "280px 196px", animationDelay: "-0.34s" } as React.CSSProperties
        }
      />

      {/* knowledge radiating from the core toward the orbit */}
      {COURSES.map((c, i) => {
        const rad = (c.a * Math.PI) / 180;
        const sx = cx + 64 * Math.cos(rad);
        const sy = cy + 64 * Math.sin(rad);
        return (
          <circle
            key={`ray${c.label}`}
            cx={sx}
            cy={sy}
            r={2.5}
            className={`${ACCENT_F} packet`}
            style={
              {
                ["--px" as string]: `${(66 * Math.cos(rad)).toFixed(1)}px`,
                ["--py" as string]: `${(66 * Math.sin(rad)).toFixed(1)}px`,
                animationDelay: `${1.3 + i * 0.34}s`,
              } as React.CSSProperties
            }
          />
        );
      })}

      {/* orbiting coursework chips */}
      <g className="fig-in" style={{ animationDelay: "0.3s" }}>
        <g className="orbit">
        {COURSES.map((c) => {
          const rad = (c.a * Math.PI) / 180;
          const x = cx + r * Math.cos(rad);
          const y = cy + r * Math.sin(rad);
          return (
            <g key={c.label} className="fig-node" transform={`translate(${x} ${y})`}>
              <g className="orbit-cc">
                <rect x={-26} y={-11} width={52} height={22} rx={4} className={BOX} />
                <text x={0} y={4} textAnchor="middle" className={`${TXT} ${DIM} text-[10px]`}>
                  {c.label}
                </text>
              </g>
            </g>
          );
        })}
        </g>
      </g>

      {/* expanding ripples off the core */}
      {[1.6, 2.9].map((d) => (
        <circle
          key={d}
          cx={cx}
          cy={cy}
          r={58}
          fill="none"
          className={`${ACCENT_S} sonar`}
          opacity={0.3}
          style={{ animationDelay: `${d}s` }}
        />
      ))}

      {/* core */}
      <g className="fig-node fig-in" style={{ animationDelay: "0.45s" }}>
        <circle cx={cx} cy={cy} r={58} className={`fill-none ${ACCENT_S} glow`} />
        <circle cx={cx} cy={cy} r={46} className={`fill-[var(--scene-bg)] ${HAIR}`} />
        <text x={cx} y={cy - 2} textAnchor="middle" className={`${TXT} ${INK} text-[11px] fig-txt`} style={{ animationDelay: "0.6s" }}>
          B.E. AI &amp; DS
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" className={`${TXT} ${ACCENT_T} text-[10px] fig-txt`} style={{ animationDelay: "0.66s" }}>
          2023–27
        </text>
      </g>

      {/* certification pings */}
      {CERTS.map((c, i) => (
        <g key={c.label} className="fig-txt" style={{ animationDelay: `${0.74 + i * 0.08}s` }}>
          <g transform={`translate(${c.x} 378)`}>
            <circle
              r={10}
              fill="none"
              className={`${ACCENT_S} pulse-ring`}
              style={{ animationDelay: `${i * 0.45}s` }}
            />
            <circle
              r={3.5}
              className={`${ACCENT_F} ping`}
              style={{ animationDelay: `${i * 0.45}s` }}
            />
            <text x={12} y={4} className={`${TXT} ${DIM} text-[10px]`}>
              {c.label}
            </text>
          </g>
        </g>
      ))}
      <text x={280} y={414} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
        PrepInsta certifications
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* LLM fine-tuning — pipeline + VRAM collapse + token stream           */
/* ------------------------------------------------------------------ */

const PIPE = [
  { t1: "DATA", t2: "style corpus", x: 16 },
  { t1: "BASE", t2: "7B model", x: 156 },
  { t1: "ADAPTER", t2: "4-bit QLoRA", x: 296 },
  { t1: "TRAINER", t2: "SFTTrainer", x: 436 },
];

const FT_CHIPS = ["QLoRA", "PEFT", "BitsAndBytes", "TRL", "Kaggle"];

function FineTuning() {
  return (
    <g>
      {/* pipeline */}
      {PIPE.map((b, i) => (
        <g key={b.t1} className="fig-node fig-in" style={{ animationDelay: `${0.5 + i * 0.09}s` }}>
          <rect x={b.x} y={54} width={110} height={46} rx={5} className={BOX} />
          {/* processing beat — the stage currently training */}
          <rect
            x={b.x}
            y={54}
            width={110}
            height={46}
            rx={5}
            className={`fill-none ${ACCENT_S} box-pulse`}
            strokeWidth={1.2}
            style={{ animationDelay: `${i * 0.5}s` }}
          />
          <text x={b.x + 55} y={74} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
            {b.t1}
          </text>
          <text x={b.x + 55} y={90} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
            {b.t2}
          </text>
          {i < PIPE.length - 1 && (
            <g className="fig-in" style={{ animationDelay: `${0.74 + i * 0.09}s` }}>
              <line
                x1={b.x + 112}
                y1={77}
                x2={b.x + 138}
                y2={77}
                className={`flow ${ACCENT_S}`}
                opacity={0.7}
              />
              <circle
                r={2.5}
                className={`${ACCENT_F} packet-x`}
                cx={b.x + 113}
                cy={77}
                style={{ ["--dx" as string]: "25px", animationDelay: `${1.25 + i * 0.7}s` } as React.CSSProperties}
              />
            </g>
          )}
        </g>
      ))}

      {/* VRAM gauge — collapses to 35% (~65% less) */}
      <text x={16} y={148} className={`${TXT} ${DIM} text-[9px]`}>
        VRAM · KAGGLE T4
      </text>
      <rect x={16} y={158} width={528} height={16} rx={8} className={`fill-none ${HAIR}`} />
      <rect
        x={16}
        y={158}
        width={528}
        height={16}
        rx={8}
        className={`${ACCENT_F} vram`}
        opacity={0.38}
      />
      {/* dotted memory grain over the bar — point-field texture, not a solid slab */}
      <rect
        x={16}
        y={158}
        width={528}
        height={16}
        rx={8}
        fill="url(#fig-dots)"
        opacity={0.85}
        className="vram"
      />
      {/* live usage scanner sweeping the gauge */}
      <line
        x1={16}
        y1={153}
        x2={16}
        y2={179}
        className={`${ACCENT_S} scan-x`}
        strokeWidth={1.2}
        opacity={0.85}
        style={{ ["--sx" as string]: "528px", animationDelay: "1.7s" } as React.CSSProperties}
      />
      <text x={16} y={196} className={`${TXT} ${DIM} text-[10px]`}>
        4-bit QLoRA on a free T4 — ~65% less VRAM
      </text>

      {/* stack chips */}
      {FT_CHIPS.map((c, i) => (
        <g key={c} className="fig-txt" style={{ animationDelay: `${0.95 + i * 0.06}s` }}>
          <g className="fig-node" transform={`translate(${16 + i * 106} 230)`}>
            <rect
              width={96}
              height={26}
              rx={4}
              className={`${BOX} blink`}
              style={{ animationDelay: `${i * 0.3}s` }}
            />
            <text x={48} y={17} textAnchor="middle" className={`${TXT} ${DIM} text-[9.5px]`}>
              {c}
            </text>
          </g>
        </g>
      ))}

      {/* train-loss sparkline — draws itself, then a rider traces it down */}
      <text
        x={16}
        y={268}
        className={`${TXT} ${DIM} text-[9px] fig-txt`}
        letterSpacing="0.12em"
        style={{ animationDelay: "1s" }}
      >
        TRAIN LOSS ↓
      </text>
      <g className="fig-in" style={{ animationDelay: "1.05s" }}>
        <path
          d="M16 276 C 130 278, 210 292, 300 298 C 390 304, 470 310, 540 313"
          fill="none"
          className={`${ACCENT_S} draw-once`}
          strokeWidth={1.5}
          style={{ ["--len" as string]: "540px" }}
        />
      </g>
      <circle
        cx={0}
        cy={0}
        r={3.5}
        className={`${ACCENT_F} runner`}
        style={
          {
            offsetPath:
              'path("M16 276 C 130 278, 210 292, 300 298 C 390 304, 470 310, 540 313")',
            ["--dur" as string]: "5s",
            animationDelay: "1.9s",
          } as React.CSSProperties
        }
      />

      {/* attention heatmap — cells ripple in a diagonal wave */}
      <g className="fig-in" style={{ animationDelay: "1.15s" }}>
        {Array.from({ length: 120 }).map((_, k) => {
          const c = k % 30;
          const r = Math.floor(k / 30);
          return (
            <rect
              key={k}
              x={16 + c * 12}
              y={386 + r * 11}
              width={9}
              height={7}
              rx={1.5}
              className={`${c % 4 === r % 4 ? ACCENT_F : DIM} heat`}
              style={{ animationDelay: `${1.5 + c * 0.035 + r * 0.22}s` }}
            />
          );
        })}
        <text x={386} y={397} className={`${TXT} ${DIM} text-[9px]`} letterSpacing="0.1em">
          ATTENTION
        </text>
        <text x={386} y={411} className={`${TXT} ${DIM} text-[8px]`}>
          heads × tokens
        </text>
      </g>

      {/* token stream → generate */}
      <line x1={16} y1={330} x2={500} y2={330} className={`${HAIR} fig-in`} style={{ animationDelay: "1.2s" }} />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect
          key={i}
          x={16}
          y={324}
          width={9}
          height={12}
          rx={2}
          className={`${ACCENT_F} packet-x`}
          style={{
            ["--dx" as string]: "470px",
            animationDelay: `${1.4 + i * 0.42}s`,
            animationDuration: "3.4s",
          } as React.CSSProperties}
        />
      ))}
      <text x={512} y={334} className={`${TXT} ${DIM} text-[9px]`}>
        OUT
      </text>
      {/* streaming caret — generation in progress */}
      <rect
        x={536}
        y={324}
        width={5}
        height={12}
        rx={1}
        className={`${ACCENT_F} caret`}
        style={{ animationDelay: "1.7s" }}
      />
      <text x={16} y={368} className={`${TXT} ${DIM} text-[9px] fig-txt`} style={{ animationDelay: "1.25s" }}>
        Qwen2.5-7B · Mistral-7B · ROUGE-evaluated style transfer
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Hackathon — 5-agent LangGraph with live-data feed                   */
/* ------------------------------------------------------------------ */

function Hackathon() {
  const hx = 240;
  const hy = 200;
  const agents = [-62, -31, 0, 31, 62].map((deg, i) => {
    const rad = (deg * Math.PI) / 180;
    return { x: hx + 152 * Math.cos(rad), y: hy + 152 * Math.sin(rad), i };
  });

  return (
    <g>
      {/* live data feed — headline marquees through a clipped window */}
      <defs>
        <clipPath id="feed-clip">
          <rect x={16} y={182} width={124} height={34} rx={5} />
        </clipPath>
      </defs>
      <g clipPath="url(#feed-clip)">
        <g
          className="ticker"
          style={
            {
              ["--tx" as string]: "122px",
              ["--dur" as string]: "9s",
              animationDelay: "1.7s",
            } as React.CSSProperties
          }
        >
          <text x={18} y={203} className={`${TXT} ${INK} text-[10px]`}>
            yfinance · news
          </text>
          <text x={140} y={203} className={`${TXT} ${INK} text-[10px]`}>
            yfinance · news
          </text>
        </g>
      </g>
      <g className="fig-node fig-in" style={{ animationDelay: "0.62s" }}>
        <rect x={16} y={182} width={124} height={34} rx={5} className={`${BOX} fig-in`} style={{ animationDelay: "0.5s" }} />
        <line x1={142} y1={199} x2={hx - 34} y2={hy} className={`flow ${ACCENT_S}`} opacity={0.7} />
      </g>
      {/* feed packet arriving at the hub */}
      <circle
        cx={142}
        cy={199}
        r={3}
        className={`${ACCENT_F} packet`}
        style={{
          ["--px" as string]: `${hx - 34 - 142}px`,
          ["--py" as string]: `${hy - 199}px`,
          animationDelay: "1.5s",
        } as React.CSSProperties}
      />

      {/* hub */}
      <g className="fig-node fig-in" style={{ animationDelay: "0.58s" }}>
        <circle cx={hx} cy={hy} r={34} className={`fill-[var(--scene-bg)] ${HAIR}`} />
        {/* thinking halo */}
        <circle cx={hx} cy={hy} r={46} className={`fill-none ${ACCENT_S} glow`} />
        {/* orchestrator scanning the field — radar clipped inside the hub */}
        <defs>
          <clipPath id="hub-clip">
            <circle cx={hx} cy={hy} r={33} />
          </clipPath>
        </defs>
        <g clipPath="url(#hub-clip)">
          <path
            d={`M${hx} ${hy} L${hx} ${hy - 33} A33 33 0 0 1 ${hx + 28.5} ${hy - 16.5} Z`}
            className={`${ACCENT_F} spin`}
            opacity={0.14}
            style={{ transformOrigin: `${hx}px ${hy}px`, animationDelay: "-2.2s" } as React.CSSProperties}
          />
        </g>
        <circle
          cx={hx}
          cy={hy}
          r={34}
          fill="none"
          className={`${ACCENT_S} pulse-ring`}
          style={{ animationDelay: "1.1s" }}
        />
        <text x={hx} y={hy + 4} textAnchor="middle" className={`${TXT} ${INK} text-[10px] fig-txt`} style={{ animationDelay: "0.74s" }}>
          LangGraph
        </text>
      </g>

      {/* 5 agents */}
      {agents.map((a) => (
        <g key={a.i} className="fig-node fig-in" style={{ animationDelay: `${0.7 + a.i * 0.07}s` }}>
          <line
            x1={hx}
            y1={hy}
            x2={a.x}
            y2={a.y}
            className={`flow ${HAIR}`}
            style={{ animationDelay: `${a.i * 0.2}s` }}
          />
          {/* task packet dispatched to each agent */}
          <circle
            cx={hx}
            cy={hy}
            r={3}
            className={`${ACCENT_F} packet`}
            style={{
              ["--px" as string]: `${(a.x - hx).toFixed(1)}px`,
              ["--py" as string]: `${(a.y - hy).toFixed(1)}px`,
              animationDelay: `${1.45 + a.i * 0.5}s`,
            } as React.CSSProperties}
          />
          <circle
            cx={a.x}
            cy={a.y}
            r={15}
            className={`fill-[var(--scene-bg)] ${HAIR}`}
          />
          {/* thinking ring cycling around each agent */}
          <circle
            cx={a.x}
            cy={a.y}
            r={15}
            fill="none"
            className={`${ACCENT_S} pulse-ring`}
            style={{ animationDelay: `${1.7 + a.i * 0.45}s` }}
          />
          <text
            x={a.x}
            y={a.y + 4}
            textAnchor="middle"
            className={`${TXT} ${ACCENT_T} text-[9px] ping`}
            style={{ animationDelay: `${1.3 + a.i * 0.32}s` }}
          >
            A{a.i + 1}
          </text>
        </g>
      ))}

      {/* convergence → demo */}
      {agents.map((a) => (
        <g key={`c${a.i}`} className="fig-node fig-in" style={{ animationDelay: `${0.95 + a.i * 0.06}s` }}>
          <line
            x1={a.x}
            y1={a.y}
            x2={474}
            y2={198}
            className={`flow ${HAIR}`}
            style={{ animationDelay: `${a.i * 0.14}s` }}
          />
          {/* result packet merging into the demo */}
          <circle
            cx={a.x}
            cy={a.y}
            r={2.5}
            className={`${ACCENT_F} packet`}
            style={{
              ["--px" as string]: `${(474 - a.x).toFixed(1)}px`,
              ["--py" as string]: `${(198 - a.y).toFixed(1)}px`,
              animationDelay: `${a.i * 0.36 + 1.6}s`,
            } as React.CSSProperties}
          />
        </g>
      ))}
      <g className="fig-node fig-in" style={{ animationDelay: "1.1s" }}>
        <rect x={474} y={180} width={72} height={36} rx={5} className={BOX} />
        <rect
          x={474}
          y={180}
          width={72}
          height={36}
          rx={5}
          className={`fill-none ${ACCENT_S} box-pulse`}
          strokeWidth={1.2}
          style={{ animationDelay: "1.8s" }}
        />
        {/* demo readiness meter */}
        <rect x={480} y={208} width={60} height={3} rx={1.5} className={HAIR} opacity={0.5} />
        <rect
          x={480}
          y={208}
          width={60}
          height={3}
          rx={1.5}
          className={`${ACCENT_F} meter`}
          style={{ animationDelay: "2.1s" }}
        />
        <text x={510} y={202} textAnchor="middle" className={`${TXT} ${ACCENT_T} text-[10px] fig-txt`} style={{ animationDelay: "1.2s" }}>
          24h demo
        </text>
      </g>

      <text x={16} y={404} className={`${TXT} ${DIM} text-[10px] fig-txt`} style={{ animationDelay: "1.3s" }}>
        5-agent investment advisory · backend AI architecture lead
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* VDart — request/response lanes + agile loop                         */
/* ------------------------------------------------------------------ */

function Vdart() {
  const boxes = [
    { x: 16, t1: "CLIENT", t2: "JS frameworks" },
    { x: 216, t1: "API", t2: "REST layer" },
    { x: 416, t1: "PROD", t2: "deployments" },
  ];
  const lanes: { x1: number; dx: number; delay: number; accent: boolean }[] = [
    { x1: 158, dx: 54, delay: 0, accent: true },
    { x1: 158, dx: -54, delay: 1.3, accent: false },
    { x1: 358, dx: 54, delay: 0.5, accent: true },
    { x1: 358, dx: -54, delay: 1.8, accent: false },
  ];

  return (
    <g>
      {boxes.map((b, bi) => (
        <g key={b.t1} className="fig-node fig-in" style={{ animationDelay: `${0.5 + bi * 0.09}s` }}>
          <rect x={b.x} y={70} width={128} height={52} rx={5} className={BOX} />
          {/* hop processing beat */}
          <rect
            x={b.x}
            y={70}
            width={128}
            height={52}
            rx={5}
            className={`fill-none ${ACCENT_S} box-pulse`}
            strokeWidth={1.2}
            style={{ animationDelay: `${bi * 0.6}s` }}
          />
          {/* interior scanner sweeping the hop */}
          <line
            x1={b.x + 8}
            y1={74}
            x2={b.x + 120}
            y2={74}
            className={`${ACCENT_S} scan-y`}
            strokeWidth={1}
            opacity={0.55}
            style={{
              ["--sy" as string]: "44px",
              animationDelay: `${1.45 + bi * 0.5}s`,
            } as React.CSSProperties}
          />
          <text x={b.x + 64} y={92} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
            {b.t1}
          </text>
          <text x={b.x + 64} y={110} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
            {b.t2}
          </text>
        </g>
      ))}

      {/* request (accent, rightward) / response (dim, leftward) - comet trails */}
      {lanes.map((l, i) => (
        <g key={i} className="fig-node fig-in" style={{ animationDelay: `${0.75 + i * 0.07}s` }}>
          <line
            x1={l.x1}
            y1={l.accent ? 86 : 108}
            x2={l.x1 + l.dx}
            y2={l.accent ? 86 : 108}
            className={l.accent ? `flow ${ACCENT_S}` : `flow ${HAIR}`}
            opacity={l.accent ? 0.7 : 1}
          />
          {[
            { r: 3, o: 1, d: 0 },
            { r: 2, o: 0.55, d: 0.17 },
            { r: 1.4, o: 0.3, d: 0.34 },
          ].map((t) => (
            <circle
              key={t.d}
              r={t.r}
              cx={l.dx > 0 ? l.x1 : l.x1 + l.dx}
              cy={l.accent ? 86 : 108}
              opacity={t.o}
              className={l.accent ? `${ACCENT_F} packet-x` : `${DIM} fill-[var(--scene-dim)] packet-x`}
              style={{
                ["--dx" as string]: `${l.dx}px`,
                animationDelay: `${1.45 + l.delay + t.d}s`,
              } as React.CSSProperties}
            />
          ))}
        </g>
      ))}

      {/* agile / code review / deploy loop */}
      {[
        { x: 44, label: "agile ceremonies" },
        { x: 224, label: "code reviews" },
        { x: 404, label: "deploys" },
      ].map((s, si) => (
        <g key={s.label} className="fig-node fig-in" style={{ animationDelay: `${0.85 + si * 0.09}s` }}>
          <g transform={`translate(${s.x} 268)`}>
            <rect width={116} height={38} rx={5} className={BOX} />
            <rect
              width={116}
              height={38}
              rx={5}
              className={`fill-none ${ACCENT_S} box-pulse`}
              strokeWidth={1.2}
              style={{ animationDelay: `${si * 0.7}s` }}
            />
            {/* per-step progress meter */}
            <rect x={10} y={30} width={96} height={3} rx={1.5} className={HAIR} opacity={0.5} />
            <rect
              x={10}
              y={30}
              width={96}
              height={3}
              rx={1.5}
              className={`${ACCENT_F} meter`}
              style={{ animationDelay: `${1.7 + si * 0.55}s` }}
            />
            <text x={58} y={24} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
              {s.label}
            </text>
          </g>
        </g>
      ))}
      <g className="fig-in" style={{ animationDelay: "1.05s" }}>
        <line x1={162} y1={287} x2={222} y2={287} className={`flow ${ACCENT_S}`} opacity={0.7} />
        <line x1={342} y1={287} x2={402} y2={287} className={`flow ${ACCENT_S}`} opacity={0.7} />
      </g>
      {/* return path — active return in accent + a runner lapping the sprint */}
      <g className="fig-in" style={{ animationDelay: "1.15s" }}>
        <polyline
          points="462,308 462,346 102,346 102,308"
          className={`flow ${HAIR}`}
          fill="none"
          strokeDasharray="6 8"
        />
        <polyline
          points="462,308 462,346 102,346 102,308"
          className={`flow ${ACCENT_S}`}
          fill="none"
          opacity={0.35}
          strokeDasharray="6 8"
        />
      </g>
      <circle
        cx={0}
        cy={0}
        r={3.5}
        className={`${ACCENT_F} runner`}
        style={
          {
            offsetPath: 'path("M462 308 L462 346 L102 346 L102 308")',
            ["--dur" as string]: "6.5s",
            animationDelay: "2s",
          } as React.CSSProperties
        }
      />
      <text x={282} y={372} textAnchor="middle" className={`${TXT} ${DIM} text-[9px] fig-txt`} style={{ animationDelay: "1.35s" }}>
        sprint loop
      </text>

      <text x={16} y={414} className={`${TXT} ${DIM} text-[10px] fig-txt`} style={{ animationDelay: "1.45s" }}>
        Full Stack Developer Intern · VDart, Chennai
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Odoo × SNS — module grid wave + build loop                          */
/* ------------------------------------------------------------------ */

function Odoo() {
  const steps = [
    { x: 40, label: "design" },
    { x: 230, label: "build" },
    { x: 420, label: "deliver" },
  ];
  return (
    <g>
      {/* module grid lighting up in a radial wave from the centre */}
      {Array.from({ length: 20 }).map((_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const dist = Math.hypot(col - 2, row - 1.5);
        const accent = (col + row * 2) % 5 === 1;
        return (
          <g key={i} className="fig-node fig-in" style={{ animationDelay: `${0.45 + dist * 0.12}s` }}>
            <rect
              x={160 + col * 60}
              y={44 + row * 52}
              width={40}
              height={34}
              rx={4}
              className={accent ? `${ACCENT_F} blink` : `fill-[var(--scene-ink)] blink`}
              style={{ animationDelay: `${1.35 + dist * 0.16}s` }}
            />
          </g>
        );
      })}
      {/* deploy scanner sweeping down the grid */}
      <line
        x1={152}
        y1={44}
        x2={448}
        y2={44}
        className={`${ACCENT_S} scan-y`}
        strokeWidth={1.2}
        opacity={0.85}
        style={{ ["--sy" as string]: "190px", animationDelay: "1.55s" } as React.CSSProperties}
      />

      {/* build loop */}
      {steps.map((s, si) => (
        <g key={s.label} className="fig-node fig-in" style={{ animationDelay: `${0.75 + si * 0.09}s` }}>
          <g transform={`translate(${s.x} 300)`}>
            <rect width={100} height={40} rx={5} className={BOX} />
            <rect
              width={100}
              height={40}
              rx={5}
              className={`fill-none ${ACCENT_S} box-pulse`}
              strokeWidth={1.2}
              style={{ animationDelay: `${si * 0.7}s` }}
            />
            {/* per-step ship meter */}
            <rect x={8} y={31} width={84} height={3} rx={1.5} className={HAIR} opacity={0.5} />
            <rect
              x={8}
              y={31}
              width={84}
              height={3}
              rx={1.5}
              className={`${ACCENT_F} meter`}
              style={{ animationDelay: `${1.75 + si * 0.55}s` }}
            />
            <text x={50} y={24} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
              {s.label}
            </text>
          </g>
        </g>
      ))}
      <g className="fig-in" style={{ animationDelay: "1s" }}>
        <line x1={142} y1={320} x2={228} y2={320} className={`flow ${ACCENT_S}`} opacity={0.7} />
        <line x1={332} y1={320} x2={418} y2={320} className={`flow ${ACCENT_S}`} opacity={0.7} />
        <polyline
          points="470,342 470,378 90,378 90,342"
          className={`flow ${HAIR}`}
          fill="none"
          strokeDasharray="6 8"
        />
        <polyline
          points="470,342 470,378 90,378 90,342"
          className={`flow ${ACCENT_S}`}
          fill="none"
          opacity={0.35}
          strokeDasharray="6 8"
        />
      </g>
      <circle
        cx={0}
        cy={0}
        r={3.5}
        className={`${ACCENT_F} runner`}
        style={
          {
            offsetPath: 'path("M470 342 L470 378 L90 378 L90 342")',
            ["--dur" as string]: "7s",
            animationDelay: "2.1s",
          } as React.CSSProperties
        }
      />
      <text x={280} y={404} textAnchor="middle" className={`${TXT} ${DIM} text-[9px] fig-txt`} style={{ animationDelay: "1.4s" }}>
        ERP workflow · prototype within the timeline
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Projects — three case glyphs                                        */
/* ------------------------------------------------------------------ */

function Projects() {
  const cards = [
    { x: 14, title: "HybridRAG", sub1: "grader loop · retry", sub2: "hybrid + rerank" },
    { x: 196, title: "TripMate AI", sub1: "supervisor · 5 agents", sub2: "MCP live data" },
    { x: 378, title: "CRAG", sub1: "grade → fallback", sub2: "grounded answers" },
  ];
  return (
    <g>
      {cards.map((c, ci) => (
        <g key={c.title} className="fig-node fig-in" style={{ animationDelay: `${0.45 + ci * 0.12}s` }}>
          <rect x={c.x} y={40} width={168} height={300} rx={8} className={`fill-none ${HAIR}`} />
          {/* light bar crossing the case on the loop */}
          <defs>
            <clipPath id={`case-clip-${ci}`}>
              <rect x={c.x} y={40} width={168} height={300} rx={8} />
            </clipPath>
          </defs>
          <g clipPath={`url(#case-clip-${ci})`}>
            <rect
              x={c.x - 60}
              y={40}
              width={44}
              height={300}
              fill="var(--scene-ink)"
              opacity={0.055}
              className="sheen"
              style={{ animationDelay: `${1.7 + ci * 0.9}s` }}
            />
          </g>

          {ci === 0 && (
            <g>
              {/* grader loop */}
              <g className="fig-in" style={{ animationDelay: "0.7s" }}>
                <circle
                  cx={c.x + 84}
                  cy={140}
                  r={40}
                  className={`fill-none ${HAIR} flow`}
                />
              </g>
              {/* evaluation halo */}
              <g className="fig-in" style={{ animationDelay: "0.85s" }}>
                <circle
                  cx={c.x + 84}
                  cy={140}
                  r={54}
                  className={`fill-none ${ACCENT_S} glow`}
                />
              </g>
              <g className="fig-in" style={{ animationDelay: "0.95s" }}>
                <g
                  className="orbit"
                  style={{ transformOrigin: `${c.x + 84}px 140px`, animationDuration: "12s" }}
                >
                  <circle cx={c.x + 84} cy={100} r={4} className={ACCENT_F} />
                </g>
              </g>
              <text
                x={c.x + 84}
                y={144}
                textAnchor="middle"
                className={`${TXT} ${ACCENT_T} text-[9px] fig-txt`}
                style={{ animationDelay: "1s" }}
              >
                grade
              </text>
              <text
                x={c.x + 84}
                y={158}
                textAnchor="middle"
                className={`${TXT} ${DIM} text-[8px] fig-txt`}
                style={{ animationDelay: "1.06s" }}
              >
                rewrite · web
              </text>

              {/* rerank — candidate hits trade slots while the grader rewrites */}
              <text
                x={c.x + 30}
                y={201}
                className={`${TXT} ${DIM} text-[7px]`}
                letterSpacing="0.1em"
              >
                RERANK
              </text>
              {[
                { y: 208, ry: "18px", accent: true, o: 0.95 },
                { y: 226, ry: "-18px", accent: false, o: 0.7 },
                { y: 244, ry: "0px", accent: false, o: 0.45 },
              ].map((b, bi) => (
                <g key={bi} className="fig-in" style={{ animationDelay: `${1.15 + bi * 0.08}s` }}>
                  <rect
                    x={c.x + 30}
                    y={b.y}
                    width={104}
                    height={8}
                    rx={2}
                    fill={b.accent ? "var(--scene-accent)" : "var(--scene-dim)"}
                    opacity={b.o}
                    className="rerank"
                    style={{ ["--ry" as string]: b.ry, animationDelay: `${bi * 0.12}s` }}
                  />
                </g>
              ))}
            </g>
          )}

          {ci === 1 && (
            <g>
              {/* supervisor + 5 spokes */}
              {[-90, -18, 54, 126, 198].map((deg, i) => {
                const rad = (deg * Math.PI) / 180;
                const x = c.x + 84 + 46 * Math.cos(rad);
                const y = 140 + 46 * Math.sin(rad);
                return (
                  <g key={i} className="fig-node fig-in" style={{ animationDelay: `${0.75 + i * 0.07}s` }}>
                    <line
                      x1={c.x + 84}
                      y1={140}
                      x2={x}
                      y2={y}
                      className={`flow ${HAIR}`}
                      style={{ animationDelay: `${i * 0.18}s` }}
                    />
                    {/* MCP call in flight */}
                    <circle
                      cx={c.x + 84}
                      cy={140}
                      r={2.5}
                      className={`${ACCENT_F} packet`}
                      style={{
                        ["--px" as string]: `${(x - (c.x + 84)).toFixed(1)}px`,
                        ["--py" as string]: `${(y - 140).toFixed(1)}px`,
                        animationDelay: `${1.5 + i * 0.55}s`,
                      } as React.CSSProperties}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={7}
                      className={`fill-[var(--scene-bg)] ${HAIR}`}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={2.5}
                      className={`${ACCENT_F} ping`}
                      style={{ animationDelay: `${1.4 + i * 0.3}s` }}
                    />
                  </g>
                );
              })}
              <circle cx={c.x + 84} cy={140} r={12} className={`fill-[var(--scene-bg)] ${ACCENT_S} fig-in`} style={{ animationDelay: "0.95s" }} />
              {/* tool-call heartbeat + rotating MCP token ring */}
              <g className="fig-in" style={{ animationDelay: "1.05s" }}>
                <circle
                  cx={c.x + 84}
                  cy={140}
                  r={20}
                  fill="none"
                  className={`${ACCENT_S} spin`}
                  strokeDasharray="4 6"
                  opacity={0.55}
                  style={{ transformOrigin: `${c.x + 84}px 140px`, animationDuration: "9s" } as React.CSSProperties}
                />
              </g>
              {[1.6, 2.7].map((d) => (
                <circle
                  key={d}
                  cx={c.x + 84}
                  cy={140}
                  r={12}
                  fill="none"
                  className={`${ACCENT_S} pulse-ring`}
                  style={{ animationDelay: `${d}s` }}
                />
              ))}
            </g>
          )}

          {ci === 2 && (
            <g>
              {/* grade → fallback → refine chain */}
              {[
                { y: 100, label: "grade" },
                { y: 148, label: "fallback" },
                { y: 196, label: "refine" },
              ].map((n, i) => (
                <g key={n.label} className="fig-in" style={{ animationDelay: `${0.9 + i * 0.12}s` }}>
                  <circle
                    cx={c.x + 70}
                    cy={n.y}
                    r={14}
                    className={`fill-[var(--scene-bg)] ${HAIR}`}
                  />
                  <text
                    x={c.x + 70}
                    y={n.y + 3}
                    textAnchor="middle"
                    className={`${TXT} ${DIM} text-[7.5px]`}
                  >
                    {n.label}
                  </text>
                  {i < 2 && (
                    <>
                      <line
                        x1={c.x + 70}
                        y1={n.y + 15}
                        x2={c.x + 70}
                        y2={n.y + 33}
                        className={`flow ${ACCENT_S}`}
                        opacity={0.7}
                      />
                      {/* verdict travelling down the chain */}
                      <circle
                        cx={c.x + 70}
                        cy={n.y + 15}
                        r={2.5}
                        className={`${ACCENT_F} packet`}
                        style={{
                          ["--py" as string]: `${n.y + 33 - (n.y + 15)}px`,
                          animationDelay: `${1.55 + i * 0.8}s`,
                        } as React.CSSProperties}
                      />
                    </>
                  )}
                </g>
              ))}
              <g className="fig-in" style={{ animationDelay: "1.3s" }}>
                <line
                  x1={c.x + 86}
                  y1={100}
                  x2={c.x + 124}
                  y2={100}
                  className={`flow ${HAIR}`}
                  strokeDasharray="4 5"
                />
                <circle cx={c.x + 132} cy={100} r={7} className={`fill-[var(--scene-bg)] ${HAIR}`} />
                <text
                  x={c.x + 132}
                  y={103}
                  textAnchor="middle"
                  className={`${TXT} ${DIM} text-[7px]`}
                >
                  web
                </text>
              </g>

              {/* confidence gate — the needle decides grade vs fallback */}
              <g className="fig-in" style={{ animationDelay: "1.4s" }}>
                <path
                  d={`M${c.x + 84} 206 A 26 26 0 0 1 ${c.x + 136} 206`}
                  fill="none"
                  className={HAIR}
                  strokeWidth={1.5}
                />
                <line
                  x1={c.x + 110}
                  y1={206}
                  x2={c.x + 110}
                  y2={184}
                  stroke="var(--scene-accent)"
                  strokeWidth={1.5}
                  className="needle"
                  style={{ transformOrigin: `${c.x + 110}px 206px` } as React.CSSProperties}
                />
                <circle cx={c.x + 110} cy={206} r={2.5} className={ACCENT_F} />
                <text
                  x={c.x + 110}
                  y={222}
                  textAnchor="middle"
                  className={`${TXT} ${DIM} text-[7px]`}
                >
                  grade gate
                </text>
              </g>
            </g>
          )}

          <text
            x={c.x + 84}
            y={272}
            textAnchor="middle"
            className={`${TXT} ${INK} text-[12px] font-bold fig-txt`}
            style={{ animationDelay: "1.3s" }}
          >
            {c.title}
          </text>
          <text
            x={c.x + 84}
            y={296}
            textAnchor="middle"
            className={`${TXT} ${DIM} text-[9.5px] fig-txt`}
            style={{ animationDelay: "1.36s" }}
          >
            {c.sub1}
          </text>
          <text
            x={c.x + 84}
            y={314}
            textAnchor="middle"
            className={`${TXT} ${DIM} text-[9.5px] fig-txt`}
            style={{ animationDelay: "1.42s" }}
          >
            {c.sub2}
          </text>
        </g>
      ))}
      <text x={280} y={384} textAnchor="middle" className={`${TXT} ${DIM} text-[10px] fig-txt`} style={{ animationDelay: "1.55s" }}>
        six repos · open a case from the index
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Contact — availability sonar + link satellites                      */
/* ------------------------------------------------------------------ */

function Contact() {
  const sats = [
    { x: 30, y: 52, label: "Email" },
    { x: 420, y: 52, label: "LinkedIn" },
    { x: 30, y: 300, label: "Phone" },
    { x: 420, y: 300, label: "GitHub" },
  ];
  const cx = 280;
  const cy = 186;
  return (
    <g>
      {/* opportunity radar — twin beams sweeping the field */}
      <defs>
        <clipPath id="contact-clip">
          <circle cx={cx} cy={cy} r={104} />
        </clipPath>
      </defs>
      <g clipPath="url(#contact-clip)">
        <path
          d={`M${cx} ${cy} L${cx} ${cy - 104} A104 104 0 0 1 ${cx + 90} ${cy - 52} Z`}
          className={`${ACCENT_F} spin`}
          opacity={0.07}
          style={{ transformOrigin: `${cx}px ${cy}px` } as React.CSSProperties}
        />
        <path
          d={`M${cx} ${cy} L${cx} ${cy - 104} A104 104 0 0 1 ${cx + 90} ${cy - 52} Z`}
          className={`${ACCENT_F} spin`}
          opacity={0.04}
          style={
            { transformOrigin: `${cx}px ${cy}px`, animationDelay: "-0.34s" } as React.CSSProperties
          }
        />
      </g>

      {/* sonar rings */}
      {[0, 0.93, 1.86].map((d) => (
        <circle
          key={d}
          cx={cx}
          cy={cy}
          r={74}
          className={`fill-none ${ACCENT_S} sonar`}
          style={{ animationDelay: `${1.3 + d}s` }}
          opacity={0.3}
        />
      ))}

      {/* satellites + feeds */}
      {sats.map((s, i) => {
        const sx = s.x + 55;
        const sy = s.y + 15;
        return (
          <g key={s.label} className="fig-node fig-in" style={{ animationDelay: `${0.55 + i * 0.1}s` }}>
            <line
              x1={sx}
              y1={sy}
              x2={cx}
              y2={cy}
              className={`flow ${HAIR}`}
              style={{ animationDelay: `${i * 0.3}s` }}
            />
            {/* message flying in to the core */}
            <circle
              cx={sx}
              cy={sy}
              r={3}
              className={`${ACCENT_F} packet`}
              style={{
                ["--px" as string]: `${cx - sx}px`,
                ["--py" as string]: `${cy - sy}px`,
                animationDelay: `${1.55 + i * 0.65}s`,
              } as React.CSSProperties}
            />
            <rect x={s.x} y={s.y} width={110} height={30} rx={5} className={BOX} />
            <text
              x={s.x + 55}
              y={s.y + 19}
              textAnchor="middle"
              className={`${TXT} ${INK} text-[10px]`}
            >
              {s.label}
            </text>
            <circle
              cx={s.x + 8}
              cy={s.y + 8}
              r={2.5}
              className={`${ACCENT_F} ping`}
              style={{ animationDelay: `${1.45 + i * 0.4}s` }}
            />
          </g>
        );
      })}

      {/* core */}
      <g className="fig-in" style={{ animationDelay: "0.85s" }}>
        <circle cx={cx} cy={cy} r={56} className={`fill-none ${ACCENT_S} glow`} />
      </g>
      <circle cx={cx} cy={cy} r={44} className={`fill-[var(--scene-bg)] ${ACCENT_S} fig-in`} style={{ animationDelay: "0.75s" }} />
      {/* heartbeat from within the status core */}
      {[1.7, 2.8].map((d) => (
        <circle
          key={d}
          cx={cx}
          cy={cy}
          r={44}
          fill="none"
          className={`${ACCENT_S} pulse-ring`}
          style={{ animationDelay: `${d}s` }}
          opacity={0.7}
        />
      ))}
      <text x={cx} y={cy - 2} textAnchor="middle" className={`${TXT} ${ACCENT_T} text-[13px] font-bold fig-txt`} style={{ animationDelay: "0.95s" }}>
        OPEN
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" className={`${TXT} ${DIM} text-[9px] fig-txt`} style={{ animationDelay: "1s" }}>
        2027
      </text>

      <text x={280} y={396} textAnchor="middle" className={`${TXT} ${DIM} text-[10px] fig-txt`} style={{ animationDelay: "1.5s" }}>
        Coimbatore, India · internships (PPO) &amp; 2027 full-time
      </text>
      <text x={280} y={418} textAnchor="middle" className={`${TXT} ${DIM} text-[9px] fig-txt`} style={{ animationDelay: "1.58s" }}>
        d.yogeshwaran62@gmail.com
      </text>
    </g>
  );
}
