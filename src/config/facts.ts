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
export const ROLES = ["software engineer", "educator", "freelancer"] as const;
/** "an educator", "a freelancer". */
export const articleFor = (word: string) => (/^[aeiou]/i.test(word) ? "an" : "a");
export const POSITIONING = "I love automating things and building with AI. I also help people understand programming from the basics, right down to what happens behind the scenes.";
export const CURRENTLY = { company: "SolarWinds", line: "Software engineer · AI agents & automation" } as const;
export const TEACHING_TILE = { stat: "50+", line: "students in several countries, since 2023", phone: "Check out my platform for making programming simple" } as const;

/** The closing "Learn with me" section (§0n.10). Teaching only. */
export const LEARN = {
  eyebrow: "learn with me",
  title: "Want to understand how it all works?",
  lead: "I teach programming and AI from the basics, one-on-one or in small groups.",
  cards: [
    { icon: "code", title: "Programming from the basics", text: "Python, C++, Java and DSA, starting from something you already know, until it makes sense." },
    { icon: "bot", title: "How AI really works", text: "What happens inside tools like ChatGPT, and how AI agents get things done, in plain English." },
    { icon: "zap", title: "Automating your own work", text: "Learn to write small scripts that take over the reports and copy-paste jobs in your week." },
  ],
  note: "I usually reply within a day or two.",
} as const;

/**
 * Screen 2 "Work" (§0f.9): experience first, newest first, then projects.
 * Experience (§0h): a chapter title per role, journey-first text, metrics as chips. Projects: kicker, title, story, chips. Company lines use only public facts (DECISIONS.md).
 */
export const WORK = [
  {
    id: "solarwinds", kind: "Experience", title: "SolarWinds", role: "Software Engineer · Bengaluru", dates: "Apr 2025 – present",
    headline: "Building at scale",
    body: "Moving from a pharma-tech start-up to SolarWinds, a US-based company whose IT monitoring and observability software is used by businesses worldwide, showed me how engineering works at scale. I've learned a lot here: production C# and Python, architecture, and how large products are designed, tested and shipped. Along the way I got hooked on AI agents, and built a documentation workflow with them that turned weeks of manual work into minutes.",
    chips: ["C#", "Python", "AI agents"],
  },
  {
    id: "goapptiv-dev", kind: "Experience", title: "GoApptiv Healthcare Ltd.", role: "Junior Software Developer · Mumbai", dates: "Jul 2024 – Feb 2025",
    headline: "Owning the work",
    body: "I worked across MVC and microservice modules with several teams, using pub-sub messaging, DevOps practices and Google Cloud, including BigQuery, and was part of the team that automated invoice processing. Most of all, I learned to take ownership: pick up work proactively and see it through.",
    chips: ["Microservices", "Pub-sub", "Google Cloud"],
  },
  {
    id: "goapptiv-intern", kind: "Experience", title: "GoApptiv Healthcare Ltd.", role: "Software Development Intern · Mumbai", dates: "Dec 2023 – Jun 2024",
    headline: "Where it started",
    body: "I started by learning Laravel, a PHP framework, and how it works behind the scenes, then built APIs for ChannelPay, an app that helps pharmacists and retailers across India order medicines and earn rewards. I also built a tool that cut a finance report from about 2.5 hours to under a minute, saving the finance team 100+ hours a month.",
    chips: ["Laravel", "APIs", "Automation"],
  },
  {
    id: "tbop", kind: "Project", title: "The Basics of Programming", role: "Founder · live", dates: "2023 – present", href: "https://thebasicsofprogramming.com",
    body: "It began in 2023 with one free demo session for one student. Word of mouth grew it to 50+ students in several countries. Now it's a platform built around what they needed: basics first, real-life examples and a fair price.",
    chips: ["Interactive explainers", "Mentorship", "Astro + Cloudflare"],
  },
  {
    id: "agent", kind: "Project", title: "AI Documentation Agent", role: "SolarWinds · internal", dates: "2025",
    body: "I built the first prototype, then led a team of 5 to turn it into a production agent. It reads Jira, GitHub and Confluence and writes the documentation, taking work that filled 2-week sprints down to minutes.",
    chips: ["LLM agents", "Tool integration", "Team lead"],
  },
  {
    id: "paws", kind: "Project", title: "PAWS-FOR-U", role: "Student project · live", dates: "College", href: "https://paws-for-u.vercel.app/",
    body: "A pet-adoption platform with secure sign-in using JWT authentication. I built it with React on the front end and Node.js, Express and MongoDB behind it.",
    chips: ["React", "Node.js + Express", "MongoDB · JWT"],
  },
] as const;
