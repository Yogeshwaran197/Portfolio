/**
 * Per-chapter diagrams — animated SVG scenes that fill the center-right slot
 * of each stop (Step E). Every motion is a CSS animation from globals.css,
 * so prefers-reduced-motion (animation: none) renders a static schematic.
 * Content is limited to facts stated in data.ts.
 */

const HAIR = "stroke-[var(--scene-hair)]";
const DIM = "fill-[var(--scene-dim)]";
const INK = "fill-[var(--scene-ink)]";
const ACCENT_S = "stroke-[var(--scene-accent)]";
const ACCENT_F = "fill-[var(--scene-accent)]";
const BOX = "fill-[var(--scene-bg)] stroke-[var(--scene-hair)]";
const TXT = "font-mono";

type Props = { id: string };

export default function ChapterDiagram({ id }: Props) {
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
    <svg viewBox="0 0 560 440" className="h-full w-full" aria-hidden>
      {body}
    </svg>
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
      <circle cx={cx} cy={cy} r={r} className={`fill-none ${HAIR}`} strokeDasharray="3 7" />

      {/* orbiting coursework chips */}
      <g className="orbit">
        {COURSES.map((c) => {
          const rad = (c.a * Math.PI) / 180;
          const x = cx + r * Math.cos(rad);
          const y = cy + r * Math.sin(rad);
          return (
            <g key={c.label} transform={`translate(${x} ${y})`}>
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

      {/* core */}
      <circle cx={cx} cy={cy} r={46} className={`fill-[var(--scene-bg)] ${HAIR}`} />
      <text x={cx} y={cy - 2} textAnchor="middle" className={`${TXT} ${INK} text-[11px]`}>
        B.E. AI &amp; DS
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" className={`${TXT} ${ACCENT_F} text-[10px]`}>
        2023–27
      </text>

      {/* certification pings */}
      {CERTS.map((c, i) => (
        <g key={c.label} transform={`translate(${c.x} 378)`}>
          <circle
            r={3.5}
            className={`${ACCENT_F} ping`}
            style={{ animationDelay: `${i * 0.45}s` }}
          />
          <text x={12} y={4} className={`${TXT} ${DIM} text-[10px]`}>
            {c.label}
          </text>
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
        <g key={b.t1}>
          <rect x={b.x} y={54} width={110} height={46} rx={5} className={BOX} />
          <text x={b.x + 55} y={74} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
            {b.t1}
          </text>
          <text x={b.x + 55} y={90} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
            {b.t2}
          </text>
          {i < PIPE.length - 1 && (
            <g>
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
                style={{ ["--dx" as string]: "25px", animationDelay: `${i * 0.7}s` } as React.CSSProperties}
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
        opacity={0.75}
      />
      <text x={16} y={196} className={`${TXT} ${DIM} text-[10px]`}>
        4-bit QLoRA on a free T4 — ~65% less VRAM
      </text>

      {/* stack chips */}
      {FT_CHIPS.map((c, i) => (
        <g key={c} transform={`translate(${16 + i * 106} 230)`}>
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
      ))}

      {/* token stream → generate */}
      <line x1={16} y1={330} x2={500} y2={330} className={HAIR} />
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
            animationDelay: `${i * 0.42}s`,
            animationDuration: "3.4s",
          } as React.CSSProperties}
        />
      ))}
      <text x={512} y={334} className={`${TXT} ${DIM} text-[9px]`}>
        OUT
      </text>
      <text x={16} y={368} className={`${TXT} ${DIM} text-[9px]`}>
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
      {/* live data feed */}
      <rect x={16} y={182} width={124} height={34} rx={5} className={BOX} />
      <text x={78} y={203} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
        yfinance · news
      </text>
      <line x1={142} y1={199} x2={hx - 34} y2={hy} className={`flow ${ACCENT_S}`} opacity={0.7} />

      {/* hub */}
      <circle cx={hx} cy={hy} r={34} className={`fill-[var(--scene-bg)] ${HAIR}`} />
      <text x={hx} y={hy + 4} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
        LangGraph
      </text>

      {/* 5 agents */}
      {agents.map((a) => (
        <g key={a.i}>
          <line
            x1={hx}
            y1={hy}
            x2={a.x}
            y2={a.y}
            className={`flow ${HAIR}`}
            style={{ animationDelay: `${a.i * 0.2}s` }}
          />
          <circle
            cx={a.x}
            cy={a.y}
            r={15}
            className={`fill-[var(--scene-bg)] ${HAIR}`}
          />
          <text
            x={a.x}
            y={a.y + 4}
            textAnchor="middle"
            className={`${TXT} ${ACCENT_F} text-[9px] ping`}
            style={{ animationDelay: `${a.i * 0.32}s` }}
          >
            A{a.i + 1}
          </text>
        </g>
      ))}

      {/* convergence → demo */}
      {agents.map((a) => (
        <line
          key={`c${a.i}`}
          x1={a.x}
          y1={a.y}
          x2={474}
          y2={198}
          className={`flow ${HAIR}`}
          style={{ animationDelay: `${a.i * 0.14}s` }}
        />
      ))}
      <rect x={474} y={180} width={72} height={36} rx={5} className={BOX} />
      <text x={510} y={202} textAnchor="middle" className={`${TXT} ${ACCENT_F} text-[10px]`}>
        24h demo
      </text>

      <text x={16} y={404} className={`${TXT} ${DIM} text-[10px]`}>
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
      {boxes.map((b) => (
        <g key={b.t1}>
          <rect x={b.x} y={70} width={128} height={52} rx={5} className={BOX} />
          <text x={b.x + 64} y={92} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
            {b.t1}
          </text>
          <text x={b.x + 64} y={110} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
            {b.t2}
          </text>
        </g>
      ))}

      {/* request (lime, rightward) / response (dim, leftward) */}
      {lanes.map((l, i) => (
        <g key={i}>
          <line
            x1={l.x1}
            y1={l.accent ? 86 : 108}
            x2={l.x1 + l.dx}
            y2={l.accent ? 86 : 108}
            className={l.accent ? `flow ${ACCENT_S}` : `flow ${HAIR}`}
            opacity={l.accent ? 0.7 : 1}
          />
          <circle
            r={3}
            cx={l.dx > 0 ? l.x1 : l.x1 + l.dx}
            cy={l.accent ? 86 : 108}
            className={l.accent ? `${ACCENT_F} packet-x` : `${DIM} fill-[var(--scene-dim)] packet-x`}
            style={{
              ["--dx" as string]: `${l.dx}px`,
              animationDelay: `${l.delay}s`,
            } as React.CSSProperties}
          />
        </g>
      ))}

      {/* agile / code review / deploy loop */}
      {[
        { x: 44, label: "agile ceremonies" },
        { x: 224, label: "code reviews" },
        { x: 404, label: "deploys" },
      ].map((s) => (
        <g key={s.label} transform={`translate(${s.x} 268)`}>
          <rect width={116} height={38} rx={5} className={BOX} />
          <text x={58} y={24} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
            {s.label}
          </text>
        </g>
      ))}
      <line x1={162} y1={287} x2={222} y2={287} className={`flow ${ACCENT_S}`} opacity={0.7} />
      <line x1={342} y1={287} x2={402} y2={287} className={`flow ${ACCENT_S}`} opacity={0.7} />
      {/* return path */}
      <polyline
        points="462,308 462,346 102,346 102,308"
        className={`flow ${HAIR}`}
        fill="none"
        strokeDasharray="6 8"
      />
      <text x={282} y={372} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
        sprint loop
      </text>

      <text x={16} y={414} className={`${TXT} ${DIM} text-[10px]`}>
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
      {/* module grid lighting up in a wave */}
      {Array.from({ length: 20 }).map((_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        return (
          <rect
            key={i}
            x={160 + col * 60}
            y={44 + row * 52}
            width={40}
            height={34}
            rx={4}
            className={`fill-[var(--scene-ink)] blink`}
            style={{ animationDelay: `${(col + row) * 0.22}s` }}
          />
        );
      })}

      {/* build loop */}
      {steps.map((s) => (
        <g key={s.label} transform={`translate(${s.x} 300)`}>
          <rect width={100} height={40} rx={5} className={BOX} />
          <text x={50} y={25} textAnchor="middle" className={`${TXT} ${INK} text-[10px]`}>
            {s.label}
          </text>
        </g>
      ))}
      <line x1={142} y1={320} x2={228} y2={320} className={`flow ${ACCENT_S}`} opacity={0.7} />
      <line x1={332} y1={320} x2={418} y2={320} className={`flow ${ACCENT_S}`} opacity={0.7} />
      <polyline
        points="470,342 470,378 90,378 90,342"
        className={`flow ${HAIR}`}
        fill="none"
        strokeDasharray="6 8"
      />
      <text x={280} y={404} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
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
        <g key={c.title}>
          <rect x={c.x} y={40} width={168} height={300} rx={8} className={`fill-none ${HAIR}`} />

          {ci === 0 && (
            <g>
              {/* grader loop */}
              <circle
                cx={c.x + 84}
                cy={140}
                r={40}
                className={`fill-none ${HAIR} flow`}
              />
              <g
                className="orbit"
                style={{ transformOrigin: `${c.x + 84}px 140px`, animationDuration: "12s" }}
              >
                <circle cx={c.x + 84} cy={100} r={4} className={ACCENT_F} />
              </g>
              <text
                x={c.x + 84}
                y={144}
                textAnchor="middle"
                className={`${TXT} ${ACCENT_F} text-[9px]`}
              >
                grade
              </text>
              <text
                x={c.x + 84}
                y={158}
                textAnchor="middle"
                className={`${TXT} ${DIM} text-[8px]`}
              >
                rewrite · web
              </text>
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
                  <g key={i}>
                    <line
                      x1={c.x + 84}
                      y1={140}
                      x2={x}
                      y2={y}
                      className={`flow ${HAIR}`}
                      style={{ animationDelay: `${i * 0.18}s` }}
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
                      style={{ animationDelay: `${i * 0.3}s` }}
                    />
                  </g>
                );
              })}
              <circle cx={c.x + 84} cy={140} r={12} className={`fill-[var(--scene-bg)] ${ACCENT_S}`} />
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
                <g key={n.label}>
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
                    <line
                      x1={c.x + 70}
                      y1={n.y + 15}
                      x2={c.x + 70}
                      y2={n.y + 33}
                      className={`flow ${ACCENT_S}`}
                      opacity={0.7}
                    />
                  )}
                </g>
              ))}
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
          )}

          <text
            x={c.x + 84}
            y={272}
            textAnchor="middle"
            className={`${TXT} ${INK} text-[12px] font-bold`}
          >
            {c.title}
          </text>
          <text
            x={c.x + 84}
            y={296}
            textAnchor="middle"
            className={`${TXT} ${DIM} text-[9.5px]`}
          >
            {c.sub1}
          </text>
          <text
            x={c.x + 84}
            y={314}
            textAnchor="middle"
            className={`${TXT} ${DIM} text-[9.5px]`}
          >
            {c.sub2}
          </text>
        </g>
      ))}
      <text x={280} y={384} textAnchor="middle" className={`${TXT} ${DIM} text-[10px]`}>
        three production-style GenAI systems · open a case from the index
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
      {/* sonar rings */}
      {[0, 0.93, 1.86].map((d) => (
        <circle
          key={d}
          cx={cx}
          cy={cy}
          r={74}
          className={`fill-none ${ACCENT_S} sonar`}
          style={{ animationDelay: `${d}s` }}
          opacity={0.3}
        />
      ))}

      {/* satellites + feeds */}
      {sats.map((s, i) => {
        const sx = s.x + 55;
        const sy = s.y + 15;
        return (
          <g key={s.label}>
            <line
              x1={sx}
              y1={sy}
              x2={cx}
              y2={cy}
              className={`flow ${HAIR}`}
              style={{ animationDelay: `${i * 0.3}s` }}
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
              style={{ animationDelay: `${i * 0.4}s` }}
            />
          </g>
        );
      })}

      {/* core */}
      <circle cx={cx} cy={cy} r={44} className={`fill-[var(--scene-bg)] ${ACCENT_S}`} />
      <text x={cx} y={cy - 2} textAnchor="middle" className={`${TXT} ${ACCENT_F} text-[13px] font-bold`}>
        OPEN
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
        2027
      </text>

      <text x={280} y={396} textAnchor="middle" className={`${TXT} ${DIM} text-[10px]`}>
        Coimbatore, India · internships (PPO) &amp; 2027 full-time
      </text>
      <text x={280} y={418} textAnchor="middle" className={`${TXT} ${DIM} text-[9px]`}>
        d.yogeshwaran62@gmail.com
      </text>
    </g>
  );
}
