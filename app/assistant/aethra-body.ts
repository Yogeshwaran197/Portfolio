const WELCOME_HTML =
  '<div class="ac-msg a"><p>Hi — I\'m Yogi\'s portfolio assistant. I can tell you about his projects, stack, experience, or how to contact him.</p><p>Pick a suggestion below, or ask me anything about Yogeshwaran.</p></div>';

const CHIPS_HTML = [
  "Who is Yogeshwaran?",
  "Show me his projects",
  "What's his stack?",
  "How can I contact him?",
]
  .map((label) => `<button type="button" class="ac-chip">${label}</button>`)
  .join("");

const SKILLS_HTML = [
  { k: "Projects", d: "The GenAI systems he has built — RAG, agents, MCP.", c: "#38e8ff", e: "</>" },
  { k: "Stack", d: "LangGraph, RAG, fine-tuning, and the backend tools he uses.", c: "#7c5cff", e: "Aa" },
  { k: "Experience", d: "Internship, hackathons, and hands-on engineering work.", c: "#5b8cff", e: "%" },
  { k: "RAG & Agents", d: "Self-correcting RAG and multi-agent workflows on LangGraph.", c: "#9b8cff", e: "◎" },
  { k: "Fine-tuning", d: "QLoRA/LoRA on 7B models (Qwen2.5, Mistral) — low-VRAM training.", c: "#7c5cff", e: "#" },
  { k: "Contact", d: "How to reach Yogeshwaran for roles and collaborations.", c: "#38e8ff", e: "*" },
]
  .map(
    (s) =>
      `<button type="button" class="ac-skill wow-glare-host" style="--sk:${s.c}" aria-pressed="false"><em>${s.e}</em><b>${s.k}</b><span>${s.d}</span><i class="wow-glare" aria-hidden="true"></i></button>`
  )
  .join("");

const MODELS_HTML = [
  { label: "Flux", c: "#7c5cff" },
  { label: "Pro", c: "#4d6bff" },
  { label: "Mini", c: "#38e8ff" },
]
  .map(
    (m, i) =>
      `<button type="button" aria-pressed="${i === 0 ? "true" : "false"}"><i style="background:${m.c};color:${m.c}"></i>${m.label}</button>`
  )
  .join("");

export const AETHRA_BODY = `
  <canvas class="ac-canvas" id="cv" aria-label="Living AI orb"></canvas><div class="ac-vig"></div><div class="ac-flash" id="flash"></div>
  <header class="ac-top">
    <a class="ac-brand ac-brand-home" href="/" aria-label="Home"><span class="ac-dot" aria-hidden="true"></span>Home</a>
    <nav class="ac-nav" id="nav" role="tablist" aria-label="Sections">
      <i class="ac-pill" id="pill" aria-hidden="true"></i>
      <button role="tab" aria-selected="true" data-v="chat">Chat</button>
      <button role="tab" aria-selected="false" data-v="skills">Skills</button>
      <button role="tab" aria-selected="false" data-v="settings">Settings</button>
    </nav>
  </header>
  <p class="ac-orbtag" id="orbtag"><b id="orbState">Idle</b><span id="orbSub">Ask about Yogeshwaran</span></p>
  <div class="ac-views" id="views">
    <section class="ac-view" data-view="chat" aria-label="Chat">
      <div class="ac-chat ac-glass">
        <div class="ac-chead"><div><b>Yogeshwaran's assistant</b><small id="modelName">Yogi Flux · online</small></div><span class="ac-state" id="stateLbl">Idle</span></div>
        <div class="ac-msgs" id="msgs" aria-live="polite">${WELCOME_HTML}</div>
        <div class="ac-chips" id="chips">${CHIPS_HTML}</div>
        <form class="ac-comp" id="form" autocomplete="off">
          <textarea id="inp" rows="1" placeholder="Ask about Yogi..." aria-label="Message"></textarea>
          <button class="ac-send" id="send" type="submit" aria-label="Send"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
        </form>
      </div>
    </section>
    <section class="ac-view" data-view="skills" aria-label="Skills" hidden>
      <div class="ac-vh"><p class="ac-k">Focus areas</p><h2 data-split>Skills</h2><p>Pick a focus and the orb reshapes around it. Each one tunes how I talk about Yogeshwaran's work.</p></div>
      <div class="ac-skills" id="skills">${SKILLS_HTML}</div>
    </section>
    <section class="ac-view" data-view="settings" aria-label="Settings" hidden>
      <div class="ac-set ac-glass">
        <div><p class="ac-k" style="font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:var(--c2);font-weight:600">Assistant settings</p><h2 style="font-size:30px;letter-spacing:-.03em;margin-top:6px">Tune the orb</h2></div>
        <div class="ac-models" id="models" role="group" aria-label="Model">${MODELS_HTML}</div>
        <label class="ac-row">Creativity <span id="vCre">60%</span><input id="sCre" type="range" min="0" max="100" value="60"></label>
        <label class="ac-row">Reply speed <span id="vSpd">60%</span><input id="sSpd" type="range" min="10" max="100" value="60"></label>
        <button class="ac-test" id="test" type="button">Test the mind</button>
      </div>
    </section>
  </div>
`;
