---
name: wandercheap-content-seo
description: Complete editorial, SEO, real-photo, affiliate, and Pinterest workflow for WanderCheap (EN/SR) guides, calculator updates, and data-driven content planning.
---

# WanderCheap Content, SEO & Growth Guide

Use this skill whenever creating new guides, optimizing existing EN/SR articles, updating the Trip Budget Calculator, wiring affiliate partners, or preparing Pinterest pins for `wandercheap.com`.

## 1. Brand, Tone & Bilingual Architecture
- **Site:** WanderCheap — *Travel cheap around the world* (EN: `/...`) & *Putuj jeftino oko sveta* (SR: `/sr/...`), built on Astro 5 + Tailwind v4 + Cloudflare Worker (`trailingSlash: "never"`).
- **Voice:** Warm, honest, practical travel journal. Real euro math, quiet neighborhood tips, zero hype, transparent AI research note on the About page (`/about` & `/sr/about`).
- **Always publish bilingual pairs:**
  - EN: `src/content/guides/<slug>.md`
  - SR: `src/content/guides-sr/<slug>.md` (exact same slug!)
- **Categories:** `destination-guides`, `flight-hacks`, `budget-stays`, `eat-like-a-local`, `nomad-slow-travel`.
- **Schema constraints (`src/content.config.ts`):**
  - `seoTitle` MUST be **52 characters or fewer** (`<= 52`).
  - Include realistic `budgetTiers`, `quickFacts`, `quickJoke`, `faq` (for rich FAQPage schema), and `pillar` link.
  - Wire internal links to the relevant pillar guide and `/calculator?dest=<slug>`.

## 2. Images (STRICTLY NO AI-GENERATED IMAGES)
- **Never** use `image-generator` for site content.
- Always source **real, free-license public photographs** (e.g., Wikimedia Commons via Wikipedia's `en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=original` API).
- Resize with `sharp` into two WebP files inside `public/images/` using `{ effort: 6, smartSubsample: true }` and **strictly enforce PageSpeed byte budgets**:
  - `<name>.webp` (`960×720`, `quality: 68–72`) — **target `<= 150 KiB`** (never exceed `180 KiB`).
  - `<name>-sm.webp` (`680×510`, `quality: 54–62`) — **target `<= 55 KiB`** (never exceed `60 KiB`, as new guides appear on the homepage grid and oversized `-sm.webp` cards trigger Lighthouse *Improve image delivery* penalties).
  - Playbox guess thumbnails (`public/images/guess/<name>-sm.webp`, `520×390`, `quality: 50–60`) — **target `<= 35 KiB`**.
- Always check actual KiB sizes (`Get-Item public/images/<name>*.webp`) and verify every image visually before shipping.

## 3. Affiliate & Monetization Stack
All partner IDs live in `src/data/affiliates.ts`. Always keep `rel="sponsored nofollow noopener noreferrer"` on affiliate links.
- **Stay22 (Active — Booking.com, Expedia, Agoda, Vrbo, GetYourGuide):**
  - Interaction-deferred loader in `src/layouts/BaseLayout.astro` (`lmaID: "6b26f7133af9d25955851b25"`).
  - Automatically monetizes existing `Booking.com` URLs across the calculator and all guides with 0 traffic minimum.
  - **CSP requirement:** Stay22 spawns an internal `blob:` Web Worker — `worker-src 'self' blob:;` MUST remain in CSP in both `public/_headers` and `worker.js`.
- **Travelpayouts (Active — Aviasales 40% + Direct `*.tpo.mx` Partner Links):**
  - Marker ID: `825659`, Project TRS ID: `620640` (domain already verified; **do NOT load** `emrldtp.com/NjIwNjQw.js` Drive auto-widget script in `BaseLayout.astro`, because `emrldtp.com/entrypoint_config` throws a CORS `config is not valid` console error that drops Lighthouse Best Practices to 96, and all Travelpayouts links are already direct via `marker=825659` and `*.tpo.mx`).
  - `TRAVELPAYOUTS_API_TOKEN` is stored **only** in Cloudflare Worker Production Secrets (never commit it).
  - Powers `/api/places` (worldwide city/airport autocomplete) and `/api/flight-estimates` (Aviasales v3 `prices_for_dates` with edge cache).
  - Do **not** link unmonetized Skyscanner as a primary CTA; keep **Aviasales** primary and **Kiwi.com** + **eSky** under `Explore other options`.
- **eSky Partners (Pending Review):**
  - Account registered at `affiliates.esky.com` under review by Adrian Warchol.
  - Once approved, drop `eskyPartnerId` into `src/data/affiliates.ts` — the calculator automatically promotes eSky to the primary flight button.
- **High-Yield Contextual Travelpayouts Partners (Active `*.tpo.mx` links in `src/data/affiliates.ts`):**
  - **Yesim (`https://yesim.tpo.mx/Oull6TlT`, 18%, 90d cookie)** / **Saily (`https://saily.tpo.mx/N5fApOFk`, 15%)** / **Airalo (`https://airalo.tpo.mx/MyoMVqYk`, 12%)**
  - **Localrent.com (`https://localrent.tpo.mx/QJnmxq9h`, 7.5–10%)** — No-deposit local car rentals (Montenegro, Albania, Greece, Georgia).
  - **WeGoTrip (`https://wegotrip.tpo.mx/GbE3cFOk`, up to 41%)** / **Tiqets (`https://tiqets.tpo.mx/OcFHsqgA`, 3.5–8%)** / **Klook (`https://klook.tpo.mx/BcN3UlPC`, 2–5%, Asia)** / **Kiwitaxi (`https://kiwi.tpo.mx/E1J9y8Iw`)**
  - **SEO & UX Placement Rules (Strictly Enforced):**
    - Keep `BudgetBreakdown.astro` above-the-fold widget strictly for **Flights + Stays** (no extra pill bloat).
    - Place **at most 1 to 2 natural contextual inline links** inside a destination guide's Markdown prose (maintaining >= 3:1 ratio of internal + non-affiliate authority links vs affiliate links). `astro.config.mjs` automatically injects `rel="sponsored nofollow noopener noreferrer"` and `data-aff-partner` on `*.tpo.mx` / affiliate domains.
    - **One winner per problem** in destination guides (e.g., Yesim for eSIM); reserve multi-brand comparisons (*Yesim vs Saily vs Airalo*) for dedicated BOFU comparison guides.
    - **EN vs SR Roaming Localization:** On EN, pitch Yesim eSIM in non-EU guides (Albania, Montenegro/Balkans, Turkey, Georgia, Thailand). On SR, **never** pitch eSIM for Western Balkans countries (Montenegro, Albania, BiH, North Macedonia have free regional roaming for Serbian SIMs) — instead pitch Yesim eSIM on SR guides for **EU countries** (Greece, Hungary, Italy, Spain, Bulgaria) plus Turkey, Georgia, and Thailand!

## 4. Trip Budget Calculator Rules (`CalculatorView.astro`)
- Top section: Clean side-by-side **FROM (`Odakle`)** `⇄` **TO (`Kuda`)** bar with centered swap button, circular `flagcdn.com` country flags, and automatic jump from Origin → Destination search on first pick.
- Directly below route: Clean flight offer bar showing route, human dates (`Jan 30 – Feb 6`), proper singular/plural traveler count (`1 putnik` / `2 putnika`), primary flight button (`Aviasales`, switching to `eSky` once approved), and `Explore other options: Kiwi.com ↗ · eSky ↗`.
- Controls: Date picker + days slider (`2–30`), travelers (`1–4`, hiding room-sharing checkbox when solo `1`), 3 travel styles, expandable manual price/flight override.
- Right sticky `Trip Receipt`: Single-line `Origin → Dest` with circular flags, itemized breakdown, primary flight button + `Explore other options`, and `Stays · Booking.com` button with monochrome bed SVG icon.

## 5. Content Strategy & High-Search-Volume Backlog
Prioritize guides using real GA4/GSC queries (high impressions, low CTR, positions 4–20 first).
Next high-volume wave ideas (EN + SR pairs):
1. **Croatia on a Budget (Split / Zadar vs Dubrovnik)** — high Balkan + EU search demand, strong Stay22 + Localrent fit.
2. **Montenegro Budget Guide (Kotor, Budva, Žabljak)** — high SR/EN demand, pairs with Localrent + Yesim eSIM.
3. **Prague on €48/Day** — perennial high-volume Europe city break, strong Booking/Tiqets fit.
4. **Rome on €65/Day (Free Sights & Quiet Bases)** — huge global search volume, high Booking + Tiqets payout.
5. **Best eSIM for Europe & Balkans (2027 Comparison)** — direct high-margin Yesim (18%) / Saily (15%) / Airalo (12%) affiliate intent.
6. **Ryanair vs Wizz Air Baggage & Seat Fees (2027)** — high evergreen flight-hack CTR.

## 6. Pinterest Distribution
- Pin images live in `public/pinterest/<slug>.jpg` (`https://wandercheap.com/pinterest/<slug>.jpg`).
- Scripts: `npm run pins` / `npm run pins:csv` (outputs `pinterest-bulk.csv` for **Pinterest Business → Create → Bulk create Pins**).
- For small waves of new posts, generate a targeted CSV (e.g., `pinterest-new-3.csv`) so existing scheduled rows aren't overwritten.

## 7. Security & Pre-Push Verification
- Never commit API keys, `.env*`, `.dev.vars*`, or service-account JSONs.
- Keep security headers & CSP 100% synchronized in **both** `public/_headers` and `worker.js` — including `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `worker-src 'self' blob:;` (required by Stay22), and `connect-src` allowlists (`flagcdn.com`, `emrldtp.com`, `*.travelpayouts.com`, `tp.media`, `*.tp.media`, `*.tpo.mx`, `*.stay22.com`).
- Escape `<` in JSON-LD (`\u003c`), escape HTML entities in any dynamic DOM rendering.
- Always run `node --check worker.js` (if edited) and `$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run build` (`0 errors, 0 warnings`) before committing and pushing.
- Never stage or modify unrelated local files (`AGENTS.md`, `.antigravity/`).

## 8. PageSpeed Insights (Performance & Best Practices 100) Guardrails
Follow these rules on every update so Lighthouse Performance, Accessibility, Best Practices, and SEO stay green:
1. **Never Load 3rd-Party Affiliate/Tracking JS Eagerly in `<head>` (and Never Re-add `emrldtp.com`):**
   - `lma.stay22.com/letmeallez.js` (`110+ KiB`, 1h cache TTL) MUST stay inside the human-input loader (`pointermove`, `pointerdown`, `touchstart`, `wheel`, `keydown` — **exclude `"scroll"`** because PageSpeed Insights' Agentic Browsing synthetically scrolls the page during audits!) at the bottom of `BaseLayout.astro`, and GA4 strictly behind `Analytics.astro` consent.
   - Do **not** re-add `emrldtp.com/NjIwNjQw.js` — `wandercheap.com` is already verified in Travelpayouts, all Travelpayouts links track directly via `marker=825659` / `*.tpo.mx`, and `emrldtp.com/entrypoint_config` lacks CORS headers when no Drive popup widget is active.
2. **Keep Below-the-Fold Interactive Bundles Out of `<head>` Critical Request Chains:**
   - Standard Astro `<script>` tags inject `<script type="module" src="/_astro/...">` into `<head>`, adding a critical-path network hop (`330+ ms`). Heavy below-the-fold widgets (like `TravelPlaybox.astro` → `/playbox-client.js`) must lazy-load via `IntersectionObserver` (`rootMargin: "550px"`) rather than eager `<head>` module tags.
3. **Zero CLS on Floating UI & Web Fonts:**
   - Reveal floating overlays like `#wc-consent` (`Analytics.astro`) only after `window.load` + `document.fonts.ready` so async Google Font swaps never reflow banner text (`0.000` CLS).
4. **Enforce Thumbnail Byte Budgets on Every New Guide:**
   - Because newest guides render at the top of the homepage (`/` and `/sr`), any `<name>-sm.webp` over `60 KiB` immediately triggers Lighthouse *Improve image delivery*. Always tune `sharp` WebP quality (`54–62`) until `<name>-sm.webp <= 55 KiB`.

## 9. Mobile Viewport Density & Interactive Widget Parity (Pre-Push Requirement)
Before **every** push that touches UI components, articles, tables, or Interactive Journal (`TravelPlaybox.astro`) games, explicitly audit mobile (`360px–390px` width, `~740px` height) alongside desktop:
1. **Single-Viewport Mobile Fit & Cross-Tab Height Parity:**
   - Sibling tabs/panels inside multi-mode widgets (such as the 4 games in `TravelPlaybox.astro`) MUST stay visually balanced in mobile height (`target ~360px–540px` active content height on `375px` screens) so switching tabs never jumps into a massive `800px+` panel where the result or primary CTA is cut off below the fold.
2. **Prevent Orphan Pill/Chip Wrapping on `360px–390px` Screens:**
   - Filter bars, segmented controls, and footer action strips (`3–4` items) must be sized (`px-2.5 py-1 text-[11px]`, concise mobile labels or horizontal `grid-cols-3` / single-row `flex` layouts) so a 4th pill (e.g., *Priroda*) or secondary CTA button never wraps onto an awkward orphan row on mobile.
3. **Zero Horizontal Scroll & Editorial Cleanliness:**
   - Tables must render full-width without horizontal scroll on desktop and as clean stacked comparison cards on mobile (no stray list bullets, no em-dashes `—` in prose/headings).
   - Whenever `/playbox-client.js` (`src/scripts/playboxClient.ts`) changes, bump the `?v=N` cache-buster query in `TravelPlaybox.astro`.

## 10. Instagram & Facebook Distribution (Travel-Journal Style & Zapier)
- **Language & Accounts:** Global English audience — Instagram Business (`WanderCheap` / `@wandercheap.blog`) and Facebook Page (`WanderCheap - Travel Cheap Around the World`) connected via Zapier MCP.
- **Visual Design Standard (Always Preserve):**
  - Match `src/styles/global.css` tokens verbatim: `paper` (`#faf7f2`) with `journal-dots` subtle teal dot pattern, `airmail-rule` dashed dividers (`#d6cab6`), rounded white `postcard` frames (`#ffffff`, `#e7dfd1` border, soft shadow), `teal` (`#3e6b5c` / `#2f5548` / `#eaf1ed`), `terra` (`#945d18` / `#f8f0e2`), `honey` (`#c4893b`), `ink` (`#1b2428`), rotated passport-stamp circle badge, carousel progress dots, and compass logo next to `wandercheap.com`.
  - Always use **real destination photos** from `public/images/` (strictly no AI-generated destination images) and **no Unicode emojis inside SVG text** (they render inconsistently on Windows; put emojis only in post captions).
- **Generators & Commands:**
  - Carousels (`01-cover.jpg` → `04-cta.jpg`) + `guess-budget.jpg` (1080×1350, 4:5): `npm run social` (or `npm run social -- <slug>` / `npm run social -- --all`) → outputs to gitignored `social-out/<slug>/`.
  - Reels (`1080×1920`, 9:16, 30fps H.264 `Main@L4.0`, strict `yuv420p` `tv`/`bt709` color range, closed GOP `-g 60`, + stereo 48kHz `128kbps` AAC audio via sharp + FFmpeg — required so Instagram Graph API never stalls on `yuvj420p` or >128k audio): `npm run reels` (or `npm run reels -- <slug>` / `npm run reels -- --top3`) → outputs to `social-out/reels/`. Uses custom royalty-free tracks from `social-assets/music/` when present, or auto-synthesizes a copyright-safe cozy lo-fi travel Rhodes & brushed-shaker soundtrack with fade-in/fade-out. Keep all on-screen text cards inside the `y: 280–1420` vertical safe zone so neither IG nor FB overlays cover text.
- **Publishing via Zapier:**
  - Zapier requires public `https://` URLs: stage only the active post's assets into `public/social/<slug>/` (or `public/social/reels/`), run `npm run build`, commit & push (never staging `AGENTS.md` or `.antigravity/`), verify HTTP 200, preview to the user, and wait for explicit approval before calling Zapier write actions.
  - Reuse the exact same `1080×1350` / `9:16` visuals across Instagram and Facebook, but **always tailor metadata & captions per platform**:
    - **Instagram (Feed & Reels):** Punchy 1-line hook above the `...more` fold, scannable bullet points, Save + ManyChat keyword CTA (`Comment BUDGET` / `Comment EUROPE`), and 5–7 relevant hashtags at the bottom. Never put clickable external URLs in the caption.
    - **Facebook (Feed & Video/Reels):** For videos, **always populate the dedicated `title` field** with a high-CTR, search-friendly headline (e.g., `3 European Cities Still Under €45/Day (2027 Real Math)`), write a conversational `description` ending with a debate/tag-a-friend question, use **0 hashtags**, and place the direct guide URL in the **first comment** (or deliver via ManyChat Messenger).
