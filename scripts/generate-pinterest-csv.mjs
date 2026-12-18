// Generates pinterest-bulk.csv in the repository root for Pinterest Business Bulk Create.
// Run: npm run pins:csv
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const guidesDir = path.join(root, "src/content/guides");
const pinsDir = path.join(root, "public/pinterest");
const outFile = path.join(root, "pinterest-bulk.csv");
const SITE_URL = "https://wandercheap.com";

const BOARD_MAP = {
  "destination-guides": "Destination Guides",
  "flight-hacks": "Flight Hacks",
  "budget-stays": "Budget Stays",
  "eat-like-a-local": "Eat Like a Local",
  "nomad-slow-travel": "Nomad & Slow Travel",
};

function field(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, "m"));
  return m ? m[1].replace(/\\"/g, '"').trim() : "";
}

function csvCell(value) {
  const str = String(value ?? "");
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

const guides = readdirSync(guidesDir)
  .filter((f) => f.endsWith(".md"))
  .map((file) => {
    const slug = file.replace(/\.md$/, "");
    const fm = readFileSync(path.join(guidesDir, file), "utf8").split(/\r?\n---\r?\n/)[0];
    return {
      slug,
      title: field(fm, "title"),
      seoTitle: field(fm, "seoTitle"),
      description: field(fm, "description"),
      category: field(fm, "category"),
      region: field(fm, "region"),
      pubDate: field(fm, "pubDate"),
    };
  })
  .filter((g) => existsSync(path.join(pinsDir, `${g.slug}.jpg`)))
  .sort((a, b) => b.pubDate.localeCompare(a.pubDate) || a.slug.localeCompare(b.slug));

const headers = [
  "Title",
  "Media URL",
  "Pinterest board",
  "Thumbnail",
  "Description",
  "Link",
  "Publish date",
  "Keywords",
];

const DAILY_SLOTS = [
  ["09:00:00", "12:00:00", "14:30:00", "17:00:00", "19:30:00", "21:30:00"],
  ["09:00:00", "12:00:00", "14:30:00", "17:00:00", "19:30:00", "21:30:00"],
  ["09:00:00", "12:00:00", "15:00:00", "18:00:00", "21:00:00"],
  ["09:00:00", "12:00:00", "15:00:00", "18:00:00", "21:00:00"],
];

function buildSchedule(total) {
  const startArg = process.argv.find((a) => a.startsWith("--start="))?.slice(8);
  const base = startArg ? new Date(`${startArg}T00:00:00Z`) : new Date(Date.now() + 86400000);
  const dates = [];
  for (let day = 0; dates.length < total; day++) {
    const slots = DAILY_SLOTS[day] ?? ["09:00:00", "12:00:00", "15:00:00", "18:00:00", "21:00:00"];
    const d = new Date(base.getTime() + day * 86400000).toISOString().slice(0, 10);
    for (const time of slots) {
      if (dates.length >= total) break;
      dates.push(`${d}T${time}`);
    }
  }
  return dates;
}

const schedule = buildSchedule(guides.length);

const rows = guides.map((g, idx) => {
  const rawTitle = g.title.length <= 100 ? g.title : (g.seoTitle || g.title.slice(0, 97) + "...");
  const title = rawTitle.slice(0, 100);
  const board = BOARD_MAP[g.category] ?? "Budget Travel Guides";
  const description = g.description.slice(0, 500);
  const regionTags = g.region
    .split("·")
    .map((s) => s.trim())
    .filter(Boolean);
  const keywords = [...new Set([...regionTags, board.toLowerCase(), "budget travel", "travel guide", "2027"])].join(", ");

  return [
    title,
    `${SITE_URL}/pinterest/${g.slug}.jpg`,
    board,
    "",
    description,
    `${SITE_URL}/guides/${g.slug}`,
    schedule[idx],
    keywords,
  ]
    .map(csvCell)
    .join(",");
});

const csv = [headers.join(","), ...rows].join("\n") + "\n";
writeFileSync(outFile, csv, "utf8");
console.log(`Generated ${rows.length} rows in pinterest-bulk.csv`);
