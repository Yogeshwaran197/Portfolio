/**
 * data.ts — single source of truth for all portfolio content.
 * Every value here comes from Yogeshwaran's resume / stated facts only.
 * GitHub project URLs are PLACEHOLDERS until real repo links exist.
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
    "Final-year AI & Data Science student building production-style GenAI systems: self-correcting RAG, multi-agent workflows with human approval, and MCP integrations.",
  email: "d.yogeshwaran62@gmail.com",
  phone: "+91-8015859296",
  location: "Coimbatore, India",
  linkedin: "https://linkedin.com/in/yogeshwaran-d-snsce",
  github: "https://github.com/Yogeshwaran197",
  availability:
    "Open to AI/ML Engineer internships (PPO potential) and 2027-batch full-time roles.",
} as const;

/** Header nav — mono text links, no chrome (matches reference). */
export const navLinks = [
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
    role: "B.E. AI & Data Science · SNS College of Engineering, Anna University, Coimbatore",
    lede: "Coursework: Machine Learning, Deep Learning, NLP, Data Structures, Statistics, DBMS.",
    didLabel: "What I did",
    did: [
      "Peer Mentor — taught juniors Python, Git and Hugging Face.",
      "PrepInsta certifications: NLP & Deep Learning (Oct 2024), Cloud Computing (Feb 2024), Data Science (Nov 2023).",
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
    theme: "light",
  },
  {
    id: "projects",
    year: "2026",
    indexName: "Projects",
    heading: "2026",
    role: "Projects · Production-style GenAI systems",
    lede: "Three builds covering self-correcting RAG, multi-agent workflows with human approval, and MCP integrations.",
    projects: [
      { title: "HybridRAG Agent", caseId: "hybridrag", tag: "case" },
      { title: "TripMate AI", caseId: "tripmate", tag: "case" },
      { title: "Corrective RAG (CRAG) Pipeline", caseId: "crag", tag: "case" },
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
  /** PLACEHOLDER — replace with the real repo URL */
  github: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "hybridrag",
    counter: "Case 1 / 3 · 2026",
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
    github: "https://github.com/Yogeshwaran197/hybridrag-agent", // PLACEHOLDER
  },
  {
    id: "tripmate",
    counter: "Case 2 / 3 · 2026",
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
    github: "https://github.com/Yogeshwaran197/tripmate-ai", // PLACEHOLDER
  },
  {
    id: "crag",
    counter: "Case 3 / 3 · 2026",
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
    github: "https://github.com/Yogeshwaran197/corrective-rag", // PLACEHOLDER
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
