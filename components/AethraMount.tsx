"use client";

import { useEffect } from "react";

/**
 * AethraMount — boots the vendored /aethra/app.js.
 *
 * app.js is an ES module: the browser evaluates a given module URL only once
 * per page, so a client-side revisit would render a fresh DOM but never re-run
 * the app (and the old instance's RAF/listeners would be dead/stale). To make
 * revisits reliable we (1) tear down any previous live instance, (2) load the
 * module at a fresh, cache-busted URL so a new module instance boots against
 * the current DOM. On a true full load this is the only boot path (no inline
 * module script) so it runs exactly once.
 */
export default function AethraMount() {
  useEffect(() => {
    const w = window as unknown as {
      __aethra?: boolean;
      __aethraTeardown?: () => void;
    };

    const boot = () => {
      // tear down a previous live instance (revisit / StrictMode re-mount)
      if (typeof w.__aethraTeardown === "function") {
        try {
          w.__aethraTeardown();
        } catch {
          /* best-effort */
        }
      }
      w.__aethra = false;
      const s = document.createElement("script");
      s.type = "module";
      // cache-busted so each (re)visit evaluates a fresh module instance
      s.src = "/aethra/app.js?_=" + Date.now();
      document.body.appendChild(s);
    };

    // defer one tick so the dangerouslySetInnerHTML'd DOM is present
    const id = window.requestAnimationFrame(() => {
      if (document.getElementById("cv")) boot();
    });

    return () => {
      window.cancelAnimationFrame(id);
      // navigating away: stop the live RAF/listeners so the canvas doesn't run
      // detached; a return visit will boot a fresh instance via boot() above.
      if (typeof w.__aethraTeardown === "function") {
        try {
          w.__aethraTeardown();
        } catch {
          /* best-effort */
        }
        w.__aethra = false;
      }
    };
  }, []);
  return null;
}
