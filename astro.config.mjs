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

function extractText(node) {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  if (Array.isArray(node.children)) return node.children.map(extractText).join("");
  return "";
}

// Wraps markdown tables in .wc-table-wrap, tags column counts, and stamps data-label
// onto every <td> from <thead> so 4+ column tables morph into stacked cards on mobile.
function responsiveTables() {
  const walk = (node) => {
    if (!Array.isArray(node.children)) return;
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      if (child.type === "element" && child.tagName === "table") {
        const headers = [];
        const thead = (child.children ?? []).find((c) => c.type === "element" && c.tagName === "thead");
        if (thead) {
          for (const row of thead.children ?? []) {
            if (row.type !== "element" || row.tagName !== "tr") continue;
            for (const cell of row.children ?? []) {
              if (cell.type === "element" && (cell.tagName === "th" || cell.tagName === "td")) {
                headers.push(extractText(cell).replace(/\s+/g, " ").trim());
              }
            }
          }
        }
        const tbody = (child.children ?? []).find((c) => c.type === "element" && c.tagName === "tbody");
        if (tbody && headers.length > 0) {
          for (const row of tbody.children ?? []) {
            if (row.type !== "element" || row.tagName !== "tr") continue;
            let colIdx = 0;
            for (const cell of row.children ?? []) {
              if (cell.type === "element" && cell.tagName === "td") {
                cell.properties = cell.properties || {};
                if (headers[colIdx]) {
                  cell.properties["data-label"] = headers[colIdx];
                }
                const firstChild = (cell.children ?? [])[0];
                const alreadyWrapped =
                  (cell.children ?? []).length === 1 &&
                  firstChild?.type === "element" &&
                  firstChild?.tagName === "span" &&
                  Array.isArray(firstChild?.properties?.className) &&
                  firstChild.properties.className.includes("wc-td-val");
                if (!alreadyWrapped) {
                  cell.children = [
                    {
                      type: "element",
                      tagName: "span",
                      properties: { className: ["wc-td-val"] },
                      children: cell.children ?? [],
                    },
                  ];
                }
                colIdx++;
              }
            }
          }
        }
        const colCount = headers.length;
        child.properties = child.properties || {};
        if (colCount > 0) {
          child.properties["data-cols"] = String(colCount);
        }
        const wrapperProps = {
          className: ["wc-table-wrap"],
          ...(colCount >= 3 ? { "data-wide": "true" } : {}),
        };
        node.children[i] = {
          type: "element",
          tagName: "div",
          properties: wrapperProps,
          children: [child],
        };
        continue;
      }
      walk(child);
    }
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
    rehypePlugins: [externalLinks, responsiveTables],
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes("/md/") &&
        !page.includes("/quiz-") &&
        !page.includes("/playbox-client") &&
        !/\/(rss|privacy|terms)\/?$/.test(page),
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
