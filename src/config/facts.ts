/** Every fact on this site comes from the approved list (SPEC §3). Nothing personal; work and teaching only. */
export const EXPERTISE = [
  { label: "ai-agents", title: "AI agents & LLM tool integration", line: "Production agents wired into the tools teams already use.", proof: "Documentation agent across Jira, GitHub and Confluence · CTO Appreciation Award 2026" },
  { label: "backend", title: "Backend & distributed systems", line: "APIs, pub-sub messaging, and fixing what slows systems down.", proof: "Pub-sub redesign that removed load-balancing bottlenecks" },
  { label: "automation", title: "Automation & developer productivity", line: "Workflows that turn hours into minutes.", proof: "Finance report step: 2.5 hours → under a minute" },
  { label: "full-stack", title: "Full-stack web", line: "React, Node.js, .NET and Laravel, end to end.", proof: "Log Insights feature, built end to end" },
  { label: "systems", title: "Systems programming", line: "C, UNIX processes, signals and IPC, operating systems.", proof: "Process control, signals and IPC in C" },
  { label: "teaching", title: "Teaching & technical communication", line: "Explaining complex systems from first principles.", proof: "50+ students worldwide · company-wide TechTalk" },
] as const;

export const EXPERIENCE = [
  { role: "Associate Software Engineer", company: "SolarWinds", place: "Bengaluru", dates: "Apr 2025 – present", impact: "Built and led a 5-person team on an AI documentation agent, from 2-week sprints to minutes. CTO Appreciation Award, 2026." },
  { role: "Junior Software Developer", company: "GoApptiv", place: "Mumbai", dates: "Jul 2024 – Feb 2025", impact: "Automated finance reporting: 2.5 hours → under a minute, 100+ hours saved monthly." },
  { role: "Software Development Intern", company: "GoApptiv", place: "Mumbai", dates: "Dec 2023 – Jun 2024", impact: "Invoice-processing system that cleared a 20,000+ backlog and cut manual checks by 70%." },
] as const;

export const EDUCATION = {
  degree: "B.E. Computer Science & Engineering",
  school: "Chitkara University",
  dates: "2020 – 2024",
  detail: "CGPA 9.59/10 · top 10% of the graduating batch",
} as const;

export const SKILLS = {
  Languages: "Python, C++, C, Java, Go, JavaScript, C#, SQL, PHP",
  "Frameworks & platforms": ".NET, React, Node.js, Laravel, AWS, BigQuery, Redis, MongoDB, Git, Linux",
  Areas: "AI agents and tool integrations, operating systems, UNIX system programming, pub-sub",
} as const;

export const PROJECTS_RESUME = [
  { title: "The Basics of Programming", stack: "Astro, Cloudflare Workers, D1", line: "Founder. Interactive explainers from real-life analogies down to the 0s and 1s, plus 1-on-1 mentorship on a sliding scale." },
  { title: "AI Documentation Agent (internal, SolarWinds)", stack: "LLM agents, Jira, GitHub, Confluence", line: "Built the prototype, then led a team of 5 to production; documentation from 2-week sprints to minutes." },
] as const;

/** Bento "at a glance" (SPEC §0e.6). */
export const ROLES = ["software engineer", "educator", "mentor", "builder"] as const;
export const POSITIONING = "I build AI agents at SolarWinds, and I teach programming from first principles: start with something you know, then go one layer deeper.";
export const CURRENTLY = { company: "SolarWinds", line: "Building AI agents" } as const;
export const TEACHING_TILE = { stat: "50+", line: "students in several countries, since 2023" } as const;
export const LOCAL_TIME = { city: "Bengaluru", tz: "Asia/Kolkata" } as const;

/**
 * Experience as a story (SPEC §0e.6). Company descriptions use only public facts from the official sites
 * (sources in DECISIONS.md): goapptiv.com, solarwinds.com.
 */
export const STORY = [
  {
    company: "GoApptiv", role: "Software Development Intern", dates: "Dec 2023 – Jun 2024", place: "Mumbai",
    title: "Where it started",
    body: "My career began at GoApptiv, a healthcare technology company working to improve access to primary healthcare and quality medicines across India, with products used by lakhs of people. Hands-on backend work showed me how apps really work behind the screen.",
    chips: ["Backend", "20,000+ invoice backlog cleared"],
  },
  {
    company: "GoApptiv", role: "Junior Software Developer", dates: "Jul 2024 – Feb 2025", place: "Mumbai",
    title: "Owning the work",
    body: "A full-time role brought harder problems and real ownership: being accountable for what I shipped, working closely with other teams, and always looking for a better way. One example: I automated a finance report step that took 2.5 hours, so it now runs in under a minute.",
    chips: ["Automation", "2.5 hours → under a minute", "Pub-sub"],
  },
  {
    company: "SolarWinds", role: "Associate Software Engineer", dates: "Apr 2025 – present", place: "Bengaluru",
    title: "Building at scale",
    body: "SolarWinds builds observability, database and IT service management software used by 300,000+ customers in 190+ countries. It's a different world from a start-up: scale, process and global teams. I build AI agents, work across the whole development cycle, and mentor interns. My documentation agent took a job that used to fill 2-week sprints down to minutes.",
    chips: ["AI agents", "CTO Appreciation Award 2026", "Mentoring"],
  },
] as const;

export const PROJECTS = [
  {
    key: "tbop", kind: "Founder · live", title: "The Basics of Programming", href: "https://thebasicsofprogramming.com",
    story: "It began in 2023 with one free demo session for one student. Word of mouth grew it to 50+ students in several countries, and it became a platform built around what they needed: basics first, real-life examples and a fair price.",
    tags: ["Interactive explainers", "Mentorship", "Astro + Cloudflare"],
  },
  {
    key: "agent", kind: "SolarWinds · internal", title: "AI Documentation Agent", href: "",
    story: "I built the first prototype, then led a team of 5 to turn it into a production agent that reads Jira, GitHub and Confluence and writes the documentation: from 2-week sprints to minutes.",
    tags: ["LLM agents", "Tool integration", "Team lead"],
  },
] as const;
