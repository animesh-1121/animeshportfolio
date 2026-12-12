// All the portfolio's copy and facts in one place. Edit here; the sections read from it.
import { Camera, Cpu, Flame, Rocket, Sparkles, type LucideIcon } from "lucide-react"
import type { TimelineGraphic } from "@/components/ui/timeline-graphics"
import type { TimelineItem } from "@/components/ui/timeline-01"

export const EMAIL = "work.animeshtajne@gmail.com"

/*
  STACK — four white cards under the stats: a title, one line and the tools.
  `wide` cards take two thirds of the row (rows alternate wide/narrow, then narrow/wide).
*/
export type StackGroup = { title: string; desc: string; wide?: boolean; tools: string[] }
export const stackGroups: StackGroup[] = [
  { title: "AI & Machine Learning", wide: true,
    desc: "Training and shipping models, from CNNs for medical scans to NLP risk analytics.",
    tools: ["Python", "PyTorch", "CNNs", "NLP", "Computer Vision", "Streamlit", "MLOps"] },
  { title: "Backend & Data",
    desc: "Real-time APIs and the data pipelines behind them.",
    tools: ["FastAPI", "WebSockets", "asyncio", "Node.js", "PostgreSQL", "MySQL", "Data Pipelines"] },
  { title: "LLMs & Agents",
    desc: "Wiring frontier models into agents that critique and agree.",
    tools: ["Gemini", "OpenAI API", "Claude", "Mixture-of-Agents", "Prompt Engineering", "RAG"] },
  { title: "Cloud & Tools", wide: true,
    desc: "Deploying, versioning and designing what I build.",
    tools: ["AWS", "Docker", "Git", "GitHub", "Linux", "Figma"] },
]

export type Filter = "all" | "agents" | "llm" | "nlp" | "vision" | "web"
export const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" }, { id: "agents", label: "Agents" }, { id: "llm", label: "LLMs" },
  { id: "nlp", label: "NLP & Data" }, { id: "vision", label: "Vision" }, { id: "web", label: "Full-stack" },
]

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`
const GH = "https://github.com/animesh-1121/"

/**
 * Every project, ordered for a recruiter skimming the page: live demos and award winners in AI first, then the
 * strongest technical builds, then smaller tools. `live` and `repo` both show on the card when a project has them.
 */
export type Project = {
  name: string; subtitle: string; badge: string; desc: string; stack: string[]
  live?: string; repo?: string; image: string; tags: Filter[]
}
export const projects: Project[] = [
  { name: "Scanalyze", subtitle: "Agentic radiology AI", badge: "Live demo", desc: "Analyses X-ray, CT and MRI scans with deep learning: CNN anomaly detection and segmentation, then an auto-generated diagnostic report.", stack: ["PyTorch", "CNN", "Agents"], live: "https://scanalyze-byte-me.vercel.app", repo: GH + "Scanalyze_ByteMe", image: img("photo-1559757175-5700dde675bc"), tags: ["vision"] },
  { name: "SkyCoPilot", subtitle: "AI co-pilot for airline operations", badge: "🏆 TECHELONS winner", desc: "Human-in-the-loop AI that helps airline ops teams recover from disruptions, crew sickness and fatigue-risk (FDTL) limits.", stack: ["Gemini 2.5 Flash", "Agents"], repo: GH + "SkyCopilot---Final-", image: img("photo-1436491865332-7a61a109cc05"), tags: ["agents", "llm"] },
  { name: "Council Chambers", subtitle: "Mixture-of-Agents orchestration", badge: "Live demo", desc: "LLMs run in parallel with asyncio, critique each other adversarially and survive rate limits through fault-tolerant middleware.", stack: ["asyncio", "FastAPI", "LLMs"], live: "https://adversarialnexuscouncilofagents.vercel.app", repo: GH + "The-Adversarial-Nexus-Council-of-Agents-", image: img("photo-1677442136019-21780ecad995"), tags: ["agents", "llm"] },
  { name: "SatQuery AI", subtitle: "Vision-language for satellite imagery", badge: "Remote sensing", desc: "Visual Q&A over satellite images, bi-temporal change detection with a Siamese RemoteCLIP model, and optical-SAR fusion.", stack: ["RemoteCLIP", "FastAPI"], repo: GH + "satquery-ai-", image: img("photo-1446776811953-b23d57bd21aa"), tags: ["vision", "llm"] },
  { name: "SyncAI", subtitle: "Real-time AI orchestration engine", badge: "Real-time agents", desc: "FastAPI + WebSockets engine with Gemma 2 / Gemini workflows and a 128-d vector memory, handling 10K+ events per session.", stack: ["FastAPI", "WebSockets", "Gemini"], repo: GH + "syncAI-geema-", image: img("photo-1558494949-ef010cbdcc31"), tags: ["agents", "llm"] },
  { name: "Janvaani", subtitle: "Civic issue reporting platform", badge: "🏆 Engineering India Day", desc: "Citizens report potholes, garbage and drainage issues in real time. I built the APIs and database integration.", stack: ["REST APIs", "Database"], repo: GH + "JanvaaniApp-final", image: img("photo-1477959858617-67f85cf4f1df"), tags: ["web"] },
  { name: "RiskLens", subtitle: "Product-risk mining from app reviews", badge: "NLP", desc: "Mines thousands of app reviews for emerging product risks with sentiment, topic modelling and a custom risk score.", stack: ["NLP", "Dashboards"], repo: GH + "RiskLens-NLP-Zerodha-reviews", image: img("photo-1551288049-bebda4e38f71"), tags: ["nlp"] },
  { name: "Narrative Checker", subtitle: "Story consistency with NLI", badge: "NLI", desc: "Checks character backstories against 100k-word novels as a Natural Language Inference problem.", stack: ["Pathway", "RoBERTa"], repo: GH + "narrative_checker-NLI-KDSH-", image: img("photo-1481627834876-b7833e8f5570"), tags: ["nlp", "llm"] },
  { name: "Influencer ROI Predictor", subtitle: "ML for campaign ROI and risk", badge: "Live demo", desc: "Predicts influencer-campaign ROI and risk with ML, plus AI-powered recommendations.", stack: ["ML", "SaaS"], live: "https://influencer-marketing-roi-prediction.vercel.app", image: img("photo-1611162617213-7d7a39e9b1d7"), tags: ["web"] },
  { name: "PdfGPT", subtitle: "Chat with any PDF", badge: "RAG", desc: "Upload a PDF and chat with it, powered by semantic embeddings and retrieval.", stack: ["Embeddings", "RAG"], repo: GH + "pdfgpt", image: img("photo-1450101499163-c8848c66ca85"), tags: ["llm", "nlp"] },
]

export const wins: { rank: string; gold?: boolean; wide?: boolean; title: string; meta: string; tags: string[] }[] = [
  { rank: "#1", gold: true, title: "TECHELONS 2026", meta: "National-level · ₹20,000 · team lead", tags: ["SkyCoPilot", "Industry 5.0", "Team Crack Jack"] },
  { rank: "#1", gold: true, title: "BIT–Tadoba Hackathon 2025", meta: "Winners · ₹50,000 · ML model", tags: ["Team CRAZY"] },
  { rank: "#1", gold: true, title: "Engineering India Day Expo 2025", meta: "Internal SIH · 1st of 30 finalists (150+ teams) · ₹5,000", tags: ["Janvaani", "Team UNDERDOGS"] },
  { rank: "#3", title: "HackGenX 24-hour Hackathon", meta: "2nd runner-up · ₹25,000 · Amravati", tags: ["Premedix — AI hospital asset management", "Team ByteMe"] },
]

export const experience: TimelineItem[] = [
  { company: "Adrix", title: "Founder", period: "Jan 2026 – present", icon: Rocket, logo: "/assets/adrix-mark.webp", accent: "#7C6CF6", graphic: "growth",
    description: "Founded and lead an AI-driven agency with a team of 7–8, building websites, custom software and AI ads. Grew two faceless farming YouTube channels (Krishi Saathi and Shetkari Gyaan) to 50K+ subscribers each, both monetised, grew the PNX Instagram page by 1,000 followers in three days (700K+ views), and built a nursing course website with 900+ users. Clients across solar, travel, real estate and local businesses in Nagpur and across India.",
    technologies: ["AI content & ads", "Websites", "Custom software", "Team of 7–8"] },
  { company: "Wooferzz Innovation", title: "AI Prompt Engineering Intern · Team Lead", period: "Apr – Jul 2026", icon: Sparkles, logo: "/assets/wooferzz-logo.webp", accent: "#2B59FF", graphic: "prompt",
    description: "Led the AI prompt engineering team. Generated 50+ AI marketing creatives, cutting content creation time by 40%, and improved website SEO performance by 49% through AI content and keyword alignment.",
    technologies: ["50+ creatives", "−40% time", "+49% SEO", "Prompt workflows"] },
]

/** Campus leadership, event work and volunteering: shown apart from paid work. */
export type LeadershipItem = {
  org: string; role: string; kind: string; period: string; icon: LucideIcon; logo?: string; accent: string; graphic: TimelineGraphic
  description: string; tags: string[]
}
export const leadership: LeadershipItem[] = [
  { org: "Ignite Forum · CSBS department", role: "President", kind: "Department forum", period: "Oct 2026 – present", icon: Flame, logo: "/assets/ignite-logo.webp", accent: "#F97316", graphic: "broadcast",
    description: "Leading the department forum's technical events and student community. Before that, a media member (Aug 2025 – Nov 2026): posters, reels, event shoots, and content head for the department magazine FLAIR Vol. 1.",
    tags: ["Leadership", "Events", "Photo & video"] },
  { org: "HacKronyX", role: "Media Assistant", kind: "Hackathon event", period: "Apr – Jun 2025", icon: Camera, logo: "/assets/hackronyx-logo.webp", accent: "#EC4899", graphic: "camera",
    description: "Visual content, event coverage and social storytelling for a national-level hackathon presented by CacheClan and HackWithIndia.",
    tags: ["Posters", "Social", "Event coverage"] },
  { org: "Vijnana Bharati (VIBHA)", role: "Student Volunteer", kind: "Volunteering", period: "Aug 2025 – present", icon: Cpu, logo: "/assets/vibha-logo.webp", accent: "#10B981", graphic: "circuit",
    description: "Taken 10+ hands-on STEM sessions for grades 6–10 at the Atal Tinkering Lab, New English High School: LEDs, breadboards, 7-segment displays and real-time clock modules.",
    tags: ["10+ sessions", "STEM", "Mentoring"] },
]

export const education = {
  school: "St. Vincent Pallotti College of Engineering & Technology",
  place: "Nagpur",
  degree: "B.Tech, Computer Science and Business Systems (CSBS)",
  minor: "Minor in Data Science",
  period: "2024 – 2028",
  cgpa: 8.82,
  highlights: ["4x hackathon podium", "10+ hackathon finals", "President, Ignite Forum", "Data Science minor"],
}

const u = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`

/** Adrix client results, shown as Reading Morph Cards. */
export const caseStudies = [
  {
    title: "PNX",
    by: "Instagram · multi-service brand",
    images: [u("1509391366360-2e959784a276"), u("1508514177221-188b1cf16e9d"), u("1497440001374-f26997328c1b")],
    synopsis: "1,000 followers in three days: Instagram growth for a multi-service brand that also runs a solar business.",
    stats: [{ v: "1K+", l: "Followers in 3 days" }, { v: "700K+", l: "Views on the dashboard" }, { v: "IG", l: "Channel" }],
  },
  {
    title: "Krishi Saathi & Shetkari Gyaan",
    by: "YouTube · 2 farming channels",
    images: [u("1500382017468-9049fed747ef"), u("1625246333195-78d9c38ad449"), u("1592982537447-7440770cbfc9")],
    synopsis: "Two farming channels, both monetised. Content strategy and production for two faceless YouTube channels on agriculture and AI.",
    stats: [{ v: "50K+", l: "Subscribers per channel" }, { v: "2", l: "Channels monetised" }, { v: "YT", l: "Channel" }],
  },
  {
    title: "Nursing course website",
    by: "Web platform · edtech client",
    images: [u("1501504905252-473c47e087f8"), u("1434030216411-0b793f4b4173"), u("1513258496099-48168024aec0")],
    synopsis: "A nursing course website built end to end for an edtech client. It now has 900+ users.",
    stats: [{ v: "900+", l: "Users" }, { v: "Full", l: "Build" }, { v: "Live", l: "Status" }],
  },
]

export const services = [
  { num: "01 / Speciality", title: "AI content ads", text: "AI-generated ad videos and creatives built on creative strategy, storytelling and professional editing.", tags: ["AI video", "Ad creatives", "Storytelling"], icon: "✦", color: "#8A7BFF" },
  { num: "02 / Film", title: "Video editing & content", text: "Visual storytelling for digital platforms, from short-form reels to brand pieces.", tags: ["Reels", "Editing", "Shoots"], icon: "▶", color: "#6EE7FF" },
  { num: "03 / Brand", title: "Graphic design & branding", text: "Identities and visuals that make brands stand out.", tags: ["Identity", "Posters", "Social"], icon: "◎", color: "#FF8FA3" },
  { num: "04 / Web", title: "Web development", text: "Modern, fast websites and platforms, like a nursing course website with 900+ users.", tags: ["Websites", "Platforms", "UX/UI"], icon: "▤", color: "#B26BFF" },
  { num: "05 / Growth", title: "SEO & digital marketing", text: "Strategies that strengthen online presence and compound organic reach.", tags: ["SEO", "Content", "Campaigns"], icon: "⌕", color: "#C6FF3D" },
  { num: "06 / Build", title: "Custom software", text: "Tailored digital solutions for businesses, backed by AI and data engineering know-how.", tags: ["Backend", "AI integration", "Automation"], icon: "⚙", color: "#FFB86B" },
]

const CERTS = "https://www.linkedin.com/in/animesh-tajne/details/certifications/"

/** Certifications, shown as Glass Folder Cards. */
export const certFolders = [
  {
    label: "Google Cloud", meta: "5 skill badges", art: "aurora" as const, seed: 3, tone: "light" as const,
    files: [
      { name: "Prompt Design in Vertex AI", meta: "Badge", href: CERTS },
      { name: "Gemini & Imagen apps", meta: "Badge", href: CERTS },
      { name: "Multimodal RAG with Gemini", meta: "Badge", art: "glacier" as const, href: CERTS },
      { name: "Vertex AI Gemini API", meta: "Badge", href: CERTS },
      { name: "GenAI apps with Streamlit", meta: "Badge", art: "dusk" as const, href: CERTS },
    ],
  },
  {
    label: "HackerRank", meta: "3 certificates", art: "verdant" as const, seed: 7, tone: "dark" as const,
    files: [
      { name: "CSS (Basic)", meta: "Cert", href: CERTS },
      { name: "Python (Basic)", meta: "Cert", href: CERTS },
      { name: "SQL (Intermediate)", meta: "Cert", art: "verdant" as const, href: CERTS },
    ],
  },
  {
    label: "NPTEL", meta: "2 courses", art: "ember" as const, seed: 11, tone: "light" as const,
    files: [
      { name: "Consumer Behaviour", meta: "Course", href: CERTS },
      { name: "Business Analytics", meta: "Course", art: "ember" as const, href: CERTS },
    ],
  },
]

export const chatKnowledge: Record<string, string> = {
  "what do you build?": "Reliable data and AI systems: multi-agent orchestration (Council Chambers), aviation co-pilots (SkyCoPilot), NLP risk analytics (RiskLens) and medical imaging (Scanalyze).",
  "ever won anything?": "Yes! Four hackathon podiums (three wins and a 2nd runner-up) from 10+ finals, including leading Team Crack Jack to 1st at TECHELONS 2026 (₹20,000) and 1st at Engineering India Day Expo 2025.",
  "where are you based?": "Nagpur, India. Pursuing my B.Tech at St. Vincent Pallotti College of Engineering & Technology.",
  "what is your stack?": "Python, FastAPI, SQL (PostgreSQL/MySQL), AWS, Docker, Node.js, PyTorch, data pipelines, MLOps and Gemini/LLM integration.",
}

export function answerFor(q: string) {
  const l = q.toLowerCase().trim()
  if (chatKnowledge[l]) return chatKnowledge[l]
  if (/adrix|agency|marketing|brand|ads|seo|client/.test(l)) return "I founded Adrix (Jan 2026), an AI-driven agency with a team of 7–8. We grew two farming YouTube channels, Krishi Saathi and Shetkari Gyaan, to 50K+ subscribers each, both monetised, grew the PNX Instagram page by 1,000 followers in three days (700K+ views), and built a nursing course website with 900+ users. Clients span solar, travel, real estate and local businesses in Nagpur and across India."
  if (/build|project|work/.test(l)) return "I build SyncAI (real-time execution engine), Council Chambers (Mixture-of-Agents consensus), SatQuery AI (satellite imagery) and Scanalyze (medical CNNs)."
  if (/hackathon|win|award|prize/.test(l)) return "4 podiums from 10+ hackathon finals: TECHELONS 2026 (1st, ₹20k, team lead), BIT–Tadoba Hackathon 2025 (1st, ₹50k), Engineering India Day Expo 2025 (1st) and HackGenX (2nd runner-up, ₹25k)."
  if (/stack|tech|python|language|tool/.test(l)) return "Python, FastAPI, WebSockets, PyTorch, C++, SQLite, Docker, PostgreSQL, and LLM orchestration tools."
  if (/intern|wooferzz|job|hire|role|available/.test(l)) return "Open to Data Engineering, Backend and MLOps roles: remote or hybrid from Nagpur. Previously led the AI prompt engineering team at Wooferzz."
  if (/where|based|location|city/.test(l)) return chatKnowledge["where are you based?"]
  if (/college|study|cgpa|degree|university/.test(l)) return "Third-year B.Tech (CSBS) at St. Vincent Pallotti, Nagpur, with an 8.82 CGPA. I also hold Google Cloud GenAI skill badges and HackerRank SQL (Intermediate)."
  return `Great question! I focus on agentic AI, real-time developer workflows, and medical deep learning. Reach me at ${EMAIL} for the deep dive.`
}

/*
  JOURNEY GALLERY — how to add a photo
  1. Drop the image into public/assets/gallery/ (jpg, png or webp; ~1600px wide is plenty)
  2. Add an entry below. The page sorts by date and groups by year.
     tag: hackathon, event, design, mentoring, college, work, life · featured: shown larger in the grid
*/
export type Photo = { src: string; title: string; date: string; place?: string; tag?: string; note?: string; featured?: boolean }
export const gallery: Photo[] = [
  { src: "/assets/gallery/vibha-atl-bachharaj-vyas.webp", title: "VIBHA ATAL lab at Pt. Bachharaj Vyas Vidyalaya", date: "2026-07-25", place: "Pt. Bachharaj Vyas Vidyalaya, Nagpur", tag: "mentoring", note: "Teaching an ATAL Tinkering Lab session with VIBHA: how electronics and sensors work, for a room full of students." },
  { src: "/assets/gallery/manthan4yuva-conclave.webp", title: "Manthan4Yuva Startup Conclave", date: "2026-08", place: "Nagpur", tag: "event", featured: true, note: "Volunteering at the Manthan4Yuva startup expo under ICTRD: the volunteer team at the Startup Conclave." },
  { src: "/assets/gallery/manthan4yuva-team.webp", title: "Manthan4Yuva volunteer team", date: "2026-08", place: "Nagpur", tag: "event", note: "The volunteer crew behind the Manthan4Yuva startup expo (ICTRD), August 2026." },
  { src: "/assets/gallery/tedx-nagpur-salon-panel.webp", title: "TEDxNagpur Salon 2026", date: "2026", place: "Nagpur", tag: "community", featured: true, note: "Human × Machine salon: the \u201cAI for Social Good\u201d panel on what it takes for AI to improve everyday public services." },
  { src: "/assets/gallery/tedx-nagpur-salon-stage.webp", title: "On the floor at TEDxNagpur Salon", date: "2026", place: "Nagpur", tag: "community", note: "Learning in public: conversations on AI and society at the Human × Machine salon." },
  { src: "/assets/gallery/vibha-new-english-team.webp", title: "VIBHA ATAL lab at New English School", date: "2026-08-22", place: "New English High School, Nagpur", tag: "mentoring", note: "The VIBHA volunteer team with teachers after an ATAL Tinkering Lab session for school students." },
  { src: "/assets/gallery/vibha-new-english-lab.webp", title: "Hands-on STEM in the ATAL lab", date: "2026-08", place: "New English High School, Nagpur", tag: "mentoring", featured: true, note: "Running a VIBHA session in the school's ATAL Tinkering Lab: robotics, sensors and 3D printing." },
  { src: "/assets/gallery/vibha-vigyan-utsav-2026.webp", title: "Vidarbha Vigyan Utsav 2026", date: "2026-01-10", place: "Dharampeth Science College, Nagpur", tag: "event", note: "Volunteering with Vijnana Bharati (VIBHA) at the Vidarbha science festival." },
  { src: "/assets/gallery/enspire-2026-group.webp", title: "ENSPIRE 2026", date: "2026", place: "St. Vincent Pallotti College, Nagpur", tag: "campus", featured: true, note: "The students and faculty behind ENSPIRE, gathered around the event rangoli." },
  { src: "/assets/gallery/enspire-2026-team.webp", title: "Our ENSPIRE setup", date: "2026", place: "St. Vincent Pallotti College, Nagpur", tag: "campus", note: "With the team in front of the handmade stage props and letters we built for ENSPIRE." },
  { src: "/assets/gallery/pallotti-campus-2026.webp", title: "Suited up at Pallotti", date: "2026", place: "St. Vincent Pallotti College, Nagpur", tag: "campus", note: "With friends on campus in our college blazers." },
  { src: "/assets/gallery/pallotti-campus-group-2025.webp", title: "With faculty at Pallotti", date: "2025", place: "St. Vincent Pallotti College, Nagpur", tag: "campus", featured: true, note: "Students and faculty together on campus for a college event." },
  { src: "/assets/gallery/pallotti-lab-school-visit-2025.webp", title: "School students in our programming lab", date: "2025", place: "St. Vincent Pallotti College, Nagpur", tag: "campus", note: "Hosting visiting school students in the college programming lab." },
  { src: "/assets/gallery/techelons-2026.webp", title: "TECHELONS 2026: 1st place", date: "2026", place: "P. R. Pote Patil College, Amravati", tag: "hackathon", featured: true, note: "Problem statement winner award (₹20,000) for SkyCoPilot, leading Team Crack Jack." },
  { src: "/assets/gallery/eid-expo-2025.webp", title: "Engineering India Day Expo 2025: 1st place", date: "2025-09", place: "St. Vincent Pallotti, Nagpur", tag: "hackathon", note: "Team UNDERDOGS took 1st of 30 finalists (150+ teams) with Janvaani." },
  { src: "/assets/gallery/bit-tadoba-2025.webp", title: "BIT–Tadoba Hackathon 2025: winners", date: "2025", place: "Ballarpur Institute of Technology", tag: "hackathon", featured: true, note: "Innovating for Coexistence: Team CRAZY won (₹50,000) with an ML model." },
  { src: "/assets/gallery/bit-tadoba-2025-trophy.webp", title: "Trophy night at BIT–Tadoba", date: "2025", place: "Ballarpur Institute of Technology", tag: "hackathon", note: "Medals on and trophy in hand after the results at the BIT–Tadoba Hackathon." },
  { src: "/assets/gallery/hackronyx-media-team.webp", title: "HacKronyX media team", date: "2025-06-29", place: "St. Vincent Pallotti, Nagpur", tag: "event", note: "Media Assistant for HacKronyX (Hack With India × CACHE): coverage, event shoots and social storytelling." },
  { src: "/assets/gallery/hackronyx-volunteers.webp", title: "HacKronyX organising team", date: "2025-06-29", place: "St. Vincent Pallotti, Nagpur", tag: "event", note: "The student team behind HacKronyX at Pallotti." },
  { src: "/assets/gallery/hackronyx-valedictory.webp", title: "HacKronyX valedictory ceremony", date: "2025-06-29", place: "St. Vincent Pallotti, Nagpur", tag: "event", featured: true, note: "Closing ceremony with organisers, faculty and judges." },
  { src: "/assets/gallery/flutter-nagpur-meetup.webp", title: "Flutter Nagpur meetup", date: "2025", place: "Nagpur", tag: "community", note: "Learning in public: meeting developers and speakers at the Flutter Nagpur community meetup." },
  { src: "/assets/gallery/iim-nagpur-visit.webp", title: "Community event at IIM Nagpur", date: "2025", place: "IIM Nagpur", tag: "community", note: "Learning in public: showing up to community events and meeting people outside the classroom." },
  { src: "/assets/gallery/ignite-school-teaching.webp", title: "Teaching kids about technology", date: "2025", place: "Z.P. Higher Primary School, Mangrud", tag: "mentoring", featured: true, note: "With the Ignite team: showing school students how computers work, hands-on on a laptop." },
  { src: "/assets/gallery/ignite-school-group.webp", title: "Ignite outreach at Mangrud school", date: "2025", place: "Z.P. Higher Primary School, Mangrud", tag: "mentoring", note: "The Ignite team with the students and teachers after a technology session." },
  { src: "/assets/gallery/central-india-hackathon-debug.webp", title: "Central India Hackathon", date: "2025", place: "Nagpur", tag: "hackathon", featured: true, note: "Heads down at the build table: pairing on the code while the countdown clock runs." },
  { src: "/assets/gallery/central-india-hackathon-mentoring.webp", title: "Walking through the build", date: "2025", place: "Nagpur", tag: "hackathon", note: "Explaining the project to a mentor during judging rounds at Central India Hackathon." },
  { src: "/assets/gallery/hackathon-pair-coding.webp", title: "Pair programming", date: "2025", tag: "hackathon", note: "Two people, one laptop: working through the frontend together mid-hackathon." },
  { src: "/assets/gallery/hackathon-team.webp", title: "The hackathon team", date: "2025", tag: "hackathon", note: "The four of us before the build kicked off." },
  { src: "/assets/gallery/hackathon-team-desk.webp", title: "Code on one screen, diagrams on the other", date: "2025", tag: "hackathon", note: "Planning the use-case diagram while the code takes shape at our table." },
  { src: "/assets/gallery/hackathon-library-sprint.webp", title: "Library-hall sprint", date: "2025", tag: "hackathon", note: "Setting up the repo and README in a library-turned-hackathon hall." },
  { src: "/assets/gallery/hackgenx-2025.webp", title: "HackGenX: 2nd runner-up", date: "2025-04-17", place: "Sipna College of Engineering, Amravati", tag: "hackathon", note: "24-hour hackathon: Team ByteMe placed 3rd (₹25,000) with Premedix, AI hospital asset management." },
]

/*
  ASK — the "approaches" shown before each answer. Each topic lists three angles on the question with a score;
  the highest-scoring one is picked and the answer comes from answerFor(). Scores are illustrative.
*/
type Angle = { id: string; title: string; note: string; score: number }
const angles: [RegExp, Angle[]][] = [
  [/adrix|agency|marketing|brand|ads|seo|client/, [
    { id: "story", title: "The founder story", note: "Why I started an AI agency.", score: 74 },
    { id: "services", title: "What we build", note: "Websites, software, AI ads.", score: 81 },
    { id: "results", title: "Lead with results", note: "50K+ subs per channel, 1K followers in 3 days, 900+ users.", score: 95 },
  ]],
  [/hackathon|win|won|award|prize|podium/, [
    { id: "count", title: "Just the count", note: "4 podiums, 10+ finals.", score: 70 },
    { id: "best", title: "The biggest win", note: "TECHELONS 2026, team lead.", score: 82 },
    { id: "all", title: "Every podium", note: "Event, place and prize.", score: 94 },
  ]],
  [/stack|tech|python|language|tool/, [
    { id: "ai", title: "AI and ML tools", note: "PyTorch, LLMs, agents.", score: 78 },
    { id: "backend", title: "Backend and data", note: "FastAPI, SQL, pipelines.", score: 84 },
    { id: "full", title: "The full stack", note: "From model to deployment.", score: 93 },
  ]],
  [/intern|wooferzz|job|hire|role|available|remote/, [
    { id: "roles", title: "Roles I want", note: "Data, backend, MLOps.", score: 92 },
    { id: "exp", title: "Past experience", note: "Wooferzz team lead.", score: 80 },
    { id: "where", title: "Where I can work", note: "Remote or hybrid, Nagpur.", score: 76 },
  ]],
  [/where|based|location|city/, [
    { id: "city", title: "City and college", note: "Nagpur, Pallotti.", score: 93 },
    { id: "remote", title: "Remote-ready", note: "Work from anywhere.", score: 77 },
    { id: "map", title: "On the map", note: "Central India.", score: 64 },
  ]],
  [/college|study|cgpa|degree|university|education/, [
    { id: "degree", title: "Degree and CGPA", note: "B.Tech CSBS, 8.82.", score: 92 },
    { id: "certs", title: "Certifications", note: "Google Cloud, HackerRank.", score: 79 },
    { id: "campus", title: "Campus roles", note: "President, Ignite Forum.", score: 73 },
  ]],
  [/build|project|work|made/, [
    { id: "domain", title: "Group by domain", note: "Agents, vision, NLP.", score: 94 },
    { id: "live", title: "Live demos first", note: "Scanalyze, Council Chambers.", score: 86 },
    { id: "wins", title: "Award winners", note: "SkyCoPilot, Janvaani.", score: 75 },
  ]],
]
const fallbackAngles: Angle[] = [
  { id: "focus", title: "What I focus on", note: "Agents, real-time, medical AI.", score: 90 },
  { id: "projects", title: "Point to projects", note: "Show, don't tell.", score: 78 },
  { id: "contact", title: "Talk directly", note: "Email for the deep dive.", score: 71 },
]

/** The three approaches for a question and the answer the chosen one leads to. */
export function askPlan(q: string) {
  const l = q.toLowerCase().trim()
  const list = (angles.find(([re]) => re.test(l))?.[1] ?? fallbackAngles).map((a) => ({ ...a }))
  const best = list.reduce((b, a) => (a.score > b.score ? a : b)).id
  return { branches: list, best, answer: answerFor(q) }
}
