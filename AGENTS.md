# AGENTS.md — websites/wandercheap

**Stack:** Astro 5, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), `@astrojs/rss`, `@astrojs/sitemap`, Cloudflare Worker (`worker.js`, `wrangler.jsonc`).

## General Development Principles
- Preserve the Astro 5 static/hybrid architecture, `astro.config.mjs` (inline stylesheets, sitemap filter, `trailingSlash: "never"`), and Cloudflare Worker setup.
- Prefer minimal, targeted changes; avoid unnecessary refactoring.
- Reuse existing Astro layouts, components, content collections, and Tailwind utilities.
- Avoid adding new dependencies without justification.
- Never modify unrelated files.

## Before Implementation
- Inspect only relevant `.astro`, `.ts`, or `worker.js` files.
- Check URL/trailing-slash conventions, SEO/sitemap impact, and Cloudflare Worker bindings before editing.
- Create a short plan for multi-file tasks; ask only when essential info is missing.

## Implementation
- Write clean, modular Astro/TypeScript code following existing naming conventions.
- Preserve responsive design, accessibility, semantic HTML, and technical SEO (meta tags, canonicals, RSS/sitemap).
- Handle edge cases in `worker.js` and content rendering cleanly.

## Verification
- Run `npm run build` (`astro check && astro build`) after changes.
- Fix any Astro typecheck or build errors introduced by edits.
- Avoid repeating successful checks; never claim untested Worker or live-site behavior is verified.

## AI Efficiency
- Exclude `node_modules/`, `dist/`, and `.astro/` from searches.
- Avoid redundant tool calls and verbose context repetition.
- Prioritize correctness over speed; skip unrelated optimizations.

## Security & Workflow Standards
- **Secrets:** Never commit API keys, `.env*`, `.dev.vars*`, or service-account JSON keys; preserve `.gitignore` rules.
- **Headers & Worker:** Keep security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) intact in both `public/_headers` and `worker.js`. Keep `/mcp` body size capped (`64 KB`) and `resolveMarkdownPath` restricted to safe slug regexes.
- **XSS & Forms:** Escape `<` in JSON-LD (`\u003c`), escape HTML entities in any dynamic DOM rendering, keep `noopener,noreferrer` on external links, and maintain honeypot/anti-bot validation on forms.
- **Pre-Push:** Run `npm run build` (`astro check && astro build`) and check `npm audit --omit=dev` after dependency changes.
