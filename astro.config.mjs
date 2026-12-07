// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Final Pages URL (project-name procedure, SPEC §8): somansh.pages.dev
export default defineConfig({
  site: "https://somansh.pages.dev",
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: "always" },
  integrations: [sitemap({ filter: (page) => !page.includes("/resume") && !page.includes("/404") })],
  prefetch: false,
});
