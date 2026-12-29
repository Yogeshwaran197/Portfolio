/*
 * DEV3 Motion Core - wow/fx.js
 * Small DOM reactions that make every interaction "big". All respect reduced motion. CSS is injected once.
 *
 *   import { shockwave, pointerVars, glare, pressSpring, lightSweep } from '/demos/motion/_core/wow/fx.js';
 *   pointerVars();                                   // --mx/--my (px) and --nx/--ny (-1..1) on <html>, for CSS spotlights
 *   btn.addEventListener('pointerdown', (e) => shockwave(btn, e, { color: '#5ef2c0' }));
 *   glare(card);                                     // moving specular highlight under the pointer (pair with motion.js tilt)
 *   pressSpring(btn);                                // squash on press, spring back on release
 *   lightSweep(card, { color: 'rgba(255,255,255,.35)' });   // one diagonal light sweep across an element
 */
import { gsap } from '../../vendor/gsap/index.js';
import { reduceMotion } from '../env.js';

const CSS = `
.wow-ring{position:absolute;left:0;top:0;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;pointer-events:none;z-index:5;border:2px solid var(--wow-c,#fff);box-shadow:0 0 18px var(--wow-c,#fff),inset 0 0 12px var(--wow-c,#fff)}
.wow-flash{position:absolute;left:0;top:0;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;pointer-events:none;z-index:5;background:radial-gradient(circle,var(--wow-c,#fff),transparent 70%)}
.wow-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:4;opacity:0;transition:opacity .4s;background:radial-gradient(420px circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.16),transparent 45%);mix-blend-mode:screen}
.wow-glare-host:hover>.wow-glare{opacity:1}
.wow-sweep{position:absolute;inset:-2px;border-radius:inherit;pointer-events:none;z-index:6;overflow:hidden}
.wow-sweep::before{content:"";position:absolute;top:-50%;bottom:-50%;width:40%;left:-60%;background:linear-gradient(100deg,transparent,var(--wow-c,rgba(255,255,255,.35)),transparent);transform:skewX(-18deg);animation:wow-sweep var(--wow-d,.9s) cubic-bezier(.3,.7,.2,1) forwards}
@keyframes wow-sweep{to{left:130%}}
`;
let injected = false;
function inject() { if (injected) return; injected = true; const s = document.createElement('style'); s.id = 'dev3-wow-fx'; s.textContent = CSS; document.head.append(s); }

/** Shockwave ring + flash at the pointer position inside `el` (el should be position:relative; overflow hidden recommended). */
export function shockwave(el, e, { color = '#ffffff', size = 2.2, duration = .7 } = {}) {
  if (reduceMotion || !el) return;
  inject();
  const r = el.getBoundingClientRect();
  const x = e && 'clientX' in e && e.clientX ? e.clientX - r.left : r.width / 2, y = e && e.clientY ? e.clientY - r.top : r.height / 2;
  const reach = Math.max(r.width, r.height) * size / 10;
  const ring = document.createElement('i'), flash = document.createElement('i');
  ring.className = 'wow-ring'; flash.className = 'wow-flash';
  for (const n of [ring, flash]) { n.style.setProperty('--wow-c', color); el.append(n); }
  gsap.fromTo(ring, { x, y, scale: .2, opacity: 1 }, { scale: reach, opacity: 0, borderWidth: .2, duration, ease: 'expo.out', onComplete: () => ring.remove() });
  gsap.fromTo(flash, { x, y, scale: 1, opacity: .9 }, { scale: reach * .6, opacity: 0, duration: duration * .6, ease: 'power2.out', onComplete: () => flash.remove() });
}

/** Track the pointer as CSS variables on `target` (default <html>): --mx --my in px, --nx --ny in -1..1. */
export function pointerVars(target = document.documentElement) {
  let raf = 0, ex = innerWidth / 2, ey = innerHeight / 2;
  const put = () => { raf = 0; target.style.setProperty('--mx', ex + 'px'); target.style.setProperty('--my', ey + 'px'); target.style.setProperty('--nx', (ex / innerWidth * 2 - 1).toFixed(3)); target.style.setProperty('--ny', (ey / innerHeight * 2 - 1).toFixed(3)); };
  addEventListener('pointermove', (e) => { ex = e.clientX; ey = e.clientY; if (!raf) raf = requestAnimationFrame(put); }, { passive: true });
  put();
}

/** Specular glare that follows the pointer over an element (visible on hover). */
export function glare(el) {
  if (!el) return;
  inject();
  const g = document.createElement('i'); g.className = 'wow-glare'; g.setAttribute('aria-hidden', 'true');
  el.classList.add('wow-glare-host'); el.append(g);
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); g.style.setProperty('--gx', e.clientX - r.left + 'px'); g.style.setProperty('--gy', e.clientY - r.top + 'px'); }, { passive: true });
}

/** Squash on press, elastic spring on release. */
export function pressSpring(el, { scale = .94 } = {}) {
  if (!el || reduceMotion) return;
  el.addEventListener('pointerdown', () => gsap.to(el, { scale, duration: .12, ease: 'power2.out', overwrite: 'auto' }));
  const up = () => gsap.to(el, { scale: 1, duration: .7, ease: 'elastic.out(1.1,.35)', overwrite: 'auto' });
  el.addEventListener('pointerup', up); el.addEventListener('pointerleave', up);
}

/** One diagonal light sweep across `el` (el needs position:relative). */
export function lightSweep(el, { color = 'rgba(255,255,255,.35)', duration = .9 } = {}) {
  if (reduceMotion || !el) return;
  inject();
  const s = document.createElement('i'); s.className = 'wow-sweep'; s.setAttribute('aria-hidden', 'true');
  s.style.setProperty('--wow-c', color); s.style.setProperty('--wow-d', duration + 's');
  el.append(s); setTimeout(() => s.remove(), duration * 1000 + 100);
}
