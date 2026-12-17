# WanderCheap

Budget travel guides in English and Serbian (Latin script). Built with Astro 5, Tailwind CSS v4 and TypeScript. Hosted on Cloudflare Workers (`wrangler.jsonc`, `worker.js`).

## Commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Dev server at http://localhost:4321 |
| `npm run build` | Type check (`astro check`) and build to `dist/` |
| `npm run preview` | Serve the built `dist/` at http://localhost:4321 |
| `npm run pins` | Regenerate the 1000x1500 Pinterest images in `public/pinterest/` |

Run `npm run build` before every push. It must finish with 0 errors, 0 warnings and 0 hints.

## Where things live

- `src/content/guides/` English guides. `src/content/guides-sr/` Serbian guides. Same file name in both folders.
- `src/data/site.ts` site name, email, GA4 ID, social profile URLs, Pinterest claim token.
- `src/data/i18n.ts` all shared UI text (EN and SR).
- `src/layouts/BaseLayout.astro` head tags, schema, header, footer.
- `src/components/Analytics.astro` cookie banner and consent-gated Google Analytics.
- `src/components/ShareButtons.astro` share links on guide pages.
- `astro.config.mjs` sitemap (with hreflang and real `lastmod`) and external link handling.

## How to add a guide

1. Copy an existing file in `src/content/guides/` to a new file name. The file name becomes the URL (`/guides/<name>`). Do not rename existing files, URLs must not change.
2. Fill in the frontmatter (see `src/content.config.ts` for every field). Important ones:
   - `title` full headline (H1). `seoTitle` short version for the browser tab, 46 characters or fewer.
   - `description` about 155 characters.
   - `pubDate` the real first publish date. `updatedDate` the date you last really checked prices.
   - `heroImage` a `.webp` in `public/images/` plus a `-sm.webp` copy.
   - `pillar` (optional) the file name of a pillar guide, e.g. `balkans-budget-guide`, to join its cluster.
3. Create the Serbian twin in `src/content/guides-sr/` with the same file name.
4. Check every price, timetable and fact against an official source before publishing. Mark estimates as estimates.
5. Run `npm run pins` to create the Pinterest image, then `npm run build`.
6. No em dashes in copy. No first-person travel claims unless the guide is marked as visited (below).

## How to mark a guide as visited

Both extras stay hidden unless you set them in the guide frontmatter:

```yaml
visited: true
firstHandNotes: "Short real notes from your own trip."
```

Only then the "Sulejman was actually here" badge and the "First-hand notes" block appear. Do this only for places you really visited. `aiNote` (optional) overrides the "Written by Kompas, my AI assistant" line at the top of a guide.

## Analytics and consent

Google Analytics 4 loads only after a visitor clicks "Accept analytics". Choice is stored in `localStorage` under `wc_consent`. Events sent after consent: `outbound_click`, `affiliate_click`, `newsletter_signup`, `calculator_use`, `share`. Other code can call `window.wcTrack(name, params)`, which does nothing without consent.

## Affiliate links

Not implemented yet. When real affiliate links exist, they must live in one central config file, use `rel="sponsored nofollow noopener"` and `target="_blank"`, and come with a disclosure page and a notice above the first affiliate link. Never commit tracking IDs or tokens that are secret.

## Known open items

- Newsletter form posts to an n8n webhook (`newsletterWebhook` in `src/data/site.ts`). The webhook must be active for signups to work.
- Contact form opens the visitor's email app (`mailto:`). It does not send a message by itself.
- Instagram and Facebook footer links stay hidden until real URLs are set in `src/data/site.ts`.
