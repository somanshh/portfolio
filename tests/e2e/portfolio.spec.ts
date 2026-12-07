import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PLATFORM = "https://thebasicsofprogramming.com";
const watchErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
};

test("home renders without console errors, name is real HTML text", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Somansh" })).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByText("Software engineer building AI agents at SolarWinds.")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test("profile row: every visible profile has a label and opens in a new tab; Email + Résumé present", async ({ page }) => {
  await page.goto("/");
  const row = page.getByRole("list", { name: "Profiles and contact" });
  for (const [key, href] of [["linkedin", "https://www.linkedin.com/in/somanshh"], ["youtube", "https://www.youtube.com/@thebasicsofprogramming"], ["instagram", "https://www.instagram.com/thebasicsofprogramming"]]) {
    const a = row.locator(`[data-profile="${key}"]`);
    await expect(a).toHaveAttribute("href", href);
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", /noopener/);
    await expect(a).toHaveAttribute("aria-label", /.+/);
  }
  await expect(row.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:learn@thebasicsofprogramming.com");
  const resume = row.getByRole("link", { name: /Résumé/ });
  await expect(resume).toHaveAttribute("href", "/somansh-resume.pdf");
  const res = await page.request.get("/somansh-resume.pdf");
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("no GitHub link anywhere (owner's choice)", async ({ page }) => {
  for (const path of ["/", "/resume/", "/404"]) {
    await page.goto(path);
    expect(await page.locator('a[href*="github.com"]').count(), path).toBe(0);
    const html = await page.content();
    expect(html).not.toMatch(/github\.com\/somansh/i);
  }
});

test("cross-links: header pill, featured card and footer point to the platform", async ({ page }) => {
  await page.goto("/");
  for (const kind of ["pill", "card", "footer"]) {
    const a = page.locator(`[data-platform-link="${kind}"]`);
    await expect(a).toHaveAttribute("href", PLATFORM);
    await expect(a).toBeVisible();
  }
  await expect(page.locator('[data-platform-link="pill"]')).toBeInViewport();
});

test("theme toggle persists and is set before paint", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Dark theme" })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("radio", { name: "Light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("Auto follows the clock", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 5, 1, 20, 0));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.clock.setFixedTime(new Date(2026, 5, 1, 10, 0));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("particle field mounts with motion allowed", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium");
  await page.goto("/");
  await page.mouse.move(400, 300);
  await expect(page.locator("[data-hero]")).toHaveAttribute("data-gl", "on", { timeout: 10_000 });
});

test("reduced motion: static typographic hero, no WebGL", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.mouse.move(400, 300);
  await page.waitForTimeout(2500);
  await expect(page.locator("[data-hero]")).not.toHaveAttribute("data-gl", "on");
  await expect(page.getByRole("heading", { level: 1, name: "Somansh" })).toBeVisible();
  await ctx.close();
});

test("copy email button announces the result", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: /Copy learn@/ }).click();
  await expect(page.locator("[data-copy-status]")).toHaveText(/copied/i);
});

test("404 page", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Nothing here." })).toBeVisible();
});

test("SEO: title, canonical, OG, JSON-LD Person, robots and sitemap", async ({ page, request }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Somansh: Software Engineer & Educator");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://somansh.pages.dev/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://somansh.pages.dev/og.png");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(ld["@type"]).toBe("Person");
  expect(ld.sameAs).toContain(PLATFORM);
  expect(JSON.stringify(ld)).not.toMatch(/github/i);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://somansh.pages.dev/sitemap-index.xml");
  const sm = await (await request.get("/sitemap-0.xml")).text();
  expect(sm).toContain("<loc>https://somansh.pages.dev/</loc>");
  expect(sm).not.toContain("/resume");
});

test("no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(500);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(over).toBeLessThanOrEqual(0);
});

for (const theme of ["light", "dark"]) {
  for (const path of ["/", "/resume/", "/404"]) {
    test(`axe: ${path} (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("somansh-theme", t), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      const r = await new AxeBuilder({ page }).analyze();
      const bad = r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(", ")}`);
      expect(bad).toEqual([]);
    });
  }
}
