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
- Preserve responsive design, accessibility, semantic HTML, and technical SEO (meta tags, canonicals, RSS/sitemap, `trailingSlash: false` in `src/pages/sr/rss.xml.ts`, and localized `/sr/404` via `src/pages/sr/404.astro`).
- Handle edge cases in `worker.js` and content rendering cleanly:
  - **Edge Caching & Rate Limiting:** Restrict `/api/flight-estimates` CORS to `https://wandercheap.com` / `https://www.wandercheap.com` (never `*`), evict rate-limit `Map` entries via FIFO (`map.keys().next().value`, never `.clear()`), cache empty/negative upstream flight and place responses (`max-age=600`) via `caches.default.put`, and never attach `Vary: Accept` to normal HTML responses (only to negotiated `text/markdown` responses).
  - **Newsletter Privacy & Reliability:** Mask echoed subscriber emails (`maskEmail`) on `/api/newsletter/confirm` and `/api/unsubscribe`, never return false-positive HTTP `200` `"You've been unsubscribed"` on invalid tokens or upstream n8n errors, and never block legitimate emails containing 4-digit birth years (`1985`, `1994`, etc.).
  - **Affiliate & Calculator Integrity:** Every destination guide must exist in `GUIDE_BOOKING_META` in `src/data/affiliates.ts` (and roundup guide slugs must map cleanly in `CalculatorView.astro` without silently falling back to Malta). Trim URL parameter keys (`"shmarker"`, never `" shmarker"`).
  - **Consent, CWV, Bilingual Header & Design Tokens:** Never place `min-w-0 shrink` on the header `<Logo />` anchor (always keep `shrink-0` on logo, nav, and right controls, and verify Serbian `/sr` header string widths fit comfortably inside `max-w-6xl` across `360px`, `1024px` `lg`, and `1280px` `xl`). Gate `Stay22` (`enableStay22={true}`) strictly to commercial pages (`GuideView.astro`, `CalculatorView.astro`) and respect `wc_consent !== "denied"`. Keep bulk generated social media assets in gitignored `social-out/` (never commit `.mp4`/`.png`/`.csv` batches to `public/social/`). Pass `priority={idx < 3}` to above-the-fold `GuideCard`s, preserve WCAG AA active pill contrast (`!text-white`), `tabular-nums`, `--color-border-control` (`#877d6e`), and `DESIGN.md` parity.

## Verification & Cloudflare Deployment
- Run `npm test` (`node --test tests/*.test.mjs`) and `$env:ASTRO_TELEMETRY_DISABLED="1"; npm run build` (`astro check && astro build`) after changes.
- Fix any Astro typecheck, Worker test, or build errors introduced by edits.
- **Post-Push Build Verification:** After `git push origin main`, always verify via `cloudflare_cloudflare` MCP (`/accounts/{account_id}/builds/workers/{tag}/builds`) that the latest `wandercheap-website` Workers Build finished with `build_outcome: "success"` before reporting deployment complete.
- Avoid repeating successful checks; never claim untested Worker or live-site behavior is verified.

## AI Efficiency
- Exclude `node_modules/`, `dist/`, `.astro/`, and `social-out/` from searches.
- Avoid redundant tool calls and verbose context repetition.
- Prioritize correctness over speed; skip unrelated optimizations.

## Security & Workflow Standards
- **Secrets & Cloudflare Runtime Bindings:** Never commit API keys, `.env*`, `.dev.vars*`, or service-account JSON keys; preserve `.gitignore` rules. Runtime secrets (`N8N_WEBHOOK_SECRET`, `TRAVELPAYOUTS_API_TOKEN`) MUST be configured as **Cloudflare Worker runtime secrets** (`/workers/scripts/wandercheap-website/secrets`), NEVER under **Build → Variables and secrets** (build variables are not exposed to `worker.js` `env` at runtime).
- **Same-Origin n8n Proxy & Webhook Auth:** Never expose the raw n8n hostname (`n8n.srv1528732.hstgr.cloud`) in client-side JS, `src/data/site.ts`, or CSP `connect-src`. Route all newsletter signup, confirm, and unsubscribe traffic through `worker.js` (`/api/newsletter`, `/api/newsletter/confirm`, `/api/unsubscribe`), which attaches `X-Webhook-Secret` (`env.N8N_WEBHOOK_SECRET`) verified by n8n `Header Auth` credential `WanderCheap Webhook Secret`. Always confirm the Cloudflare runtime secret is deployed *before* enabling `headerAuth` on live n8n webhooks to prevent `403` downtime.
- **Headers & Worker:** Keep security headers (`Content-Security-Policy` including `https://static.cloudflareinsights.com` and `cloudflareinsights.com`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) intact in both `public/_headers` and `worker.js`. Keep `/mcp` body size capped (`64 KB`) and `resolveMarkdownPath` restricted to safe slug regexes.
- **XSS & Forms:** Escape `<` in JSON-LD (`\u003c`), escape HTML entities in any dynamic DOM rendering, keep `noopener,noreferrer` on external links, and maintain honeypot/anti-bot validation on forms.
- **Pre-Push:** Run `npm test`, `$env:ASTRO_TELEMETRY_DISABLED="1"; npm run build`, and check `npm audit --omit=dev` after dependency changes.
