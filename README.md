# Somansh: portfolio

The personal site of Somansh, software engineer and educator: **https://somansh.pages.dev**
(short link from the platform: `https://thebasicsofprogramming.com/somansh`).

One static page (Astro) on Cloudflare Pages, plus a print-styled `/resume` that is rendered to `public/somansh-resume.pdf`.

```mermaid
flowchart LR
  facts["src/config/facts.ts<br/>src/config/site.ts"] --> astro["astro build"]
  astro --> dist["dist/ (static HTML)"]
  dist --> pdf["scripts/resume-pdf.mjs<br/>(Playwright page.pdf)"]
  pdf --> csp["scripts/csp.mjs<br/>(inline-script hashes → _headers)"]
  csp --> pages["wrangler pages deploy → somansh.pages.dev"]
  hero["Hero: HTML name first"] -. after first interaction / 6 s idle .-> three["Three.js 0s-and-1s field"]
```

> **Owner guide:** [`OWNER_GUIDE.md`](OWNER_GUIDE.md) explains, in plain English, how to change the site, what happens after a push, how to undo a change and where each kind of content lives. Rules for Claude sessions: [`CLAUDE.md`](CLAUDE.md).

## Local development
```bash
npm ci
npm run dev            # http://localhost:4321
npm run build:full     # build + résumé PDF + CSP hashes (needs `npx playwright install chromium`)
npm run preview        # serve dist on :4322
npm run check && npm test && npm run e2e
npx lhci autorun       # Lighthouse (mobile): perf ≥ 90, a11y 100, best practices ≥ 95, SEO 100
```

## Editing content
- **All facts and copy:** `src/config/facts.ts` (expertise, experience, work, teaching, education, now, skills).
- **Profile links:** `src/config/site.ts` → `PROFILES`. Paste a URL into an empty entry and it appears in the profile row and the footer, with its icon. Empty entries are hidden.
  - GitHub is hidden by the owner's choice (`HIDDEN_PROFILES`), even if a URL is filled in.
- **Résumé:** edit `src/pages/resume.astro`, then `npm run build:full` regenerates `public/somansh-resume.pdf` (CI and deploy do this automatically).
- **Images:** `public/images/somansh-*` (same head-and-shoulders crop as the platform). Favicons and the OG image: `node scripts/gen-assets.mjs`.

## Theme
Auto (default) follows the visitor's clock, the same rule as the platform: dark from 7 pm to 9 am. Light and Dark are stored in `localStorage`. An inline head script sets the theme before first paint.

## Deploy
Push to `main` → **CI** (types, unit, build, Playwright + axe, Lighthouse, lychee) → **Deploy** (`wrangler pages deploy dist --project-name somansh --branch main`, then a production smoke test).
Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (GitHub Actions).

Never run `wrangler pages project create` from the platform repo: Wrangler delegates it to a Workers deploy using that repo's config. The Pages project was created through the REST API.

## Security
`public/_headers` sets CSP (script hashes added at build time, no `unsafe-inline` scripts), `frame-ancestors 'none'`, `nosniff`, a strict referrer policy and a locked-down permissions policy. No cookies, no trackers.
