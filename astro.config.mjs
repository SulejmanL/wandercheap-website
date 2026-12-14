import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const buildTimestamp = new Date();

export default defineConfig({
  site: "https://wandercheap.com",
  trailingSlash: "never",
  build: {
    inlineStylesheets: "always",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/md/") && !page.includes("/quiz-"),
      lastmod: buildTimestamp,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
