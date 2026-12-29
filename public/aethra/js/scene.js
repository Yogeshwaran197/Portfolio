/*
 * DEV3 Motion Core - scene.js
 * three.js boot helper: renderer, resize, tone mapping, environment map, optional bloom,
 * pause-when-hidden, WebGL fallback and a deterministic "shot" mode.
 *
 *   import { bootScene, THREE } from '/demos/motion/_core/scene.js';
 *   const ctx = await bootScene({ canvas, background: 0x09090b, bloom: { strength: .8, radius: .5, threshold: .85 },
 *     onResize: ({ w, h, narrow }) => {...}, onFrame: ({ t, dt }) => {...} });
 *   if (!ctx) { ...WebGL is not available: <body class="no-webgl"> is already set, show your CSS fallback... }
 *   ctx.scene.add(mesh);
 *
 * `three` and `gsap` are bare imports, resolved by the ONE import map in index.html (-> ../vendor/...). Keep vendor paths only there.
 */
import * as THREE from '../vendor/three/three.module.min.js';
import { gsap } from '../vendor/gsap/index.js';          // import-map entry (used by tweenColor)
import { params, isShot, shotTime, reduceMotion, random, markReady } from './env.js';

export { THREE, params, isShot, reduceMotion, random, markReady };
export { seeded, shotTime } from './env.js';

/** Can this browser create a WebGL context at all? Checked first so we never trigger three.js console errors. */
export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();   // give the context back straight away
    return true;
  } catch { return false; }
}

/**
 * Boot a scene. Returns a context object, or null when WebGL is unavailable.
 * Options (all optional except canvas):
 *   canvas          HTMLCanvasElement
 *   background      colour for scene.background (number | string | null for transparent)
 *   fog             [color, near, far]
 *   camera          { fov: 45, near: .1, far: 100, position: [0,0,9] }
 *   exposure        tone-mapping exposure (default 1.05)
 *   env             false | { intensity: .3, blur: .04 }  - RoomEnvironment reflections (default on, .3)
 *   bloom           false | { strength: .85, radius: .55, threshold: .82 }
 *   shadows         true -> enable soft shadow maps
 *   maxPixelRatio   cap for devicePixelRatio (default 2; use 1.5 on heavy scenes)
 *   onResize({w,h,narrow,aspect})   called once at start and on every resize
 *   onFrame({t,dt,ctx})             called before every render. t = seconds (fixed in ?shot=1), dt clamped to 50 ms
 *   autoStart       start the loop immediately (default true)
 */
export async function bootScene(opts = {}) {
  const { canvas, background = 0x09090b, fog, exposure = 1.05, shadows = false, maxPixelRatio = 2, autoStart = true } = opts;
  if (!canvas) throw new Error('bootScene: canvas is required');

  // Create the real renderer directly (the old webglAvailable() probe allocated and
  // lost an extra throwaway GL context on every boot, costing ~50-150ms of main thread).
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { document.body.classList.add('no-webgl'); markReady(); return null; }
  if (!renderer.getContext()) { document.body.classList.add('no-webgl'); markReady(); try { renderer.dispose(); } catch {} return null; }

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxPixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;            // filmic highlights, keeps bright lights from clipping
  renderer.toneMappingExposure = exposure;
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }

  const scene = new THREE.Scene();
  if (background !== null) scene.background = new THREE.Color(background);
  if (fog) scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);

  const cam = { fov: 45, near: .1, far: 100, position: [0, 0, 9], ...(opts.camera || {}) };
  const camera = new THREE.PerspectiveCamera(cam.fov, 1, cam.near, cam.far);
  camera.position.set(...cam.position);

  // Soft studio reflections so metals and glass have something to mirror.
  const envOpt = opts.env === false ? null : { intensity: .3, blur: .04, ...(opts.env || {}) };
  if (envOpt) {
    const { RoomEnvironment } = await import('../vendor/three/addons/environments/RoomEnvironment.js');
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), envOpt.blur).texture;
    scene.environmentIntensity = envOpt.intensity;
    pmrem.dispose();
  }

  // Optional bloom. Loaded on demand so scenes without it do not pay for the code.
  let composer = null, bloom = null;
  const bloomOpt = opts.bloom && !params.has('nobloom') ? { strength: .85, radius: .55, threshold: .82, ...opts.bloom } : null;
  if (bloomOpt) {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import('../vendor/three/addons/postprocessing/EffectComposer.js'), import('../vendor/three/addons/postprocessing/RenderPass.js'),
      import('../vendor/three/addons/postprocessing/UnrealBloomPass.js'), import('../vendor/three/addons/postprocessing/OutputPass.js'),
    ]);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), bloomOpt.strength, bloomOpt.radius, bloomOpt.threshold);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());                          // applies tone mapping + sRGB after bloom
  }

  // ----- pointer (normalised -1..1, y grows downward) -----
  const pointer = { x: 0, y: 0 };
  const onPointer = (e) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; };
  addEventListener('pointermove', onPointer);

  // ----- resize -----
  const ctx = { THREE, renderer, scene, camera, composer, bloom, canvas, pointer, size: { w: 1, h: 1 }, time: 0, running: false, render, resize, start, stop, dispose, invalidate };
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    ctx.size.w = w; ctx.size.h = h;
    renderer.setSize(w, h, false);
    if (composer) { composer.setSize(w, h); bloom.setSize(w, h); }
    camera.aspect = w / h;
    opts.onResize?.({ w, h, aspect: w / h, narrow: w < 820, ctx, camera, renderer });   // template may change fov/position here
    camera.updateProjectionMatrix();
    if (reduceMotion) invalidate();                               // the loop rests under reduced motion: redraw on resize
  }
  function render() { composer ? composer.render() : renderer.render(scene, camera); }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  addEventListener('resize', resize);
  let frames = 0;
  resize();

  // ----- loop -----
  const clock = new THREE.Clock(false);
  function tick() {
    const dt = isShot ? 1 / 60 : Math.min(clock.getDelta(), .05);
    if (isShot || reduceMotion) ctx.time = shotTime;               // fixed clock => identical frame (shot / reduced motion)
    else ctx.time += dt;                                      // fixed time => identical frame on every load
    opts.onFrame?.({ t: ctx.time, dt, ctx });
    render();
    if (++frames === 3) markReady();
    if (reduceMotion && frames >= 8) stop();                       // reduced motion: rest on a single static frame
  }
  function start() { if (ctx.running) return; ctx.running = true; clock.start(); renderer.setAnimationLoop(tick); }
  function invalidate() { if (!ctx.running && frames >= 3 && !document.hidden) { clock.getDelta(); tick(); } }
  function stop() { ctx.running = false; clock.stop(); renderer.setAnimationLoop(null); }
  function dispose() { stop(); ro.disconnect(); removeEventListener('resize', resize); removeEventListener('pointermove', onPointer); document.removeEventListener('visibilitychange', onVis); renderer.dispose(); }

  // Pause rendering while the tab is hidden (saves battery; the clock does not jump when you come back).
  // Resume whatever was running before the tab hid -- with autoStart:false the old
  // `autoStart && start()` never restarted the loop, leaving the scene frozen on return.
  let pausedByHide = false;
  function onVis() {
    if (document.hidden) { pausedByHide = ctx.running; stop(); }
    else if (pausedByHide || autoStart) { pausedByHide = false; start(); }
  }
  document.addEventListener('visibilitychange', onVis);
  if (autoStart) start();
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Additive-shader helpers                                             */
/* ------------------------------------------------------------------ */

/**
 * LESSON (UnrealBloom "black rectangles"): a transparent additive shader that writes an alpha above 1, or NaN,
 * poisons the bloom pass's luminance buffer and you get black boxes. So additive materials here:
 *   - blend colour with ONE / ONE,
 *   - leave the destination alpha alone (src alpha ZERO, dst alpha ONE),
 *   - always output alpha = 1 and a finite, clamped colour.
 * In your fragment shader end with:   gl_FragColor = dev3Additive(colour * intensity);
 */
export const GLSL_ADDITIVE = /* glsl */`
vec4 dev3Additive(vec3 c) {
  c = all(equal(c, c)) ? clamp(c, 0., 64.) : vec3(0.);   // NaN guard: NaN != NaN
  return vec4(c, 1.);
}
`;

/** ShaderMaterial pre-configured for safe additive blending (see note above). */
export function additiveMaterial({ vertexShader, fragmentShader, uniforms = {}, side = THREE.FrontSide, extra = {} }) {
  return new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader: GLSL_ADDITIVE + fragmentShader, side, ...extra,
    transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
}

/** Soft round sprite texture for Points (white centre fading out). */
export function glowSprite(size = 64) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/** Tween a THREE.Color toward a target with GSAP. */
export function tweenColor(color, target, duration = .5, ease = 'power2.out') {
  const to = new THREE.Color(target), from = color.clone(), p = { t: 0 };
  return gsap.to(p, { t: 1, duration, ease, onUpdate: () => color.copy(from).lerp(to, p.t) });
}

/** Screen position (CSS px) of a world point, handy for aligning HTML to 3D. */
export function worldToScreen(vec3, camera) {
  const v = vec3.clone().project(camera);
  return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
}
