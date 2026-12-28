// The PAWS-FOR-U picture on the Projects card: the top of the live site's home page, at 2×. Usage: node scripts/paws-shot.mjs
// Only the hero: the band below it shows sample numbers from the student project, which aren't real figures.
import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
await page.goto("https://paws-for-u.vercel.app/", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);
await page.screenshot({ path: "src/assets/work/paws.png", clip: { x: 0, y: 0, width: 1200, height: 504 } });
await browser.close();
