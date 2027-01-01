---
name: wandercheap-content-seo
description: Complete editorial, SEO, real-photo, affiliate, Pinterest, and interactive city-map workflow for WanderCheap (EN/SR) guides, calculator updates, GSC-driven optimization, and data-driven content planning. Includes a lessons-learned list of mistakes to avoid.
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
Responsive dual-surface layout chosen by the owner (Jan 2027): **Variant B on phones/tablets (`< 1024 px`)** + **Option 1 Open 1-Click Planner + Merged Sticky Receipt on desktop (`lg+`, `>= 1024 px`)**. Do not go back to the old `01/02/03` uppercase form labels, and never render thin mobile tap-rows or modal popups for days/travelers/styles on desktop (which caused a ~700 px empty hole on the left and duplicated right-column CTAs).
**Structure (single shared DOM — zero duplicated form inputs or duplicate IDs):**
1. **Desktop Left Column / Mobile Middle (`#wc-planner-col`, `order-2 lg:order-1 lg:col-span-7`):**
   - **Mobile (`< lg`, `#wc-mobile-rows` `lg:hidden`):** 5 compact tap-rows (`Odakle`, `Kuda`, `Kada`, `Ko putuje`, `Stil`), min height 60 px, plain language (`Nas dvoje · delimo sobu`, `12. feb · 5 dana`, `Prijatan budžet · 45 €/dan`).
   - **Desktop (`lg+`, `#wc-desk-route` `hidden lg:block`):** open side-by-side **From (`Odakle letiš`)** `⇄` (`#wc-swap-airports`) **To (`Destinacija`)** cards + `✈ Sa letom` / `🚗 Bez leta` pill switch + `Brzi izbor:` 7-city quick-pick strip (`data-dest`) for 1-click destination switching without opening a modal.
   - **Shared Controls (`.wc-sheet[data-sheet="when|who|style"]`):** below `1024 px` hidden unless `[data-sheet-open="true"]` (opens as a fixed bottom sheet on `< 640 px` or centred modal on `640–1023 px`, dynamically setting `role="dialog" aria-modal="true"` only while open); at `>= 1024 px` always visible inline inside the left card (`when` + `who` in a 2-col grid, `style` in a 3-col tier grid) with mobile chrome (`lg:hidden`) stripped.
   - **Desktop Bottom Guide & Map Bar (`#wc-desk-guide-bar`, `hidden lg:flex`):** links to the active destination's budget guide + interactive city map (`CITY_MAPS` lookup) and visually closes the left column so left and right columns match height (~780 px).
2. **Right Unified Sticky Card on Desktop / Split Top+Bottom Cards on Mobile (`#wc-right-col`, `contents lg:block lg:col-span-5 lg:sticky lg:top-24`):**
   - Uses `contents` below `lg` so `#wc-answer` (`order-1`, top dark-green card with mobile quick **Letovi** + **Smeštaj** buttons) and `#wc-receipt-panel` (`order-3`, detailed receipt below the rows) separate cleanly around `#wc-planner-col` (`order-2`).
   - At `lg+`, `#wc-right-col` becomes **one continuous sticky card**: dark-green `#wc-answer` header (mobile duplicate CTA buttons hidden via `lg:hidden`) flowing seamlessly into cream `#wc-receipt-panel` (`Detaljan račun`, pure-URL `Kopiraj link`, "Na šta odlazi novac" bar, editable 5-row ledger, and single focused booking block: Aviasales primary + `Kiwi.com · eSky` + Booking).
3. **Search & Sheets:** `#wc-route-drawer` (full-screen on phones, centred modal on desktop, includes `#wc-mode-overland` in origin mode). Shared `#wc-sheet-backdrop` MUST stay OUTSIDE `#wc-route-step`. `syncOverlay()` toggles backdrop + `html.wc-calc-sheet-open`.
4. **Pure-URL Share & Mobile Share Sheet:** `#wc-rec-copy` MUST copy ONLY the clean `https://...` URL (zero surrounding prose so WhatsApp/Viber/browsers treat it as a real clickable link). `#wc-rec-share` shows only on touch devices (`navigator.share` + `(pointer: coarse)`).
5. **Sticky phone bar** `#wc-mobile-bar`: shows only when neither `#wc-answer` nor `#wc-receipt-panel` is on screen (IntersectionObserver with a Map per target). Button `Promeni ↑` → `#wc-answer`.
**State rules:**
- Origin: URL `from` > `localStorage.wc_calc_origin` > (EN only) `Intl` time-zone guess (`Europe/London` → LON, `Europe/Berlin` → BER, ...) > first hub (SR: Beograd). Currency: URL > `wc_calc_currency` > EUR.
- The URL mirrors the state with `history.replaceState` only after the first user interaction: `?dest=<slug>` (or `to=<IATA>`), `from`, `days`, `people`, `share=0` (when room sharing is unchecked), `tier` (only if not 1), `date`, `nof=1`, `currency` (only if not EUR), `fp=<eur>` (manual flight override), `mp=<s,f,t,u>` (manual ledger prices). Guide links with `?dest=&days=` must keep working.
- One control per value: duration = stepper + presets (no slider), currency only in the page header (no second € $ £ inside the receipt), no Total/Per-person toggle (show both numbers instead).
**Never again (calculator):** emoji as button icons (🛏 rendered as a broken glyph in Windows Chromium; use the monochrome bed SVG, ✈ text glyph is fine), fading `opacity: 0 -> 1` on mobile full-screen / bottom sheets (underlying page text bleeds through mid-animation; slide with `opacity: 1` + `translateY` on phones), inputs under 16 px on phones (iOS zooms; date + search use `text-base`), popovers that open below the fold, labels cut with `truncate` (wrap instead), tap targets under 40 px, jargon badges (`Off-peak -22%`, `On the ground`, `-25%`) instead of plain words (`Van sezone: smeštaj -22%`, `Dnevno na licu mesta`, `Delimo sobu · jeftinije`). Every element lookup in the inline script is null-guarded (`if (el)`), so removing markup is safe, but grep the script for the id before deleting it.

## 5. Content Strategy & High-Search-Volume Backlog
Prioritize guides using real GA4/GSC queries (high impressions, low CTR, positions 4–20 first).
Next high-volume wave ideas (EN + SR pairs):
1. **Croatia on a Budget (Split / Zadar vs Dubrovnik)** — high Balkan + EU search demand, strong Stay22 + Localrent fit.
2. **Montenegro Budget Guide (Kotor, Budva, Žabljak)** ✅ *published Dec 2026* — high SR/EN demand, pairs with Localrent + Yesim eSIM.
3. **Prague on €48/Day** ✅ *published Dec 2026 (+ interactive city map live)* — perennial high-volume Europe city break, strong Booking/Tiqets fit.
4. **Rome on €75/Day (Free Sights & Quiet Bases)** ✅ *published 31 Dec 2026 (`rome-budget-guide`, next in line for a city map)* — huge global search volume, high Booking + Tiqets payout.
5. **Best eSIM for Europe & Balkans (2027 Comparison)** — direct high-margin Yesim (18%) / Saily (15%) / Airalo (12%) affiliate intent.
6. **Ryanair vs Wizz Air Baggage & Seat Fees (2027)** ✅ *published Dec 2026* — high evergreen flight-hack CTR.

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
   - Whenever `/playbox-client.js` (`src/scripts/playboxClient.ts`) changes, bump the `?v=N` cache-buster query in `TravelPlaybox.astro` (served with a 7-day cache; currently `v=12`).
4. **Game sound across all 4 modes (Web Audio, `playboxClient.ts`):** ALL 4 Interactive Journal games (`Guess the Picture`, `Compass`, `Guess the Price`, `Postcard of the Day`) must have tactile acoustic sounds AND a synchronized `[data-pb-sound]` mute toggle (`32x32 px`) inside each panel (`playPicWin` / `playPicWarm` / `playPicMiss` for picture attempts & wins; `scheduleCompassSpinAudio` for compass; `playCoinChime` / `playSoftMiss` for price quiz; `playPostcardFlip` / `playPostcardSlide` for postcard 3D flip & next). Rules that must stay:
   - `primeAudio()` runs synchronously inside every gesture (`touchend`, `click`, `keydown` on `#wc-playbox`) and starts a 1-sample silent buffer right there. Unlocking after `await resume()` is too late for iOS.
   - All sounds go through `withAudio(fn(ctx, out, t0, lateSec))`; schedule at `t0` (= `currentTime + 12 ms`, or `+60 ms` right after a wake-up), never at raw `ctx.currentTime` (the first 30 ms ticks get swallowed while the output wakes). Timed sequences (compass ticks) skip what `lateSec` already passed.
   - `resume()` can hang forever on iOS after calls / lock screen: if it is not running within 700 ms, rebuild the context inside the next gesture. Suspend on `visibilitychange` hidden, drop the context on bfcache `pageshow`.
   - iPhone ringer switch on silent mutes Web Audio by design; do not "fix" that by forcing a playback audio session.
   - No synthetic audio test exists for real devices: always tell the owner to verify by ear on iPhone + Android.
5. **Auto-reveal on phones:** when a result expands a panel (compass result, price-quiz feedback), call `revealOnPhone(el)` so the primary button is scrolled into view (only < 640 px, only if below the fold, respects reduced motion). Measured target heights: every chip/button >= 28 px (ideally 32+), sound toggles 32 px, placeholders short enough not to clip at 345 px (`City, country, sea...`).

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


## 11. GSC-Driven Optimization Playbook (Learned Dec 2026)
Baseline (GSC, 21 to 27 Dec 2026): 877 impressions, 11 clicks, CTR 1.25%, mobile avg position ~14.8 vs desktop ~40. The calculator was the top page (322 impressions, pos ~10.7). Use this order before writing anything new:
1. **Fix search intent first.** If a page has many impressions and 0 clicks at pos 30+, the page type is probably wrong. Example: `europe-budget-airlines-guide` got 132 impressions for "budget airlines in europe / cheapest european airlines" but was written as a checkout-fee tutorial. Fix = a ranked list/table of the carriers right under the intro (Top 10 table, hubs, free bag sizes), tutorial content below it. For "best/cheapest X" queries always open with a ranked table.
2. **Pos 8 to 12 pages: CTR work only.** Do not change URL or structure. Put concrete numbers in `seoTitle`/`description` (bag sizes, euro prices, fines), keep `seoTitle <= 52` chars (schema enforced).
3. **Calculator**: EN title needs year and scope (`Trip Cost & Travel Budget Calculator (2027)`, "Europe & worldwide"). Link to `/calculator?dest=<slug>&days=<n>` early in every destination guide (intro or first budget section), not only at the end.
4. **Internal links**: exact-match anchors (`trip budget calculator`, `kalkulator troskova putovanja`), link new guides from `cheapest-places-to-travel-europe` (EN+SR), `StartHereView.astro`, and the SR home manifesto block. Pair every new guide with its pillar.
5. **Bump `updatedDate`** on every edited guide (sitemap lastmod and Article schema read it).
6. After deploy: GSC URL Inspection > Request indexing for changed pages (europe-budget-airlines-guide EN/SR, calculator EN/SR, new pages).
7. Publishing cadence: max 1 to 2 bilingual pairs per week; do not flood. New pages need 2 to 3 weeks before judging.
8. Commit references: `6a0b272` (airline ranking, calculator, CTR, SR cluster links).
9. **Reading the GSC Excel export (learned 1 Jan 2027):** the Serbian-UI export is Cyrillic, and Excel turns decimal positions into dates (e.g. `46630` = serial date, i.e. position 31.8 read as 31 Aug). Convert any "position" > 40000 with `new Date(Date.UTC(1899,11,30) + v*864e5)` → `day.month` = the real position. Python is not available on this machine: unzip the `.xlsx` (copy to `.zip`, `Expand-Archive`) and parse `xl/sharedStrings.xml` + `xl/worksheets/sheet*.xml` with a small Node script. Sheets: Chart (daily), Queries, Pages, Countries, Devices, Search appearance, Filters. Weekly exports overlap by several days, so say so when comparing weeks.
10. **Check the repo before recommending CTR work.** On 1 Jan 2027 I proposed retitling pages whose `seoTitle`/`description` already had concrete numbers (calculator, Ryanair vs Wizz, Prague SR, Madeira). Always read the current frontmatter (`title`, `seoTitle`, `description`, `updatedDate`) and the first 40 lines of the body first; with < 50 impressions at pos 6 to 10, 0 clicks is noise, not a title problem. Likewise check `git log`, `public/social/`, `public/pinterest/` and `pinterest-wave-*.csv` before offering to generate distribution assets (they may already exist and be live).
Open backlog after Dec 2026: ✅ Cheapest Greek Islands without a car (published 30 Dec 2026, EN+SR; ranked table + hero Syros; was 130 weekly impressions at pos ~59), Best eSIM Europe/Balkans (Yesim vs Saily vs Airalo), Croatia (Split/Zadar), Rome on a budget (+ city map). All 11 existing city/island guides (`budapest`, `prague`, `istanbul`, `athens`, `palermo`, `plovdiv`, `tbilisi`, `thessaloniki`, `valletta`, `funchal`, `kotor`) now have live interactive city maps.

## 12. Interactive City Maps (`/maps`, `/sr/maps`)
Chosen design: **"Photo stamps"** (illustrated base from REAL OpenStreetMap data, each landmark is a round photo stamp with number badge and name pill). Hand-drawn / cartoon city shapes and cartoon icons were rejected by the owner ("looks like a child's drawing"); never go back to that.
**Files**
- `src/data/cityMaps.ts` + `src/data/maps/<slug>.ts`: `CITY_MAPS` data (bilingual, 11 cities), `UPCOMING_CITY_MAPS`, `projectLandmark()`, `getCityMapByGuideSlug()`. Landmarks use `lat`/`lon`, optional `dx`/`dy` nudge (draws a leader line + dot to the true spot), `labelSide` (`l|r|t|b`), plus data-driven `waterLabel` and `districtLabels`.
- `scripts/build-city-map.mjs` (`npm run city-map -- <slug>`): downloads OSM (Overpass), builds `public/map-base/<slug>.svg` (land, parks, rivers + stitched clockwise `natural=coastline` sea polygons for `coastal: true` cities, roads, water-crossing bridges, tram line) and 96x96 pin thumbs `public/images/maps/<slug>/pin/<id>.webp`. **CRITICAL**: `CITIES[slug].crop` MUST be square (`w === h`) and IDENTICAL to `map.viewBox` in `src/data/maps/<slug>.ts` because `CityMap.astro` renders `<image x={vb.x} y={vb.y} width={vb.w} height={vb.h}>`; any mismatch stretches/shifts pins off real geography.
- `src/components/CityMap.astro` (interactive map + postcard + phone summary bar), `views/MapsListView.astro` (hub), `views/MapDetailView.astro` (city page with FAQ/TouristAttraction JSON-LD and a crawlable list of all stops), pages in `src/pages/maps/` and `src/pages/sr/maps/`.
- Guides auto-embed their map when `getCityMapByGuideSlug(guide.id)` matches (`GuideView.astro`). Header, mobile menu and footer link to Maps (`t.mapsShort`, `t.cityMaps` in `i18n.ts`).
- Hosting: `/maps`, `/maps/*`, `/sr/maps`, `/sr/maps/*` are in `wrangler.jsonc` `run_worker_first`; base SVG lives under `/map-base/*` with a 7-day cache rule in `public/_headers` (do NOT use `/maps/*` for assets, it collides with the HTML routes).
**Adding a new city (checklist)**
1. Pick 10 landmarks (mix of free `isFree: true` and paid), real lat/lon, per-landmark `priceBadge`, `bestTime`, `transit`, `summary`, `budgetTip` in EN+SR, Google Maps URL, optional action link (official ticket portal or one winner affiliate: Tiqets/WeGoTrip/Klook/Localrent, `isAffiliate: true`).
2. Photos: real Wikimedia photos only (no AI), `560x380` WebP `<= 35 KiB` in `public/images/maps/<slug>/<id>.webp`. Avoid `filetype:bitmap` in Commons search (causes misses); fall back to `generator=geosearch` around exact `lat|lon` or `generator=categorymembers`, and ALWAYS build a 5x2 contact sheet and visually inspect every file before shipping (catches maps, plaques, portraits, bottles, collages). Fit big files by lowering resolution (480x320, q45) rather than going blurry.
3. Add the city to `CITIES` in the script (fetchBbox, geo, crop, tramRef), run it, open `public/map-base/<slug>.svg` visually.
4. Add the `CITY_MAPS` entry; set `geo` equal to the script; set `viewBox` (square, includes name pills) and `compactViewBox` (tighter square, stamps only). Remove the city from `UPCOMING_CITY_MAPS`.
5. Place pills so none touches another stamp. Rules that worked: pill widths ~ `chars * 6.4 + 22`; EN labels are longer than SR (keep `mapLabel.en` <= ~19 chars near edges, e.g. "Gellert Hill" not "Gellert Hill Viewpoint"); nudge pins closer than ~60 units with `dx/dy`; keep the selected state (scale 1.16 desktop, 1.36 phone) from touching neighbours.
6. Serbian is Latin script only (never Cyrillic), no em dashes in prose, `rel="sponsored nofollow noopener noreferrer"` on affiliate links, 1 winner per problem.
**Phone rules (learned the hard way)**
- A 580-unit viewBox on a 300px phone makes 12px text about 6px. Below 460px stage width: name pills hidden (container query), tighter `compactViewBox` applied by script, stamps scaled 1.1, selected 1.36, name/price shown in the `lg:hidden` summary bar under the map (with "Details" jump to the postcard). Pills reappear when zoomed.
- Never overlay legend/hint/buttons on the map where stamps live (they covered stamps 06/07/08/10). Legend and hint are plain HTML below the map; zoom buttons sit in the empty bottom-right corner.
- Summary bar text must wrap (no `truncate`).
**Performance rules**: no map libraries, no iframes; base map is an external cached SVG (`~115 KB`, lazy-loaded via IntersectionObserver when embedded in a guide); pin thumbs 1 to 3 KB; keep CSP/worker headers untouched. Re-run PageSpeed on a map page and on the embedding guide after deploy.
**QA before shipping a map**: desktop 1440 + phone 360 and 390 screenshots (browser subagent; temporary iframe page in `public/` is fine but DELETE it afterwards), initial state AND with the most crowded stamps selected, SR and EN, check text encoding, then `npm run build`.

## 13. Mistakes To Never Repeat (Tooling & Workflow)
1. **Encoding corruption**: never read/write source files with PowerShell `Get-Content`/`Set-Content` (Windows PowerShell 5.1 treats UTF-8 as ANSI and double-encodes `c-caron`, euro sign, etc. into `Ä□`, `â‚¬`). Use `edit_file`/`write_file`, or Node `fs` with `"utf8"`. If it happens: read the file in Node, map each char back to its cp1252 byte, decode the bytes as UTF-8 (script used in Dec 2026), strip BOM, then verify with a regex for `Ä|Å|â‚¬`. After any bulk text change, scan `src/` for mojibake.
2. **CRLF files**: several source files are CRLF. Multi-line `edit_file` targets written with `\n` fail ("target not found"). Use single-line targets or include `\r\n` explicitly. Note: a failed multi-edit applies nothing; re-send all edits.
3. **Swapped Target/Replacement** in a long edit batch silently breaks things; re-read the batch before sending.
4. **Sandbox limits**: `git add/commit` hit `.git/index.lock` permission errors and `git push` returns 403 inside the sandbox: run them with `BypassSandbox: true` (one command each, never bundle builds). Overpass/Wikimedia downloads and the dev server (so the user can open it in their browser) also need bypass. Keep builds/checks sandboxed.
5. **`sharp` in scratch scripts**: scripts outside the repo cannot `import sharp`; use `createRequire(path.resolve("package.json"))("sharp")` or keep scripts in `scripts/`.
6. **Overlapping water polygons**: OSM has several overlapping water relations; an even-odd test across all rings breaks "is this bridge over water". Test per element, and sample points along 2-node bridges (endpoints sit on the banks).
7. **Temporary files**: `public/maps-preview.html`, `public/mobile-test.html` etc. get deployed. Delete them before commit and confirm with `git status`.
8. **Don't commit** `AGENTS.md` or `.antigravity/` (they show as modified/untracked; stage explicit paths, never `git add .`).
9. **Astro warnings**: "Duplicate id ... glob-loader" appears for EN/SR slugs sharing ids; it is pre-existing and harmless. Real gate is `astro check` = 0 errors, 0 warnings and `npm run build`.
10. **Do not claim** untested things: live Cloudflare behaviour, real-device rendering and Lighthouse scores are unverified until measured; say so.
11. **Browser-QA habit**: always look at the screenshots yourself (subagent reports can miss issues such as mojibake or touching elements); fix, rebuild, re-check the same states.
12. **Process**: for design changes the owner may reject, show 3 to 4 variants on a temporary page first (this is how the photo-stamp style and the calculator "variant B" were picked), then implement the chosen one properly. Temporary pages in `src/pages/` (e.g. `calc-variants.astro`) are built and would be deployed: mark them `noindex`, never `git add` them, and delete them right after the owner decides.
13. **Local QA loop**: `astro preview` serves `dist/`, so rebuild before every browser check. A server started in the sandbox is not reachable by the browser subagent or the owner: start `npm.cmd run preview` with `BypassSandbox: true` as a daemon and stop it when done. The browser subagent's desktop Chromium adds a ~15 px scrollbar, so a "360 px" viewport is really 345 px of content: treat header clipping at 360 as a probable artifact, but still fix content that clips at 375.
14. **Inline-script safety net**: big `<script is:inline>` blocks are not type-checked by `astro check`. After editing one, extract the built scripts from `dist/**/index.html` and parse each with `new Function(code)` (Node) to catch syntax errors before the browser does.
15. **Sandbox file copies**: copying browser-subagent screenshots into the artifact folder fails with "Access is denied"; describe them or reference the subagent's own paths instead of embedding.


## 14. Distribution Checklist After Every Content Update (Pinterest + Instagram + Facebook)
Owner rule (Dec 2026): whenever a new guide, new city map, or a major rewrite ships, ALWAYS produce Pinterest + Instagram + Facebook material in the same session without waiting to be asked. Then show previews and wait for explicit approval before any Zapier write action (Section 10).
1. **Pinterest (1000x1500 pins, EN):**
   - Guide pin: `npm run pins` writes `public/pinterest/<slug>.jpg` for EVERY guide. It re-encodes older pins and creates noise, so afterwards run `git checkout -- <unrelated pins>` and stage only the new/updated pin.
   - Map pins (real base map + photo stamps, one per city): `npm run map-social` writes `public/pinterest/maps/<slug>.jpg`.
   - Bulk CSV for ONLY the new wave: `npm run pins:wave -- --start=YYYY-MM-DD --guides=<slug1,slug2> [--maps] [--per-day=3]` writes `pinterest-wave-<start>.csv` (max 3 pins/day, board `Destination Guides` must already exist in Pinterest). Pin media URLs only work after the images are pushed to `main`.
2. **Instagram + Facebook:**
   - Guide carousel (4 slides + guess card): `node scripts/generate-social.mjs <slug>`; Reel: `npm run reels -- <slug>` (runs on plain `ffmpeg` in PATH; verify 1080x1920, H.264 Main, yuv420p, 48 kHz AAC).
   - Maps: `npm run map-social` also writes `social-out/maps/00-cover.jpg`, one card per city and `99-cta.jpg`. Carousel = cover + up to 8 city cards + CTA (Instagram max 10 slides). Rotate the cities in later posts so the same cities are not repeated.
   - Captions follow Section 10 (Instagram: hook + bullets + Save + keyword CTA + 5 to 7 hashtags, no URLs; Facebook: conversational, 0 hashtags, URL in first comment, dedicated `title` for videos). The ManyChat keyword used on the map CTA is `MAPS`; it must exist in ManyChat before posting.
3. **Stage, verify, then ask:** copy slides to `public/social/<slug>/` (maps: `public/social/maps/`, reels: `public/social/reels/`), `npm run build`, commit, push (explicit paths only), confirm HTTP 200 for every URL, show the owner the previews and captions, wait for approval.
4. **Always look at the generated images yourself** (contact sheet or direct view) before staging. The map cards are only valid when `viewBox` equals the script `crop` (Section 12), because the generator draws pins at `projectLandmark()` positions on the rasterised base SVG.
5. **Zapier facts (verified 30 Dec 2026):** Instagram action `publish_media_v2` (`selected_api` `InstagramBusinessCLIAPI`, tool `instagram_for_business_publish_photo_s`, `instagramPageId` `17841411379595877` = WanderCheap, `media` = list of up to 10 public https URLs, carousel automatically); Reels `publish_video`. Facebook action `page_photo` (`selected_api` `FacebookV2CLIAPI`, tool `facebook_pages_create_page_photo`, `page` `1580812235108224`, `source` = list of URLs, `message`); video `page_video`. No Facebook first-comment action is enabled, so the guide link goes at the end of the Facebook post text (until such an action is enabled). Both posts publish immediately, so only call them after owner approval and after every asset URL returns 200 (`curl.exe -s -o NUL -w "%{http_code}" <url>`).
6. **Pace:** one new post per platform per day (maps post first, guide carousel next day, Reel after that). Do not post the same content on both platforms at the same minute twice in a row without owner approval.
7. **Then remind the owner** to request indexing in GSC for the new URLs and to wait 2 to 3 weeks before judging results.
