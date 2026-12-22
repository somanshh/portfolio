// Release 13 shots of the changed portfolio parts. Usage: node scripts/r13-shots.mjs <baseUrl> <outDir>
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const [base, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const width of [1440, 820, 390]) for (const theme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: "reduce", colorScheme: theme });
  await ctx.addInitScript((t) => { try { localStorage.setItem("theme", t); localStorage.setItem("somansh-theme", t); } catch {} }, theme);
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  for (let y = 0; y < 7000; y += 500) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60); }
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, over: document.documentElement.scrollWidth - innerWidth, theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, card: Math.round(document.querySelector("#work-tbop").getBoundingClientRect().height), roles: document.body.textContent.includes("mentor and") }));
  console.log(width, theme, JSON.stringify(m));
  const n = `${width}-${theme}.png`;
  await page.locator("#work-tbop").screenshot({ path: `${out}/card-${n}` });
  await page.locator("section[aria-labelledby=contact]").screenshot({ path: `${out}/learn-${n}` });
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: `${out}/top-${n}` });
  await page.screenshot({ path: `${out}/home-${n}`, fullPage: true });
  await ctx.close();
}
await browser.close();
