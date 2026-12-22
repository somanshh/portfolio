// The three platform pictures on the Projects card (§0n.9), light and dark, at 2×. Usage: node scripts/platform-shots.mjs [baseUrl]
// Home: 1440×900, cropped around the page column and just above the first row of cards. Diagrams: step 3, cropped in SVG units.
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "https://thebasicsofprogramming.com";
const out = "src/assets/work";
const X = "/learn/explainers/";
const DIAGRAMS = [
  ["layers", X + "what-happens-when-you-click-a-button", [4, 9, 584, 365]],
  ["map", X + "how-does-ai-like-chatgpt-actually-work", [18, 10, 622, 389]],
];
const browser = await chromium.launch();
for (const theme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce", colorScheme: theme });
  await ctx.addInitScript((t) => localStorage.setItem("tbop-theme", t), theme);
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const cards = await page.locator("main a.card").first().evaluate((e) => e.getBoundingClientRect().top);
  const height = Math.floor(Math.min(900, cards - 24)), width = Math.min(1440, Math.round((height * 16) / 9.4));
  await page.screenshot({ path: `${out}/home-${theme}.png`, clip: { x: (1440 - width) / 2, y: 0, width, height } });
  console.log(theme, "home", width, height);
  for (const [name, path, [x, y, w, h]] of DIAGRAMS) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    for (let i = 0; i < 2; i++) { await page.locator("[data-next]").click(); await page.waitForTimeout(900); }
    const svg = page.locator("svg.sd-desk").first();
    await svg.evaluate((e) => scrollBy({ top: e.getBoundingClientRect().top - 90, behavior: "instant" }));
    await page.waitForTimeout(500);
    const clip = await svg.evaluate((e, [x, y, w, h]) => { const m = e.getScreenCTM(); return { x: m.e + x * m.a, y: m.f + y * m.d, width: w * m.a, height: h * m.d }; }, [x, y, w, h]);
    await page.screenshot({ path: `${out}/${name}-${theme}.png`, clip });
    console.log(theme, name, clip);
  }
  await ctx.close();
}
await browser.close();
