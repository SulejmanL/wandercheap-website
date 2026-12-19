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

// Opens external (non-wandercheap.com) markdown links in a new tab with rel="noopener".
// Editorial links to official sources are intentionally left followed (no nofollow).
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
      node.properties.rel = [...new Set([...existing, "noopener", "noreferrer"])];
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
      filter: (page) => !page.includes("/md/") && !page.includes("/quiz-"),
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
