// The platform picture on the Projects card: the live home page's first screen, light and dark, at 2×.
// Usage: node scripts/platform-shots.mjs [baseUrl]. The two floating corner buttons are left out, because the card crops the sides.
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "https://thebasicsofprogramming.com";
const browser = await chromium.launch();
await Promise.all(["light", "dark"].map(async (theme) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce", colorScheme: theme });
  await ctx.addInitScript((t) => localStorage.setItem("tbop-theme", t), theme);
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "[data-by-badge], [data-search-fab] { display: none !important }" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `src/assets/work/home-${theme}.png` });
  await ctx.close();
}));
await browser.close();
