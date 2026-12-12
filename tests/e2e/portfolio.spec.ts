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

// §0g.3: the name in 0s and 1s. Bits flip now and then; reduced motion gets one static frame.
const bitsHash = (page: import("@playwright/test").Page) => page.locator("[data-field]").evaluate((c: HTMLCanvasElement) => {
  const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  let h = 0; for (let i = 3; i < d.length; i += 4 * 7) h = (h * 31 + d[i]!) | 0;
  return h;
});

test("name tile: 'Somansh' drawn in 0s and 1s, still a real heading, bits flip", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("[data-hero]");
  await expect(hero).toHaveAttribute("data-bits", "on", { timeout: 10_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Somansh" })).toBeAttached();
  const a = await bitsHash(page);
  await page.waitForTimeout(1200);
  expect(await bitsHash(page)).not.toBe(a);
  // Balanced, never dominating: the name stays well inside its tile.
  const [tile, name] = await Promise.all([hero.boundingBox(), page.locator("[data-name]").evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; })]);
  expect(name).toBeLessThan(tile!.width * 0.92);
});

test("reduced motion: the 0s and 1s are static", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("[data-hero]")).toHaveAttribute("data-bits", "on", { timeout: 10_000 });
  await page.mouse.move(300, 420);
  const a = await bitsHash(page);
  await page.waitForTimeout(1500);
  expect(await bitsHash(page)).toBe(a);
  await expect(page.getByRole("heading", { level: 1, name: "Somansh" })).toBeAttached();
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
    for (const t of ["currently at", "local time", "teaching", "contact"]) await expect(bento.getByText(t, { exact: true })).toBeVisible();
    for (const h of ["Expertise", "Education"]) await expect(bento.getByRole("heading", { level: 2, name: h })).toBeVisible();
    await expect(page.locator("[data-time]")).toHaveText(/^\d{1,2}:\d{2} (AM|PM)$/);
    await expect(page.locator("[data-bit]")).toHaveCount(1);
    await expect(page.locator(".site-header .theme")).toBeVisible();
  });
});

test("§0g.5 bento sizes: small clock tile, name tile is the hero, at 1280/1440/1920", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  for (const [w, h] of [[1280, 800], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    const area = async (sel: string) => { const b = (await page.locator(sel).boundingBox())!; return { w: b.width, a: b.width * b.height }; };
    const [time, now, name, intro] = await Promise.all([area(".tile.time"), area(".tile.now"), area(".tile.name"), area(".tile.intro")]);
    expect(time.w, `${w}: clock tile is small`).toBeLessThan(now.w * 0.6);
    for (const other of [time, now, intro]) expect(name.a, `${w}: name tile is the largest`).toBeGreaterThan(other.a);
    if (w === 1440) expect((await page.locator(".bento").boundingBox())!.y + (await page.locator(".bento").boundingBox())!.height).toBeLessThanOrEqual(900);
  }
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
    const ref = await size("#experience-h");
    for (const sel of ["#exp-h", "#edu-h"]) expect(await size(sel), sel).toBeGreaterThanOrEqual(ref * 0.7);
    expect(await size("#exp-h")).toBeGreaterThanOrEqual(20);
  });

  test("experience timeline newest first; the deck keeps only the three projects; PAWS-FOR-U also in the résumé", async ({ page }) => {
    await page.goto("/");
    const chapters = page.locator(".story .chapter");
    await expect(chapters.locator(".co")).toHaveText(["SolarWinds", "GoApptiv", "GoApptiv"]);
    await expect(chapters.locator(".role")).toHaveText(["Associate Software Engineer", "Junior Software Developer", "Software Development Intern"]);
    await expect(chapters.locator(".dates")).toHaveText([/Apr 2025/, /Jul 2024/, /Dec 2023/]);
    const titles = (await page.locator("[data-card] .card-title").allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
    expect(titles.map((t) => t.replace(/ ↗.*$/, "").replace(/\s*\(opens.*$/, ""))).toEqual(["The Basics of Programming", "AI Documentation Agent", "PAWS-FOR-U"]);
    const tags = await page.locator("[data-card] .tag").allTextContents();
    expect(tags).toEqual(["Project", "Project", "Project"]);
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
    await page.evaluate((y) => scrollTo(0, y), top - 68 + step * 1);
    await expect(page.locator('[data-card="1"]')).toHaveAttribute("data-pos", "0");
    await expect(page.locator('[data-cy-jump="1"]')).toHaveAttribute("aria-current", "true");
    await page.locator('[data-cy-jump="0"]').click();
    await expect(page.locator('[data-card="0"]')).toHaveAttribute("data-pos", "0");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(top - 68 + step * 0.5);
    await page.keyboard.press("ArrowDown");
    await expect(page.locator('[data-card="1"]')).toHaveAttribute("data-pos", "0");
    await page.keyboard.press("PageUp");
    await expect(page.locator('[data-card="0"]')).toHaveAttribute("data-pos", "0");
    // §0g.4: cards about 15–20% bigger than the Release 5 deck (500 px).
    const deckH = await page.locator(".cy-deck").evaluate((e) => e.getBoundingClientRect().height);
    expect(deckH).toBeGreaterThanOrEqual(575);
    // At the last card, ↓ falls through to normal scrolling (no trap).
    await page.locator('[data-cy-jump="2"]').click();
    await page.waitForTimeout(900);
    const y0 = await page.evaluate(() => scrollY);
    await page.keyboard.press("PageDown");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y0 + 100);
    const cyBottom = await cy.evaluate((e) => e.getBoundingClientRect().bottom);
    expect(cyBottom).toBeLessThan(900 + step);
  });

  test("Currently at tile shows SolarWinds and goes to the SolarWinds experience entry", async ({ page }) => {
    await page.goto("/");
    const now = page.locator("[data-now-link]");
    await expect(now).toContainText("SolarWinds");
    await expect(now).toContainText("Software engineer · AI agents & automation");
    await now.click();
    await expect(page).toHaveURL(/#experience-solarwinds$/);
    const entry = page.locator("#experience-solarwinds");
    await expect(entry).toBeInViewport();
    await expect(entry.locator(".co")).toHaveText("SolarWinds");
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
