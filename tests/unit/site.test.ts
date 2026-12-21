import { describe, expect, it } from "vitest";
import { PROFILES, SITE, visibleProfiles, type ProfileKey } from "~/config/site";
import * as FACTS from "~/config/facts";
import { themeForHour, resolveTheme, parsePref } from "~/lib/theme";

describe("profiles", () => {
  it("shows only non-empty profiles", () => {
    for (const p of visibleProfiles()) expect(p.url).toMatch(/^https:\/\//);
    expect(visibleProfiles().map((p) => p.key)).toEqual(["linkedin"]); // §0l: YouTube and Instagram are the platform's channels
  });
  it("never shows GitHub, even when a URL is set (hidden by owner)", () => {
    const withGithub = { ...PROFILES, github: { label: "GitHub", url: "https://github.com/example" } } as Record<ProfileKey, { label: string; url: string }>;
    expect(visibleProfiles(withGithub).some((p) => p.key === "github")).toBe(false);
  });
  it("adding a profile is a one-line change", () => {
    const more = { ...PROFILES, leetcode: { label: "LeetCode", url: "https://leetcode.com/u/example" } };
    expect(visibleProfiles(more).map((p) => p.key)).toContain("leetcode");
  });
  it("uses the owner-chosen portfolio email (§0h)", () => {
    expect(SITE.email).toBe("somanshsachu@gmail.com");
  });
});

describe("facts", () => {
  const text = JSON.stringify(FACTS);
  it("contain no private details or banned names", () => {
    expect(text).not.toMatch(/@gmail\.com|Stanford|Sirsa|\+91|\b\d{10}\b/i);
    expect(text).not.toMatch(/github\.com/i);
  });
  it("keep the approved numbers", () => {
    for (const s of ["50+", "9.59", "2.5 hours", "100+ hours"]) expect(text).toContain(s);
    // §0j.7: the invoice work was a team effort; its numbers stay off the sites.
    expect(text).not.toMatch(/20,000|70%/);
  });
});

describe("theme (same rule as the platform)", () => {
  it.each([[8, "dark"], [9, "light"], [18, "light"], [19, "dark"], [0, "dark"]] as const)("%i:00 → %s", (h, t) => {
    expect(themeForHour(h)).toBe(t);
  });
  it("explicit choices win over the clock", () => {
    expect(resolveTheme(parsePref("light"), new Date(2026, 0, 1, 23))).toBe("light");
    expect(parsePref("bogus")).toBe("auto");
  });
});
