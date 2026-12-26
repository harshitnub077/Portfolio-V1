// Every fact on the site lives here. GitHub numbers are live; see src/lib/github.ts.

export const profile = {
  name: "Harshit Kudhial",
  url: "https://portfolio-ftw.vercel.app",
  role: "AI/ML engineer and WorldQuant research consultant",
  email: "harshitkudhial@gmail.com",
  resume: "/Harshit-Kudhial-Resume.pdf",
  intro: "AI/ML engineer in Delhi. Research consultant at WorldQuant.",
  statement: "I train models, build RAG systems and hunt for trading signals. Then I try hard to break them. What survives, ships.",
};

export const links = [
  { label: "GitHub", href: "https://github.com/harshitnub077" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/harshit-kudhial" },
  { label: "LeetCode", href: "https://leetcode.com/u/WlKY4dkoJU/" },
  { label: "GeeksforGeeks", href: "https://www.geeksforgeeks.org/profile/harshitttt077" },
  { label: "X", href: "https://x.com/harshitnub077" },
];

export const sections = [
  { id: "worldquant", label: "WorldQuant" },
  { id: "projects", label: "Projects" },
  { id: "open-source", label: "Open source" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export const worldquant = {
  dates: "Research Consultant, November 2026 to now, remote",
  facts: [
    { figure: "205+", text: "alphas submitted since September 2026, each past the Sharpe, turnover and correlation checks" },
    { figure: "Top 1%", text: "of 16,175 entrants in the CAC2026 competition" },
    { figure: "Gold", text: "level reached in the WorldQuant Challenge", href: "/work/worldquant-gold.webp", link: "See the certificate" },
  ],
};

export type Project = {
  slug: string;
  name: string;
  line: string;
  when: string;
  team: string;
  stack: string[];
  repo: string;
  demo?: string;
  problem: string;
  built: string[];
  learned: string;
};

export const projects: Project[] = [
  {
    slug: "toxgraph",
    name: "ToxGraph",
    line: "Screens molecules for toxicity across 12 lab assays, and says when it shouldn’t be trusted.",
    when: "October 2026",
    team: "Team of five",
    stack: ["PyTorch Geometric", "RDKit", "scikit-learn", "XGBoost", "Streamlit"],
    repo: "https://github.com/harshitnub077/AML_DL-Project",
    problem:
      "Toxicity models look excellent when the test molecules resemble the training ones. A chemist needs to know how they do on chemical families nobody has measured yet.",
    built: [
      "Four graph neural networks (GCN, GINE, AttentiveFP and a hybrid) against fingerprint baselines, on more than 7,600 compounds from Tox21.",
      "Scaffold splits, so no chemical family appears in both training and test, repeated over three seeds.",
      "An ensemble of a random forest and a graph network that reached 0.844 ROC-AUC, against 0.792 for logistic regression.",
      "A demo that masks atoms one at a time to show what drove a prediction, and labels molecules that fall outside the training data before it shows any score.",
    ],
    learned:
      "The plain random forest beat every graph network on its own. The graphs still earned their place: they fail on different molecules, so the ensemble beats both.",
  },
  {
    slug: "cognify",
    name: "Cognify",
    line: "Reads the videos in your feed and scores them against what you said you wanted to learn.",
    when: "December 2025",
    team: "Solo",
    stack: ["Python", "LangChain", "Qdrant", "FastAPI", "PostgreSQL", "React"],
    repo: "https://github.com/harshitnub077/Cognify",
    demo: "https://cognify-beige.vercel.app",
    problem:
      "Feeds are tuned for watch time. Cognify checks each video against a goal you wrote yourself and tells you whether it helps.",
    built: [
      "A RAG pipeline that splits transcripts by meaning and retrieves the passages an LLM needs to score a video against your goals.",
      "A semantic cache that reuses an earlier answer when a new question is at least 0.88 similar, which cuts repeat LLM calls.",
      "Fallback across three LLM providers, so one outage doesn’t stop scoring.",
    ],
    learned:
      "The unglamorous parts decide whether an LLM product is usable: caching, fallbacks, and measuring the same retrieval path the API really uses.",
  },
  {
    slug: "metrolens",
    name: "MetroLens",
    line: "Turns a phone photo of a product label into a measurement an inspector can defend.",
    when: "September 2026",
    team: "Smart India Hackathon",
    stack: ["Node.js", "Gemini", "Llama 3.2 Vision", "Tesseract"],
    repo: "https://github.com/harshitnub077/SIH2026-Prototype-v1",
    problem:
      "Indian law sets a minimum height for the print on packaging. An inspector in a shop can see that a price is printed, but not whether it is tall enough.",
    built: [
      "OCR that falls back from Gemini to Llama 3.2 Vision to offline Tesseract, so it still works without a connection.",
      "Scale recovered from a reference card in the photo, which turns pixels into millimetres.",
      "Packaging law written as a rules engine. Every verdict cites the rule and carries its measurement uncertainty, and 82 tests cover it.",
    ],
    learned: "A verdict without an error bar doesn’t survive an appeal. Uncertainty had to be part of the answer, not a footnote.",
  },
  {
    slug: "notforgotten",
    name: "NotForgotten",
    line: "A study tutor that brings back what you’re about to forget.",
    when: "April 2026",
    team: "Solo",
    stack: ["LangGraph", "ChromaDB", "FastAPI", "SQLite", "TypeScript"],
    repo: "https://github.com/harshitnub077/NotForgotten",
    problem: "Most RAG tutors fetch whatever sounds closest to your question. They have no idea what you already know, or what is slipping.",
    built: [
      "Retrieval that blends semantic similarity with urgency, so fading concepts are pulled up first.",
      "Memory modelled with the Ebbinghaus forgetting curve and scheduled with SM-2.",
      "A LangGraph agent that retrieves, explains and assesses, then loops back to teach again when you rate your understanding 2 or lower.",
    ],
    learned: "Changing what retrieval optimises for changed the whole system underneath it.",
  },
  {
    slug: "recto",
    name: "Recto",
    line: "Ranks 100,000 candidates in under three minutes on a CPU, with no LLM.",
    when: "June 2026",
    team: "Team of two",
    stack: ["Python", "scikit-learn", "Pandas", "Docker", "Streamlit"],
    repo: "https://github.com/harshitnub077/Recto",
    demo: "https://rectoo.streamlit.app",
    problem:
      "A hackathon dataset of 100,000 profiles was salted with fakes that stuff keywords to fool search. The rules: five minutes, CPU only, no internet.",
    built: [
      "Five layers in order: hard rejections, depth of real career history, rare skills, a TF-IDF similarity boost, and a deterministic sort.",
      "A coherence check that compares claimed skills with actual job history and pushes keyword stuffers down.",
      "The same input gives a byte-identical ranking every time, inside an offline Docker image.",
    ],
    learned: "When people are gaming the input, knowing what to reject matters more than a cleverer way to match.",
  },
  {
    slug: "bidforge",
    name: "BidForge",
    line: "Drafts full proposals from an RFP without letting the LLM touch the tables.",
    when: "June 2026",
    team: "Solo",
    stack: ["Next.js", "FastAPI", "Supabase", "Gemini", "pgvector"],
    repo: "https://github.com/harshitnub077/BidForge",
    problem: "Ask an LLM for a long formal document and it drops columns, breaks diagrams and invents numbers.",
    built: [
      "Prose streams into the editor while facts are extracted separately under a strict JSON schema.",
      "Compliance grids, timelines, pricing and diagrams are then drawn by ordinary Python from the validated facts.",
      "Export to both PDF and Word.",
    ],
    learned: "Let the model write sentences. Let code build anything that has to line up.",
  },
];

export const moreRepos = [
  { name: "Hirivo", text: "Chrome extension that finds fresh internships and filters out scams", href: "https://github.com/harshitnub077/Hirivo" },
  { name: "KubeWarden", text: "OIDC and RBAC reverse proxy for Kubernetes, in Go", href: "https://github.com/harshitnub077/KubeWarden" },
  { name: "DRA-Lens", text: "Live map of Kubernetes device allocation, in Go and React", href: "https://github.com/harshitnub077/DRA-lens" },
];

/** Test-set ROC-AUC on scaffold splits, mean and std over three seeds (from the project README). */
export const toxgraphScores = [
  { model: "Logistic regression", auc: 0.792, sd: 0.024 },
  { model: "GINE", auc: 0.803, sd: 0.027 },
  { model: "GCN", auc: 0.817, sd: 0.02 },
  { model: "AttentiveFP", auc: 0.818, sd: 0.029 },
  { model: "Random forest", auc: 0.834, sd: 0.033 },
  { model: "Forest + graph ensemble", auc: 0.844, sd: 0.025, best: true },
];

const kube = "https://github.com/kubescape";
const zephyr = "https://github.com/zephyrproject-rtos/zephyr/pull";

export const foundations = [
  {
    name: "Kubescape",
    org: "kubescape",
    text: "Kubernetes security scanner, a Cloud Native Computing Foundation project. Go, since September 2026.",
    all: "https://github.com/search?q=org%3Akubescape+author%3Aharshitnub077+is%3Amerged&type=pullrequests",
    picks: [
      { text: "Wrote a control that catches MCP servers left open without authentication", href: `${kube}/regolibrary/pull/1014` },
      { text: "Closed SSRF gaps by blocking reserved IP ranges in the vulnerability scanner", href: `${kube}/kubevuln/pull/1093` },
      { text: "Added Azure Container Registry sign-in for private images", href: `${kube}/kubevuln/pull/1163` },
      { text: "Fixed the OAuth token exchange that private registries depend on", href: `${kube}/kubevuln/pull/1148` },
    ],
  },
  {
    name: "Zephyr RTOS",
    org: "zephyrproject-rtos",
    text: "Real-time operating system for small devices, a Linux Foundation project. C, since July 2026.",
    all: "https://github.com/zephyrproject-rtos/zephyr/pulls?q=author%3Aharshitnub077+is%3Amerged",
    picks: [
      { text: "Freed a full-duplex lockup in the ESP32 audio driver", href: `${zephyr}/117645` },
      { text: "Fixed a race when two threads open the same message queue", href: `${zephyr}/117413` },
      { text: "Made POSIX barriers safe to reuse", href: `${zephyr}/117759` },
      { text: "Stopped null-pointer crashes in the Bluetooth media proxy", href: `${zephyr}/117078` },
    ],
  },
];

export const experience = [
  {
    org: "WorldQuant",
    role: "Research Consultant",
    dates: "Nov 2026 – now",
    points: [
      "Research predictive equity signals and submit the ones that pass; 205+ so far.",
      "Automated backtesting in Python, with a sealed two-year out-of-sample test that rejects overfit signals before submission.",
    ],
  },
  {
    org: "FlyRank AI",
    role: "Machine Learning Engineering Intern",
    dates: "Jul – Sep 2026",
    points: [
      "Built a five-stage search ranking engine in Python and scikit-learn, from preprocessing to evaluation.",
      "Set a Top-K gate on the results people see first. A model that couldn’t beat the baseline didn’t ship.",
      "Finished 10 assignments on embeddings, clustering and search intent, and earned a recommendation from the CEO.",
    ],
  },
  {
    org: "PM Accelerator",
    role: "AI/ML Software Engineer Intern",
    dates: "Jun – Aug 2026",
    points: [
      "Designed RAG workflows that ground LLM answers in retrieved context.",
      "Deployed models as FastAPI services in Docker with CI/CD, on a team of engineers, designers, data scientists and product managers.",
    ],
  },
  {
    org: "LetsUpgrade",
    role: "Student Ambassador",
    dates: "Apr – Jun 2025",
    points: ["Brought in 150+ sign-ups and 100+ course enrolments."],
  },
];

export const education = {
  school: "Newton School of Technology, Rishihood University",
  degree: "B.Tech in Computer Science and Engineering, 2024⁠–⁠2028",
  courses: "Data structures and algorithms, operating systems, databases, computer networks, computer architecture, machine learning, deep learning",
};

export const recognition = [
  { what: "WorldQuant Challenge", detail: "Gold level, 2026" },
  { what: "Amazon ML Summer School", detail: "Shortlisted, 2026" },
  { what: "IIT Roorkee Cognizance Hackathon", detail: "Finalist, top 8 nationally" },
  { what: "GirlScript Summer of Code", detail: "Contributor, 2024 and 2026" },
  { what: "AI Fluency, Anthropic", detail: "Certificate, June 2026", href: "https://verify.skilljar.com/c/o56tfn3afvxd" },
  { what: "LeetCode", detail: "250+ problems solved", href: "https://leetcode.com/u/WlKY4dkoJU/" },
];

export const skills = [
  { group: "Machine learning", items: "PyTorch, scikit-learn, Pandas, NumPy, graph neural networks, NLP, computer vision, model evaluation" },
  { group: "Quant research", items: "Alpha research, backtesting, out-of-sample testing, statistics, time series" },
  { group: "LLM systems", items: "RAG, agents, LangGraph, LangChain, vector databases, prompt engineering" },
  { group: "Languages", items: "Python, Go, C, TypeScript, JavaScript, SQL" },
  { group: "Software and cloud", items: "FastAPI, Node.js, React, Next.js, PostgreSQL, Docker, Kubernetes, Linux, CI/CD, pytest" },
];
