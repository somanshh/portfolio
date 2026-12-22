/**
 * Single source of truth for the portfolio's links and facts.
 * Adding a profile later = paste its URL into PROFILES below (one line). Empty strings are hidden everywhere.
 */
export const SITE = {
  name: "Somansh",
  url: "https://somansh.pages.dev",
  title: "Somansh: Software Engineer & Educator",
  description:
    "Software engineer at SolarWinds. I automate things with AI and teach programming from the basics up.",
  /** §0h: the owner chose this address for the portfolio only (the platform keeps learn@). */
  email: "somanshsachu@gmail.com",
  /** The platform (SPEC §6.2b). The saffron accent appears only on links to it. */
  platform: { name: "The Basics of Programming", url: "https://thebasicsofprogramming.com", demoUrl: "https://thebasicsofprogramming.com/mentorship/book/free-demo" },
  resumePdf: "/somansh-resume.pdf",
} as const;

export type ProfileKey =
  | "linkedin" | "github" | "x" | "leetcode" | "codeforces" | "codechef" | "gfg" | "hackerrank"
  | "medium" | "devto" | "peerlist" | "topmate" | "youtube" | "instagram" | "facebook";

/** SPEC §8 order. Only non-empty URLs render. */
export const PROFILES: Record<ProfileKey, { label: string; url: string }> = {
  github: { label: "GitHub", url: "" }, // hidden by owner (SPEC §0d.4), see HIDDEN_PROFILES
  linkedin: { label: "LinkedIn", url: "https://www.linkedin.com/in/somanshh" },
  x: { label: "X", url: "" },
  leetcode: { label: "LeetCode", url: "" },
  codeforces: { label: "Codeforces", url: "" },
  codechef: { label: "CodeChef", url: "" },
  gfg: { label: "GeeksforGeeks", url: "" },
  hackerrank: { label: "HackerRank", url: "" },
  medium: { label: "Medium", url: "" },
  devto: { label: "DEV", url: "" },
  peerlist: { label: "Peerlist", url: "" },
  topmate: { label: "Topmate", url: "" },
  youtube: { label: "YouTube", url: "" }, // §0l: the platform's channel, not shown on the portfolio
  instagram: { label: "Instagram", url: "" }, // §0l: the platform's channel, not shown on the portfolio
  facebook: { label: "Facebook", url: "" },
};

/** Never rendered, whatever their URL: hidden by owner (SPEC §0d.4: the GitHub profile is not promoted). */
export const HIDDEN_PROFILES: readonly ProfileKey[] = ["github"];

export function visibleProfiles(profiles: Record<ProfileKey, { label: string; url: string }> = PROFILES) {
  return (Object.keys(profiles) as ProfileKey[])
    .filter((k) => profiles[k].url.trim() !== "" && !HIDDEN_PROFILES.includes(k))
    .map((k) => ({ key: k, ...profiles[k] }));
}
