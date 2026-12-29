/*
 * DEV3 Motion Core - motion.js
 * Small GSAP helpers. GSAP comes from the import map in index.html ("gsap": "/demos/motion/_vendor/gsap/index.js"),
 * imported below and also exposed as window.gsap.
 * Every helper respects reduced motion: it jumps straight to the end state.
 */
import { gsap } from '../vendor/gsap/index.js';          // resolved by the import map
window.gsap = gsap;                    // also expose it globally so inline page scripts can just call gsap.to(...)
import { reduceMotion, random } from './env.js';

const els = (t, root = document) => (typeof t === 'string' ? [...root.querySelectorAll(t)] : t instanceof Element ? [t] : [...t]);
const hoverCapable = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Fade/slide elements in with a stagger. Returns the tween. opts: { y, blur, duration, stagger, delay, ease, scale } */
export function reveal(targets, { y = 14, blur = 0, scale = 1, duration = .6, stagger = .06, delay = 0, ease = 'power3.out' } = {}) {
  const list = els(targets);
  if (reduceMotion) return gsap.set(list, { autoAlpha: 1, y: 0, scale: 1, filter: 'none' });
  const from = { autoAlpha: 0, y, scale };
  if (blur) from.filter = `blur(${blur}px)`;
  return gsap.fromTo(list, from, { autoAlpha: 1, y: 0, scale: 1, filter: blur ? 'blur(0px)' : 'none', duration, stagger, delay, ease, clearProps: blur ? 'filter' : '' });
}
/** Same as reveal but defaults tuned for lists of rows / cards. */
export const stagger = (targets, o = {}) => reveal(targets, { y: 18, stagger: .07, ...o });
/** Reverse of reveal. */
export function conceal(targets, { y = 12, duration = .3, ease = 'power2.in' } = {}) {
  const list = els(targets);
  return reduceMotion ? gsap.set(list, { autoAlpha: 0 }) : gsap.to(list, { autoAlpha: 0, y, duration, ease });
}

/**
 * 3D tilt that follows the pointer (uses gsap.quickTo, so it is cheap).
 * The parent should have perspective, or pass { perspective } to set it on the element.
 * Returns a destroy function.
 */
export function tilt(el, { max = 8, duration = .8, perspective = 1000, scope = window } = {}) {
  el = els(el)[0];
  if (!el || reduceMotion || !hoverCapable()) return () => {};
  if (perspective) gsap.set(el, { transformPerspective: perspective });
  const rx = gsap.quickTo(el, 'rotationX', { duration, ease: 'power3.out' });
  const ry = gsap.quickTo(el, 'rotationY', { duration, ease: 'power3.out' });
  const move = (e) => {
    const nx = (e.clientX / innerWidth) * 2 - 1, ny = (e.clientY / innerHeight) * 2 - 1;
    rx(-ny * max * .8); ry(nx * max);
  };
  const leave = () => { rx(0); ry(0); };
  scope.addEventListener('pointermove', move);
  document.addEventListener('pointerleave', leave);
  return () => { scope.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
}

/** Element drifts toward the pointer when it is close (buttons, icons). Returns a destroy function. */
export function magnetic(el, { strength = .35, radius = 90, duration = .5 } = {}) {
  el = els(el)[0];
  if (!el || reduceMotion || !hoverCapable()) return () => {};
  const x = gsap.quickTo(el, 'x', { duration, ease: 'power3.out' });
  const y = gsap.quickTo(el, 'y', { duration, ease: 'power3.out' });
  const move = (e) => {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
    if (d < Math.max(r.width, r.height) / 2 + radius) { x(dx * strength); y(dy * strength); } else { x(0); y(0); }
  };
  addEventListener('pointermove', move);
  return () => { removeEventListener('pointermove', move); x(0); y(0); };
}

/** Count a number up. opts: { from, duration, decimals, prefix, suffix, locale, format(v) } */
export function countUp(el, to, { from = 0, duration = 1.4, decimals = 0, prefix = '', suffix = '', locale = 'en-US', format, ease = 'power2.out', delay = 0 } = {}) {
  el = els(el)[0];
  const fmt = format || ((v) => prefix + v.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix);
  const o = { v: reduceMotion ? to : from };
  el.textContent = fmt(o.v);
  if (reduceMotion) return gsap.set({}, {});
  return gsap.to(o, { v: to, duration, delay, ease, onUpdate: () => { el.textContent = fmt(o.v); }, onComplete: () => { el.textContent = fmt(to); } });
}

/**
 * Type text into an element, one character at a time. Returns a Promise that resolves when done.
 * opts: { speed (ms per char), delay (ms), cursor (adds a blinking caret span), jitter }
 */
export function typewriter(el, text, { speed = 45, delay = 0, cursor = true, jitter = .4 } = {}) {
  el = els(el)[0];
  el.textContent = '';
  let caret;
  if (cursor) { caret = document.createElement('span'); caret.className = 'caret'; caret.textContent = '▉'; caret.style.cssText = 'display:inline-block;margin-left:2px;animation:dev3-blink 1s steps(1) infinite'; ensureBlink(); }
  const node = document.createTextNode('');
  el.append(node); if (caret) el.append(caret);
  if (reduceMotion) { node.data = text; return Promise.resolve(); }
  return new Promise((resolve) => {
    let i = 0;
    const step = () => {
      node.data = text.slice(0, ++i);
      if (i >= text.length) return resolve();
      setTimeout(step, speed * (1 + (random() - .5) * jitter));
    };
    setTimeout(step, delay);
  });
}
function ensureBlink() {
  if (document.getElementById('dev3-blink-style')) return;
  const s = document.createElement('style'); s.id = 'dev3-blink-style';
  s.textContent = '@keyframes dev3-blink{50%{opacity:0}}';
  document.head.append(s);
}

/** Horizontal shake for wrong input. Returns the tween. */
export function shake(target, { amp = 12, duration = .5 } = {}) {
  const list = els(target);
  if (reduceMotion) return gsap.set({}, {});
  return gsap.fromTo(list, { x: 0 }, { duration, ease: 'none', keyframes: { x: [-amp, amp * .85, -amp * .55, amp * .35, -amp * .15, 0] } });
}

/**
 * Success burst: little coloured dots fly out of a point. origin: Element | {x,y} (viewport px).
 * opts: { count, colors, spread (px), size }
 */
export function successBurst(origin, { count = 28, colors = ['#ffffff', '#ffd27a', '#3ddc84', '#5b8cff'], spread = 140, size = 8, duration = 1 } = {}) {
  if (reduceMotion) return;
  let cx, cy;
  if (origin instanceof Element) { const r = origin.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
  else { cx = origin?.x ?? innerWidth / 2; cy = origin?.y ?? innerHeight / 2; }
  for (let i = 0; i < count; i++) {
    const b = document.createElement('i'); b.className = 'burst-bit';
    b.style.background = colors[i % colors.length]; b.style.width = b.style.height = size * (.5 + random()) + 'px';
    document.body.append(b);
    const a = (i / count) * Math.PI * 2 + random() * .4, d = spread * (.45 + random() * .75);
    gsap.fromTo(b, { x: cx, y: cy, scale: 1, opacity: 1 }, {
      x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d + 24, scale: 0, opacity: 0, duration: duration * (.7 + random() * .5), ease: 'power3.out', onComplete: () => b.remove(),
    });
  }
}

/**
 * Sliding indicator (a "Flip-style" glide: measure the new item, animate the indicator box to it).
 *   const ind = slidingIndicator(container, indicatorEl, { item: '.tab', active: '[aria-selected="true"]' });
 *   ind.moveTo(itemEl);   // animate
 *   ind.sync();           // snap to the current active item (call after resize)
 */
export function slidingIndicator(container, indicator, { item = '.tab', active = '[aria-selected="true"]', axis = 'x', duration = .5, ease = 'power3.out' } = {}) {
  container = els(container)[0]; indicator = els(indicator)[0];
  const place = (target, animate) => {
    if (!target) return;
    const props = axis === 'x' ? { x: target.offsetLeft, width: target.offsetWidth } : { y: target.offsetTop, height: target.offsetHeight };
    animate && !reduceMotion ? gsap.to(indicator, { ...props, duration, ease, overwrite: true }) : gsap.set(indicator, props);
  };
  const sync = () => place(container.querySelector(`${item}${active}`) || container.querySelector(item), false);
  new ResizeObserver(sync).observe(container);
  sync();
  return { moveTo: (el) => place(el, true), sync };
}

/* ----------------------------- toast ----------------------------- */
let stack;
/** Show a toast message. opts: { type: 'info'|'ok'|'error'|'warn', duration (ms) }. Set <body data-toast="top"> to place it at the top. */
export function toast(message, { type = 'info', duration = 2800 } = {}) {
  if (!stack || !stack.isConnected) {
    stack = document.createElement('div'); stack.className = 'toast-stack';
    stack.setAttribute('role', 'status'); stack.setAttribute('aria-live', 'polite');
    document.body.append(stack);
  }
  const el = document.createElement('div'); el.className = 'toast'; el.dataset.type = type; el.textContent = message;
  stack.append(el);
  const fromY = document.body.dataset.toast === 'top' ? -18 : 18;
  gsap.fromTo(el, { autoAlpha: 0, y: reduceMotion ? 0 : fromY, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: reduceMotion ? .01 : .35, ease: 'back.out(1.6)' });
  gsap.to(el, { autoAlpha: 0, y: reduceMotion ? 0 : fromY, duration: reduceMotion ? .01 : .3, delay: duration / 1000, onComplete: () => el.remove() });
  return el;
}

/** Tiny promise-based wait that follows GSAP's clock (useful in scripted sequences). */
export const wait = (s) => new Promise((r) => gsap.delayedCall(s, r));
export { gsap };
