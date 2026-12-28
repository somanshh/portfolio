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
  await expect(page.locator("h1:visible")).toHaveCount(1);
  await expect(page.getByText(/I love automating things and building with AI/)).toBeVisible();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test("profile row: every visible profile has a label and opens in a new tab; Email + Résumé present", async ({ page }) => {
  await page.goto("/");
  const row = page.getByRole("list", { name: "Profiles and contact" });
  // §0l: only Email (with copy), LinkedIn and Résumé; YouTube and Instagram are the platform's channels.
  await expect(row.locator("[data-profile]")).toHaveCount(1);
  for (const [key, href] of [["linkedin", "https://www.linkedin.com/in/somanshh"]]) {
    const a = row.locator(`[data-profile="${key}"]`);
    await expect(a).toHaveAttribute("href", href);
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", /noopener/);
    await expect(a).toHaveAttribute("aria-label", /.+/);
  }
  await expect(row.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:somanshsachu@gmail.com");
  const resume = row.getByRole("link", { name: /Résumé/ });
  await expect(resume).toHaveAttribute("href", "/somansh-resume.pdf");
  const res = await page.request.get("/somansh-resume.pdf");
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
  // §0l: the owner's public résumé, byte for byte (assets/Somansh_Resume_public.pdf).
  const { createHash } = await import("node:crypto");
  expect(createHash("sha256").update(await res.body()).digest("base64")).toBe("qZxavyPeY7NvKj/gQRpaBLMGncCQHk1BlX9eJ8ZQkO8="); // SHA-256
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

// §0h: the original 0s-and-1s particle name (Release 2), restored; phones get a denser, readable version.
test("name tile: 0s and 1s settle into the name; it stays a real heading", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "phones have no name tile (§0i.8)");
  const errors = watchErrors(page);
  await page.goto("/");
  const hero = page.locator("[data-hero]");
  await page.mouse.move(400, 400);
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  await expect(hero).toHaveAttribute("data-gl", "on", { timeout: 10_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Somansh" })).toBeAttached();
  // The name fits its tile.
  const [tile, name] = await Promise.all([hero.boundingBox(), page.locator("[data-name]").evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; })]);
  expect(name).toBeLessThan(tile!.width * 0.95);
  if (info.project.name === "mobile") {
    // Phones: the name fills most of the tile and a faint solid copy stays under the bits, so it always reads.
    expect(name).toBeGreaterThan(tile!.width * 0.6);
    const alpha = await page.locator("[data-name]").evaluate((e) => getComputedStyle(e).color);
    expect(alpha).not.toBe("rgba(0, 0, 0, 0)");
  }
  expect(errors).toEqual([]);
});

test("reduced motion: no particle field, the name is plain text", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.mouse.move(300, 420);
  await page.waitForTimeout(1500);
  await expect(page.locator("[data-hero]")).not.toHaveAttribute("data-gl", "on");
  await expect(page.getByRole("heading", { level: 1, name: "Somansh" })).toBeVisible();
  await ctx.close();
});

test("copy email button announces the result", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: /Copy somanshsachu@/ }).click();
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
    for (const t of ["currently at", "teaching", "contact"]) await expect(bento.getByText(t, { exact: true })).toBeVisible();
    for (const h of ["Expertise", "Education"]) await expect(bento.getByRole("heading", { level: 2, name: h })).toBeVisible();
    await expect(page.locator("[data-bit]")).toHaveCount(1);
    await expect(page.locator(".site-header .theme")).toBeVisible();
  });
});

test("§0l bento: no clock or date, one ~1040 px column, same at 1440 and 1920, no stretched tiles", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  const sizes: string[] = [];
  for (const [w, h] of [[1280, 800], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await expect(page.locator(".tile.time, [data-clock], [data-date]")).toHaveCount(0);
    const bento = (await page.locator(".bento").boundingBox())!;
    expect(bento.width, `${w}: bento width`).toBeLessThanOrEqual(1040);
    expect(Math.abs(bento.x + bento.width / 2 - w / 2), `${w}: centred`).toBeLessThan(2);
    for (const sel of [".work .container", ".exp-block .container"]) expect((await page.locator(sel).boundingBox())!.width - 64).toBeLessThanOrEqual(1040);
    const area = async (sel: string) => { const b = (await page.locator(sel).boundingBox())!; return b.width * b.height; };
    const [name, now, intro] = await Promise.all([area(".tile.name"), area(".tile.now"), area(".tile.intro")]);
    for (const other of [now, intro]) expect(name, `${w}: name tile is the largest`).toBeGreaterThan(other);
    // Tile body text ≥ 14 px (mono labels may be 12 px).
    const small = await page.locator(".bento p, .bento li").evaluateAll((els) => els.filter((e) => e.checkVisibility() && !getComputedStyle(e).fontFamily.includes("Mono") && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.className));
    expect(small, `${w}: small body text`).toEqual([]);
    if (w >= 1440) sizes.push(`${bento.width}x${bento.height}`);
  }
  expect(sizes[0]).toBe(sizes[1]);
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
    await expect(page.locator(".iam .sr-only")).toHaveText("I'm a software engineer, educator and freelancer.");
    await expect(page.locator(".tile.teach")).toContainText("thebasicsofprogramming.com");
  });

  test("section headings are as large as other headings", async ({ page }) => {
    await page.goto("/");
    const size = (sel: string) => page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const ref = await size("#experience-h");
    for (const sel of ["#exp-h", "#edu-h"]) expect(await size(sel), sel).toBeGreaterThanOrEqual(ref * 0.7);
    expect(await size("#exp-h")).toBeGreaterThanOrEqual(20);
  });

  test("experience timeline newest first, with chapter titles; metrics stay as chips", async ({ page }) => {
    await page.goto("/");
    const chapters = page.locator(".timeline > .chapter");
    // §0m: one timeline, three separate entries (no company grouping), newest first; each has dates, company, role, city.
    await expect(chapters).toHaveCount(3);
    await expect(chapters.locator("h3.co")).toHaveText(["SolarWinds", "GoApptiv Healthcare Ltd.", "GoApptiv Healthcare Ltd."]);
    await expect(chapters.locator(".city")).toHaveText(["Bengaluru", "Mumbai", "Mumbai"]);
    await expect(chapters.nth(0)).toHaveClass(/is-current/);
    for (const id of ["solarwinds", "goapptiv-dev", "goapptiv-intern"]) await expect(page.locator(`#experience-${id}`)).toHaveCount(1);
    await expect(chapters.locator(".stat-big")).toHaveText(["Building at scale", "Owning the work", "Where it started"]);
    await expect(chapters.locator(".role")).toHaveText(["Software Engineer", "Junior Software Developer", "Software Development Intern"]);
    await expect(chapters.locator(".dates")).toHaveText([/Apr 2025/, /Jul 2024/, /Dec 2023/]);
    // §0j.7: chips per chapter; no award chip in the experience text.
    for (const [i, chips] of [["C#", "Python", "AI agents"], ["Microservices", "Pub-sub", "Google Cloud"], ["Laravel", "APIs", "Automation"]].entries()) {
      for (const c of chips) await expect(chapters.nth(i)).toContainText(c);
    }
    await expect(page.locator(".timeline")).not.toContainText("CTO Appreciation");
    await expect(page.locator(".timeline")).not.toContainText("20,000");
    await expect(chapters.nth(2).locator(".body")).toContainText("2.5 hours to under a minute");
    await expect(chapters.nth(1).locator(".body")).toContainText("part of the team that automated invoice processing");
    // Journey first: the SolarWinds text opens with the move, not a company intro.
    await expect(chapters.nth(0).locator(".body")).toHaveText(/^Moving from a pharma-tech start-up/);
    await expect(chapters.nth(0).locator(".body")).toHaveText(/turned weeks of manual work into minutes\.$/);
    await expect(chapters.nth(2).locator(".body")).toHaveText(/saving the finance team 100\+ hours a month\.$/);
    const font = await page.locator(".timeline .co").first().evaluate((e) => getComputedStyle(e).fontFamily);
    expect(font).toMatch(/Fraunces/);
    // One continuous line: each entry's segment ends exactly where the next one starts.
    const segs = await chapters.evaluateAll((els) => els.map((c) => { const b = c.getBoundingClientRect(); const s = getComputedStyle(c, "::before"); return { display: s.display, top: b.top + parseFloat(s.top), bottom: b.bottom - parseFloat(s.bottom) }; }));
    for (const seg of segs) expect(seg.display).toBe("block");
    for (let i = 1; i < segs.length; i++) expect(Math.abs(segs[i]!.top - segs[i - 1]!.bottom)).toBeLessThan(1);
  });

  test("projects: three cards, nothing pinned, in the agreed order", async ({ page }, info) => {
    await page.goto("/");
    await expect(page.locator("[data-cy]")).toHaveCount(0);
    const cards = page.locator("[data-project]");
    await expect(cards).toHaveCount(3);
    const titles = (await cards.locator(".title").allTextContents()).map((t) => t.replace(/\s+/g, " ").replace(/ ↗.*$/, "").replace(/\s*\(opens.*$/, "").trim());
    expect(titles).toEqual(["The Basics of Programming", "AI Documentation Agent", "PAWS-FOR-U"]);
    await expect(cards.nth(0).locator(".shot")).toHaveCount(1);
    await expect(cards.nth(1)).toContainText("2025");
    await expect(cards.nth(1)).not.toContainText("2026");
    await expect(cards.nth(1).locator(".agent-art")).toBeVisible();
    const desk = info.project.name === "desktop";
    for (const i of [0, 2]) await expect(cards.nth(i).locator(".window")).toBeVisible(); // the real sites, on every screen
    await expect(cards.nth(2).locator("a.title-link")).toHaveAttribute("href", "https://paws-for-u.vercel.app/");
    expect(await cards.nth(0).locator(".title").evaluate((e) => getComputedStyle(e).fontFamily)).toMatch(/Fraunces/);
    // The feature card comes first and nothing is sticky. Phones: one below the other.
    const tops = await cards.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top + scrollY));
    expect(tops[1]!).toBeGreaterThan(tops[0]!);
    if (!desk) expect(tops[2]!).toBeGreaterThan(tops[1]!);
    expect(await page.locator(".work *").evaluateAll((els) => els.filter((e) => getComputedStyle(e).position === "sticky").length)).toBe(0);
    await page.goto("/resume/");
    await expect(page.getByText("PAWS-FOR-U")).toBeVisible();
  });

  test("desktop: TBOP is a full-width feature card, text beside a browser window; the other two are equal cards below", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop");
    await page.goto("/");
    const cards = page.locator("[data-project]");
    const [a, b, c] = await cards.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, top: r.top, bottom: r.bottom, right: r.right, w: r.width, h: r.height }; }));
    expect(a!.h).toBeGreaterThan(400); expect(a!.h).toBeLessThan(500);
    expect(Math.abs(b!.top - c!.top)).toBeLessThan(1);
    expect(Math.abs(b!.h - c!.h)).toBeLessThan(1);
    expect(Math.abs(b!.w - c!.w)).toBeLessThan(1);
    expect(Math.round(b!.top - a!.bottom)).toBe(20);
    expect(Math.abs(b!.x - a!.x)).toBeLessThan(1); expect(Math.abs(c!.right - a!.right)).toBeLessThan(1);
    const [v, t] = await Promise.all([cards.nth(0).locator(".visual").boundingBox(), cards.nth(0).locator(".text").boundingBox()]);
    expect(t!.x).toBeLessThan(v!.x);
    expect(v!.width).toBeGreaterThan(t!.width);
    for (const img of await page.locator(".work .window img").all()) expect(((await img.getAttribute("alt")) ?? "").length).toBeGreaterThan(20);
    // The TBOP screenshot is sharp on Retina: 560/1120/1440 w candidates.
    expect(await cards.nth(0).locator(".shot source").first().getAttribute("srcset")).toMatch(/560w.*1120w.*1440w/);
  });

  test("the headline says a or an to match each role", async ({ page }) => {
    await page.goto("/");
    const role = page.locator("[data-role]");
    for (const text of ["a software engineer", "an educator", "a freelancer"]) await expect(role).toHaveText(text, { timeout: 9000 });
  });

  test("Learn with me (§0n.10): teaching only, with demo, email and LinkedIn buttons; the header says somansh_", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".wordmark")).toHaveAccessibleName("Somansh, home");
    await expect(page.locator(".wordmark [aria-hidden]")).toHaveText("somansh_");
    expect(await page.content()).not.toMatch(/who am i|write to me|building something/i);
    const sec = page.locator('section[aria-labelledby="contact"]');
    await expect(sec.getByRole("heading", { level: 2 })).toHaveText("Want to understand how it all works?");
    await expect(sec.getByRole("heading", { level: 3 })).toHaveText(["Programming from the basics", "How AI really works", "Automating your own work"]);
    const demo = sec.getByRole("link", { name: /Book a free demo/ });
    await expect(demo).toHaveAttribute("href", `${PLATFORM}/mentorship/book/free-demo`);
    await expect(demo).toHaveAttribute("target", "_blank");
    const mail = new URL((await sec.getByRole("link", { name: "Email me" }).getAttribute("href"))!);
    expect(mail.pathname).toBe("somanshsachu@gmail.com");
    expect(mail.searchParams.get("subject")).toBe("I'd like to learn…");
    await expect(sec.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/somanshh");
  });

  test("phones: stacked cards with pictures large enough to read, a one-line title and a clear link", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const first = page.locator("[data-project]").first();
    expect((await first.boundingBox())!.height).toBeLessThan(640);
    // The laptop screenshot is zoomed in, not shrunk to the card's width, and never makes the page scroll sideways.
    expect((await first.locator(".shot img:visible").boundingBox())!.width).toBeGreaterThanOrEqual(600);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect(first.locator(".visit")).toBeVisible();
    const title = first.locator(".title");
    const [h, lh] = await title.evaluate((e) => [e.getBoundingClientRect().height, parseFloat(getComputedStyle(e).lineHeight)]);
    expect(Math.round(h / lh)).toBe(1);
  });

  test("bento (§0m): the tall teaching tile spans two rows with the seven layer bars; contact buttons share one height", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop");
    await page.goto("/");
    const [teach, name, edu] = await Promise.all([".tile.teach", ".tile.name", ".tile.edu"].map((s) => page.locator(s).boundingBox()));
    expect(Math.round(teach!.y)).toBe(Math.round(name!.y));
    expect(Math.round(teach!.y + teach!.height)).toBe(Math.round(edu!.y + edu!.height));
    await expect(page.locator(".mini-layers span")).toHaveCount(7);
    await expect(page.locator(".mini-layers")).toBeVisible();
    const hs = await page.locator(".contact .profiles .btn").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(hs).toHaveLength(3);
    expect(new Set(hs).size).toBe(1);
    await expect(page.locator(".contact .mail [data-copy]")).toHaveCount(1);
    await expect(page.locator('.contact [data-profile="linkedin"]')).toHaveText(/LinkedIn/);
  });

  test("footer is one line; no YouTube or Instagram on the portfolio (§0l)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".site-footer")).toHaveText(/^© \d{4} Somansh · The Basics of Programming ↗/);
    await expect(page.locator(".site-footer a")).toHaveCount(1);
    expect(await page.locator('a[href*="youtube.com"], a[href*="instagram.com"]').count()).toBe(0);
  });

  // Every element that shows text (icon-only buttons have none).
  test("fonts: only Geist, Fraunces, Instrument Serif and Geist Mono (§0m)", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const families = await page.evaluate(() => [...new Set([...document.querySelectorAll("body *")].filter((e) => e.checkVisibility() && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())).map((e) => getComputedStyle(e).fontFamily.split(",")[0]!.replace(/"/g, "").trim()))]);
    for (const f of families) expect(["Geist Variable", "Fraunces Variable", "Instrument Serif", "Geist Mono Variable"], f).toContain(f);
  });

  test("Currently at tile shows SolarWinds and lands with the Work experience heading below the header, no flash", async ({ page }) => {
    await page.goto("/");
    const now = page.locator("[data-now-link]");
    await expect(now).toContainText("SolarWinds");
    await expect(now).toContainText("Software engineer · AI agents & automation");
    await now.click();
    await expect(page).toHaveURL(/#experience-h$/);
    await page.waitForTimeout(1200);
    const top = await page.locator("#experience-h").evaluate((e) => e.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(68);
    expect(top).toBeLessThan(160);
    expect(await now.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("none");
  });

  test("phones: no name tile; Somansh is the heading in the intro tile, on the first screen (§0i.8)", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile");
    await page.goto("/");
    await expect(page.locator(".tile.name")).toBeHidden();
    const h1 = page.locator(".tile.intro").getByRole("heading", { level: 1, name: "Somansh" });
    await expect(h1).toBeVisible();
    expect((await h1.boundingBox())!.y).toBeLessThan(page.viewportSize()!.height);
    await expect(page.locator("[data-hero]")).not.toHaveAttribute("data-gl", "on");
  });

  test("desktop: the name tile stays (§0i.8)", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop");
    await page.goto("/");
    await expect(page.locator(".tile.name [data-name]")).toBeVisible();
    await expect(page.locator(".tile.intro h1")).toBeHidden();
  });

  test("phones: no clock tile; the teaching tile points to the platform instead of the stats", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile");
    await page.goto("/");
    await expect(page.locator(".tile.time")).toBeHidden();
    const teach = page.locator(".tile.teach");
    await expect(teach.getByText("Check out my platform for making programming simple")).toBeVisible();
    await expect(teach.getByText("thebasicsofprogramming.com")).toBeVisible();
    await expect(teach.getByText("50+")).toBeHidden();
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

test("§0o.2: Bit's hand is in front of the body and reaches past it while waving on hover", async ({ page }, info) => {
  test.skip(info.project.name.includes("mobile"), "hover is for pointers");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".teach").hover();
  // The arm eases up over 0.3 s, so wait for it to settle.
  await expect.poll(() => page.locator("[data-bit]").evaluate((root) => {
    const hand = root.querySelector(".bit-arm-r .bit-hand")!, skin = root.querySelector(".bit-skin")!;
    return { front: !!(skin.compareDocumentPosition(hand) & Node.DOCUMENT_POSITION_FOLLOWING), past: hand.getBoundingClientRect().right - skin.getBoundingClientRect().right > 1, up: hand.getBoundingClientRect().top < skin.getBoundingClientRect().top + skin.getBoundingClientRect().height / 2 };
  })).toEqual({ front: true, past: true, up: true });
});
