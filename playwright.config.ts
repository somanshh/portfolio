import { defineConfig, devices } from "@playwright/test";
const BASE_URL = process.env.BASE_URL ?? "http://localhost:4322";
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["line"], ["html", { open: "never" }]] : "line",
  use: { baseURL: BASE_URL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.BASE_URL ? undefined : { command: "npx astro preview --port 4322 --ignore-lock", url: "http://localhost:4322/", reuseExistingServer: true, timeout: 60_000 },
});
