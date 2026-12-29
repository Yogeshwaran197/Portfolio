/**
 * data.ts — single source of truth for all portfolio content.
 * Every value here comes from Yogeshwaran's resume / GitHub repos only.
 * Project URLs point at real repositories on github.com/Yogeshwaran197.
 */

/* ------------------------------------------------------------------ */
/* Identity                                                            */
/* ------------------------------------------------------------------ */

export const identity = {
  name: "Yogeshwaran D",
  shortName: "YD",
  nickname: "Yogi",
  headline: "GenAI & LLM Engineer | Agentic AI | RAG | MCP",
  introLine:
    "Final-year B.E. AI & Data Science student (graduating May 2027) building production-style GenAI systems: self-correcting RAG, supervisor-routed multi-agent workflows with human approval, and MCP tool integrations on LangGraph, plus QLoRA fine-tuned 7B models.",
  email: "d.yogeshwaran62@gmail.com",
  phone: "+91-8015859296",
  location: "Coimbatore, India",
  linkedin: "https://linkedin.com/in/yogeshwaran-d-snsce",
  github: "https://github.com/Yogeshwaran197",
  availability:
    "Seeking an AI/ML Engineer internship (PPO potential) or a 2027-batch full-time role.",
} as const;

/** Header nav — mono text links, no chrome (matches reference).
 *  Internal routes (href starting "/") render as Next links in the header. */
export const navLinks = [
  { label: "AI Assistant", href: "/assistant" },
  { label: "Email", href: "mailto:d.yogeshwaran62@gmail.com" },
  { label: "LinkedIn", href: "https://linkedin.com/in/yogeshwaran-d-snsce" },
  { label: "GitHub", href: "https://github.com/Yogeshwaran197" },
] as const;

/* ------------------------------------------------------------------ */
/* Timeline stops (chapters)                                           */
/* ------------------------------------------------------------------ */

export type Bullet = string;

export interface ChapterStop {
  id: string;
  /** Top line of the index item, e.g. "2017–18" */
  year: string;
  /** Bottom line of the index item, e.g. "12 Digital" */
  indexName: string;
  /** Big display heading in the panel (year range or label) */
  heading: string;
  /** Mono role/company line under the heading */
  role: string;
  /** Short lede paragraph */
  lede?: string;
  /** Optional secondary body paragraph */
  body?: string;
  /** "What I did" bullets */
  didLabel?: string;
  did?: Bullet[];
  /** Right column: team/meta line */
  team?: string;
  /** Right column: project rows (open the case overlay) */
  projects?: { title: string; caseId: string; tag?: string }[];
  /** Right column: plain detail lines (no overlay) */
  details?: { label: string; value: string }[];
  /** Scene background variant (drives canvas palette toggle) */
  theme: "dark" | "light";
}

export const chapters: ChapterStop[] = [
  {
    id: "intro",
    year: "Hi",
    indexName: "Intro",
    heading: "Yogeshwaran D",
    role: "GenAI & LLM Engineer | Agentic AI | RAG | MCP",
    lede: identity.introLine,
    theme: "dark",
  },
  {
    id: "education",
    year: "2023–27",
    indexName: "SNSCE",
    heading: "2023–27",
    role: "B.E. Artificial Intelligence & Data Science · SNS College of Engineering, Anna University",
    lede: "Aug 2023 – May 2027 · Coimbatore. Coursework: Machine Learning, Deep Learning, NLP, Data Structures, Statistics, DBMS.",
    didLabel: "What I did",
    did: [
      "Peer Mentor — taught juniors Python, Git and Hugging Face.",
      "PrepInsta certifications: NLP & Deep Learning (Oct 2024), Cloud Computing (Feb 2024), Data Science (Nov 2023).",
    ],
    details: [
      { label: "Institution", value: "SNS College of Engineering" },
      { label: "University", value: "Anna University" },
      { label: "Period", value: "Aug 2023 – May 2027" },
      { label: "Location", value: "Coimbatore, India" },
    ],
    theme: "light",
  },
  {
    id: "llm-finetuning",
    year: "2024",
    indexName: "LLM Fine-Tuning",
    heading: "2024",
    role: "LLM Fine-Tuning · Qwen2.5-7B & Mistral-7B",
    lede: "Fine-tuned a 7B model with 4-bit QLoRA on a free Kaggle T4 — ~65% less VRAM.",
    didLabel: "What I did",
    did: [
      "Built a reproducible 7B QLoRA config on Kaggle's free T4.",
      "Resolved TRL / PEFT / BitsAndBytes version conflicts and out-of-memory errors.",
      "Mistral-7B WhatsApp style-transfer experiment evaluated with ROUGE.",
    ],
    details: [
      { label: "Stack", value: "QLoRA · SFTTrainer · PEFT · BitsAndBytes · Kaggle" },
    ],
    theme: "dark",
  },
  {
    id: "hackathon",
    year: "2024",
    indexName: "College Hackathon",
    heading: "2024",
    role: "College Hackathon · Backend AI architecture lead",
    lede: "Led the backend AI architecture for a 5-agent LangGraph investment advisory with live yfinance/news data — working demo in 24 hours.",
    didLabel: "What I did",
    did: [
      "Designed and led the 5-agent LangGraph architecture.",
      "Wired live yfinance and news data into the agent graph.",
      "Shipped a working demo inside the 24-hour window.",
    ],
    details: [
      { label: "Role", value: "Backend AI architecture lead" },
      { label: "Build", value: "5-agent LangGraph investment advisory" },
      { label: "Data", value: "Live yfinance + news feeds" },
      { label: "Window", value: "24-hour demo" },
    ],
    theme: "light",
  },
  {
    id: "vdart",
    year: "Jun–Jul 25",
    indexName: "VDart",
    heading: "Jun–Jul 25",
    role: "Full Stack Developer Intern · VDart, Chennai",
    lede: "Worked across JavaScript frameworks and REST APIs in an agile team.",
    didLabel: "What I did",
    did: [
      "Built features across JavaScript frameworks and REST APIs.",
      "Participated in agile ceremonies and code reviews.",
      "Contributed to production deployments reviewed by senior engineers.",
    ],
    details: [
      { label: "Role", value: "Full Stack Developer Intern" },
      { label: "Company", value: "VDart, Chennai" },
      { label: "Period", value: "Jun – Jul 2025" },
      { label: "Work", value: "JavaScript frameworks · REST APIs" },
    ],
    theme: "dark",
  },
  {
    id: "odoo",
    year: "2025",
    indexName: "Odoo × SNS",
    heading: "2025",
    role: "Odoo × SNS Hackathon",
    lede: "Built an ERP workflow solution for the Odoo × SNS College hackathon.",
    didLabel: "What I did",
    did: [
      "Designed an ERP workflow solution on Odoo.",
      "Delivered the prototype within the hackathon timeline.",
    ],
    details: [
      { label: "Event", value: "Odoo × SNS College hackathon" },
      { label: "Year", value: "2025" },
      { label: "Build", value: "ERP workflow solution" },
      { label: "Delivered", value: "Prototype within the timeline" },
    ],
    theme: "light",
  },
  {
    id: "projects",
    year: "2026",
    indexName: "Projects",
    heading: "2026",
    role: "Projects · Production-style GenAI systems",
    lede: "Six builds from my repos: self-correcting RAG, multi-agent workflows with human approval, MCP integrations, and agentic tooling.",
    projects: [
      { title: "HybridRAG Agent", caseId: "hybridrag", tag: "RAG" },
      { title: "TripMate AI", caseId: "tripmate", tag: "MCP" },
      { title: "Corrective RAG (CRAG) Pipeline", caseId: "crag", tag: "RAG" },
      { title: "MailMind — Multi-Agent Email Assistant", caseId: "mailmind", tag: "Agents" },
      { title: "ReviewCrew — Multi-Agent PR Review", caseId: "reviewcrew", tag: "Agents" },
      { title: "TriageGraph — Support Ticket Triage", caseId: "triagegraph", tag: "RAG" },
    ],
    theme: "dark",
  },
  {
    id: "contact",
    year: "Now",
    indexName: "Contact",
    heading: "Now",
    role: "Let's build something",
    lede: identity.availability,
    details: [
      { label: "Email", value: identity.email },
      { label: "Phone", value: identity.phone },
      { label: "LinkedIn", value: "linkedin.com/in/yogeshwaran-d-snsce" },
      { label: "GitHub", value: "github.com/Yogeshwaran197" },
    ],
    theme: "light",
  },
];

/* ------------------------------------------------------------------ */
/* Case studies (overlay content)                                      */
/* ------------------------------------------------------------------ */

export interface CaseStudy {
  id: string;
  /** Bar counter text, e.g. "Case 1 / 3 · 2026" */
  counter: string;
  title: string;
  year: string;
  role: string;
  problem: string;
  approach: string[];
  /** Short outcome/result lines — stated facts only, no invented metrics */
  outcome: string[];
  stack: string[];
  /** Real repo URL on github.com/Yogeshwaran197 */
  github: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "hybridrag",
    counter: "Case 1 / 6 · 2026",
    title: "HybridRAG Agent",
    year: "2026",
    role: "Design & build (solo)",
    problem:
      "A RAG system that answers from its own documents but fails silently when retrieval is weak.",
    approach: [
      "Self-reflective loop: a grader node scores retrieved context and rewrites the query (max 2 retries) before falling back to web search.",
      "Hybrid retrieval — BM25 + vector ensemble — with Cohere rerank; chunks 1000/150.",
      "Persistent Chroma vector store built from PDFs and URLs.",
      "Tavily exposed as an MCP tool behind a human-approval interrupt.",
      "PostgreSQL checkpointer with thread id for durable conversation state.",
    ],
    outcome: [
      "Self-correcting answers: low-confidence retrievals trigger query rewrite and web fallback instead of a bad answer.",
      "Human approval gate before any external search runs.",
    ],
    stack: [
      "LangGraph",
      "ChromaDB",
      "BM25",
      "Cohere Rerank",
      "Tavily MCP",
      "PostgreSQL",
    ],
    github:
      "https://github.com/Yogeshwaran197/HybridRAG-Agent-Self-Reflective-RAG-with-Reranking-Live-Web-Search",
  },
  {
    id: "tripmate",
    counter: "Case 2 / 6 · 2026",
    title: "TripMate AI",
    year: "2026",
    role: "Design & build (solo)",
    problem:
      "Travel planning needs several live data sources coordinated without hallucinated details.",
    approach: [
      "Supervisor-routed LangGraph with an input guardrail and 5 specialist agents: Flight, Hotel, Weather, Budget, Itinerary.",
      "3 MCP servers — Tavily, AviationStack, custom OpenWeather — via langchain-mcp-adapters; tools loaded per call.",
      "FastAPI backend with a web UI and PDF export.",
      "interrupt() + PostgreSQL checkpointing for resumable planning sessions.",
    ],
    outcome: [
      "One supervisor delegates to live-data specialists instead of a single model guessing.",
      "Sessions survive restarts via checkpointing; users can interrupt and resume.",
    ],
    stack: [
      "LangGraph",
      "FastAPI",
      "MCP",
      "Groq",
      "PostgreSQL",
      "Tavily",
      "AviationStack",
    ],
    github:
      "https://github.com/Yogeshwaran197/TripMate-AI---A-Multi-Agent-Travel-Planner-with-LangGraph",
  },
  {
    id: "crag",
    counter: "Case 3 / 6 · 2026",
    title: "Corrective RAG (CRAG) Pipeline",
    year: "2026",
    role: "Design & build (solo)",
    problem:
      "Naive RAG trusts whatever it retrieves, even when the documents are irrelevant.",
    approach: [
      "Grades every retrieved document for relevance.",
      "Falls back to web search when confidence is low.",
      "Refines the context before generation.",
    ],
    outcome: [
      "Answers are grounded in verified context rather than weak retrievals.",
    ],
    stack: ["LangGraph", "LangChain", "Web Search"],
    github: "https://github.com/Yogeshwaran197/Corrective-Rag",
  },
  {
    id: "mailmind",
    counter: "Case 4 / 6 · 2026",
    title: "MailMind — Dynamic Multi-Agent Email Assistant",
    year: "2026",
    role: "Design & build (solo)",
    problem:
      "Different emails need different help — research, scheduling, task extraction — and a fixed pipeline runs everything every time.",
    approach: [
      "A planner reads the user's request and dynamically selects only the agents that request needs.",
      "Researcher, Scheduler and Task Extractor run in parallel instead of in series.",
      "Built on LangGraph as a multi-agent email assistant.",
    ],
    outcome: [
      "Only the selected agents run — the pipeline adapts per request.",
      "Specialist passes run concurrently, then feed the reply.",
    ],
    stack: ["LangGraph", "Multi-agent", "Parallel fan-out"],
    github:
      "https://github.com/Yogeshwaran197/MailMind-Dynamic-Multi-Agent-Email-Assistant",
  },
  {
    id: "reviewcrew",
    counter: "Case 5 / 6 · 2026",
    title: "ReviewCrew — Multi-Agent PR Review",
    year: "2026",
    role: "Design & build (solo)",
    problem:
      "Pull request review needs several specialist perspectives on the same diff, not one model's single opinion.",
    approach: [
      "Give it a PR URL — a team of specialized AI agents analyzes the code changes.",
      "Each agent covers its own concern over the same diff.",
      "The team's findings are consolidated into one review report.",
    ],
    outcome: [
      "Code changes get a multi-agent review report instead of a single-model pass.",
    ],
    stack: ["LangGraph", "Multi-agent", "GitHub PRs"],
    github: "https://github.com/Yogeshwaran197/ReviewCrew",
  },
  {
    id: "triagegraph",
    counter: "Case 6 / 6 · 2026",
    title: "TriageGraph — Support Ticket Triage",
    year: "2026",
    role: "Design & build (solo)",
    problem:
      "Support tickets arrive unstructured and need classification plus a grounded first reply.",
    approach: [
      "Classifies incoming tickets with LangGraph, LangChain and Groq.",
      "Hybrid RAG retrieval — Chroma + BM25 + Cohere rerank — grounds every draft.",
      "Drafts a grounded reply from the retrieved context.",
    ],
    outcome: [
      "Tickets are triaged and answered from retrieved evidence, not guessed.",
    ],
    stack: ["LangGraph", "LangChain", "Groq", "Chroma", "BM25", "Cohere Rerank"],
    github:
      "https://github.com/Yogeshwaran197/TriageGraph-Support-ticket-triage-graph-",
  },
];

/* ------------------------------------------------------------------ */
/* Skills (4 groups)                                                   */
/* ------------------------------------------------------------------ */

export interface SkillGroup {
  label: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    label: "Agents & Orchestration",
    items: [
      "LangGraph interrupt/resume + PostgreSQL checkpointing",
      "LangChain",
      "MCP",
      "Tool Calling",
      "Multi-Agent Systems",
      "Guardrails",
    ],
  },
  {
    label: "RAG",
    items: [
      "Hybrid Search BM25+vector",
      "Cohere Reranking",
      "Corrective/Self-Reflective RAG",
      "ChromaDB",
      "FAISS",
      "HuggingFace Embeddings",
    ],
  },
  {
    label: "LLMs & Fine-Tuning",
    items: [
      "Groq",
      "Gemini",
      "OpenRouter",
      "Ollama",
      "QLoRA/LoRA",
      "PEFT",
      "TRL",
      "BitsAndBytes",
      "Qwen2.5-7B",
      "Mistral-7B",
    ],
  },
  {
    label: "Backend & Tools",
    items: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Pydantic",
      "Streamlit",
      "JavaScript",
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "Git",
      "GitHub",
      "uv",
      "Kaggle",
      "Colab",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Derived                                                              */
/* ------------------------------------------------------------------ */

export const casesById: Record<string, CaseStudy> = Object.fromEntries(
  caseStudies.map((c) => [c.id, c])
);
