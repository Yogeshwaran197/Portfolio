export interface AethraModule {
  startAssistant: () => void;
}

let modPromise: Promise<AethraModule> | null = null;
let modSync: AethraModule | null = null;

/**
 * Load /aethra/app.js once and share the ES module across visits.
 * Unlike cache-busted <script type="module"> tags, import() resolves from the
 * browser's module map on revisits (0 network requests, 0 re-parsing).
 */
const AETHRA_MODULE_URL = "/aethra/app.js";

export function loadAethraModule(): Promise<AethraModule> {
  if (!modPromise) {
    // Variable URL + webpackIgnore: webpack leaves this as a native browser
    // import() (served from public/ and the browser module map), and tsc does
    // not try to resolve the public/ URL as a compiled module.
    modPromise = import(
      /* webpackIgnore: true */ AETHRA_MODULE_URL
    ) as Promise<AethraModule>;
    modPromise.then(
      (m) => {
        modSync = m;
      },
      () => {
        modPromise = null;
      }
    );
  }
  return modPromise;
}

/** Synchronous handle once the module has been evaluated (no microtask hop). */
export function getLoadedAethraModule(): AethraModule | null {
  return modSync;
}

const PREFETCH_STYLES = [
  "/aethra/fonts/inter.css",
  "/aethra/glass.css",
  "/aethra/site.css",
  "/aethra/chat.css",
];

export const AETHRA_MODULE_PRELOADS = [
  "/aethra/app.js",
  "/aethra/vendor/three/three.module.min.js",
  "/aethra/vendor/gsap/index.js",
  "/aethra/vendor/gsap/gsap-core.js",
  "/aethra/vendor/gsap/CSSPlugin.js",
  "/aethra/js/scene.js",
  "/aethra/js/motion.js",
  "/aethra/js/env.js",
  "/aethra/js/wow/transition.js",
  "/aethra/js/wow/fx.js",
  "/aethra/vendor/three/addons/postprocessing/EffectComposer.js",
  "/aethra/vendor/three/addons/postprocessing/RenderPass.js",
  "/aethra/vendor/three/addons/postprocessing/UnrealBloomPass.js",
  "/aethra/vendor/three/addons/postprocessing/OutputPass.js",
  "/aethra/vendor/three/addons/postprocessing/Pass.js",
  "/aethra/vendor/three/addons/postprocessing/ShaderPass.js",
  "/aethra/vendor/three/addons/postprocessing/MaskPass.js",
  "/aethra/vendor/three/addons/shaders/CopyShader.js",
  "/aethra/vendor/three/addons/shaders/LuminosityHighPassShader.js",
  "/aethra/vendor/three/addons/shaders/OutputShader.js",
];

function addLink(rel: string, href: string, as?: string) {
  if (document.querySelector(`link[rel="${rel}"][href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = rel;
  link.href = href;
  if (as) link.as = as;
  if (as === "font") link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

let linksWarmed = false;
let evalRequested = false;

/**
 * Warm /assistant while the visitor is still on the home page (idle or hover):
 * - prefetch (not apply!) Aethra stylesheets + Inter font so navigation never
 *   blocks on CSS downloads (they style bare `body` and `*` so they must not
 *   be active on the home page);
 * - modulepreload Three.js, GSAP and the Aethra module graph (fetch + compile
 *   off the main thread, without executing top-level code);
 * - when `evaluate` is true (idle callback or hover/focus/touch intent),
 *   evaluate app.js once (no DOM side effects at module scope) so Three/GSAP
 *   and startAssistant() are already in memory on arrival.
 */
export function warmAssistant(evaluate = true) {
  if (typeof window === "undefined") return;
  if (!linksWarmed) {
    linksWarmed = true;
    for (const href of PREFETCH_STYLES) addLink("prefetch", href, "style");
    addLink("prefetch", "/aethra/fonts/inter-latin.woff2", "font");
    for (const href of AETHRA_MODULE_PRELOADS) addLink("modulepreload", href);
  }
  if (evaluate && !evalRequested) {
    evalRequested = true;
    void loadAethraModule().catch(() => {
      evalRequested = false;
      /* network hiccup — navigation will retry */
    });
  }
}
