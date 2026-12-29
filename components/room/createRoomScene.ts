/**
 * Three.js (r186 — same REVISION as andreysol.in) room grid controller.
 *
 * Ported 1:1 from Andrey's R3F tree (retrieved with REA):
 *   - <Canvas dpr={[1,2]} camera={{ fov:30, near:.1, far:20, position:[0,0,2.5] }}
 *            gl={{ antialias:false, powerPreference:"high-performance" }}>
 *   - Q's background quad: PlaneGeometry(2,2), X/K ShaderMaterial sharing the
 *     `wipe` uniform objects, depthTest:false, depthWrite:false, renderOrder:-1
 *   - eP's room mesh: 5 interior wall quads (aFace 0/1/2), eS/eA ShaderMaterial,
 *     transparent:true, depthWrite:false, side:DoubleSide, renderOrder:-0.9
 *   - eP's useFrame uniform math, Q's wipe/uniform producers (smooth, segment
 *     polarity, uProgress = smoothstep(k,.06,.94), uCenter/uScreen/uCell),
 *     H's spin producer (uDrift = -0.32 * spin)
 *
 * Additions required by our host app (not part of Andrey's math):
 *   - `station` comes from our Stage scroll (scrollY / (SLOT * innerHeight)).
 *   - `polarities` maps each stop to 0 (dark) / 1 (light) from chapter theme
 *     (identical to T%2 on our alternating chapters, robust to reordering).
 *   - `intro` advances from mount (`after` starts at 0.3 so Andrey's exact
 *     `clamp((after-.3)/1.4, 0, 1)` runs immediately; uFlash stays 0 so no
 *     center flash washes over portfolio typography).
 *   - OS prefers-reduced-motion / html[data-motion="off"] renders ONE settled
 *     static frame (uPush=1, uAlpha=1, uLean=0, uDrift=0, no rAF loop) and only
 *     repaints on scroll/resize/mode changes.
 *   - Pauses cleanly while a case sheet is open (`paused`) or tab is hidden.
 */

import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import {
  BG_FRAGMENT,
  BG_VERTEX,
  ROOM_FRAGMENT,
  ROOM_VERTEX,
} from "./shaders";

export interface RoomSceneOptions {
  /** Per-stop paper polarity: 0 = dark bg, 1 = paper bg (chapters[i].theme). */
  polarities: readonly number[];
  /** Stop interval in viewport heights — must match Stage's SLOT. */
  slot: number;
}

export interface RoomSceneHandle {
  setPaused(paused: boolean): void;
  dispose(): void;
}

export function createRoomScene(
  host: HTMLElement,
  opts: RoomSceneOptions
): RoomSceneHandle | null {
  const N = opts.polarities.length;
  if (N < 2) return null;

  const polar = (t: number) =>
    opts.polarities[Math.min(Math.max(t, 0), N - 1)] ?? 0;

  const currentDpr = () =>
    Math.min(Math.max(window.devicePixelRatio || 1, 1), 2); // R3F dpr={[1,2]}

  let width = Math.max(1, host.clientWidth || window.innerWidth);
  let height = Math.max(1, host.clientHeight || window.innerHeight);
  let dpr = currentDpr();

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return null; // WebGL unavailable — static SVG fallback stays visible
  }

  const canvas = renderer.domElement;
  canvas.setAttribute("data-room", "");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";

  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  host.appendChild(canvas);

  const camera = new PerspectiveCamera(30, width / height, 0.1, 20);
  camera.position.set(0, 0, 2.5);

  const scene = new Scene();

  // Shared wipe uniforms (`...wipe` in Andrey shares { value } references)
  const wipe = {
    uCenter: { value: new Vector2(0, 0) },
    uScreen: { value: new Vector2(width * dpr, height * dpr) },
    uProgress: { value: 0 },
    uCell: { value: 24 * dpr },
    uPolA: { value: polar(0) },
    uPolB: { value: polar(1) },
  };

  // Q: fullscreen background quad
  const bgMat = new ShaderMaterial({
    vertexShader: BG_VERTEX,
    fragmentShader: BG_FRAGMENT,
    uniforms: { ...wipe, uFlash: { value: 0 } },
    depthTest: false,
    depthWrite: false,
  });
  const bgGeo = new PlaneGeometry(2, 2);
  const bgMesh = new Mesh(bgGeo, bgMat);
  bgMesh.frustumCulled = false;
  bgMesh.renderOrder = -1;
  scene.add(bgMesh);

  // eP: room geometry — 5 quads (back, left, right, floor, ceiling)
  const e: number[] = [];
  const t: number[] = [];
  const r = (face: number, a: number[], b: number[], c: number[], d: number[]) => {
    for (const p of [a, b, c, a, c, d]) {
      e.push(p[0], p[1], p[2]);
      t.push(face);
    }
  };
  r(0, [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]);
  r(1, [-1, -1, 0], [-1, -1, 1], [-1, 1, 1], [-1, 1, 0]);
  r(1, [1, -1, 1], [1, -1, 0], [1, 1, 0], [1, 1, 1]);
  r(2, [-1, -1, 0], [1, -1, 0], [1, -1, 1], [-1, -1, 1]);
  r(2, [-1, 1, 1], [1, 1, 1], [1, 1, 0], [-1, 1, 0]);

  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(e, 3));
  geo.setAttribute("aFace", new Float32BufferAttribute(t, 1));

  const mat = new ShaderMaterial({
    vertexShader: ROOM_VERTEX,
    fragmentShader: ROOM_FRAGMENT,
    uniforms: {
      ...wipe,
      uRoom: { value: new Vector3(1, 1, 2.1) },
      uLean: { value: new Vector2() },
      uPush: { value: 0 },
      uDrift: { value: 0 },
      uAlpha: { value: 0 },
      uPixel: { value: 1 },
      uClear: { value: [new Vector4(), new Vector4()] },
    },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -0.9;
  scene.add(mesh);

  const u = mat.uniforms;
  const uClearArr = u.uClear.value as Vector4[];

  // Shared input state (Andrey's `shared`)
  const pointer = new Vector2(0, 0);
  const stationAt = () => {
    const s = opts.slot * window.innerHeight;
    return s > 0 ? MathUtils.clamp(window.scrollY / s, 0, N - 1) : 0;
  };

  // Q local state (`h` ref / `u` in Q)
  const st = {
    segment: -1,
    smooth: stationAt(),
    x: 0,
    y: 0,
    placed: false,
  };
  // eP local ref (`n` in eP) + intro clock (`W.after` in Q) + H spin
  const c = {
    x: 0,
    y: 0,
    age: 0,
    frame: 0,
    nodes: [] as Element[],
    spin: -(1.75 * st.smooth),
    after: 0.3,
  };
  const ndc = new Vector3();

  function updateWipeUniforms(i: number, reduce: boolean) {
    const mode =
      5 * width <= 6 * height
        ? width < 600
          ? "phone"
          : "tall"
        : height <= 520
          ? "low"
          : "wide";

    if (reduce) {
      // Static: snap straight to nearest stop's settled polarity, no motion
      const nearest = Math.min(Math.max(Math.round(stationAt()), 0), N - 1);
      st.smooth = nearest;
      st.segment = Math.min(nearest, N - 2);
      wipe.uPolA.value = polar(nearest);
      wipe.uPolB.value = polar(nearest);
      wipe.uProgress.value = 0;
      c.spin = 0;
    } else {
      st.smooth = MathUtils.damp(st.smooth, stationAt(), 7, i);
      const seg = Math.min(Math.floor(st.smooth), N - 2);
      const k = st.smooth - seg;
      if (seg !== st.segment) {
        st.segment = seg;
        wipe.uPolA.value = polar(seg);
        wipe.uPolB.value = polar(seg + 1);
      }
      wipe.uProgress.value = MathUtils.smoothstep(k, 0.06, 0.94);
      // H: spin damped toward -(1.75 * smooth) + 0.04 * pointer.x, lambda 6
      c.spin = MathUtils.damp(
        c.spin,
        -(1.75 * st.smooth) + 0.04 * pointer.x,
        6,
        i
      );
    }

    // Q's slot lift I on wide/low (P = viewport.height/2 at target z=0)
    const P = Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const slotY =
      mode === "low" ? P * 0.2 : mode === "wide" ? P * 0.15 : 0;
    if (!st.placed) {
      st.x = 0;
      st.y = slotY;
      st.placed = true;
    }
    st.x = reduce ? 0 : MathUtils.damp(st.x, 0, 3.5, i);
    st.y = reduce ? slotY : MathUtils.damp(st.y, slotY, 3.5, i);

    // Q: uCenter from (x, y, 0) projected into physical pixels
    ndc.set(st.x, st.y, 0).project(camera);
    wipe.uCenter.value.set(
      (0.5 * ndc.x + 0.5) * width * dpr,
      (0.5 * ndc.y + 0.5) * height * dpr
    );
    wipe.uScreen.value.set(width * dpr, height * dpr);
    wipe.uCell.value = (mode === "phone" || mode === "low" ? 18 : 24) * dpr;

    return { x: st.x, y: st.y, spin: c.spin, intro: reduce ? 1 : MathUtils.clamp((c.after - 0.3) / 1.4, 0, 1) };
  }

  function updateClearRects(i: number, immediate: boolean) {
    const v = canvas.getBoundingClientRect();
    const g = dpr;
    uClearArr.forEach((vec, idx) => {
      const node = c.nodes[idx] as HTMLElement | undefined;
      const rect =
        node && node.isConnected ? node.getBoundingClientRect() : null;
      if (!rect || rect.width < 2 || rect.height < 2) {
        vec.set(0, 0, 0, 0);
        return;
      }
      const o = (rect.left - v.left) * g;
      const l = (rect.right - v.left) * g;
      const n = (v.bottom - rect.bottom) * g;
      const s = (v.bottom - rect.top) * g;
      if (immediate || vec.z <= vec.x) vec.set(o, n, l, s);
      else {
        vec.set(
          MathUtils.damp(vec.x, o, 10, i),
          MathUtils.damp(vec.y, n, 10, i),
          MathUtils.damp(vec.z, l, 10, i),
          MathUtils.damp(vec.w, s, 10, i)
        );
      }
    });
  }

  /** eP's useFrame body (verbatim math). */
  function stepRoom(i: number, stage: { x: number; y: number; spin: number; intro: number }, reduce: boolean) {
    const d = camera.position.z - 0.8;
    const m = 2 * d * Math.tan(MathUtils.degToRad(camera.fov / 2));
    u.uRoom.value.set(m * camera.aspect * 1.01, 1.01 * m, 2.1);

    if (reduce) {
      u.uLean.value.set(0, 0);
      u.uPush.value = 1;
      u.uDrift.value = 0;
      u.uPixel.value = dpr;
      u.uAlpha.value = 1;
      c.nodes = Array.from(document.querySelectorAll("[data-clear]")).slice(0, 2);
      updateClearRects(i, true);
      return;
    }

    const p = (d + 2.1) / camera.position.z;
    const h = pointer;
    c.x = MathUtils.damp(c.x, stage.x * p - 0.11 * h.x, 4, i);
    c.y = MathUtils.damp(c.y, stage.y * p - 0.07 * h.y, 4, i);
    u.uLean.value.set(c.x / 2.1, c.y / 2.1);
    const f = MathUtils.clamp(stage.intro, 0, 1) - 1;
    u.uPush.value = 1 + 2.4 * f * f * f + 1.4 * f * f;
    u.uDrift.value = -(0.32 * stage.spin);
    u.uPixel.value = dpr;
    c.age += i;
    u.uAlpha.value = MathUtils.smoothstep(c.age, 0.3, 1.6);

    if (c.frame++ % 8 === 0) {
      c.nodes = Array.from(document.querySelectorAll("[data-clear]")).slice(0, 2);
    }
    updateClearRects(i, false);
  }

  // Compile shaders up front so the first presented frame never stalls
  renderer.compile(scene, camera);

  let disposed = false;
  let paused = false;
  let contextLost = false;
  let raf = 0;
  let last = performance.now();
  let forceRender = true;

  // Last-presented uniform snapshot (Andrey's eS/eA have no time uniform, so
  // once intro/wipe/lean/spin/clear damping settle, re-rendering would draw a
  // bit-identical image while forcing a WebGL swapchain present every frame).
  // We still run Andrey's exact math every rAF tick so response is frame-exact,
  // and only call renderer.render() when the image can actually differ.
  const lastDrawn = new Float64Array(28).fill(Number.NaN);

  function uniformsChangedBeyondPixel(): boolean {
    if (forceRender) return true;
    const a = lastDrawn;
    const vals = [
      u.uRoom.value.x, u.uRoom.value.y, u.uRoom.value.z,
      u.uLean.value.x * 2.1, u.uLean.value.y * 2.1, // world units at depth
      u.uPush.value, u.uDrift.value, u.uAlpha.value, u.uPixel.value,
      uClearArr[0].x, uClearArr[0].y, uClearArr[0].z, uClearArr[0].w,
      uClearArr[1].x, uClearArr[1].y, uClearArr[1].z, uClearArr[1].w,
      wipe.uCenter.value.x, wipe.uCenter.value.y,
      wipe.uScreen.value.x, wipe.uScreen.value.y,
      wipe.uProgress.value, wipe.uCell.value, wipe.uPolA.value, wipe.uPolB.value,
    ];
    for (let k = 0; k < vals.length; k++) {
      const tol = k >= 10 && k < 18 ? 0.15 : k >= 18 ? 0.05 : 0.0004;
      if (Math.abs(vals[k] - a[k]) > tol || Number.isNaN(a[k])) return true;
    }
    return false;
  }

  function recordDrawn() {
    const a = lastDrawn;
    const vals = [
      u.uRoom.value.x, u.uRoom.value.y, u.uRoom.value.z,
      u.uLean.value.x * 2.1, u.uLean.value.y * 2.1,
      u.uPush.value, u.uDrift.value, u.uAlpha.value, u.uPixel.value,
      uClearArr[0].x, uClearArr[0].y, uClearArr[0].z, uClearArr[0].w,
      uClearArr[1].x, uClearArr[1].y, uClearArr[1].z, uClearArr[1].w,
      wipe.uCenter.value.x, wipe.uCenter.value.y,
      wipe.uScreen.value.x, wipe.uScreen.value.y,
      wipe.uProgress.value, wipe.uCell.value, wipe.uPolA.value, wipe.uPolB.value,
    ];
    for (let k = 0; k < vals.length; k++) a[k] = vals[k];
    forceRender = false;
  }

  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isReduced = () =>
    mq.matches || document.documentElement.dataset.motion === "off";

  function renderOnce() {
    renderer.render(scene, camera);
    recordDrawn();
  }

  function frame(now: number) {
    raf = 0;
    if (disposed || paused || contextLost || document.hidden || isReduced()) {
      if (!disposed && !paused && !contextLost && !document.hidden && isReduced()) {
        syncStaticFrame();
      }
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    c.after += dt;
    const stage = updateWipeUniforms(dt, false);
    stepRoom(dt, stage, false);
    if (uniformsChangedBeyondPixel()) renderOnce();
    raf = requestAnimationFrame(frame);
  }

  function syncStaticFrame() {
    if (disposed || contextLost) return;
    const stage = updateWipeUniforms(0.016, true);
    stepRoom(0.016, stage, true);
    renderOnce();
  }

  function scheduleStatic() {
    if (disposed || paused || contextLost || document.hidden) return;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!isReduced()) {
        syncLoop();
        return;
      }
      syncStaticFrame();
    });
  }

  function syncLoop() {
    if (disposed) return;
    forceRender = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (paused || contextLost || document.hidden) return;
    if (isReduced()) {
      syncStaticFrame();
      return;
    }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const onPointerMove = (e: PointerEvent) => {
    // Exact Andrey NDC formula from bundle offset 79093
    pointer.set(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(2 * e.clientY / window.innerHeight) + 1
    );
    forceRender = true;
  };

  const onResize = () => {
    forceRender = true;
    const w = Math.max(1, host.clientWidth || window.innerWidth);
    const h = Math.max(1, host.clientHeight || window.innerHeight);
    const nextDpr = currentDpr();
    if (w === width && h === height && nextDpr === dpr) {
      if (isReduced()) scheduleStatic();
      return;
    }
    width = w;
    height = h;
    dpr = nextDpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wipe.uScreen.value.set(width * dpr, height * dpr);
    if (isReduced()) scheduleStatic();
  };

  const onVisibility = () => syncLoop();
  const onMotionChange = () => syncLoop();
  const onStaticScroll = () => {
    if (isReduced()) scheduleStatic();
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
    syncLoop();
  };
  const onContextRestored = () => {
    contextLost = false;
    syncLoop();
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("scroll", onStaticScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  mq.addEventListener("change", onMotionChange);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  const ro = new ResizeObserver(onResize);
  ro.observe(host);

  const mo = new MutationObserver(() => {
    if (isReduced()) onMotionChange();
  });
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"],
  });

  syncLoop(); // initial settled static frame or start continuous loop

  return {
    setPaused(p: boolean) {
      if (paused === p) return;
      paused = p;
      syncLoop();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onStaticScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener("change", onMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      geo.dispose();
      mat.dispose();
      bgGeo.dispose();
      bgMat.dispose();
      renderer.dispose();
      // Release the GL context immediately so route round-trips never stack contexts
      renderer.forceContextLoss();
      if (canvas.parentNode === host) host.removeChild(canvas);
    },
  };
}
