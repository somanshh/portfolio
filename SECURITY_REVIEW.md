# Security review: Release 9 (2026-12-18)

Covers thebasicsofprogramming.com (this repo) and somansh.pages.dev (portfolio repo).

## Tools run
- **gitleaks 8.30.1** over full git history of both repos: no leaks. Now runs in CI (`security` job) on every push.
- **npm audit --audit-level=high**: before, Astro/Zod/sharp had high and critical advisories; after the Astro 7 upgrade, 0 high or critical (platform: 14 moderate, portfolio: 8 moderate, all in dev tooling). Runs in CI.
- **Semgrep 1.190.0** (`p/owasp-top-ten`, `p/typescript`): 0 ERROR findings; warnings reviewed below. Runs in CI.
- **OWASP ZAP baseline**: weekly (Monday 03:30 UTC) against staging (`.github/workflows/zap.yml`); fails on any high-risk alert.
- **Bundle scan** (`scripts/bundle-scan.sh`): no secrets, Worker env names or bank details in shipped client files. Runs in CI.
- **Mozilla Observatory**: see the final report for before/after.

## Findings

| Severity | Finding | Status |
| --- | --- | --- |
| High | Deploy workflow (`workflow_run`) could be triggered by a pull request from a fork whose branch is named `main` | Fixed: Deploy now requires a `push` event from this repository (both repos) |
| High / critical | Known advisories in Astro, Zod and sharp | Fixed by upgrading to Astro 7, Zod 4 |
| Medium | Request bodies were unbounded | Fixed: 64 KB limit on every API body |
| Medium | Rate limiting covered only newsletter and feedback | Fixed: every public POST is rate-limited per IP and path |
| Medium | No lockout on admin login | Fixed: 5 failures in 15 min lock the (hashed) IP |
| Low | No HSTS header | Fixed: `Strict-Transport-Security: max-age=15552000` on HTTPS |
| Low | Admin session lasted 12 h | Fixed: 4 h |
| Low | Personal data kept forever | Fixed: daily retention job (see privacy policy) |
| Low | No `security.txt` | Fixed on both sites, with `SECURITY.md` |
| Low | Admin session is a signed stateless cookie, so it can't be revoked early | Accepted: 4 h lifetime; rotating `SESSION_SECRET` revokes all sessions |
| Low | Lockout is per IP only (no global lock) | Accepted: Turnstile plus rate limit plus a long random password |
| Low | Feedback ("Was this clear?") has no Turnstile | Accepted: anonymous yes/no, rate-limited, no personal data |
| Low | CSP allows `style-src 'unsafe-inline'` | Accepted: scripts are hash-locked; inline styles come from Astro/diagrams |
| Low | GitHub Actions pinned to tags, not commit SHAs | Accepted: official actions only; Dependabot watches them |
| Low | Booking reference is short (≈ 887 million combinations) | Accepted: pay page shows no email or phone, and payments are verified by hand |
| Info | 14 / 8 moderate npm advisories in dev tooling | Watched by Dependabot |

## Checked and clean
- SQL: bound parameters only (Drizzle and `prepare().bind()`).
- HTML injection: `set:html` only takes repo content or escaped input; emails escape every user value; JSON-LD is built by the site.
- CSV export guards formula injection (`csvCell`).
- No SSRF: server fetches go only to fixed URLs (Turnstile, Resend).
- Public APIs never return a reviewer's or booker's email or phone; the stats endpoint returns counts only.
- Secrets live only in Worker secrets and GitHub secrets; `.env`, `.dev.vars` and `*.local.*` are untracked.
- UTR numbers are unique; duplicates are rejected and every payment is verified by the admin.
