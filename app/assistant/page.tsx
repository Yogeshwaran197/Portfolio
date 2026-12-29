import type { Metadata } from "next";
import AethraMount from "@/components/AethraMount";
import WireRoom from "@/components/WireRoom";
import { themeVars } from "@/components/themes";
import { AETHRA_BODY } from "./aethra-body";
import { AETHRA_MODULE_PRELOADS } from "@/components/aethraModule";

export const metadata: Metadata = {
  title: "Assistant — Yogeshwaran D",
  description:
    "Ask Yogeshwaran's portfolio assistant about his projects, stack, experience, and how to get in touch.",
};

/**
 * /assistant — the dev3.tech Aethra demo, recoloured to the reference's
 * blue/violet palette (used with permission). AethraMount is the sole boot
 * path and reuses the cached ES module via dynamic import(); chat UI starts
 * synchronously while the WebGL orb warms in parallel. The WireRoom grid
 * renders one settled static frame behind the orb (ambient={false}) so no
 * competing 2D canvas loop steals frames from chat/WebGL.
 */
export default function Page() {
  return (
    <>
      <link
        rel="preload"
        href="/aethra/fonts/inter-latin.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      {AETHRA_MODULE_PRELOADS.map((href) => (
        <link key={href} rel="modulepreload" href={href} />
      ))}
      <link rel="stylesheet" href="/aethra/fonts/inter.css" />
      <link rel="stylesheet" href="/aethra/glass.css" />
      <link rel="stylesheet" href="/aethra/site.css" />
      <link rel="stylesheet" href="/aethra/chat.css" />
      <div
        data-stage
        aria-hidden="true"
        style={{
          ...themeVars("dark", 0),
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          background: "var(--scene-bg)",
        }}
      >
        <WireRoom ambient={false} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: AETHRA_BODY }} />
      <AethraMount />
    </>
  );
}
