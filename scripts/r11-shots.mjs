// Release 11 evidence: full-page screenshots at 1440, 1920 and 390 (1×, dark + light at 1440).
// Usage: node scripts/r11-shots.mjs <baseUrl> <outDir>
import { chromium } from "@playwright/test";
const [base = "https://somansh.pages.dev", out = "shots"] = process.argv.slice(2);
const runs = [[1440, 900, "dark"], [1920, 1080, "dark"], [390, 844, "dark"], [1440, 900, "light"]];
const browser = await chromium.launch();
for (const [w, h, theme] of runs) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => localStorage.setItem("somansh-theme", t), theme);
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 250)); } scrollTo(0, 0); });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/home-${w}-${theme}.png`, fullPage: true });
  await page.screenshot({ path: `${out}/first-screen-${w}-${theme}.png` });
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
    return { page: document.documentElement.scrollHeight, bento: r(".bento"), firstProject: r(".project"), experience: r(".story"), footer: r(".site-footer") };
  });
  console.log(w, theme, JSON.stringify(m));
  await ctx.close();
}
await browser.close();
