/**
 * CaseVisual — a compact architecture schematic at the top of each case sheet,
 * derived only from the approach steps in data.ts. Pure static SVG (dashed edge
 * travel uses the shared .flow CSS animation, which is disabled under reduced
 * motion), so it adds visual presence without extra assets or invented metrics.
 */
type Node = {
  id: string;
  label: string;
  x: number;
  y: number;
  tone?: "accent" | "blue" | "base";
};
type Edge = {
  from: string;
  to: string;
  dashed?: boolean;
  /** Draw a return arc above/below instead of a straight connector */
  arc?: "top" | "bottom";
  label?: string;
};
type Flow = { nodes: Node[]; edges: Edge[] };

const FLOWS: Record<string, Flow> = {
  hybridrag: {
    nodes: [
      { id: "q", label: "Query", x: 76, y: 66 },
      { id: "h", label: "BM25 + Vector", x: 230, y: 66, tone: "blue" },
      { id: "g", label: "Grader / Rerank", x: 386, y: 44, tone: "accent" },
      { id: "m", label: "MCP + Approval", x: 386, y: 108, tone: "blue" },
      { id: "a", label: "Grounded answer", x: 544, y: 66 },
    ],
    edges: [
      { from: "q", to: "h" },
      { from: "h", to: "g" },
      { from: "g", to: "a" },
      { from: "g", to: "m", dashed: true },
      { from: "m", to: "a", dashed: true },
      { from: "g", to: "h", arc: "top", label: "rewrite ≤2" },
    ],
  },
  tripmate: {
    nodes: [
      { id: "p", label: "Prompt", x: 76, y: 66 },
      { id: "pl", label: "Planner", x: 230, y: 66, tone: "accent" },
      { id: "t", label: "MCP tools", x: 386, y: 66, tone: "blue" },
      { id: "ap", label: "Human approval", x: 386, y: 110 },
      { id: "it", label: "Itinerary", x: 544, y: 66 },
    ],
    edges: [
      { from: "p", to: "pl" },
      { from: "pl", to: "t" },
      { from: "t", to: "ap", dashed: true },
      { from: "ap", to: "it", dashed: true },
      { from: "t", to: "it" },
    ],
  },
  crag: {
    nodes: [
      { id: "q", label: "Query", x: 76, y: 66 },
      { id: "r", label: "Retrieve", x: 230, y: 66, tone: "blue" },
      { id: "g", label: "Grade", x: 386, y: 44, tone: "accent" },
      { id: "w", label: "Web fallback", x: 386, y: 108 },
      { id: "o", label: "Generate", x: 544, y: 66 },
    ],
    edges: [
      { from: "q", to: "r" },
      { from: "r", to: "g" },
      { from: "g", to: "o" },
      { from: "g", to: "w", dashed: true },
      { from: "w", to: "o", dashed: true },
      { from: "g", to: "r", arc: "top", label: "rewrite" },
    ],
  },
  mailmind: {
    nodes: [
      { id: "i", label: "Inbox", x: 76, y: 66 },
      { id: "c", label: "Classifier", x: 230, y: 66, tone: "blue" },
      { id: "d", label: "Draft / Summary", x: 386, y: 44, tone: "accent" },
      { id: "rt", label: "Router", x: 386, y: 108 },
      { id: "s", label: "Reviewed send", x: 544, y: 66 },
    ],
    edges: [
      { from: "i", to: "c" },
      { from: "c", to: "d" },
      { from: "c", to: "rt", dashed: true },
      { from: "d", to: "s" },
      { from: "rt", to: "s", dashed: true },
    ],
  },
  reviewcrew: {
    nodes: [
      { id: "p", label: "Pull request", x: 76, y: 66 },
      { id: "d", label: "Diff + context", x: 230, y: 66, tone: "blue" },
      { id: "c", label: "3 reviewers", x: 386, y: 44, tone: "accent" },
      { id: "ag", label: "Aggregator", x: 386, y: 108 },
      { id: "r", label: "Review report", x: 544, y: 66 },
    ],
    edges: [
      { from: "p", to: "d" },
      { from: "d", to: "c" },
      { from: "c", to: "ag", dashed: true },
      { from: "ag", to: "r" },
    ],
  },
  triagegraph: {
    nodes: [
      { id: "t", label: "Ticket", x: 76, y: 66 },
      { id: "b", label: "BM25 + Vector", x: 230, y: 44, tone: "blue" },
      { id: "k", label: "Knowledge base", x: 230, y: 108 },
      { id: "r", label: "Rerank", x: 386, y: 66, tone: "accent" },
      { id: "o", label: "Priority / Route", x: 544, y: 66 },
    ],
    edges: [
      { from: "t", to: "b" },
      { from: "t", to: "k", dashed: true },
      { from: "b", to: "r" },
      { from: "k", to: "r", dashed: true },
      { from: "r", to: "o" },
    ],
  },
};

const NODE_H = 30;
const nodeW = (label: string) => Math.min(136, Math.max(76, label.length * 6.1 + 22));
const edgePoint = (from: Node, to: Node) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const fw = nodeW(from.label) / 2 + 4;
  const tw = nodeW(to.label) / 2 + 7;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x1: from.x + (dx / len) * fw,
    y1: from.y + (dy / len) * (NODE_H / 2 + 2),
    x2: to.x - (dx / len) * tw,
    y2: to.y - (dy / len) * (NODE_H / 2 + 2),
  };
};

export default function CaseVisual({ id, title }: { id: string; title: string }) {
  const flow = FLOWS[id];
  if (!flow) return null;
  const byId = Object.fromEntries(flow.nodes.map((n) => [n.id, n]));

  return (
    <svg
      viewBox="0 0 620 144"
      className="block h-auto w-full"
      role="img"
      aria-label={`${title} architecture flow`}
    >
      <defs>
        <pattern id={`dots-${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(68,56,201,0.16)" />
        </pattern>
        <marker
          id={`arrow-${id}`}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0,0 L8,4 L0,8 Z" fill="#4438c9" />
        </marker>
      </defs>

      <rect x="0" y="0" width="620" height="144" fill={`url(#dots-${id})`} />

      {/* edges */}
      {flow.edges.map((e, i) => {
        const a = byId[e.from];
        const b = byId[e.to];
        if (!a || !b) return null;
        if (e.arc) {
          const mid = (a.x + b.x) / 2;
          const y = e.arc === "top" ? 12 : 136;
          return (
            <g key={i}>
              <path
                d={`M ${a.x} ${a.y - NODE_H / 2} Q ${mid} ${y} ${b.x} ${b.y - NODE_H / 2}`}
                fill="none"
                stroke="#4438c9"
                strokeOpacity="0.55"
                strokeWidth="1.2"
                className="flow"
                markerEnd={`url(#arrow-${id})`}
              />
              {e.label && (
                <text
                  x={mid}
                  y={e.arc === "top" ? 14 : 140}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="monospace"
                  fill="#4438c9"
                >
                  {e.label}
                </text>
              )}
            </g>
          );
        }
        const p = edgePoint(a, b);
        return (
          <line
            key={i}
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke="#4438c9"
            strokeOpacity="0.6"
            strokeWidth="1.2"
            className={e.dashed ? "flow" : undefined}
            markerEnd={`url(#arrow-${id})`}
          />
        );
      })}

      {/* nodes */}
      {flow.nodes.map((n) => {
        const w = nodeW(n.label);
        const stroke =
          n.tone === "accent" ? "#4438c9" : n.tone === "blue" ? "#5b8cff" : "rgba(11,13,31,0.28)";
        return (
          <g key={n.id}>
            <rect
              x={n.x - w / 2}
              y={n.y - NODE_H / 2}
              width={w}
              height={NODE_H}
              rx="5"
              fill="#ffffff"
              stroke={stroke}
              strokeWidth={n.tone === "accent" ? 1.4 : 1}
            />
            <rect
              x={n.x - w / 2 + 5}
              y={n.y - 3}
              width="4"
              height="6"
              rx="1"
              fill={n.tone === "accent" ? "#4438c9" : n.tone === "blue" ? "#5b8cff" : "#38e8ff"}
            />
            <text
              x={n.x + 3}
              y={n.y + 3.5}
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="600"
              fill="#0b0d1f"
            >
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
