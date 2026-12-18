# Security policy

## Reporting a vulnerability

Please email **learn@thebasicsofprogramming.com** with the details and steps to reproduce. Don't open a public issue for security problems.

- We reply within 3 working days, and aim to fix confirmed high-severity issues within 14 days.
- Please give us reasonable time to fix an issue before you talk about it publicly.
- Don't access, change or delete other people's data, and don't run denial-of-service, spam or social-engineering tests.
- There is no paid bug bounty, but we're happy to thank you publicly if you'd like.

## Scope

- https://thebasicsofprogramming.com (the platform repository)
- https://somansh.pages.dev (this repository)

## How this project stays secure

- Secrets live only in Cloudflare Worker secrets and GitHub Actions secrets, never in the code.
- CI runs gitleaks (secrets), `npm audit` (dependencies) and Semgrep (OWASP Top 10, TypeScript) on every push; high-severity findings fail the build.
- Security headers (CSP with script hashes, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) are set in `public/_headers` (Cloudflare Pages).
- The latest review is in the platform repository's `SECURITY_REVIEW.md`.
