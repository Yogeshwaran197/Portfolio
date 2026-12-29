import { ImageResponse } from "next/og";
import { identity } from "@/data";

export const alt = `${identity.name} — ${identity.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card — generated locally with next/og, no external assets. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          backgroundColor: "#040510",
          color: "#eef0ff",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        {/* radial accent wash */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(circle at 82% 14%, rgba(124,92,255,0.42) 0%, transparent 46%), radial-gradient(circle at 10% 96%, rgba(56,232,255,0.18) 0%, transparent 44%)",
          }}
        />
        {/* faint grid lattice */}
        {Array.from({ length: 11 }).map((_, i) => (
          <div
            key={`v${i}`}
            style={{
              position: "absolute",
              left: i * 120,
              top: 0,
              bottom: 0,
              borderLeft: "1px solid rgba(150,160,255,0.08)",
            }}
          />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={`h${i}`}
            style={{
              position: "absolute",
              top: i * 126,
              left: 0,
              right: 0,
              borderTop: "1px solid rgba(150,160,255,0.08)",
            }}
          />
        ))}

        {/* right-side agent-graph ornament */}
        <svg
          width="360"
          height="360"
          viewBox="0 0 360 360"
          style={{ position: "absolute", right: 48, top: 128 }}
        >
          <circle cx="180" cy="180" r="132" fill="none" stroke="rgba(150,160,255,0.22)" strokeWidth="1" />
          <circle cx="180" cy="180" r="88" fill="none" stroke="rgba(124,92,255,0.35)" strokeWidth="1" />
          <circle cx="180" cy="180" r="32" fill="rgba(124,92,255,0.22)" stroke="#7c5cff" strokeWidth="2" />
          <circle cx="180" cy="180" r="8" fill="#38e8ff" />
          <line x1="180" y1="180" x2="312" y2="180" stroke="rgba(150,160,255,0.3)" strokeWidth="1" />
          <line x1="180" y1="180" x2="96" y2="96" stroke="rgba(150,160,255,0.3)" strokeWidth="1" />
          <line x1="180" y1="180" x2="104" y2="276" stroke="rgba(150,160,255,0.3)" strokeWidth="1" />
          <line x1="180" y1="180" x2="268" y2="272" stroke="rgba(150,160,255,0.3)" strokeWidth="1" />
          <circle cx="312" cy="180" r="7" fill="#eef0ff" />
          <circle cx="96" cy="96" r="7" fill="#7c5cff" />
          <circle cx="104" cy="276" r="7" fill="#38e8ff" />
          <circle cx="268" cy="272" r="7" fill="#eef0ff" />
        </svg>

        {/* header row */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, position: "relative" }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundImage: "linear-gradient(135deg, #7c5cff 0%, #5b8cff 55%, #38e8ff 100%)",
              color: "#040510",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: -1,
            }}
          >
            {identity.shortName}
          </div>
          <div style={{ fontSize: 16, letterSpacing: 3, color: "#8f94bb" }}>
            {`${identity.location.toUpperCase()} · PORTFOLIO`}
          </div>
        </div>

        {/* headline block */}
        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>
            {identity.name}
          </div>
          <div
            style={{
              width: 132,
              height: 4,
              marginTop: 26,
              backgroundImage: "linear-gradient(90deg, #7c5cff 0%, #38e8ff 100%)",
            }}
          />
          <div style={{ fontSize: 26, marginTop: 26, color: "#b7bdf2", letterSpacing: 1 }}>
            {identity.headline}
          </div>
        </div>

        {/* footer row */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              border: "1px solid rgba(150,160,255,0.28)",
              backgroundColor: "rgba(124,92,255,0.14)",
              borderRadius: 999,
              padding: "10px 20px",
              fontSize: 15,
              color: "#eef0ff",
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: "#38e8ff" }} />
            Open to 2027 roles
          </div>
          <div style={{ fontSize: 15, color: "#8f94bb" }}>github.com/Yogeshwaran197</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
