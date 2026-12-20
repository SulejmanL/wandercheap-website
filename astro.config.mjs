import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync, readdirSync } from "node:fs";

// Real "last updated" dates per guide, read from each guide's frontmatter (pubDate).
// Pages without a real content date get no <lastmod> instead of a misleading build timestamp.
const guideDates = new Map();
for (const dir of ["guides", "guides-sr"]) {
  const base = new URL(`./src/content/${dir}/`, import.meta.url);
  for (const file of readdirSync(base)) {
    if (!file.endsWith(".md")) continue;
    const text = readFileSync(new URL(file, base), "utf8");
    const match = text.match(/^updatedDate:\s*(\d{4}-\d{2}-\d{2})/m) ?? text.match(/^pubDate:\s*(\d{4}-\d{2}-\d{2})/m);
    if (match) {
      const prefix = dir === "guides-sr" ? "/sr/guides/" : "/guides/";
      guideDates.set(`${prefix}${file.replace(/\.md$/, "")}`, new Date(match[1]));
    }
  }
}

// Opens external (non-wandercheap.com) markdown links in a new tab with rel="noopener noreferrer".
// Affiliate domains automatically receive rel="sponsored nofollow noopener noreferrer" and data-aff-partner
// so GA4 tracks contextual inline clicks while official editorial sources remain clean followed links.
const AFFILIATE_HOST_MAP = [
  [/^yesim\.tpo\.mx$/i, "yesim"],
  [/^saily\.tpo\.mx$/i, "saily"],
  [/^airalo\.tpo\.mx$/i, "airalo"],
  [/^localrent\.tpo\.mx$/i, "localrent"],
  [/^tiqets\.tpo\.mx$/i, "tiqets"],
  [/^klook\.tpo\.mx$/i, "klook"],
  [/^wegotrip\.tpo\.mx$/i, "wegotrip"],
  [/^kiwi\.tpo\.mx$/i, "kiwitaxi"],
  [/(?:^|\.)(?:tpo\.mx|tp\.media|tp\.st)$/i, "travelpayouts"],
  [/(?:^|\.)aviasales\.com$/i, "aviasales"],
  [/(?:^|\.)booking\.com$/i, "booking"],
  [/(?:^|\.)kiwi\.com$/i, "kiwi"],
  [/(?:^|\.)esky\.(?:com|rs)$/i, "esky"],
];

function detectAffiliatePartner(href) {
  try {
    const host = new URL(href).hostname;
    for (const [pattern, partner] of AFFILIATE_HOST_MAP) {
      if (pattern.test(host)) return partner;
    }
  } catch {}
  return null;
}

function externalLinks() {
  const walk = (node) => {
    const href = node.properties?.href;
    if (node.type === "element" && node.tagName === "a" && typeof href === "string" && /^https?:\/\//.test(href) && !href.startsWith("https://wandercheap.com")) {
      node.properties.target = "_blank";
      const existing = Array.isArray(node.properties.rel)
        ? node.properties.rel
        : typeof node.properties.rel === "string"
          ? node.properties.rel.split(/\s+/).filter(Boolean)
          : [];
      const affPartner = detectAffiliatePartner(href);
      const extraRels = affPartner ? ["sponsored", "nofollow", "noopener", "noreferrer"] : ["noopener", "noreferrer"];
      node.properties.rel = [...new Set([...existing, ...extraRels])];
      if (affPartner && !node.properties["data-aff-partner"]) {
        node.properties["data-aff-partner"] = affPartner;
      }
    }
    (node.children ?? []).forEach(walk);
  };
  return (tree) => walk(tree);
}

export default defineConfig({
  site: "https://wandercheap.com",
  trailingSlash: "never",
  build: {
    inlineStylesheets: "always",
  },
  markdown: {
    rehypePlugins: [externalLinks],
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes("/md/") &&
        !page.includes("/quiz-") &&
        !page.includes("/playbox-client") &&
        !/\/rss\/?$/.test(page),
      i18n: {
        defaultLocale: "en",
        locales: { en: "en-US", sr: "sr-RS" },
      },
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/\/$/, "");
        const date = guideDates.get(path);
        if (date) item.lastmod = date.toISOString();
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
