import type { Metadata } from "next";
import AethraMount from "@/components/AethraMount";
import WireRoom from "@/components/WireRoom";
import { themeVars } from "@/components/themes";
import { AETHRA_BODY } from "./aethra-body";

export const metadata: Metadata = {
  title: "Assistant — Yogeshwaran D",
  description:
    "Ask Yogeshwaran's portfolio assistant about his projects, stack, experience, and how to get in touch.",
};

/**
 * /assistant — the dev3.tech Aethra demo, vendored verbatim (used with
 * permission) and recoloured to the reference's blue/violet palette. Their
 * shipped markup lives in ./aethra-body.ts; their CSS/JS/font assets are
 * served from /aethra/*, and the home page's WireRoom grid sits behind the
 * transparent orb canvas. AethraMount is the sole boot path and reloads a
 * fresh module on every client-side mount.
 */
export default function Page() {
  return (
    <>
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
        <WireRoom />
      </div>
      <div dangerouslySetInnerHTML={{ __html: AETHRA_BODY }} />
      <AethraMount />
    </>
  );
}
