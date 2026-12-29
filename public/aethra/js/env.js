/*
 * DEV3 Motion Core - env.js
 * Tiny shared runtime flags. Has no dependencies, so every other core file can import it.
 *
 *   params        URLSearchParams of the page URL
 *   isShot        true with ?shot=1  -> deterministic mode used for screenshots / previews
 *   reduceMotion  true when the visitor asked for less motion (or ?reduce=1 while testing)
 *   random()      Math.random in normal mode, a seeded generator in shot mode (same output on every load)
 *   shotTime      the fixed "clock" value used in shot mode (?t=2.5 to change)
 */
export const params = new URLSearchParams(location.search);
export const isShot = params.get('shot') === '1';
export const shotTime = parseFloat(params.get('t') ?? '2.5') || 2.5;

const mq = matchMedia('(prefers-reduced-motion: reduce)');
export let reduceMotion = mq.matches || params.get('reduce') === '1';
// Keep a class on <html> so plain CSS can react too (see glass.css).
const syncReduceMotion = () => {
  reduceMotion = mq.matches || params.get('reduce') === '1';
  document.documentElement.classList.toggle('reduce-motion', reduceMotion);
};
syncReduceMotion();
mq.addEventListener?.('change', syncReduceMotion);

/** mulberry32: small, fast, seedable PRNG returning 0..1 */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shotRandom = seeded(20260515);
/** Use this instead of Math.random() anywhere the look depends on it, so ?shot=1 captures are repeatable. */
export const random = isShot ? shotRandom : Math.random;

/** Mark the page as fully drawn. Capture tools wait for html[data-ready]. Scenes call it automatically after the first frames. */
export function markReady() {
  document.documentElement.dataset.ready = '1';
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
