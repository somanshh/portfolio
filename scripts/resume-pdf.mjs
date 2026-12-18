// Renders /resume (from dist/) to public/somansh-resume.pdf with Playwright page.pdf(). Run after `astro build`.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";

const port = 4399;
const server = spawn("npx", ["astro", "preview", "--port", String(port), "--ignore-lock"], { stdio: "ignore", detached: true });
try {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://localhost:${port}/resume/`)).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.emulateMedia({ media: "print", colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("somansh-theme", "light"));
  await page.goto(`http://localhost:${port}/resume/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: "public/somansh-resume.pdf", format: "A4", printBackground: true, margin: { top: "14mm", bottom: "14mm", left: "15mm", right: "15mm" } });
  await browser.close();
  if (existsSync("dist")) copyFileSync("public/somansh-resume.pdf", "dist/somansh-resume.pdf");
  console.log("resume pdf written");
} finally {
  process.kill(-server.pid); // the whole group: npx and the preview server it started
}
