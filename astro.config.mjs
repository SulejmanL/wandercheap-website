import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

function collectGuideDates() {
  const map = new Map();
  const dirs = [
    { dir: "src/content/guides", prefix: "/guides/" },
    { dir: "src/content/guides-sr", prefix: "/sr/guides/" },
  ];
  for (const { dir, prefix } of dirs) {
    const absDir = path.resolve(dir);
    if (!fs.existsSync(absDir)) continue;
    for (const file of fs.readdirSync(absDir)) {
      if (!file.endsWith(".md")) continue;
      const slug = file.replace(/\.md$/, "");
      const text = fs.readFileSync(path.join(absDir, file), "utf8");
      const m = text.match(/^pubDate:\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/m);
      if (m) {
        map.set(`${prefix}${slug}`, new Date(`${m[1]}T00:00:00.000Z`).toISOString());
      }
    }
  }
  return map;
}

const guideDates = collectGuideDates();
const latestDate = [...guideDates.values()].sort().pop() || new Date().toISOString();

export default defineConfig({
  site: "https://wandercheap.com",
  trailingSlash: "never",
  build: {
    inlineStylesheets: "always",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/md/"),
      serialize(item) {
        try {
          const pathname = new URL(item.url).pathname.replace(/\/$/, "") || "/";
          item.lastmod = guideDates.get(pathname) || latestDate;
        } catch {
          item.lastmod = latestDate;
        }
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
