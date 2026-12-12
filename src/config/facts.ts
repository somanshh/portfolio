/** Every fact on this site comes from the approved list (SPEC §3). Nothing personal; work and teaching only. */
export const EXPERTISE = [
  { label: "automation", title: "Automation & developer productivity", line: "Workflows that turn hours into minutes.", proof: "Finance report step: 2.5 hours → under a minute" },
  { label: "ai-agents", title: "AI agents & LLM tool integration", line: "Production agents wired into the tools teams already use.", proof: "Documentation agent across Jira, GitHub and Confluence · CTO Appreciation Award 2026" },
  { label: "backend", title: "Backend & distributed systems", line: "APIs, pub-sub messaging, and fixing what slows systems down.", proof: "Pub-sub redesign that removed load-balancing bottlenecks" },
  { label: "full-stack", title: "Full-stack web", line: "React, Node.js, .NET and Laravel, end to end.", proof: "Log Insights feature, built end to end" },
  { label: "systems", title: "Systems programming", line: "C, UNIX processes, signals and IPC, operating systems.", proof: "Process control, signals and IPC in C" },
  { label: "teaching", title: "Teaching & technical communication", line: "Explaining complex systems from first principles.", proof: "50+ students worldwide · company-wide TechTalk" },
] as const;

export const EDUCATION = {
  degree: "B.E. Computer Science & Engineering",
  school: "Chitkara University",
  dates: "2020 – 2024",
  detail: "CGPA 9.59/10",
} as const;

export const SKILLS = {
  Languages: "Python, C++, C, Java, Go, JavaScript, C#, SQL, PHP",
  "Frameworks & platforms": ".NET, React, Node.js, Laravel, AWS, BigQuery, Redis, MongoDB, Git, Linux",
  Areas: "AI agents and tool integrations, operating systems, UNIX system programming, pub-sub",
} as const;

export const PROJECTS_RESUME = [
  { title: "The Basics of Programming", stack: "Astro, Cloudflare Workers, D1", line: "Founder. Interactive explainers from real-life analogies down to the 0s and 1s, plus 1-on-1 mentorship on a sliding scale." },
  { title: "AI Documentation Agent (internal, SolarWinds)", stack: "LLM agents, Jira, GitHub, Confluence", line: "Built the prototype, then led a team of 5 to production; documentation from 2-week sprints to minutes." },
  { title: "PAWS-FOR-U", stack: "React, Node.js, Express, MongoDB, JWT", line: "Pet-adoption platform with JWT authentication." },
] as const;

/** Bento "Expertise" tile (§0f.9): automation first, in plain words; the rest compact. */
export const EXPERTISE_TILE = {
  lead: { title: "Automation & developer productivity", points: [
    "At SolarWinds, I built a documentation workflow with AI agents that turned weeks of manual work into minutes.",
    "At GoApptiv, I automated finance reporting from about 2.5 hours to under a minute.",
  ] },
  more: ["AI agents", "backend systems", "full-stack web", "systems programming", "teaching"],
} as const;

/** Bento "at a glance" (SPEC §0e.6). */
export const ROLES = ["software engineer", "educator", "mentor", "freelancer"] as const;
export const POSITIONING = "I love automating things and building with AI. I also help people understand programming from the basics, right down to what happens behind the scenes.";
export const CURRENTLY = { company: "SolarWinds", line: "Software engineer · AI agents & automation" } as const;
export const TEACHING_TILE = { stat: "50+", line: "students in several countries, since 2023" } as const;
export const LOCAL_TIME = { city: "Bengaluru", tz: "Asia/Kolkata" } as const;


/**
 * Screen 2 "Work" (§0f.9): experience first, newest first, then projects.
 * Each card: tag, title, dates, 2–3 plain sentences, 2–3 chips. Company lines use only public facts (DECISIONS.md).
 */
export const WORK = [
  {
    id: "solarwinds", kind: "Experience", title: "SolarWinds", role: "Associate Software Engineer · Bengaluru", dates: "Apr 2025 – present",
    body: "SolarWinds builds observability, database and IT service management software used by 300,000+ customers in 190+ countries. I build AI agents, work across the whole development cycle and mentor interns. My documentation workflow with AI agents turned weeks of manual work into minutes.",
    chips: ["AI agents", "CTO Appreciation Award 2026", "Mentoring"],
    stat: { big: "weeks → minutes", small: "documentation work, with AI agents" },
  },
  {
    id: "goapptiv-dev", kind: "Experience", title: "GoApptiv", role: "Junior Software Developer · Mumbai", dates: "Jul 2024 – Feb 2025",
    body: "A full-time role with real ownership: I was accountable for what I shipped and worked closely with other teams. I automated a finance report step from 2.5 hours to under a minute, saving 100+ hours a month. I also fixed load-balancing bottlenecks with a pub-sub design.",
    chips: ["Automation", "100+ hours saved a month", "Pub-sub"],
    stat: { big: "2.5 h → < 1 min", small: "one finance report step" },
  },
  {
    id: "goapptiv-intern", kind: "Experience", title: "GoApptiv", role: "Software Development Intern · Mumbai", dates: "Dec 2023 – Jun 2024",
    body: "GoApptiv is a healthcare technology company working to improve access to primary healthcare and quality medicines across India. I built an invoice-processing system that cleared a backlog of 20,000+ invoices and cut manual checks by 70%.",
    chips: ["Backend", "70% fewer manual checks"],
    stat: { big: "20,000+", small: "invoices cleared from the backlog" },
  },
  {
    id: "tbop", kind: "Project", title: "The Basics of Programming", role: "Founder · live", dates: "2023 – present", href: "https://thebasicsofprogramming.com",
    body: "It began in 2023 with one free demo session for one student. Word of mouth grew it to 50+ students in several countries. Now it's a platform built around what they needed: basics first, real-life examples and a fair price.",
    chips: ["Interactive explainers", "Mentorship", "Astro + Cloudflare"],
  },
  {
    id: "agent", kind: "Project", title: "AI Documentation Agent", role: "SolarWinds · internal", dates: "2025 – 2026",
    body: "I built the first prototype, then led a team of 5 to turn it into a production agent. It reads Jira, GitHub and Confluence and writes the documentation, taking work that filled 2-week sprints down to minutes.",
    chips: ["LLM agents", "Tool integration", "Team lead"],
  },
  {
    id: "paws", kind: "Project", title: "PAWS-FOR-U", role: "Student project", dates: "College",
    body: "A pet-adoption platform with secure sign-in using JWT authentication. I built it with React on the front end and Node.js, Express and MongoDB behind it.",
    chips: ["React", "Node.js + Express", "MongoDB · JWT"],
  },
] as const;
