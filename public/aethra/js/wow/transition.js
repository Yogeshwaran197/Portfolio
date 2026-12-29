/*
 * DEV3 Motion Core - wow/transition.js
 * Cinematic view changes (never a plain fade). All three modes take the outgoing and incoming view elements and a
 * swap() callback that does the real DOM switch (toggle classes / hidden / inert) at the hidden moment.
 *
 *   import { pageTransition } from '/demos/motion/_core/wow/transition.js';
 *   await pageTransition(oldView, newView, { mode: 'warp', swap: () => { oldView.hidden = true; newView.hidden = false; }, color: '#ff6a3d' });
 *
 * modes
 *   warp    outgoing panels fly past the camera, radial light streaks flash, incoming panels rise from depth (default)
 *   blades  glowing vertical blades sweep across the view like a scanner gate, the new view is revealed behind them
 *   cube    the view turns like the face of a cube (rotateY around the edge) to the new face
 * The panels animated are the view's direct children (pass { items } to choose others).
 * Reduced motion: swap() runs immediately.
 * Optional signal (AbortSignal): cancels in-flight tweens, removes fixed overlay layers
 * (tagged [data-aethra-fx]) and resolves immediately when the view is torn down mid-transition.
 */
import { gsap } from '../../vendor/gsap/index.js';
import { reduceMotion } from '../env.js';

function streaks(rect, color) {
  const c = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 1.5);
  c.setAttribute('aria-hidden', 'true');
  c.setAttribute('data-aethra-fx', '');
  c.width = rect.width * dpr; c.height = rect.height * dpr;
  c.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;pointer-events:none;z-index:50`;
  document.body.append(c);
  const g = c.getContext('2d'), cx = c.width / 2, cy = c.height / 2, R = Math.hypot(cx, cy);
  const rays = Array.from({ length: 140 }, (_, i) => ({ a: (i / 140) * Math.PI * 2 + Math.sin(i * 12.9898) * .05, r0: (.05 + ((i * 7919) % 97) / 97 * .4) * R, w: 1 + (i % 3), s: .6 + ((i * 31) % 17) / 17 }));
  const st = { k: 0 };
  return gsap.to(st, { k: 1, duration: .75, ease: 'power2.in', onUpdate() {
    g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
    const a = Math.sin(st.k * Math.PI);
    for (const r of rays) {
      const d0 = r.r0 + st.k * R * r.s, d1 = d0 + st.k * R * .5 * r.s;
      const gr = g.createLinearGradient(cx + Math.cos(r.a) * d0, cy + Math.sin(r.a) * d0, cx + Math.cos(r.a) * d1, cy + Math.sin(r.a) * d1);
      gr.addColorStop(0, color + '00'); gr.addColorStop(1, color);
      g.strokeStyle = gr; g.globalAlpha = a * .8; g.lineWidth = r.w * dpr; g.beginPath();
      g.moveTo(cx + Math.cos(r.a) * d0, cy + Math.sin(r.a) * d0); g.lineTo(cx + Math.cos(r.a) * d1, cy + Math.sin(r.a) * d1); g.stroke();
    }
    g.globalAlpha = a * .35; const rg = g.createRadialGradient(cx, cy, 0, cx, cy, R * .6); rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, c.width, c.height);
  }, onComplete: () => c.remove(), onInterrupt: () => c.remove() });
}

export function pageTransition(fromEl, toEl, { mode = 'warp', swap = () => {}, color = '#ffffff', items, blades = 9, signal } = {}) {
  if (signal?.aborted) return Promise.resolve();
  if (reduceMotion || !fromEl || !toEl || fromEl === toEl) { swap(); return Promise.resolve(); }
  const outs = items?.from || [...fromEl.children], ins = () => items?.to || [...toEl.children];
  const host = fromEl.parentElement;
  return new Promise((resolve) => {
    let settled = false, tl = null, extra = null, wrap = null;
    const finish = (cancelled) => {
      if (settled) return; settled = true;
      signal?.removeEventListener('abort', onAbort);
      if (cancelled) {
        tl?.kill();
        extra?.kill();
        wrap?.remove();
        document.querySelectorAll('[data-aethra-fx]').forEach((n) => n.remove());
        gsap.set(host, { clearProps: 'perspective' });
        gsap.set(outs, { clearProps: 'transform,opacity,filter' });
        const targetIn = ins();
        gsap.set(targetIn, { clearProps: 'transform,opacity,filter' });
        gsap.set([fromEl, toEl], { clearProps: 'transform,opacity,filter' });
      }
      resolve();
    };
    const onAbort = () => finish(true);
    signal?.addEventListener('abort', onAbort, { once: true });

    if (mode === 'blades') {
      const r = host.getBoundingClientRect();
      wrap = document.createElement('div');
      wrap.setAttribute('aria-hidden', 'true');
      wrap.setAttribute('data-aethra-fx', '');
      wrap.style.cssText = `position:fixed;left:${r.left}px;top:${Math.max(0, r.top)}px;width:${r.width}px;height:${Math.min(innerHeight, r.height)}px;pointer-events:none;z-index:50;display:flex`;
      const list = Array.from({ length: blades }, () => { const b = document.createElement('i'); b.style.cssText = `flex:1;height:100%;transform:scaleX(0);background:linear-gradient(90deg,transparent,${color}55 40%,#ffffff 50%,${color}55 60%,transparent),linear-gradient(#0b0d12ee,#0b0d12ee);box-shadow:0 0 30px ${color}`; wrap.append(b); return b; });
      document.body.append(wrap);
      tl = gsap.timeline({ onComplete: () => { wrap.remove(); finish(false); } })
        .to(outs, { opacity: .3, filter: 'blur(4px)', duration: .3 }, 0)
        .to(list, { scaleX: 1.02, transformOrigin: 'left', duration: .32, ease: 'power3.in', stagger: .035 }, 0)
        .add(() => { gsap.set(outs, { clearProps: 'opacity,filter' }); swap(); gsap.fromTo(ins(), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, ease: 'power3.out', clearProps: 'transform,opacity' }); })
        .to(list, { scaleX: 0, transformOrigin: 'right', duration: .4, ease: 'power3.out', stagger: .035 });
      return;
    }
    if (mode === 'cube') {
      gsap.set(host, { perspective: 1400 });
      tl = gsap.timeline({ onComplete: () => { gsap.set([fromEl, toEl], { clearProps: 'transform,opacity,filter' }); finish(false); } })
        .to(fromEl, { rotationY: -88, x: '-30%', z: -260, opacity: .2, filter: 'brightness(.4)', transformOrigin: '100% 50%', duration: .45, ease: 'power2.in' })
        .add(() => { swap(); gsap.set(fromEl, { clearProps: 'transform,opacity,filter' }); })
        .fromTo(toEl, { rotationY: 88, x: '30%', z: -260, opacity: .2, filter: 'brightness(.4)', transformOrigin: '0% 50%' }, { rotationY: 0, x: 0, z: 0, opacity: 1, filter: 'brightness(1)', duration: .6, ease: 'power3.out' });
      return;
    }
    // warp
    extra = streaks(host.getBoundingClientRect(), color);
    gsap.set(host, { perspective: 1200 });
    tl = gsap.timeline({ onComplete: () => finish(false) })
      .to(outs, { z: 320, scale: 1.18, opacity: 0, filter: 'blur(10px)', duration: .42, ease: 'power2.in', stagger: { each: .03, from: 'center' } })
      .add(() => { gsap.set(outs, { clearProps: 'transform,opacity,filter' }); swap(); })
      .fromTo(ins(), { z: -520, rotationX: 22, scale: .82, opacity: 0, filter: 'blur(12px)', transformOrigin: '50% 0%' },
        { z: 0, rotationX: 0, scale: 1, opacity: 1, filter: 'blur(0px)', duration: .8, ease: 'expo.out', stagger: .06, clearProps: 'transform,opacity,filter' });
  });
}
