"use client";

import { useEffect, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { getLoadedAethraModule, loadAethraModule } from "./aethraModule";

// Run on the client inside commit (before paint) without SSR warnings.
const useClientLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * AethraMount — boots the vendored assistant module (/aethra/app.js) against
 * the current DOM using a shared, cached dynamic import().
 *
 * - First visit: loads the module (or reuses an already-warmed module) and
 *   calls startAssistant(). startAssistant() initializes chat synchronously;
 *   WebGL orb boot is deferred by two rAFs inside app.js so chat paints first.
 * - Client-side revisit / warm navigation: the already-evaluated module is
 *   started synchronously inside layout effect, so the welcome message, chips
 *   and handlers are live before the browser's first paint of the route.
 * - Unmount / navigation away: tears down the live instance (stops WebGL loop,
 *   disposes renderer + scene GPU buffers, cancels in-flight reply streaming
 *   and view transitions).
 * - "Home" link uses Next client navigation so returning to the portfolio is
 *   instant and keeps cached modules/fonts alive for the next visit.
 */
export default function AethraMount() {
  const router = useRouter();

  useClientLayoutEffect(() => {
    let cancelled = false;

    // Fast path: module already evaluated (idle warm or previous visit).
    // Booting synchronously here avoids the extra passive-effect + Promise
    // microtask delay and makes chat interactive on the very first paint.
    const ready = getLoadedAethraModule();
    if (ready) {
      try {
        if (document.getElementById("cv")) ready.startAssistant();
      } catch {
        /* static markup remains visible */
      }
    } else {
      const boot = async () => {
        try {
          const mod = await loadAethraModule();
          if (cancelled || !document.getElementById("cv")) return;
          mod.startAssistant();
        } catch {
          /* module failed to load — static markup stays visible */
        }
      };
      void boot();
    }

    return () => {
      cancelled = true;
      const w = window as unknown as {
        __aethra?: boolean;
        __aethraTeardown?: () => void;
      };
      try {
        w.__aethraTeardown?.();
      } catch {
        /* best-effort */
      }
      w.__aethra = false;
    };
  }, []);

  /* Client-side navigation for the assistant's plain <a href="/"> Home link. */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as Element | null;
      const a = target?.closest?.("a");
      if (!a || a.getAttribute("href") !== "/") return;
      e.preventDefault();
      router.push("/");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [router]);

  return null;
}
