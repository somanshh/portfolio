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
  await expect(page.getByText(/I love automating things and building with AI/)).toBeVisible();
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
  for (const kind of ["pill", "tile", "card", "footer"]) {
    const a = page.locator(`[data-platform-link="${kind}"]`);
    if (kind === "card") { await a.focus(); await page.waitForTimeout(900); }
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

test.describe("§0e.6 portfolio", () => {
  test("at a glance fits one screen at 1440×900 and every tile is there", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const bento = page.locator(".bento");
    const box = (await bento.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(900);
    for (const t of ["currently", "local time", "teaching", "contact"]) await expect(bento.getByText(t, { exact: true })).toBeVisible();
    for (const h of ["Expertise", "Education"]) await expect(bento.getByRole("heading", { level: 2, name: h })).toBeVisible();
    await expect(page.locator("[data-time]")).toHaveText(/^\d{1,2}:\d{2} (AM|PM)$/);
    await expect(page.locator("[data-bit]")).toHaveCount(1);
    await expect(page.locator(".site-header .theme")).toBeVisible();
  });
});

test.describe("§0f.9 portfolio", () => {
  test("content: automation first, education without rank, freelancer role, teaching URL visible", async ({ page }) => {
    await page.goto("/");
    const exp = page.locator(".tile.exp");
    await expect(exp.locator(".exp-lead")).toHaveText("Automation & developer productivity");
    await expect(exp).toContainText("weeks of manual work into minutes");
    await expect(exp).toContainText("2.5 hours to under a minute");
    await expect(page.locator(".tile.edu")).toContainText("CGPA 9.59/10");
    for (const path of ["/", "/resume/"]) {
      await page.goto(path);
      expect(await page.content(), path).not.toMatch(/top 10%|builder/i);
    }
    await page.goto("/");
    await expect(page.locator(".iam .sr-only")).toContainText("freelancer");
    await expect(page.locator(".tile.teach")).toContainText("thebasicsofprogramming.com");
  });

  test("section headings are as large as other headings", async ({ page }) => {
    await page.goto("/");
    const size = (sel: string) => page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const ref = await size("#work-h");
    for (const sel of ["#exp-h", "#edu-h"]) expect(await size(sel), sel).toBeGreaterThanOrEqual(ref * 0.7);
    expect(await size("#exp-h")).toBeGreaterThanOrEqual(20);
  });

  test("work: experience newest first, then three projects; PAWS-FOR-U also in the résumé", async ({ page }) => {
    await page.goto("/");
    const titles = (await page.locator("[data-card] .card-title").allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
    expect(titles.map((t) => t.replace(/ ↗.*$/, "").replace(/\s*\(opens.*$/, ""))).toEqual(["SolarWinds", "GoApptiv", "GoApptiv", "The Basics of Programming", "AI Documentation Agent", "PAWS-FOR-U"]);
    const tags = await page.locator("[data-card] .tag").allTextContents();
    expect(tags).toEqual(["Experience", "Experience", "Experience", "Project", "Project", "Project"]);
    for (const c of await page.locator("[data-card]").all()) {
      const chips = await c.locator(".chip").count();
      expect(chips).toBeGreaterThanOrEqual(2); expect(chips).toBeLessThanOrEqual(3);
      const body = (await c.locator(".card-body").textContent())!;
      const sentences = body.split(/(?<=[.!?])\s+/).filter(Boolean).length;
      expect(sentences).toBeGreaterThanOrEqual(2); expect(sentences).toBeLessThanOrEqual(3);
    }
    await page.goto("/resume/");
    await expect(page.getByText("PAWS-FOR-U")).toBeVisible();
  });

  test("desktop: the deck pins and follows native scroll; rail labels and keys move one card; it never traps", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop");
    await page.goto("/");
    const cy = page.locator("[data-cy]");
    await expect(cy).toHaveClass(/is-pinned/);
    const top = await cy.evaluate((e) => e.getBoundingClientRect().top + scrollY);
    const step = await page.evaluate(() => innerHeight * 0.6);
    await page.evaluate((y) => scrollTo(0, y), top - 68 + step * 2);
    await expect(page.locator('[data-card="2"]')).toHaveAttribute("data-pos", "0");
    await expect(page.locator('[data-cy-jump="2"]')).toHaveAttribute("aria-current", "true");
    await page.locator('[data-cy-jump="4"]').click();
    await expect(page.locator('[data-card="4"]')).toHaveAttribute("data-pos", "0");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top - 68 + step * 3.5);
    await page.keyboard.press("ArrowDown");
    await expect(page.locator('[data-card="5"]')).toHaveAttribute("data-pos", "0");
    await page.keyboard.press("PageUp");
    await expect(page.locator('[data-card="4"]')).toHaveAttribute("data-pos", "0");
    // At the last card, ↓ falls through to normal scrolling (no trap).
    await page.locator('[data-cy-jump="5"]').click();
    await page.waitForTimeout(900);
    const y0 = await page.evaluate(() => scrollY);
    await page.keyboard.press("PageDown");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y0 + 100);
    const cyBottom = await cy.evaluate((e) => e.getBoundingClientRect().bottom);
    expect(cyBottom).toBeLessThan(900 + step);
  });

  test("Currently tile goes to the SolarWinds card and focuses it", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-now-link]").click();
    const card = page.locator("#work-solarwinds");
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport();
    await expect(card.locator(".card-in")).toBeVisible();
  });

  test("phones and reduced motion get a plain stacked list", async ({ browser, page }, info) => {
    if (info.project.name !== "desktop") {
      await page.goto("/");
      await expect(page.locator("[data-cy]")).not.toHaveClass(/is-pinned/);
      await expect(page.locator("[data-cy-rail]")).toBeHidden();
      return;
    }
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto("/");
    await expect(p.locator("[data-cy]")).not.toHaveClass(/is-pinned/);
    for (const c of await p.locator("[data-card] .card-in").all()) await expect(c).toBeVisible();
    await ctx.close();
  });

  test("the 0s and 1s settle into solid, readable text within ~2 s", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium");
    await page.goto("/");
    await page.mouse.move(400, 300);
    const hero = page.locator("[data-hero]");
    await expect(hero).toHaveAttribute("data-gl", "on", { timeout: 10_000 });
    const t0 = Date.now();
    await expect(hero).toHaveAttribute("data-settled", "", { timeout: 2500 });
    await page.waitForTimeout(600);
    expect(Date.now() - t0).toBeLessThan(3200);
    const color = await page.locator("[data-name]").evaluate((e) => getComputedStyle(e).color);
    expect(color).not.toMatch(/rgba\(.*, 0\)|transparent/);
    await expect(page.getByRole("heading", { level: 1, name: "Somansh" })).toBeVisible();
  });

  test("reduced motion: role word does not rotate", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    const role = page.locator("[data-role]");
    const first = await role.textContent();
    await page.waitForTimeout(3200);
    await expect(role).toHaveText(first ?? "");
    await ctx.close();
  });
});
