// Release 12 evidence: full-page screenshots at 1440, 820 and 390 (light) and 1440 dark, 1×, plus measurements,
// and a 1440 shot of the name tile with motion on, after a mouse move (the floating 0s and 1s).
// Usage: node scripts/r12-shots.mjs <baseUrl> <outDir>
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const [base = "https://somansh.pages.dev", out = "shots"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const runs = [[1440, 900, "light"], [820, 1180, "light"], [390, 844, "light"], [1440, 900, "dark"]];
const browser = await chromium.launch();
for (const [w, h, theme] of runs) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => localStorage.setItem("somansh-theme", t), theme);
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 200)); } scrollTo(0, 0); });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/home-${w}-${theme}.png`, fullPage: true });
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height), Math.round(b.bottom + scrollY)]; };
    const lines = [...document.querySelectorAll(".chapter")].map((c) => { const b = c.getBoundingClientRect(); const s = getComputedStyle(c, "::before"); return [Math.round(b.top + scrollY + parseFloat(s.top)), Math.round(b.bottom + scrollY - parseFloat(s.bottom))]; });
    const slot = document.querySelector(".role-slot"), role = document.querySelector("[data-role]"), iam = document.querySelector(".iam");
    const sb = slot?.getBoundingClientRect(), rb = role?.getBoundingClientRect();
    return {
      overflowX: document.documentElement.scrollWidth - innerWidth, bento: r(".bento"), contact: r(".contact"), firstProject: r(".project"), projects: [...document.querySelectorAll(".project")].map((p) => Math.round(p.getBoundingClientRect().height)),
      lineSegments: lines, titleFont: getComputedStyle(document.querySelector(".title")).fontFamily.split(",")[0], titleLines: Math.round(document.querySelector(".title").getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(".title")).lineHeight)),
      roleClip: sb && rb ? { slotBottom: Math.round(sb.bottom), roleBottom: Math.round(rb.bottom) } : null,
      profileBtnHeights: [...document.querySelectorAll(".contact .profiles .btn")].map((b) => Math.round(b.getBoundingClientRect().height)),
    };
  });
  console.log(w, theme, JSON.stringify(m));
  await ctx.close();
}
// Particles: motion on, move the mouse over the name tile, wait for the field to settle.
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await ctx.addInitScript(() => localStorage.setItem("somansh-theme", "light"));
const page = await ctx.newPage();
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.mouse.move(400, 400); await page.mouse.move(900, 330, { steps: 10 });
await page.waitForFunction(() => document.querySelector("[data-hero]")?.dataset.gl === "on", null, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(3500);
console.log("particles", await page.evaluate(() => document.querySelector("[data-hero]")?.dataset.gl));
await page.locator("[data-hero]").screenshot({ path: `${out}/name-tile-1440-particles.png` });
await page.screenshot({ path: `${out}/first-screen-1440-light.png` });
await ctx.close();
await browser.close();
