import { gsap } from './vendor/gsap/index.js';
import { reduceMotion } from './js/env.js';
import { bootScene, THREE, additiveMaterial } from './js/scene.js';
import { toast } from './js/motion.js';
import { pageTransition } from './js/wow/transition.js';
import { shockwave, glare, lightSweep } from './js/wow/fx.js';

// Module-scope pagehide cleanup (registered once per document — never duplicated on revisit).
// Skip when entering the back/forward cache so bfcache restores keep their live state;
// SPA navigations are cleaned up by AethraMount's React effect cleanup.
window.addEventListener('pagehide', (e) => {
  if (e.persisted) return;
  try { window.__aethraTeardown && window.__aethraTeardown(); } catch {}
});

/**
 * Boot a fresh assistant instance against the current DOM.
 * Exported so client-side revisits reuse this already-loaded ES module via
 * import('/aethra/app.js') instead of re-downloading and re-parsing a
 * cache-busted script. The chat UI boots synchronously; WebGL warms in parallel.
 */
export function startAssistant() {
  // Idempotent: never stack two instances on one document.
  try { window.__aethraTeardown && window.__aethraTeardown(); } catch {}
  window.__aethra = true;
  const params = new URLSearchParams(location.search); // per-visit query (module may be cached from another route)
  const isShot = params.get('shot') === '1';
  const abort = new AbortController();
  const timers = new Set();
  const rafs = new Set();
  let dead = false;          // set by aethraTeardown: in-flight async flows must stop touching the DOM
  const $ = (id) => document.getElementById(id);
  const root = $('cv')?.parentElement || $('views')?.parentElement || null;
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const rafLater = (fn) => { const id = requestAnimationFrame(() => { rafs.delete(id); if (!dead) fn(); }); rafs.add(id); return id; };

  function disposeCtxNow(c) {
    if (!c || c.__aethraDisposed) return;
    c.__aethraDisposed = true;
    try {
      c.stop?.();
      c.scene?.traverse?.((o) => {
        o.geometry?.dispose?.();
        const m = o.material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose?.());
        else m?.dispose?.();
      });
      c.composer?.passes?.forEach?.((p) => p.dispose?.());
      c.composer?.dispose?.();
      c.bloom?.dispose?.();
    } catch {}
    try { c.dispose?.(); } catch {}
    // Release the GL context immediately so repeated visits never accumulate
    // live contexts up to the browser's per-domain cap (~16).
    try { c.renderer?.forceContextLoss?.(); } catch {}
  }

  function disposeCtx(c) {
    if (!c) return;
    // Stop rendering immediately; if Three's compileAsync() is still polling on
    // an internal setTimeout, defer material/context disposal until its promise
    // settles (its poll loop ends when the promise resolves) so materials aren't
    // disposed underneath tt.get(m).currentProgram.isReady().
    try { c.stop?.(); } catch {}
    if (c.__compileTask) {
      if (!c.__disposeQueued) {
        c.__disposeQueued = true;
        c.__compileTask.finally(() => {
          c.__compileTask = null;
          c.__disposeQueued = false;
          disposeCtxNow(c);
        });
      }
      return;
    }
    disposeCtxNow(c);
  }

  function aethraTeardown() {
    if (dead) return; dead = true;
    try { abort.abort(); } catch {}
    try { timers.forEach((id) => clearTimeout(id)); timers.clear(); } catch {}
    try { rafs.forEach((id) => cancelAnimationFrame(id)); rafs.clear(); } catch {}
    try { if (streaming) streaming.stop = true; } catch {}        // 'streaming' may still be in its temporal dead zone
    try { if (ctx) { disposeCtx(ctx); ctx = null; } } catch {}
    // Kill GSAP tweens/timelines still targeting this instance's nodes (even if already detached).
    try {
      for (const tw of gsap.globalTimeline.getChildren(true, true, true)) {
        const ts = tw.targets ? tw.targets() : [];
        if (ts.some((t) => t === root || (t instanceof Element && root?.contains(t)))) tw.kill();
      }
    } catch {}
    try { document.querySelectorAll('[data-aethra-fx], .toast-stack, .wow-sweep, .wow-ring, .wow-flash').forEach((n) => n.remove()); } catch {}
    try {
      delete document.body.dataset.state;
      delete document.body.dataset.view;
      delete document.body.dataset.skill;
      delete document.body.dataset.replies;
      document.body.classList.remove('no-webgl');
      document.documentElement.style.removeProperty('--c1');
      document.documentElement.style.removeProperty('--c2');
    } catch {}
    if (window.__aethraTeardown === aethraTeardown) window.__aethra = false;
  }
  window.__aethraTeardown = aethraTeardown;

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ---------- Yogeshwaran's assistant knowledge (local, no backend) ----------
  const REPLIES = {
    intro: "Hey, I'm **Yogeshwaran D** (Yogi) — a GenAI & LLM Engineer based in Coimbatore, India.\n\nI build production-style GenAI systems: self-correcting RAG, supervisor-routed multi-agent workflows with human approval, and MCP tool integrations on LangGraph (plus QLoRA fine-tuned 7B models).\n\nI'm a final-year B.E. AI & Data Science student (graduating May 2027) and I'm seeking an AI/ML Engineer internship (PPO potential) or a 2027-batch full-time role.",
    projects: "Here are a few things I've built (all on GitHub):\n\n- **HybridRAG Agent** — self-reflective RAG that grades retrieval, rewrites the query (max 2 retries), then falls back to web search; BM25+vector + Cohere rerank, Chroma, Tavily MCP behind human approval, PostgreSQL checkpoints.\n- **TripMate AI** — supervisor-routed LangGraph travel planner (Flight/Hotel/Weather/Budget/Itinerary) with 3 MCP servers, FastAPI + web UI, interrupt/resume.\n- **MailMind** — a planner picks only the agents a request needs; Researcher/Scheduler/Task Extractor run in parallel.\n\nI also built Corrective RAG (CRAG), ReviewCrew (multi-agent PR review), and TriageGraph (support-ticket triage). Want detail on any one?",
    stack: "My core stack, grouped by what I use it for:\n\n- **Agents & orchestration:** LangGraph (interrupt/resume + PostgreSQL checkpointing), LangChain, MCP, tool calling, multi-agent systems, guardrails.\n- **RAG:** hybrid BM25+vector search, Cohere reranking, corrective/self-reflective RAG, ChromaDB, FAISS, HuggingFace embeddings.\n- **LLMs & fine-tuning:** Groq, Gemini, OpenRouter, Ollama; QLoRA/LoRA, PEFT, TRL, BitsAndBytes (Qwen2.5-7B, Mistral-7B).\n- **Backend & tools:** Python, FastAPI, PostgreSQL, Pydantic, Streamlit, JavaScript, Git/GitHub, uv.",
    experience: "A quick snapshot of my experience:\n\n- **Full Stack Developer Intern — VDart, Chennai (Jun–Jul 2025):** built features across JavaScript frameworks and REST APIs, joined agile ceremonies/code reviews, and contributed to production deployments reviewed by senior engineers.\n- **College hackathon (2024):** led backend AI architecture for a 5-agent LangGraph investment advisory with live yfinance/news data — working demo in 24 hours.\n- **Odoo × SNS hackathon (2025):** built an ERP workflow solution prototype within the timeline.\n\nI also mentor juniors in Python, Git and Hugging Face.",
    contact: "You can reach Yogeshwaran here:\n\n- **Email:** d.yogeshwaran62@gmail.com\n- **Phone:** +91-8015859296\n- **LinkedIn:** linkedin.com/in/yogeshwaran-d-snsce\n- **GitHub:** github.com/Yogeshwaran197\n\nHe's open to an AI/ML Engineer internship (PPO potential) or a 2027-batch full-time role.",
    hello: "Hi — I'm Yogi's portfolio assistant. I can tell you about his projects, stack, experience, or how to contact him.\n\nPick a suggestion below, or ask me anything about Yogeshwaran.",
  };
  const CHIPS = [['Who is Yogeshwaran?', 'intro'], ["Show me his projects", 'projects'], ["What's his stack?", 'stack'], ['How can I contact him?', 'contact']];
  function reply(q) {
    const s = q.toLowerCase();
    if (/project|built|build|hybrid|rag|tripmate|mailmind|crag|review|triage|github|repo/.test(s)) return REPLIES.projects;
    if (/stack|skill|tech|tool|langgraph|langchain|python|model|llm|mcp|qlora|fine.?tune/.test(s)) return REPLIES.stack;
    if (/experience|intern|vdart|hackathon|job|mentor|college|odoo/.test(s)) return REPLIES.experience;
    if (/contact|email|phone|reach|hire|linkedin|connect|available|role|internship/.test(s)) return REPLIES.contact;
    if (/who|about|yourself|yogesh|yogi|intro|background|work/.test(s)) return REPLIES.intro;
    return REPLIES.hello;
  }

  // ---------- tiny markdown + syntax highlight ----------
  function hl(src) {
    return esc(src).replace(/(\/\/[^\n]*)|('[^'\n]*'|"[^"\n]*")|\b(function|const|let|return|void|float|vec2|vec3|vec4|if|else|for|new|await|async)\b|\b(\d+\.?\d*)\b|\b([a-zA-Z_]\w*)(?=\()/g, (m, c, s, k, n, f) => c ? `<span class="tk-c">${c}</span>` : s ? `<span class="tk-s">${s}</span>` : k ? `<span class="tk-k">${k}</span>` : n ? `<span class="tk-n">${n}</span>` : `<span class="tk-f">${f}</span>`);
  }
  const inline = (t) => esc(t).replace(/`([^`]+)`/g, '<code class="ic">$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  function md(text, caret) {
    let out = '', last = 0, m; const re = /```(\w*)\n([\s\S]*?)(```|$)/g;
    const prose = (t) => {
      const lines = t.split('\n'); let list = false, para = [];
      const flush = () => { if (para.length) out += '<p>' + para.join('<br>') + '</p>'; para = []; };
      for (const ln of lines) {
        if (/^- /.test(ln)) { flush(); if (!list) { out += '<ul>'; list = true; } out += '<li>' + inline(ln.slice(2)) + '</li>'; }
        else { if (list) { out += '</ul>'; list = false; } if (ln.trim() === '') flush(); else para.push(inline(ln)); }
      }
      if (list) out += '</ul>'; flush();
    };
    while ((m = re.exec(text))) {
      prose(text.slice(last, m.index));
      out += `<div class="ac-code"><header><span>${m[1] || 'code'}</span><button type="button" data-copy>Copy</button></header><pre>${hl(m[2].replace(/\n$/, ''))}</pre></div>`;
      last = re.lastIndex; if (m[0].length === 0) break;
    }
    prose(text.slice(last));
    return out + (caret ? '<span class="ac-caret"></span>' : '');
  }

  // ---------- state machine that drives the orb ----------
  const STATES = { idle: { amp: .22, freq: 1.3, spd: .35, ring: .25, label: 'Idle', sub: 'Ask about Yogeshwaran' }, listening: { amp: .34, freq: 1.9, spd: .8, ring: .6, label: 'Listening', sub: 'Every keystroke ripples through me' }, thinking: { amp: .5, freq: 2.8, spd: 2.4, ring: 2.4, label: 'Thinking', sub: 'Pulling the details together...' }, speaking: { amp: .36, freq: 1.7, spd: 1.1, ring: .8, label: 'Speaking', sub: 'Streaming the answer' } };
  let state = 'idle', stateT = STATES.idle, cur = { ...STATES.idle };
  function setState(s) { if (dead) return; state = s; stateT = STATES[s]; document.body.dataset.state = s; $('stateLbl').textContent = stateT.label; $('orbState').textContent = stateT.label; $('orbSub').textContent = stateT.sub; ctx?.invalidate?.(); }

  // ---------- palettes: model + armed skill ----------
  const MODELS = [{ n: 'Yogi Flux', c1: '#7c5cff', c2: '#38e8ff' }, { n: 'Yogi Pro', c1: '#4d6bff', c2: '#38e8ff' }, { n: 'Yogi Mini', c1: '#38e8ff', c2: '#2b6bff' }];
  const SKILLS = [{ k: 'Projects', d: 'The GenAI systems he has built — RAG, agents, MCP.', c: '#38e8ff', c2: '#2b6bff', e: '</>', shape: 2.2, a: 'projects' }, { k: 'Stack', d: 'LangGraph, RAG, fine-tuning, and the backend tools he uses.', c: '#7c5cff', c2: '#38e8ff', e: 'Aa', shape: 1.1, a: 'stack' }, { k: 'Experience', d: 'Internship, hackathons, and hands-on engineering work.', c: '#5b8cff', c2: '#38e8ff', e: '%', shape: 1.8, a: 'experience' }, { k: 'RAG & Agents', d: 'Self-correcting RAG and multi-agent workflows on LangGraph.', c: '#9b8cff', c2: '#5b8cff', e: '◎', shape: 1.5, a: 'projects' }, { k: 'Fine-tuning', d: 'QLoRA/LoRA on 7B models (Qwen2.5, Mistral) — low-VRAM training.', c: '#7c5cff', c2: '#4d6bff', e: '#', shape: 1.0, a: 'stack' }, { k: 'Contact', d: 'How to reach Yogeshwaran for roles and collaborations.', c: '#38e8ff', c2: '#7c5cff', e: '*', shape: 3.0, a: 'contact' }];
  let model = 0, skill = -1, cre = .6, spd = .6;
  const col = { c1: new THREE.Color(MODELS[0].c1), c2: new THREE.Color(MODELS[0].c2), t1: new THREE.Color(MODELS[0].c1), t2: new THREE.Color(MODELS[0].c2) };
  function applyPalette() {
    if (dead) return;
    const a = skill >= 0 ? SKILLS[skill] : { c: MODELS[model].c1, c2: MODELS[model].c2 };
    col.t1.set(skill >= 0 ? a.c : MODELS[model].c1); col.t2.set(skill >= 0 ? a.c2 : MODELS[model].c2);
    document.documentElement.style.setProperty('--c1', '#' + col.t1.getHexString()); document.documentElement.style.setProperty('--c2', '#' + col.t2.getHexString()); ctx?.invalidate?.();
    $('modelName').textContent = MODELS[model].n + (skill >= 0 ? ' · ' + SKILLS[skill].k + ' skill' : ' · online');
  }

  // ---------- 3D orb ----------
  let orb = null, halo = null, rings = [], ripples = [], tokens = null, group = null, ctx = null;
  // Scene colours match the reference violet/cyan palette (full brightness;
  // CSS variables and the orb uniforms share the same blue identity).
  const SCENE_MUL = 1;
  const U = { uTime: { value: 0 }, uAmp: { value: .22 }, uFreq: { value: 1.3 }, uSpd: { value: .35 }, uKick: { value: 0 }, uC1: { value: col.c1.clone().multiplyScalar(SCENE_MUL) }, uC2: { value: col.c2.clone().multiplyScalar(SCENE_MUL) }, uPt: { value: new THREE.Vector2() }, uShape: { value: 1.2 }, uErr: { value: 0 } };
  const NOISE = /* glsl */`
  float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fb3(vec3 p){ return vn3(p) * .55 + vn3(p * 2.1 + 3.) * .3 + vn3(p * 4.3 + 7.) * .15; }`;
  const OVERT = NOISE + /* glsl */`
  uniform float uTime, uAmp, uFreq, uSpd, uKick, uShape; varying vec3 vP; varying float vN; varying vec3 vW; varying vec3 vNr;
  float dispAt(vec3 n) {
    float t = uTime * uSpd;
    float nz = fb3(n * uFreq * uShape + vec3(t * .6, t * .4, -t * .5));
    float spike = pow(max(0., fb3(n * uFreq * 2.6 * uShape - t * .5) - .52), 2.) * 3. * uAmp;
    return (nz - .45) * uAmp * 2.0 + spike * .3 + uKick * .22 * sin(n.y * 9. - uTime * 14.) * (.5 + nz);
  }
  void main() {
    vec3 n = normalize(position);
    vec3 t1 = normalize(cross(n, vec3(0., 1., .001))), t2 = cross(n, t1); float e = .02;
    float d0 = dispAt(n); vec3 n1 = normalize(n + t1 * e), n2 = normalize(n + t2 * e);
    vec3 p0 = n * (1. + d0), p1 = n1 * (1. + dispAt(n1)), p2 = n2 * (1. + dispAt(n2));
    vNr = normalize(mat3(modelMatrix) * normalize(cross(p1 - p0, p2 - p0)));
    vec3 p = position * (1. + d0);
    vP = p; vN = fb3(n * 1.7 + uTime * uSpd * .2); vW = (modelMatrix * vec4(p, 1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
  }`;
  const OFRAG = NOISE + /* glsl */`
  uniform float uTime, uKick, uErr, uSpd; uniform vec3 uC1, uC2; uniform vec2 uPt; varying vec3 vP; varying float vN; varying vec3 vW; varying vec3 vNr;
  void main() {
    vec3 nrm = normalize(vNr); vec3 v = normalize(cameraPosition - vW);
    float fr = pow(1. - max(0., dot(nrm, v)), 3.2);
    float body = fb3(vP * 2.2 + uTime * uSpd * .25);
    vec3 deep = uC1 * .16;
    vec3 base = mix(deep, uC1 * .8, smoothstep(.3, .75, vN * .6 + body * .6));
    float veins = smoothstep(.07, .0, abs(fract(vN * 6. + body + uTime * uSpd * .2) - .5) - .41);
    vec3 L = normalize(vec3(uPt * 2.2 + vec2(-.4, .6), 1.));
    float dif = max(0., dot(nrm, L));
    float spec = pow(max(0., dot(reflect(-L, nrm), v)), 40.);
    vec3 c = base * (.28 + .7 * dif) + uC2 * fr * .6 + veins * uC2 * .5 + spec * .45 + vec3(uKick) * uC2 * .12;
    c = mix(c, vec3(1., .1, .2) * (.25 + fr), uErr);
    gl_FragColor = vec4(min(c, vec3(1.1)), 1.);
  }`;
  const HVERT = /* glsl */`
  attribute vec4 aSeed; uniform float uTime, uKick, uSpd; uniform vec3 uC1, uC2; varying vec3 vC;
  void main() {
    float a = aSeed.x * 6.28318, b = acos(aSeed.y * 2. - 1.), r = 2.4 + aSeed.z * 1.6 + uKick * .5 * aSeed.w;
    float w = uTime * (.05 + aSeed.w * .12) * (.4 + uSpd * .6);
    vec3 p = r * vec3(sin(b) * cos(a + w), cos(b) * .75, sin(b) * sin(a + w));
    vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv; gl_PointSize = clamp((1.5 + aSeed.w * 2. + uKick * 3.) * 190. / -mv.z, 1., 14.);
    vC = mix(uC1, uC2, aSeed.z) * (.35 + .5 * aSeed.w + uKick * .5);
  }`;
  const HFRAG = 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord - .5; float k = 1. - smoothstep(0., .5, length(q)); gl_FragColor = dev3Additive(vC * k * k); }';
  const TVERT = 'attribute float aS; uniform vec3 uC; varying float vS; void main(){ vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = aS * 220. / -mv.z; vS = aS; }';
  const TFRAG = 'uniform vec3 uC; varying float vS; void main(){ vec2 q = gl_PointCoord - .5; float k = 1. - smoothstep(0., .5, length(q)); gl_FragColor = dev3Additive((uC + .3) * k * k * 1.3); }';

  function build(c) {
    group = new THREE.Group(); c.scene.add(group);
    // detail 32: silhouette sagitta is <0.005px at orb screen size, ~2.2x fewer
    // vertices than detail 48 for the 3x-FBM finite-difference vertex shader.
    orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 32), new THREE.ShaderMaterial({ vertexShader: OVERT, fragmentShader: OFRAG, uniforms: U })); group.add(orb);
    const N = 5200, g = new THREE.BufferGeometry(), seed = new Float32Array(N * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    halo = new THREE.Points(g, additiveMaterial({ vertexShader: HVERT, fragmentShader: HFRAG, uniforms: U })); halo.frustumCulled = false; group.add(halo);
    for (let i = 0; i < 3; i++) {
      const m = additiveMaterial({ vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 uC; uniform float uA; void main(){ gl_FragColor = dev3Additive(uC * uA); }', uniforms: { uC: { value: col.c2.clone().multiplyScalar(SCENE_MUL) }, uA: { value: .35 } } });
      const r = new THREE.Mesh(new THREE.TorusGeometry(2.05 + i * .32, .008, 6, 220), m); r.rotation.set(1.1 + i * .5, i * .8, 0); group.add(r); rings.push(r);
    }
    for (let i = 0; i < 4; i++) {
      const m = additiveMaterial({ vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 uC; uniform float uA; void main(){ gl_FragColor = dev3Additive(uC * uA); }', uniforms: { uC: { value: new THREE.Color() }, uA: { value: 0 } }, side: THREE.DoubleSide });
      const r = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 128), m); r.visible = false; r.userData = { age: 9 }; group.add(r); ripples.push(r);
    }
    const TN = 48, tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TN * 3), 3)); tg.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(TN), 1));
    tokens = new THREE.Points(tg, additiveMaterial({ vertexShader: TVERT, fragmentShader: TFRAG, uniforms: { uC: { value: col.c2.clone().multiplyScalar(SCENE_MUL) } } })); tokens.frustumCulled = false; tokens.userData = { items: Array.from({ length: TN }, () => ({ t: 9, from: new THREE.Vector3(), d: 1 })) }; group.add(tokens);
  }
  function ripple(strength = 1, size = 1) { if (reduceMotion) return;
    const r = ripples.find((x) => !x.visible); if (!r || !ctx) return; r.visible = true; r.userData = { age: 0, s: strength, k: size }; r.material.uniforms.uC.value.copy(col.c2).multiplyScalar(SCENE_MUL);
    r.lookAt(ctx.camera.position.clone().sub(group.position));
  }
  function absorbTokens(n = 26) {
    if (!tokens) return;
    const it = tokens.userData.items; let c = 0;
    for (const o of it) if (o.t >= 1 && c < n) { c++; o.t = -Math.random() * .35; o.d = .7 + Math.random() * .5; o.from.set(-9 - Math.random() * 2, -3.2 + (Math.random() - .5) * 1.6, 1 + Math.random() * 2); }
  }

  // ---------- scene boot ----------
  const POS = { chat: { x: 3.1, y: 0, z: 0, s: 1 }, skills: { x: 0, y: .6, z: -3.8, s: .85 }, settings: { x: 3.1, y: 0, z: -.5, s: 1.12 } };
  let view = 'chat', kick = 0, pop = 0, errT = 0;
  // Non-blocking scene boot: chat UI, handlers and local replies initialize
  // immediately below; the WebGL orb attaches as soon as its modules/GPU are ready.
  let sceneBooted = false;
  const initScene = () => {
    if (sceneBooted || dead) return;
    sceneBooted = true;
    const canvasEl = $('cv');
    if (!canvasEl) return;
    bootScene({ canvas: canvasEl, background: null, camera: { fov: 42, position: [0, 0, 9], far: 80 }, exposure: .9, maxPixelRatio: 1.6, env: false, bloom: { strength: .3, radius: .6, threshold: 1.1 }, autoStart: false,
      onResize: () => {}, onFrame: ({ t, dt }) => { if (!dead && ctx && group) frame(t, dt); } })
      .then(async (c) => {
        if (!c) return;
        if (dead) { disposeCtx(c); return; }
        ctx = c;
        build(ctx);
        // Snap to the active view in case the user already switched tabs while WebGL loaded
        const nar = ctx.size.w < 820, P = POS[view];
        group.position.set(nar ? 0 : P.x, nar ? (view === 'chat' ? 1.2 : P.y + .8) : P.y, P.z);
        group.scale.setScalar((nar ? .5 : 1) * P.s);
        applyPalette();
        col.c1.copy(col.t1); col.c2.copy(col.t2);
        // Compile/link the orb + halo + ring shaders on driver threads (KHR_parallel_shader_compile)
        // BEFORE starting the render loop. Calling getProgramParameter(LINK_STATUS) synchronously on
        // frame 1 otherwise blocks the main thread for ~1s on ANGLE/D3D11 mid-entrance.
        if (ctx.renderer && ctx.renderer.compileAsync) {
          const task = ctx.renderer.compileAsync(ctx.scene, ctx.camera).catch(() => {});
          c.__compileTask = task;
          try { await task; } catch {}
          if (c.__compileTask === task) c.__compileTask = null;
        }
        if (dead || ctx !== c) { disposeCtx(c); return; }
        ctx.start();
        if (!isShot && !reduceMotion) {
          group.scale.setScalar(.2);
          later(() => bigPulse(.9), 200);
        }
      })
      .catch(() => { sceneBooted = false; });
  };
  const flashEl = $('flash');
  function frame(t, dt) {
    dt = Math.min(Math.max(dt || 1 / 60, 1 / 240), .05);
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 3);   // reduced motion: snap every ease to its end state
    for (const key of ['amp', 'freq', 'spd', 'ring']) cur[key] += (stateT[key] * (key === 'amp' ? (.55 + cre * .9) : 1) - cur[key]) * k;
    kick *= Math.exp(-dt * 4.5); errT *= Math.exp(-dt * 3);
    col.c1.lerp(col.t1, k); col.c2.lerp(col.t2, k);
    U.uC1.value.copy(col.c1).multiplyScalar(SCENE_MUL); U.uC2.value.copy(col.c2).multiplyScalar(SCENE_MUL);
    U.uTime.value = t; U.uAmp.value = cur.amp * (1 + kick * .5); U.uFreq.value = cur.freq; U.uSpd.value = cur.spd; U.uKick.value = kick; U.uErr.value = Math.min(1, errT);
    U.uShape.value += ((skill >= 0 ? SKILLS[skill].shape : 1.2) - U.uShape.value) * k;
    const nar = ctx.size.w < 820, P = POS[view];
    const tx = nar ? 0 : P.x, ty = nar ? (view === 'chat' ? 1.2 : P.y + .8) : P.y, tsc = (nar ? .5 : 1) * P.s * (1 + pop * .12);
    group.position.x += (tx - group.position.x) * k; group.position.y += (ty - group.position.y) * k; group.position.z += (P.z - group.position.z) * k;
    const sc = group.scale.x + (tsc - group.scale.x) * Math.min(1, dt * 5); group.scale.setScalar(sc); pop *= Math.exp(-dt * 5);
    // the orb leans toward the cursor and its highlight follows it
    U.uPt.value.x += (ctx.pointer.x - U.uPt.value.x) * .08; U.uPt.value.y += (-ctx.pointer.y - U.uPt.value.y) * .08;
    orb.rotation.y += dt * .12 * (.4 + cur.spd); orb.rotation.x += (-ctx.pointer.y * .25 - orb.rotation.x) * .05;
    halo.rotation.y = U.uPt.value.x * .25; halo.rotation.x = -U.uPt.value.y * .15;
    rings.forEach((r, i) => { r.rotation.z += dt * cur.ring * (.4 + i * .25); r.rotation.x += dt * cur.ring * .12 * (i % 2 ? 1 : -1); r.material.uniforms.uC.value.copy(col.c2).multiplyScalar(SCENE_MUL); r.material.uniforms.uA.value = .22 + Math.min(.5, cur.ring * .18) + kick * .4; });
    for (const r of ripples) if (r.visible) { r.userData.age += dt; const a = r.userData.age; r.scale.setScalar(1.7 + a * 5.5 * r.userData.k); r.material.uniforms.uA.value = Math.max(0, 1 - a / .95) * .5 * r.userData.s; if (a > .95) r.visible = false; }
    // token particles fly into the orb when you send
    const pa = tokens.geometry.attributes.position, sa = tokens.geometry.attributes.aS;
    tokens.userData.items.forEach((o, i) => {
      if (o.t >= 1) { sa.array[i] = 0; return; }
      o.t += dt * o.d * 1.4; const e = Math.max(0, o.t), q = e * e * (3 - 2 * e);
      const tx2 = (1 - q) * o.from.x, ty2 = (1 - q) * o.from.y + Math.sin(q * Math.PI) * 1.4, tz2 = (1 - q) * o.from.z;
      pa.array[i * 3] = tx2; pa.array[i * 3 + 1] = ty2; pa.array[i * 3 + 2] = tz2; sa.array[i] = e <= 0 ? 0 : .09 + (1 - q) * .08;
      if (o.t >= 1) { kick = Math.min(1, kick + .08); }
    });
    pa.needsUpdate = true; sa.needsUpdate = true;
    tokens.material.uniforms.uC.value.copy(col.c2).multiplyScalar(SCENE_MUL);
    ctx.camera.position.x += (ctx.pointer.x * .5 - ctx.camera.position.x) * .04; ctx.camera.position.y += (-ctx.pointer.y * .35 - ctx.camera.position.y) * .04; ctx.camera.lookAt(0, 0, 0);
  }
  const bigPulse = (a = 1) => { kick = Math.min(1.2, kick + .7 * a); pop = Math.min(1.4, pop + a); ripple(a, 1); if (!reduceMotion) gsap.fromTo(flashEl, { opacity: .3 * a }, { opacity: 0, duration: .55, ease: 'power2.out' }); };

  // ---------- chat ----------
  const msgs = $('msgs'), inp = $('inp'), send = $('send'), chips = $('chips');
  let streaming = null, lastQ = '';
  function addMsg(role, html) { const d = document.createElement('div'); d.className = 'ac-msg ' + (role === 'u' ? 'u' : 'a'); d.innerHTML = html; msgs.append(d); msgs.scrollTop = msgs.scrollHeight; if (!reduceMotion && !isShot) gsap.from(d, { y: 22, opacity: 0, scale: .96, duration: .5, ease: 'back.out(1.6)' }); return d; }
  function showChips(list) {
    chips.innerHTML = ''; list.forEach(([label, key]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ac-chip'; b.textContent = label; b.addEventListener('click', (e) => { shockwave(b, e, { color: '#' + col.t2.getHexString(), size: 5 }); ask(label); }); chips.append(b); });
    if (!reduceMotion && !isShot) gsap.from(chips.children, { y: 16, opacity: 0, scale: .9, duration: .5, stagger: .06, ease: 'back.out(2)' });
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function ask(q) {
    q = (q || '').trim(); if (!q || streaming || dead) return;
    lastQ = q; chips.innerHTML = ''; inp.value = ''; autosize();
    addMsg('u', esc(q)); absorbTokens(); bigPulse(.8);
    setState('thinking'); send.disabled = true;
    const a = addMsg('a', '<span class="ac-caret"></span>');
    await sleep(reduceMotion || isShot ? 200 : 900 + Math.random() * 400);
    if (dead) return;
    setState('speaking');
    const full = skill >= 0 && !/who|about|yogesh|yogi|project|built|stack|skill|tech|langgraph|llm|mcp|qlora|experience|intern|hackathon|contact|email|phone|hire|linkedin|github/i.test(q) ? `Focus: **${SKILLS[skill].k}**. ${SKILLS[skill].d}\n\n${REPLIES[SKILLS[skill].a] || REPLIES.hello}` : reply(q);
    streaming = { stop: false }; const me = streaming;
    // Keep the same average reveal speed (~2.5 chars per `base` ms) but commit
    // markdown DOM + scrollHeight layout at most ~30x/sec (was ~45-60 full
    // innerHTML re-parses/sec, a major main-thread jank source beside WebGL).
    const base = 46 - spd * 40, charMs = base / 2.5, startAt = performance.now();
    const fast = reduceMotion || isShot;
    let shown = 0, lastPaint = -1e9;
    while (!me.stop && !dead) {
      const now = performance.now();
      const target = fast ? full.length : Math.min(full.length, Math.floor((now - startAt) / charMs));
      if (target >= full.length || (target > shown && now - lastPaint >= 33)) {
        shown = target; lastPaint = now;
        a.innerHTML = md(full.slice(0, shown), shown < full.length); msgs.scrollTop = msgs.scrollHeight;
        kick = Math.min(1, kick + .12); if ((shown % 9) < 3) ripple(.35, .6);
      }
      if (shown >= full.length) break;
      await sleep(fast ? 4 : 24);
    }
    if (dead) return;
    a.innerHTML = md(full.slice(0, shown)) + '<div class="ac-acts"><button type="button" data-act="copy">Copy</button><button type="button" data-act="again">Regenerate</button></div>';
    a.dataset.full = full; streaming = null; send.disabled = false; setState('idle'); bigPulse(.5);
    document.body.dataset.replies = (+document.body.dataset.replies || 0) + 1;
    showChips(CHIPS.filter(([l]) => l !== q).slice(0, 3)); msgs.scrollTop = msgs.scrollHeight;
  }
  msgs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.copy !== undefined) { navigator.clipboard?.writeText(b.closest('.ac-code').querySelector('pre').textContent).catch(() => {}); b.textContent = 'Copied'; shockwave(b, e, { color: '#' + col.t2.getHexString(), size: 5 }); later(() => { if (b.isConnected) b.textContent = 'Copy'; }, 1400); }
    if (b.dataset.act === 'copy') { navigator.clipboard?.writeText(b.closest('.ac-msg').dataset.full || '').catch(() => {}); toast('Reply copied'); bigPulse(.4); }
    if (b.dataset.act === 'again') { b.closest('.ac-msg').remove(); ask(lastQ); }
  });
  $('form').addEventListener('submit', (e) => { e.preventDefault(); if (streaming) { streaming.stop = true; return; } ask(inp.value); lightSweep($('send')); });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('form').requestSubmit(); } });
  function autosize() { inp.style.height = 'auto'; inp.style.height = Math.min(110, inp.scrollHeight) + 'px'; }
  inp.addEventListener('input', () => { autosize(); if (streaming) return; kick = Math.min(1, kick + .5); if (inp.value && state !== 'listening') setState('listening'); if (!inp.value) setState('idle'); if (Math.random() < .35) ripple(.25, .5); });
  inp.addEventListener('focus', () => { if (!streaming) pop = Math.max(pop, .4); });

  // ---------- skills + settings ----------
  const skillsEl = $('skills');
  skillsEl.innerHTML = ''; // clear any SSR/previous render right before rebuilding
  SKILLS.forEach((s, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ac-skill'; b.style.setProperty('--sk', s.c); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<em>${esc(s.e)}</em><b>${s.k}</b><span>${s.d}</span>`; skillsEl.append(b);
    glare(b); b.addEventListener('click', (e) => { skill = skill === i ? -1 : i; skillsEl.querySelectorAll('.ac-skill').forEach((x, j) => x.setAttribute('aria-pressed', String(j === skill))); applyPalette(); bigPulse(1.1); shockwave(b, e, { color: s.c, size: 5 }); document.body.dataset.skill = skill; });
    if (!reduceMotion) { b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { rotationY: ((e.clientX - r.left) / r.width - .5) * 14, rotationX: -((e.clientY - r.top) / r.height - .5) * 14, transformPerspective: 700, duration: .4, overwrite: 'auto' }); }); b.addEventListener('pointerleave', () => gsap.to(b, { rotationX: 0, rotationY: 0, duration: .7, ease: 'elastic.out(1,.5)' })); }
  });
  const modelsEl = $('models');
  modelsEl.innerHTML = ''; // clear any SSR/previous render right before rebuilding
  MODELS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(i === 0)); b.innerHTML = `<i style="background:${m.c1};color:${m.c1}"></i>${m.n.replace('Yogi ', '')}`; b.addEventListener('click', (e) => { model = i; modelsEl.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); applyPalette(); bigPulse(1); shockwave(b, e, { color: m.c2, size: 5 }); }); modelsEl.append(b); });
  $('sCre').addEventListener('input', (e) => { cre = e.target.value / 100; $('vCre').textContent = e.target.value + '%'; kick = Math.min(1, kick + .25); });
  $('sSpd').addEventListener('input', (e) => { spd = e.target.value / 100; $('vSpd').textContent = e.target.value + '%'; kick = Math.min(1, kick + .25); });
  $('test').addEventListener('click', async () => { setState('thinking'); absorbTokens(30); bigPulse(1); await sleep(1100); if (dead) return; setState('speaking'); bigPulse(1); await sleep(1300); if (dead) return; setState('idle'); });

  // ---------- nav ----------
  const nav = $('nav'), pill = $('pill'), views = $('views'), tabs = [...nav.querySelectorAll('button')];
  const movePill = (btn, anim = true) => { const x = btn.offsetLeft, w = btn.offsetWidth; anim && !reduceMotion ? gsap.to(pill, { x, width: w, duration: .55, ease: 'elastic.out(1,.6)' }) : gsap.set(pill, { x, width: w }); };
  views.querySelectorAll('[data-split]').forEach((el) => { const t = el.textContent; el.textContent = ''; const w = document.createElement('span'); for (const ch of t) { const i = document.createElement('i'); i.textContent = ch; w.append(i); } el.append(w); });
  let busy = false, pendingView = null;
  async function go(name, instant = false) {
    if (dead) return;
    // Never drop a click made during a transition: queue the latest tab and run it next.
    if (busy) { if (name !== view) pendingView = name; return; }
    if (name === view) return;
    busy = true;
    const from = views.querySelector(`[data-view="${view}"]`), to = views.querySelector(`[data-view="${name}"]`);
    view = name; document.body.dataset.view = name; tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v === name))); movePill(tabs.find((b) => b.dataset.v === name), !instant);
    bigPulse(1.1);   // the orb flies to its new spot (frame() eases group.position) while the panels warp
    await pageTransition(from, to, { mode: 'warp', color: '#' + col.t2.getHexString(), signal: abort.signal, swap: () => { from.hidden = true; to.hidden = false; }, items: { from: [...from.children], to: [...to.children] } });
    if (dead) return;
    busy = false; ctx?.invalidate?.();
    const nextQueued = pendingView && pendingView !== view ? pendingView : null;
    pendingView = null;
    if (nextQueued) { go(nextQueued); return; }  // superseded view — skip its entrance flourish
    if (name === 'skills' && !reduceMotion) { gsap.fromTo('.ac-vh h2 i', { yPercent: 110, rotateX: -80, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: .8, stagger: .05, ease: 'expo.out' }); gsap.from('.ac-skill', { y: 40, opacity: 0, scale: .9, duration: .7, stagger: .06, ease: 'back.out(1.6)' }); }
    if (name === 'chat') inp.focus({ preventScroll: true });
  }
  tabs.forEach((b) => b.addEventListener('click', () => go(b.dataset.v)));
  nav.addEventListener('keydown', (e) => { const i = tabs.indexOf(document.activeElement); if (i < 0) return; if (e.key === 'ArrowRight') tabs[(i + 1) % 3].focus(); if (e.key === 'ArrowLeft') tabs[(i + 2) % 3].focus(); });

  // ---------- boot (synchronous: chat is interactive on arrival) ----------
  // Clear chat containers populated by any earlier boot (skills/models were
  // already rebuilt above — clearing them here would wipe them permanently).
  msgs.innerHTML = ''; chips.innerHTML = '';
  inp.value = ''; inp.style.height = 'auto'; send.disabled = false; busy = false;
  gsap.set(views, { clearProps: 'perspective' });
  views.querySelectorAll('[data-view]').forEach((s) => { s.hidden = s.dataset.view !== 'chat'; });
  tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v === 'chat')));
  document.body.dataset.replies = '0'; document.body.dataset.skill = '-1';
  applyPalette(); setState('idle');
  addMsg('a', md(REPLIES.hello)); showChips(CHIPS);
  const sv = params.get('view');
  if (sv && POS[sv] && sv !== 'chat') { views.querySelector('[data-view="chat"]').hidden = true; views.querySelector(`[data-view="${sv}"]`).hidden = false; view = sv; document.body.dataset.view = sv; tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v === sv))); }
  if (params.get('skill')) { skill = +params.get('skill'); skillsEl.children[skill]?.setAttribute('aria-pressed', 'true'); applyPalette(); col.c1.copy(col.t1); col.c2.copy(col.t2); }
  movePill(tabs.find((b) => b.dataset.v === view), false);
  // Boot the WebGL orb AFTER the chat's first paint and past its entrance
  // choreography (tracked timer -> cancelled on teardown) so GL context
  // creation and shader linking never freeze the incoming route.
  rafLater(() => later(() => initScene(), reduceMotion || isShot ? 30 : 650));
  if (!isShot && !reduceMotion) {
    gsap.from('.ac-top > *', { y: -30, opacity: 0, duration: .9, stagger: .12, ease: 'expo.out' });
    gsap.from('.ac-chat, .ac-set, .ac-vh', { x: -60, opacity: 0, duration: 1, ease: 'expo.out', delay: .15 });
  }
  if (params.get('ask')) later(() => ask(params.get('ask')), 700);
  if (params.get('type')) { inp.value = params.get('type'); inp.dispatchEvent(new Event('input')); }
}
window.__aethraBoot = startAssistant;
