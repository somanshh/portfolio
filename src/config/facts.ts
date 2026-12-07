/** Every fact on this site comes from the approved list (SPEC §3). Nothing personal; work and teaching only. */
export const ROLE_LINE =
  "Software engineer building AI agents at SolarWinds. Teaching programming from first principles.";

export const EXPERTISE = [
  { label: "ai-agents", title: "AI agents & LLM tool integration", line: "Production agents wired into the tools teams already use.", proof: "Documentation agent across Jira, GitHub and Confluence · CTO Appreciation Award 2026" },
  { label: "backend", title: "Backend & distributed systems", line: "APIs, pub-sub messaging, and fixing what slows systems down.", proof: "Pub-sub redesign that removed load-balancing bottlenecks" },
  { label: "automation", title: "Automation & developer productivity", line: "Workflows that turn hours into minutes.", proof: "Finance report step: 2.5 hours → under a minute" },
  { label: "full-stack", title: "Full-stack web", line: "React, Node.js, .NET and Laravel, end to end.", proof: "Log Insights feature, built end to end" },
  { label: "systems", title: "Systems programming", line: "C, UNIX processes, signals and IPC, operating systems.", proof: "TRAFFIC-GAME, built on raw UNIX system calls" },
  { label: "teaching", title: "Teaching & technical communication", line: "Explaining complex systems from first principles.", proof: "50+ students worldwide · company-wide TechTalk" },
] as const;

export const EXPERIENCE = [
  { role: "Associate Software Engineer", company: "SolarWinds", place: "Bengaluru", dates: "Apr 2025 – present", impact: "Built and led a 5-person team on an AI documentation agent, from 2-week sprints to minutes. CTO Appreciation Award, 2026." },
  { role: "Junior Software Developer", company: "GoApptiv", place: "Mumbai", dates: "Jul 2024 – Feb 2025", impact: "Automated finance reporting: 2.5 hours → under a minute, 100+ hours saved monthly." },
  { role: "Software Development Intern", company: "GoApptiv", place: "Mumbai", dates: "Dec 2023 – Jun 2024", impact: "Invoice-processing system that cleared a 20,000+ backlog and cut manual checks by 70%." },
] as const;

export const WORK = [
  { kind: "AI · internal", title: "AI Documentation Agent", body: "I built the first prototype, then led a team of 5 to turn it into a production agent. It integrates with Jira, GitHub and Confluence to generate documentation, cutting the effort from 2-week sprints to minutes.", href: "", tags: ["LLM agents", "Tool integration", "Team lead"] },
  { kind: "Education · live", title: "The Basics of Programming", body: "Interactive explainers that take tech from a real-life analogy down to the 0s and 1s, plus 1-on-1 mentorship on a sliding scale.", href: "https://thebasicsofprogramming.com", tags: ["Astro", "Cloudflare Workers", "D1"] },
  { kind: "Systems · C/UNIX", title: "TRAFFIC-GAME", body: "A game written in C directly on UNIX system calls: process control, signals and inter-process communication.", href: "", tags: ["C", "Processes", "Signals", "IPC"] },
] as const;

export const TEACHING = {
  headline: "50+ students worldwide since 2023, on a sliding scale.",
  lines: [
    "Python, C++, Java, UNIX and data structures & algorithms, with students in countries including Sri Lanka, the US, the UK, Canada and the UAE.",
    "Fees have always been on a sliding scale, so cost is never the reason someone can't learn.",
    "Volunteer guest teacher of computer science at a free community school in Bengaluru (Nov 2024 – present).",
  ],
} as const;

export const EDUCATION = {
  degree: "B.E. Computer Science & Engineering",
  school: "Chitkara University",
  dates: "2020 – 2024",
  detail: "CGPA 9.59/10 · top 10% of the graduating batch",
} as const;

export const NOW = [
  "Building AI agents at SolarWinds.",
  "Building The Basics of Programming.",
  "Preparing for an MS in Computer Science (AI).",
] as const;

export const SKILLS = {
  Languages: "Python, C++, C, Java, Go, JavaScript, C#, SQL, PHP",
  "Frameworks & platforms": ".NET, React, Node.js, Laravel, AWS, BigQuery, Redis, MongoDB, Git, Linux",
  Areas: "AI agents and tool integrations, operating systems, UNIX system programming, pub-sub",
} as const;

export const PROJECTS_RESUME = [
  { title: "TRAFFIC-GAME", stack: "C, UNIX system calls", line: "Process control, signals and IPC." },
  { title: "PAWS-FOR-U", stack: "React, Node.js, Express, MongoDB, JWT", line: "Pet-adoption platform." },
] as const;
