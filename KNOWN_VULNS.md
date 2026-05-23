# Known vulnerabilities

Tracked here per `SECURITY_SEO_PLAYBOOK.md` §Tier 0 — Security #8.

## Active

### postcss <8.5.10 (moderate, transitive via next/dist)

- **Advisory:** [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93)
- **Vector:** XSS via unescaped `</style>` in PostCSS Stringify output.
- **Why we're exposed:** Next.js `next/dist/postcss-config` bundles an older postcss.
- **Why we accept the risk for now:**
  1. PostCSS only runs at *build time* on our own Tailwind/CSS — never on user-supplied CSS.
  2. The "fix" `npm audit fix --force` proposes downgrading Next from 15.5 to 9.3 — a non-starter.
  3. Will resolve automatically when Next.js bumps its bundled postcss.
- **Mitigation:** track Next.js releases; upgrade as soon as upstream patches.
- **Reviewed:** 2026-05-08

## Resolved

| Date | CVE / Advisory | Package | Fix |
|---|---|---|---|
| 2026-05-08 | GHSA-gpj5-g38j-94v9 | `prismjs` (via `react-syntax-highlighter`) | Upgraded to `react-syntax-highlighter@^16` |
| 2026-05-08 | GHSA-... (Drizzle SQL injection) | `drizzle-orm` <0.45.2 | Upgraded to `drizzle-orm@^0.45.2` |
