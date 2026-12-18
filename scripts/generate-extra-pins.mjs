// Generates 4 high-engagement cheat-sheet / tool Pinterest pins (1000x1500)
// in public/pinterest/ plus pinterest-extras.csv for Pinterest Bulk Create.
// Run: npm run pins:extras
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public/pinterest");
const outCsv = path.join(root, "pinterest-extras.csv");
const SITE_URL = "https://wandercheap.com";
mkdirSync(outDir, { recursive: true });

const W = 1000;
const H = 1500;
const PHOTO_H = 660;
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrap(text, maxChars, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function csvCell(value) {
  const str = String(value ?? "");
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

const EXTRAS = [
  {
    slug: "calculator-pin",
    hero: "public/images/portugal.webp",
    badge: "FREE 2027 TOOL",
    title: "Europe & Asia Trip Budget Calculator",
    bullets: [
      "50+ Cities · Stays, Food, Transit & Flights",
      "Budget Regions: €30–€42 / day cozy average",
      "Southern Europe: €44–€58 / day with rooms",
    ],
    footerTag: "Interactive budget planner",
    board: "Destination Guides",
    pinTitle: "Free 2027 Europe & Asia Trip Budget Calculator (50+ Cities in EUR)",
    description:
      "Estimate your real daily and total travel budget in euros across 50+ European and Asian cities—covering quiet stays, local meals, public transit, and round-trip flights.",
    link: `${SITE_URL}/calculator`,
    keywords: "trip budget calculator, europe travel budget, daily travel cost, 2027 travel planner",
  },
  {
    slug: "start-here-pin",
    hero: "public/images/balkans.webp",
    badge: "3-STEP ROADMAP",
    title: "Travel Europe Under €45/Day",
    bullets: [
      "01 · Cut airfare & pack a 40×30×20 bag",
      "02 · Quiet rooms <€25 + €10–€12/day food",
      "03 · Pick a high-value base & calc costs",
    ],
    footerTag: "Beginner budget roadmap",
    board: "Destination Guides",
    pinTitle: "Start Here: 3-Step Roadmap to Travel Europe Under €45/Day in 2027",
    description:
      "New to budget travel? Follow this 3-step blueprint to slash flight costs, book quiet private rooms under €25, eat like a local for €10–€12/day, and plan your first route.",
    link: `${SITE_URL}/start-here`,
    keywords: "budget travel europe, how to travel cheap, under 45 a day, europe itinerary tips",
  },
  {
    slug: "cheapest-europe-cheatsheet-pin",
    hero: "public/images/plovdiv.webp",
    badge: "2027 CHEAT SHEET",
    title: "Cheapest Places in Europe (Daily Costs)",
    bullets: [
      "Plovdiv €30/day  ·  Tbilisi €31/day",
      "Ohrid / Berat €34/day  ·  Istanbul €36/day",
      "Thessaloniki €38  ·  Athens & Palermo €42",
    ],
    footerTag: "Cozy private-room budgets",
    board: "Destination Guides",
    pinTitle: "2027 Europe Budget Cheat Sheet: 10 Real Escapes Under €48/Day",
    description:
      "Save this 2027 Europe daily cost cheat sheet: Plovdiv (€30/day), Tbilisi (€31/day), Balkans (€34/day), Istanbul (€36/day), Thessaloniki (€38/day), Athens & Palermo (€42/day).",
    link: `${SITE_URL}/guides/cheapest-places-to-travel-europe`,
    keywords: "cheapest places europe, europe travel costs 2027, budget destinations, cheap europe",
  },
  {
    slug: "underseat-checklist-pin",
    hero: "public/images/euflights.webp",
    badge: "ZERO BAG FEES",
    title: "40×30×20 Underseat Packing Checklist",
    bullets: [
      "24L–28L soft pack filled ~85% (<6.5 kg)",
      "5-day quick-dry capsule + 2 mesh cubes",
      "Saves €50–€95 return · €0 gate bag fines",
    ],
    footerTag: "Ryanair · Wizz Air · easyJet",
    board: "Flight Hacks",
    pinTitle: "40×30×20 Underseat Packing Checklist: 2 Weeks, Zero Bag Fees (2027)",
    description:
      "Beat Ryanair, Wizz Air, and easyJet gate fees in 2027: 24L–28L soft pack rules, 5-day quick-dry capsule wardrobe, mesh compression cubes, and sizer-safe packing checklist.",
    link: `${SITE_URL}/guides/underseat-backpack-packing-guide`,
    keywords: "40x30x20 backpack, ryanair personal item, wizz air packing list, underseat bag",
  },
];

for (const item of EXTRAS) {
  const lines = wrap(item.title, 22, 2);
  const titleY0 = PHOTO_H + 132;
  const titleSvg = lines
    .map(
      (l, i) =>
        `<text x="70" y="${titleY0 + i * 76}" font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" fill="#1F2A28">${esc(l)}</text>`,
    )
    .join("");

  const cardsTop = titleY0 + lines.length * 76 + 24;
  const cardsSvg = item.bullets
    .map((b, i) => {
      const y = cardsTop + i * 126;
      return `
      <rect x="70" y="${y}" rx="22" ry="22" width="${W - 140}" height="102" fill="#FFFFFF" stroke="#E5DAC7" stroke-width="2"/>
      <circle cx="114" cy="${y + 51}" r="12" fill="#3E6B5C"/>
      <text x="144" y="${y + 61}" font-family="Arial, Helvetica, sans-serif" font-size="31" font-weight="700" fill="#1F2A28">${esc(b)}</text>`;
    })
    .join("");

  const badgeW = 54 + item.badge.length * 21;
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <rect y="${PHOTO_H}" width="${W}" height="${H - PHOTO_H}" fill="#F6EFE3"/>
    <rect x="70" y="${PHOTO_H - 34}" rx="34" ry="34" width="${badgeW}" height="68" fill="#C4623F"/>
    <text x="${70 + badgeW / 2}" y="${PHOTO_H + 11}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">${esc(item.badge)}</text>
    ${titleSvg}
    ${cardsSvg}
    <text x="70" y="${H - 56}" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#3E6B5C">wandercheap.com</text>
    <text x="${W - 70}" y="${H - 56}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#6B6B63">${esc(item.footerTag)}</text>
  </svg>`;

  const photo = await sharp(path.join(root, item.hero))
    .resize(W, PHOTO_H, { fit: "cover", position: "centre" })
    .toBuffer();

  await sharp({ create: { width: W, height: H, channels: 3, background: "#F6EFE3" } })
    .composite([
      { input: photo, top: 0, left: 0 },
      { input: Buffer.from(svg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(outDir, `${item.slug}.jpg`));
}

// Schedule the 4 extra pins starting 5 days from today (2026-12-23, after the 22-pin batch ends)
const startArg = process.argv.find((a) => a.startsWith("--start="))?.slice(8);
const base = startArg ? new Date(`${startArg}T00:00:00Z`) : new Date(Date.now() + 5 * 86400000);
const scheduleDay = base.toISOString().slice(0, 10);
const slots = ["10:00:00", "13:30:00", "17:00:00", "20:30:00"];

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

const rows = EXTRAS.map((item, idx) =>
  [
    item.pinTitle.slice(0, 100),
    `${SITE_URL}/pinterest/${item.slug}.jpg`,
    item.board,
    "",
    item.description.slice(0, 500),
    item.link,
    `${scheduleDay}T${slots[idx] ?? "12:00:00"}`,
    item.keywords,
  ]
    .map(csvCell)
    .join(","),
);

writeFileSync(outCsv, [headers.join(","), ...rows].join("\n") + "\n", "utf8");
console.log(`Generated ${EXTRAS.length} extra pins in public/pinterest/ and pinterest-extras.csv`);
