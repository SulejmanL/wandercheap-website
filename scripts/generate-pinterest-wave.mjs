// Builds a targeted Pinterest bulk CSV for NEW or UPDATED content (guides and/or city maps).
// Run: node scripts/generate-pinterest-wave.mjs --start=2026-12-31 --guides=slug1,slug2 [--maps] [--per-day=3]
// Output: pinterest-wave-<start>.csv in the repo root (import via Pinterest Business > Create > Bulk create Pins).
// Pin images must already exist: public/pinterest/<slug>.jpg (npm run pins) and public/pinterest/maps/<slug>.jpg (npm run map-social).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("package.json"));
const esbuild = require("esbuild");
const SITE = "https://wandercheap.com";

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const start = arg("start") ?? new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const guides = (arg("guides") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const withMaps = process.argv.includes("--maps");
const perDay = Number(arg("per-day") ?? 3);

const BOARD_MAP = {
  "destination-guides": "Destination Guides",
  "flight-hacks": "Flight Hacks",
  "budget-stays": "Budget Stays",
  "eat-like-a-local": "Eat Like a Local",
  "nomad-slow-travel": "Nomad & Slow Travel",
};
const csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const field = (fm, key) => {
  const m = fm.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, "m"));
  return m ? m[1].replace(/\\"/g, '"').trim() : "";
};

const rows = [];
for (const slug of guides) {
  const file = path.resolve("src/content/guides", `${slug}.md`);
  const fm = fs.readFileSync(file, "utf8").split(/\r?\n---\r?\n/)[0];
  const title = field(fm, "title");
  const region = field(fm, "region").split("\u00b7").map((s) => s.trim()).filter(Boolean);
  const board = BOARD_MAP[field(fm, "category")] ?? "Budget Travel Guides";
  rows.push({
    title: title.length <= 100 ? title : field(fm, "seoTitle"),
    media: `${SITE}/pinterest/${slug}.jpg`,
    board,
    desc: field(fm, "description").slice(0, 500),
    link: `${SITE}/guides/${slug}`,
    keywords: [...new Set([...region, board.toLowerCase(), "budget travel", "travel guide", "2027"])].join(", "),
  });
}
if (withMaps) {
  const built = await esbuild.build({ entryPoints: [path.resolve("src/data/cityMaps.ts")], bundle: true, format: "esm", write: false, platform: "node" });
  const { CITY_MAPS } = await import("data:text/javascript;base64," + Buffer.from(built.outputFiles[0].text).toString("base64"));
  for (const m of CITY_MAPS) {
    rows.push({
      title: `${m.posterTitle.en} (2027): Top 10 Places, Prices & Free Spots`.slice(0, 100),
      media: `${SITE}/pinterest/maps/${m.slug}.jpg`,
      board: "Destination Guides",
      desc: m.seoDesc.en.slice(0, 500),
      link: `${SITE}/maps/${m.slug}`,
      keywords: [m.city.en, m.country.en, "city map", "tourist map", "budget travel", "travel guide", "2027"].join(", "),
    });
  }
}

const times = ["09:00:00", "14:00:00", "19:30:00", "12:00:00", "17:00:00", "21:00:00"];
const out = [["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"].join(",")];
rows.forEach((r, i) => {
  const day = new Date(new Date(`${start}T00:00:00Z`).getTime() + Math.floor(i / perDay) * 86400000).toISOString().slice(0, 10);
  out.push([r.title, r.media, r.board, "", r.desc, r.link, `${day}T${times[i % perDay]}`, r.keywords].map(csvCell).join(","));
});
const file = path.resolve(`pinterest-wave-${start}.csv`);
fs.writeFileSync(file, out.join("\n") + "\n", "utf8");
console.log(`Wrote ${rows.length} rows to ${path.basename(file)}`);
