# Rules for any Claude session in this repo

This is the owner's live portfolio (somansh.pages.dev, Astro static site on Cloudflare Pages). Keep it professional and concise. Owner guide: `OWNER_GUIDE.md`.

## Never
- Commit or print secrets (`.env*`, `*.local.*` stay untracked). Run `scripts/secret-scan.sh` before every push.
- Add personal details: phone numbers, addresses, date of birth, any other personal email, family, health, recommenders, application IDs or life story. Present the owner through work and teaching only. Portfolio email: `somanshsachu@gmail.com` (the owner's explicit choice, §0h; never in hidden form fields or logs). The platform keeps `learn@thebasicsofprogramming.com`.
- Invent facts, numbers, clients, logos or awards. Every fact is in `src/config/facts.ts`. Company descriptions use only public facts from the company's official website.
- Describe confidential internals of employers' products or show internal screens.
- Link the owner's GitHub profile (hidden by owner).
- Add AI or tool attribution (`Co-Authored-By`, "Generated with", model names). The `commit-msg` hook rejects them. Use conventional commits.
- Touch DNS records. Deploy by hand: deploys happen only through CI on push to `main`.

## Always
- Dependabot PRs: never press GitHub's Merge button (it makes dependabot[bot] the author and adds a `Co-authored-by` trailer). When the PR's CI is green: `gh pr checkout <n> && git reset --soft origin/main && git commit -m "chore(deps): <what>" && git push origin HEAD:main`, then close the PR with a comment.
- Run the checks before pushing: `npm run check && npm test && npm run build && npx playwright test --reporter=line`.
- Résumé PDF: the PDF is the owner's own file. Replace `public/somansh-resume.pdf` with his new PDF (same name). Nothing regenerates it (§0l).
- Keep both themes passing WCAG AA (axe tests), and keep reduced-motion fallbacks.
- Keep the first screen (bento) fitting 1440×900 (a test checks this). If something doesn't help a recruiter decide in 30 seconds, leave it out.
- At most one mascot appearance (the teaching tile).
