// Generates 1080x1350 (4:5) Instagram & Facebook carousel slides + "Guess the Budget" engagement cards
// matching WanderCheap's travel-journal design tokens (paper, journal dots, airmail rules, postcard frames,
// teal/terra/honey palette) from src/styles/global.css.
// Run: node scripts/generate-social.mjs [--all | slug1 slug2 ...]
import { readFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const guidesDir = path.join(root, "src/content/guides");
const outRoot = path.join(root, "social-out");

const W = 1080;
const H = 1350;

// Exact tokens from src/styles/global.css
const C = {
  paper: "#faf7f2",
  cream: "#f3ece1",
  sand200: "#e7dfd1",
  sand300: "#d6cab6",
  ink: "#1b2428",
  muted: "#58656b",
  teal: "#3e6b5c",
  tealDeep: "#2f5548",
  tealSoft: "#eaf1ed",
  terra: "#945d18",
  terraDeep: "#7a4b10",
  terraSoft: "#f8f0e2",
  honey: "#c4893b",
  white: "#ffffff",
};

const DEFAULT_SLUGS = [
  "istanbul-budget-guide",
  "albania-budget-guide",
  "athens-greek-islands-budget-guide",
  "tbilisi-georgia-budget-guide",
];

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

function wrap(text, maxChars, maxLines) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function unquote(v = "") {
  const t = v.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function parseFrontmatter(raw) {
  const parts = raw.split(/\r?\n---\r?\n/);
  const fmText = parts[0].replace(/^---\r?\n/, "");
  const lines = fmText.split(/\r?\n/);
  const data = { quickFacts: {}, budgetTiers: [] };

  let section = null;
  let currentTier = null;

  for (const line of lines) {
    if (!line.trim()) continue;
    const topMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (topMatch) {
      const [, key, val] = topMatch;
      currentTier = null;
      if (key === "quickFacts" || key === "budgetTiers" || key === "faq") {
        section = key;
      } else {
        section = null;
        data[key] = unquote(val);
      }
      continue;
    }

    if (section === "quickFacts") {
      const m = line.match(/^\s{2}([a-zA-Z0-9_]+):\s*(.*)$/);
      if (m) data.quickFacts[m[1]] = unquote(m[2]);
    } else if (section === "budgetTiers") {
      const itemStart = line.match(/^\s{2}-\s+([a-zA-Z0-9_]+):\s*(.*)$/);
      if (itemStart) {
        currentTier = { [itemStart[1]]: unquote(itemStart[2]) };
        data.budgetTiers.push(currentTier);
      } else if (currentTier) {
        const prop = line.match(/^\s{4}([a-zA-Z0-9_]+):\s*(.*)$/);
        if (prop) currentTier[prop[1]] = unquote(prop[2]);
      }
    }
  }
  return data;
}

function svgLines(lines, x, startY, lineH, attrs) {
  return lines
    .map((l, i) => `<text x="${x}" y="${startY + i * lineH}" ${attrs}>${esc(l)}</text>`)
    .join("");
}

function shortRegionCity(region = "") {
  return region.split("·")[0].trim() || "Europe";
}

function shortCityName(slug, fm) {
  const map = {
    "albania-budget-guide": "Albania",
    "athens-greek-islands-budget-guide": "Greece",
    "istanbul-budget-guide": "Istanbul",
    "tbilisi-georgia-budget-guide": "Tbilisi",
    "budapest-budget-guide": "Budapest",
    "palermo-sicily-budget-guide": "Palermo",
    "madeira-budget-guide": "Madeira",
    "malta-valletta-gozo-guide": "Malta",
  };
  return map[slug] || shortRegionCity(fm.region);
}

// Curated viral hooks, tourist-trap vs local-hack pairs, and VS talking points
const SOCIAL_DATA = {
  "albania-budget-guide": {
    keyword: "ALBANIA",
    days: 4,
    typicalDaily: 105,
    hookTitle: "4 days in Albania for €136. Here is the real receipt.",
    hookEyebrow: "THE REAL RECEIPT · 2027",
    traps: [
      {
        trap: "Ksamil August sunbed clubs (€35/day)",
        hack: "Himarë & Livadhi free public pebble coves (€0)",
        save: "Save €35/day",
      },
      {
        trap: "Tirana airport taxi into town (€25)",
        hack: "Luna 24/7 airport shuttle to city center (€4)",
        save: "Save €21",
      },
      {
        trap: "Paying in Euros on the Riviera (+10% markup)",
        hack: "Pay in Albanian Lek (100 Lek ≈ €1 flat)",
        save: "Save ~10%",
      },
    ],
    vsPoints: [
      "Turquoise Ionian coves at a third of Croatia prices",
      "€1 macchiatos & €0.80 bakery byrek everywhere",
      "Private family guesthouses for €18/person",
    ],
    vsBestFor: "Cheapest turquoise beaches + mountain stone towns",
  },
  "istanbul-budget-guide": {
    keyword: "ISTANBUL",
    days: 4,
    typicalDaily: 130,
    hookTitle: "4 days in Istanbul for €144. Here is the real receipt.",
    hookEyebrow: "THE REAL RECEIPT · 2027",
    traps: [
      {
        trap: "Sultanahmet hotel & tourist-menu kebabs (€70/day)",
        hack: "Sleep in Kadıköy (Asian side) + esnaf lunch (€25/day)",
        save: "Save €45/day",
      },
      {
        trap: "Private Bosphorus tourist cruise (€25)",
        hack: "Public Şehir Hatları commuter ferry (€1.10)",
        save: "Save €24",
      },
      {
        trap: "Haggled airport taxi from SAW or IST (€42)",
        hack: "M4 Metro from SAW (€0.90) or Havaist coach (€7)",
        save: "Save €35+",
      },
    ],
    vsPoints: [
      "Commute between Europe & Asia by ferry for €1.10",
      "€5.20 home-cooked esnaf lokantası hot lunch trays",
      "Free imperial mosques + sunset terraces",
    ],
    vsBestFor: "Two continents, street food & ferry views",
  },
  "athens-greek-islands-budget-guide": {
    keyword: "GREECE",
    days: 4,
    typicalDaily: 145,
    hookTitle: "4 days in Greece for €180. Here is the real receipt.",
    hookEyebrow: "THE REAL RECEIPT · 2027",
    traps: [
      {
        trap: "High-speed indoor catamaran to islands (€85)",
        hack: "Blue Star open-deck slow ferry (€15–€39)",
        save: "Save €45+",
      },
      {
        trap: "Plaka tourist hotel above souvenir strip (€125/night)",
        hack: "Residential Koukaki or Pangrati studio (€24/pp)",
        save: "Save €40/day",
      },
      {
        trap: "Athens Airport flat-fare taxi (€45–€55)",
        hack: "Blue Line Metro (€9) or 24/7 X95 bus (€5.50)",
        save: "Save €36+",
      },
    ],
    vsPoints: [
      "Car-free island hopping on €11–€39 deck ferries",
      "€2 freddo espresso & €3.50 neighborhood gyros",
      "Acropolis + whitewashed Cyclades without Santorini prices",
    ],
    vsBestFor: "Car-free island hopping + iconic antiquity",
  },
  "tbilisi-georgia-budget-guide": {
    keyword: "TBILISI",
    days: 4,
    typicalDaily: 95,
    hookTitle: "4 days in Tbilisi for €128. Here is the real receipt.",
    hookEyebrow: "THE REAL RECEIPT · 2027",
    traps: [
      {
        trap: "Airport terminal taxi touts (€25–€30)",
        hack: "Municipal Bus 337 (€0.35) or Bolt app (€9)",
        save: "Save €20+",
      },
      {
        trap: "Guided Kazbegi group tour (€45/pp)",
        hack: "Didube marshrutka (€5.50) or shared GoTrip car",
        save: "Save €30+",
      },
      {
        trap: "Roaming on EU/UK SIM cards (€8+/day)",
        hack: "Local Magti eSIM or prepaid data pack (€6/week)",
        save: "Save €25+",
      },
    ],
    vsPoints: [
      "€0.35 metro & airport bus with contactless tap",
      "€2.50 amber wine + €3 bakery khachapuri feasts",
      "Carved wooden balconies & sulfur baths under €35/day",
    ],
    vsBestFor: "Lowest daily cost + wine & mountain drama",
  },
};

function extractEuroAmount(str = "") {
  const m = String(str).match(/€\s*([0-9]+(?:\.[0-9]+)?)/);
  return m ? `€${m[1]}` : "Included";
}

function stripEuroPrefix(str = "") {
  return String(str)
    .replace(/^€\s*[0-9]+(?:\.[0-9]+)?\s*/, "")
    .replace(/^\((.*)\)$/, "$1")
    .trim();
}

function journalDefs() {
  return `<defs>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="${C.teal}" fill-opacity="0.11"/>
    </pattern>
    <linearGradient id="photoFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.ink}" stop-opacity="0.32"/>
      <stop offset="35%" stop-color="${C.ink}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${C.ink}" stop-opacity="0.52"/>
    </linearGradient>
    <clipPath id="cardPhotoClip">
      <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="740"/>
    </clipPath>
    <clipPath id="guessPhotoClip">
      <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="680"/>
    </clipPath>
    <clipPath id="ctaThumbClip">
      <rect x="84" y="96" rx="28" ry="28" width="${W - 168}" height="380"/>
    </clipPath>
  </defs>`;
}

function brandMark(x, y, dark = false) {
  const txt = dark ? C.cream : C.tealDeep;
  const ring = dark ? C.honey : C.teal;
  return `
    <g transform="translate(${x}, ${y})">
      <circle cx="14" cy="-9" r="13" fill="none" stroke="${ring}" stroke-width="2.5"/>
      <path d="M9,-4 L14,-16 L19,-4 L14,-8 Z" fill="${dark ? C.honey : C.terra}"/>
      <text x="38" y="0" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="700" letter-spacing="0.4" fill="${txt}">wandercheap.com</text>
    </g>
  `;
}

function progressDots(activeIdx, total = 4, dark = false) {
  const startX = W / 2 - ((total - 1) * 28) / 2;
  const y = H - 62;
  return Array.from({ length: total }, (_, i) => {
    const active = i === activeIdx;
    const fill = active ? (dark ? C.honey : C.terra) : dark ? "#4a5d58" : C.sand300;
    const w = active ? 28 : 10;
    const rx = 5;
    const cx = startX + i * 28 - (active ? 9 : 0);
    return `<rect x="${cx}" y="${y - 5}" rx="${rx}" ry="${rx}" width="${w}" height="10" fill="${fill}"/>`;
  }).join("");
}

function airmailLine(y, x1 = 68, x2 = W - 68, color = C.sand300) {
  return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${color}" stroke-width="2" stroke-dasharray="7,7"/>`;
}

function passportStamp(cx, cy, labelTop = "FIELD", labelBottom = "2027", labelSub = "GUIDE") {
  return `
    <g transform="translate(${cx}, ${cy}) rotate(-10)">
      <circle cx="0" cy="0" r="64" fill="${C.paper}" fill-opacity="0.92" stroke="${C.teal}" stroke-width="3" stroke-dasharray="5,3"/>
      <circle cx="0" cy="0" r="54" fill="none" stroke="${C.terra}" stroke-width="1.5"/>
      <text x="0" y="-12" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" letter-spacing="2" fill="${C.tealDeep}">${esc(labelTop)}</text>
      <text x="0" y="14" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" fill="${C.terra}">${esc(labelBottom)}</text>
      <text x="0" y="34" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6" fill="${C.muted}">${esc(labelSub)}</text>
    </g>
  `;
}

async function renderCover(fm, heroPath, outPath) {
  const titleLines = wrap(fm.seoTitle || fm.title, 23, 3);
  const badge = fm.budgetBadge || `€${fm.dailyBudgetNum || 40} / DAY`;
  const badgeW = Math.max(220, 56 + badge.length * 20);
  const region = (fm.region || "Travel Guide").toUpperCase();

  const photo = await sharp(heroPath)
    .resize(W - 88, 740, { fit: "cover", position: "centre" })
    .toBuffer();

  // Soft cream/paper base + journal dots + framed postcard photo
  const bgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="740" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
  </svg>`;

  // Rounded photo mask
  const mask = Buffer.from(
    `<svg width="${W - 88}" height="740" xmlns="http://www.w3.org/2000/svg"><rect width="${W - 88}" height="740" rx="34" ry="34" fill="#fff"/></svg>`
  );
  const roundedPhoto = await sharp(photo)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const fgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="740" fill="url(#photoFade)" clip-path="url(#cardPhotoClip)"/>
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="740" fill="none" stroke="${C.sand200}" stroke-width="3"/>

    <!-- Region pill top-left -->
    <rect x="76" y="76" rx="22" ry="22" width="${Math.max(220, 44 + region.length * 12)}" height="46" fill="${C.ink}" fill-opacity="0.72"/>
    <text x="${76 + Math.max(220, 44 + region.length * 12) / 2}" y="106" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="1.4" fill="${C.paper}">${esc(region)}</text>

    <!-- Passport stamp top-right -->
    ${passportStamp(W - 134, 134, "FIELD", "2027", "REAL MATH")}

    <!-- Budget pill overlapping bottom of postcard -->
    <rect x="76" y="746" rx="34" ry="34" width="${badgeW}" height="68" fill="${C.terra}" stroke="${C.paper}" stroke-width="5"/>
    <text x="${76 + badgeW / 2}" y="791" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="29" font-weight="700" letter-spacing="0.8" fill="${C.white}">${esc(badge)}</text>

    <!-- Editorial serif title -->
    <text x="76" y="878" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="${C.teal}">REAL EURO TRAVEL JOURNAL</text>
    ${svgLines(titleLines, 76, 954, 74, `font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" fill="${C.ink}"`)}

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(0, 4, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" letter-spacing="0.8" fill="${C.terra}">SWIPE MATH →</text>
  </svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([
      { input: roundedPhoto, top: 44, left: 44 },
      { input: Buffer.from(fgSvg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(outPath);
}

async function renderTiers(fm, outPath, slideIdx = 1, totalSlides = 4) {
  const city = shortRegionCity(fm.region);
  const tiers = fm.budgetTiers.slice(0, 3);
  const badges = [
    { bg: C.tealSoft, stroke: C.teal, pill: C.teal, tag: "LEAN" },
    { bg: C.terraSoft, stroke: C.terra, pill: C.terra, tag: "SWEET SPOT" },
    { bg: C.cream, stroke: C.ink, pill: C.ink, tag: "COMFORT" },
  ];

  let cardsSvg = "";
  tiers.forEach((tier, idx) => {
    const b = badges[idx] || badges[0];
    const y = 266 + idx * 308;
    const stayLines = wrap(`Stay: ${tier.stay || ""}`, 50, 2);
    const foodLines = wrap(`Food: ${tier.food || ""}`, 50, 2);
    cardsSvg += `
      <!-- Soft shadow -->
      <rect x="70" y="${y + 8}" rx="30" ry="30" width="${W - 140}" height="278" fill="${C.ink}" fill-opacity="0.06"/>
      <!-- Postcard tier card -->
      <rect x="64" y="${y}" rx="30" ry="30" width="${W - 128}" height="278" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
      <!-- Subtle top accent strip -->
      <rect x="96" y="${y + 24}" rx="12" ry="12" width="142" height="30" fill="${b.bg}"/>
      <text x="167" y="${y + 45}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" letter-spacing="1.4" fill="${b.pill}">${b.tag}</text>

      <text x="96" y="${y + 108}" font-family="Georgia, 'Times New Roman', serif" font-size="42" font-weight="700" fill="${C.ink}">${esc(tier.label)}</text>
      <rect x="${W - 282}" y="${y + 42}" rx="30" ry="30" width="186" height="60" fill="${b.pill}"/>
      <text x="${W - 189}" y="${y + 82}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="${C.white}">€${esc(tier.total)} / day</text>

      ${airmailLine(y + 128, 96, W - 96, C.sand200)}
      ${svgLines(stayLines, 96, y + 160, 29, `font-family="Arial, Helvetica, sans-serif" font-size="23" fill="${C.ink}"`)}
      ${svgLines(foodLines, 96, y + 220, 29, `font-family="Arial, Helvetica, sans-serif" font-size="23" fill="${C.muted}"`)}
    `;
  });

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>

    <rect x="64" y="64" rx="20" ry="20" width="320" height="42" fill="${C.terraSoft}"/>
    <text x="224" y="92" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="1.8" fill="${C.terra}">DAILY BUDGET BREAKDOWN</text>

    <text x="64" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" fill="${C.ink}">${esc(city)}: 3 Real Styles</text>
    <text x="64" y="226" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">Per person · honest 2027 estimates (stay, food &amp; local transit)</text>

    ${cardsSvg}

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(slideIdx, totalSlides, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">${slideIdx + 1} / ${totalSlides}</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(outPath);
}

async function renderFacts(fm, outPath, slideIdx = 2, totalSlides = 4) {
  const city = shortRegionCity(fm.region);
  const qf = fm.quickFacts || {};
  const tiles = [
    { label: "BEST TIME TO GO", val: qf.bestTime || "Spring & Autumn", x: 64, y: 274 },
    { label: "DAILY SWEET SPOT", val: qf.sweetSpot || fm.budgetBadge || "€40 / day", x: 556, y: 274 },
    { label: "LOCAL CURRENCY", val: qf.currency || "EUR", x: 64, y: 510 },
    { label: "COFFEE PRICE", val: qf.coffeePrice || "€2.00", x: 556, y: 510 },
  ];

  const tilesSvg = tiles
    .map((t) => {
      const valLines = wrap(t.val, 18, 2);
      return `
        <rect x="${t.x + 4}" y="${t.y + 8}" rx="28" ry="28" width="460" height="206" fill="${C.ink}" fill-opacity="0.06"/>
        <rect x="${t.x}" y="${t.y}" rx="28" ry="28" width="460" height="206" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
        <rect x="${t.x + 30}" y="${t.y + 28}" rx="10" ry="10" width="210" height="28" fill="${C.tealSoft}"/>
        <text x="${t.x + 44}" y="${t.y + 48}" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" letter-spacing="1.2" fill="${C.tealDeep}">${esc(t.label)}</text>
        ${svgLines(valLines, t.x + 30, t.y + 112, 44, `font-family="Georgia, 'Times New Roman', serif" font-size="35" font-weight="700" fill="${C.ink}"`)}
      `;
    })
    .join("");

  const jokeLines = wrap(fm.quickJoke || fm.subtitle || "", 48, 5);
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>

    <rect x="64" y="64" rx="20" ry="20" width="290" height="42" fill="${C.tealSoft}"/>
    <text x="209" y="92" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="1.8" fill="${C.tealDeep}">FIELD CHEAT SHEET</text>

    <text x="64" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" fill="${C.ink}">${esc(city)} Fast Facts</text>
    <text x="64" y="226" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">What to know before you book flights</text>

    ${tilesSvg}

    <!-- Local Reality Check postcard -->
    <rect x="68" y="768" rx="32" ry="32" width="${W - 128}" height="410" fill="${C.ink}" fill-opacity="0.1"/>
    <rect x="64" y="760" rx="32" ry="32" width="${W - 128}" height="410" fill="${C.tealDeep}"/>
    <rect x="104" y="800" rx="14" ry="14" width="246" height="34" fill="${C.teal}"/>
    <text x="227" y="823" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="1.6" fill="${C.paper}">LOCAL REALITY CHECK</text>
    <text x="104" y="892" font-family="Georgia, 'Times New Roman', serif" font-size="78" fill="${C.honey}">“</text>
    ${svgLines(jokeLines, 104, 926, 44, `font-family="Georgia, 'Times New Roman', serif" font-size="32" fill="${C.paper}"`)}
    ${airmailLine(1118, 104, W - 104, C.teal)}
    <text x="104" y="1148" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="1.2" fill="${C.tealSoft}">HONEST NOTES · ZERO HYPE</text>

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(slideIdx, totalSlides, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">${slideIdx + 1} / ${totalSlides}</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(outPath);
}

async function renderCta(fm, heroPath, outPath, slideIdx = 3, totalSlides = 4, ctaKeyword = "BUDGET") {
  const city = shortRegionCity(fm.region);
  const thumbRaw = await sharp(heroPath)
    .resize(W - 168, 380, { fit: "cover", position: "centre" })
    .toBuffer();
  const mask = Buffer.from(
    `<svg width="${W - 168}" height="380" xmlns="http://www.w3.org/2000/svg"><rect width="${W - 168}" height="380" rx="28" ry="28" fill="#fff"/></svg>`
  );
  const roundedThumb = await sharp(thumbRaw)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const bgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.ink}"/>
    <rect x="44" y="44" rx="38" ry="38" width="${W - 88}" height="${H - 180}" fill="#233035" stroke="#364a46" stroke-width="2"/>
  </svg>`;

  const fgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect x="84" y="96" rx="28" ry="28" width="${W - 168}" height="380" fill="none" stroke="${C.teal}" stroke-width="2"/>
    ${passportStamp(W - 160, 170, "FREE", "TOOL", "WANDERCHEAP")}

    <rect x="84" y="520" rx="18" ry="18" width="380" height="40" fill="${C.tealDeep}"/>
    <text x="274" y="547" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="1.6" fill="${C.tealSoft}">FULL GUIDE + TRIP CALCULATOR</text>

    <text x="84" y="646" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="700" fill="${C.paper}">Planning ${esc(city)}?</text>
    <text x="84" y="718" font-family="Arial, Helvetica, sans-serif" font-size="31" fill="#c9d3cf">Get the quiet neighborhoods, real airport</text>
    <text x="84" y="762" font-family="Arial, Helvetica, sans-serif" font-size="31" fill="#c9d3cf">transit math &amp; custom flight calculator.</text>

    ${airmailLine(818, 84, W - 84, "#3b524d")}

    <rect x="84" y="866" rx="46" ry="46" width="${W - 168}" height="96" fill="${C.honey}"/>
    <text x="${W / 2}" y="926" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="33" font-weight="700" fill="${C.ink}">Comment ${esc(ctaKeyword)} for the link</text>

    <text x="${W / 2}" y="1028" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#a8b8b3">Save this post for your next trip</text>
    <text x="${W / 2}" y="1072" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="1.2" fill="${C.honey}">wandercheap.com/calculator</text>

    ${brandMark(72, H - 54, true)}
    ${progressDots(slideIdx, totalSlides, true)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="#a8b8b3">${slideIdx + 1} / ${totalSlides}</text>
  </svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([
      { input: roundedThumb, top: 96, left: 84 },
      { input: Buffer.from(fgSvg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(outPath);
}

async function renderGuessCard(fm, heroPath, outPath, slug) {
  const city = shortCityName(slug, fm);
  const real = Number(fm.dailyBudgetNum) || 40;
  const low = Math.max(18, Math.round(real * 0.65));
  const high = Math.round(real * 1.48);
  const slot = slug.length % 3;
  const options =
    slot === 0
      ? [real, Math.round(real * 1.35), high]
      : slot === 1
      ? [low, real, high]
      : [low, Math.max(low + 6, Math.round(real * 0.8)), real];

  const photo = await sharp(heroPath)
    .resize(W - 88, 680, { fit: "cover", position: "centre" })
    .toBuffer();
  const mask = Buffer.from(
    `<svg width="${W - 88}" height="680" xmlns="http://www.w3.org/2000/svg"><rect width="${W - 88}" height="680" rx="34" ry="34" fill="#fff"/></svg>`
  );
  const roundedPhoto = await sharp(photo)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const bgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="680" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
  </svg>`;

  const fgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="680" fill="url(#photoFade)" clip-path="url(#guessPhotoClip)"/>
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="680" fill="none" stroke="${C.sand200}" stroke-width="3"/>

    <rect x="76" y="76" rx="22" ry="22" width="356" height="50" fill="${C.ink}" fill-opacity="0.82"/>
    <text x="254" y="108" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" letter-spacing="1.4" fill="${C.paper}">GUESS THE DAILY BUDGET</text>

    ${passportStamp(W - 134, 134, "QUIZ", "€ / DAY", "2027")}

    <text x="72" y="806" font-family="Georgia, 'Times New Roman', serif" font-size="54" font-weight="700" fill="${C.ink}">1 day in ${esc(city)} costs...</text>
    <text x="72" y="852" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">Private room share + local meals + public transit</text>

    ${[0, 1, 2]
      .map((i) => {
        const bx = 72 + i * 320;
        const letter = ["A", "B", "C"][i];
        return `
          <rect x="${bx + 4}" y="898" rx="26" ry="26" width="296" height="132" fill="${C.ink}" fill-opacity="0.06"/>
          <rect x="${bx}" y="892" rx="26" ry="26" width="296" height="132" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
          <text x="${bx + 148}" y="972" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="42" font-weight="700" fill="${C.ink}">${letter}) €${options[i]}</text>
        `;
      })
      .join("")}

    <rect x="72" y="1064" rx="42" ry="42" width="${W - 144}" height="86" fill="${C.terra}"/>
    <text x="${W / 2}" y="1118" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="${C.white}">Drop A, B, or C in the comments</text>

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">Real answer in 24h</text>
  </svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([
      { input: roundedPhoto, top: 44, left: 44 },
      { input: Buffer.from(fgSvg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(outPath);
}

async function renderReceiptCover(slug, fm, heroPath, outPath) {
  const meta = SOCIAL_DATA[slug] || {};
  const city = shortCityName(slug, fm);
  const daily = Number(fm.dailyBudgetNum) || 40;
  const days = meta.days || 4;
  const tripTotal = daily * days;
  const hookTitle = meta.hookTitle || `${days} days in ${city} for €${tripTotal}. Here is the real receipt.`;
  const titleLines = wrap(hookTitle, 23, 3);
  const badge = `€${tripTotal} TOTAL · ${days} DAYS`;
  const badgeW = Math.max(300, 56 + badge.length * 18);
  const region = (fm.region || "Travel Guide").toUpperCase();

  const photo = await sharp(heroPath)
    .resize(W - 88, 720, { fit: "cover", position: "centre" })
    .toBuffer();

  const bgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="720" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
  </svg>`;

  const mask = Buffer.from(
    `<svg width="${W - 88}" height="720" xmlns="http://www.w3.org/2000/svg"><rect width="${W - 88}" height="720" rx="34" ry="34" fill="#fff"/></svg>`
  );
  const roundedPhoto = await sharp(photo)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const fgSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <clipPath id="recPhotoClip"><rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="720"/></clipPath>
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="720" fill="url(#photoFade)" clip-path="url(#recPhotoClip)"/>
    <rect x="44" y="44" rx="34" ry="34" width="${W - 88}" height="720" fill="none" stroke="${C.sand200}" stroke-width="3"/>

    <rect x="76" y="76" rx="22" ry="22" width="${Math.max(220, 44 + region.length * 12)}" height="46" fill="${C.ink}" fill-opacity="0.76"/>
    <text x="${76 + Math.max(220, 44 + region.length * 12) / 2}" y="106" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="1.4" fill="${C.paper}">${esc(region)}</text>

    ${passportStamp(W - 134, 134, "REAL", "RECEIPT", "2027 MATH")}

    <rect x="76" y="726" rx="34" ry="34" width="${badgeW}" height="68" fill="${C.terra}" stroke="${C.paper}" stroke-width="5"/>
    <text x="${76 + badgeW / 2}" y="771" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="700" letter-spacing="0.8" fill="${C.white}">${esc(badge)}</text>

    <text x="76" y="858" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="${C.teal}">${esc(meta.hookEyebrow || "THE REAL RECEIPT · 2027")}</text>
    ${svgLines(titleLines, 76, 932, 74, `font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="${C.ink}"`)}

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(0, 6, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="0.8" fill="${C.terra}">SWIPE RECEIPT →</text>
  </svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([
      { input: roundedPhoto, top: 44, left: 44 },
      { input: Buffer.from(fgSvg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(outPath);
}

async function renderReceiptSlide(slug, fm, outPath) {
  const meta = SOCIAL_DATA[slug] || {};
  const city = shortCityName(slug, fm);
  const cozy = fm.budgetTiers[1] || fm.budgetTiers[0] || {};
  const daily = Number(cozy.total || fm.dailyBudgetNum || 40);
  const days = meta.days || 4;
  const typical = meta.typicalDaily || Math.round(daily * 2.8);
  const savedDaily = Math.max(20, typical - daily);

  const items = [
    { label: "STAY (private room / share)", note: stripEuroPrefix(cozy.stay || "Local guesthouse"), price: extractEuroAmount(cozy.stay) },
    { label: "FOOD (bakery + local meal)", note: stripEuroPrefix(cozy.food || "Local spots"), price: extractEuroAmount(cozy.food) },
    { label: "LOCAL TRANSIT", note: stripEuroPrefix(cozy.transport || "Buses & ferries"), price: extractEuroAmount(cozy.transport) },
    { label: "SIGHTS & COFFEE", note: stripEuroPrefix(cozy.fun || "Museums & viewpoints"), price: extractEuroAmount(cozy.fun) },
  ];

  const rowsSvg = items
    .map((it, i) => {
      const y = 398 + i * 124;
      const noteLines = wrap(it.note, 58, 2);
      return `
        <text x="116" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" fill="${C.ink}">${esc(it.label)}</text>
        <text x="${W - 116}" y="${y}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="700" fill="${C.tealDeep}">${esc(it.price)}</text>
        ${svgLines(noteLines, 116, y + 32, 25, `font-family="Arial, Helvetica, sans-serif" font-size="20" fill="${C.muted}"`)}
        ${airmailLine(y + 72, 116, W - 116, C.sand200)}
      `;
    })
    .join("");

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>

    <rect x="64" y="64" rx="20" ry="20" width="330" height="42" fill="${C.terraSoft}"/>
    <text x="229" y="92" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="1.8" fill="${C.terra}">ITEMIZED DAILY RECEIPT</text>

    <text x="64" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="${C.ink}">${esc(city)}: Real Daily Math</text>
    <text x="64" y="226" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">Cozy Budget style · per person · zero fluff</text>

    <!-- Paper Receipt Card -->
    <rect x="72" y="268" rx="30" ry="30" width="${W - 144}" height="896" fill="${C.ink}" fill-opacity="0.07"/>
    <rect x="64" y="260" rx="30" ry="30" width="${W - 128}" height="896" fill="${C.white}" stroke="${C.sand200}" stroke-width="2.5"/>

    <text x="116" y="320" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="2" fill="${C.muted}">WANDERCHEAP FIELD RECEIPT #2027</text>
    <text x="${W - 116}" y="320" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="${C.teal}">PER DAY</text>
    ${airmailLine(344, 116, W - 116, C.sand300)}

    ${rowsSvg}

    <!-- Totals box -->
    <rect x="108" y="886" rx="22" ry="22" width="${W - 216}" height="122" fill="${C.tealSoft}"/>
    <text x="142" y="936" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="1.2" fill="${C.tealDeep}">REAL DAILY TOTAL</text>
    <text x="142" y="982" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="${C.muted}">${days}-day ground trip: €${daily * days} / person</text>
    <text x="${W - 142}" y="968" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.tealDeep}">€${daily}</text>

    <!-- Tourist comparison strip -->
    <rect x="108" y="1032" rx="20" ry="20" width="${W - 216}" height="86" fill="${C.terraSoft}"/>
    <text x="142" y="1084" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="${C.terra}">Typical tourist pays ~€${typical}/day</text>
    <text x="${W - 142}" y="1084" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="${C.ink}">You save €${savedDaily}/day</text>

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(1, 6, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">2 / 6</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(outPath);
}

async function renderTrapsHacksSlide(slug, fm, outPath) {
  const meta = SOCIAL_DATA[slug] || {};
  const city = shortCityName(slug, fm);
  const traps = meta.traps || [
    { trap: "Airport taxi stand flat fare (€35+)", hack: "Official airport shuttle or metro (€4–€9)", save: "Save €25+" },
    { trap: "Eating on the main square (€24+)", hack: "Walk 2 streets back to local bakeries (€7)", save: "Save €17" },
    { trap: "Peak August hotel rates", hack: "May, June, Sept or Oct shoulder season", save: "Save 40%" },
  ];

  const cardsSvg = traps
    .slice(0, 3)
    .map((item, idx) => {
      const y = 266 + idx * 308;
      const trapLines = wrap(item.trap, 42, 2);
      const hackLines = wrap(item.hack, 42, 2);
      return `
        <rect x="70" y="${y + 8}" rx="30" ry="30" width="${W - 140}" height="278" fill="${C.ink}" fill-opacity="0.06"/>
        <rect x="64" y="${y}" rx="30" ry="30" width="${W - 128}" height="278" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>

        <!-- SKIP row -->
        <rect x="96" y="${y + 26}" rx="12" ry="12" width="112" height="34" fill="${C.terraSoft}"/>
        <text x="152" y="${y + 49}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="1.4" fill="${C.terra}">SKIP</text>

        <rect x="${W - 284}" y="${y + 24}" rx="18" ry="18" width="188" height="38" fill="${C.tealDeep}"/>
        <text x="${W - 190}" y="${y + 49}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="${C.white}">${esc(item.save)}</text>

        ${svgLines(trapLines, 96, y + 96, 30, `font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}"`)}

        ${airmailLine(y + 144, 96, W - 96, C.sand200)}

        <!-- DO THIS row -->
        <rect x="96" y="${y + 162}" rx="12" ry="12" width="142" height="34" fill="${C.tealSoft}"/>
        <text x="167" y="${y + 185}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="1.4" fill="${C.tealDeep}">DO THIS</text>
        ${svgLines(hackLines, 96, y + 230, 30, `font-family="Georgia, 'Times New Roman', serif" font-size="27" font-weight="700" fill="${C.ink}"`)}
      `;
    })
    .join("");

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>

    <rect x="64" y="64" rx="20" ry="20" width="380" height="42" fill="${C.tealSoft}"/>
    <text x="254" y="92" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="1.8" fill="${C.tealDeep}">TOURIST TRAP VS. LOCAL HACK</text>

    <text x="64" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.ink}">How to keep ${esc(city)} cheap</text>
    <text x="64" y="226" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">3 swaps that cut your daily bill in half</text>

    ${cardsSvg}

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(2, 6, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">3 / 6</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(outPath);
}

async function generateReceiptPack(slug) {
  const mdPath = path.join(guidesDir, `${slug}.md`);
  if (!existsSync(mdPath)) {
    console.warn(`Skipping missing guide: ${slug}`);
    return;
  }
  const fm = parseFrontmatter(readFileSync(mdPath, "utf8"));
  const heroPath = path.join(root, "public", (fm.heroImage || "").replace(/^\//, ""));
  if (!existsSync(heroPath)) {
    console.warn(`Skipping ${slug} (missing heroImage)`);
    return;
  }
  const meta = SOCIAL_DATA[slug] || {};
  const destDir = path.join(outRoot, `${slug}-receipt`);
  mkdirSync(destDir, { recursive: true });

  await renderReceiptCover(slug, fm, heroPath, path.join(destDir, "01-hook.jpg"));
  await renderReceiptSlide(slug, fm, path.join(destDir, "02-receipt.jpg"));
  await renderTrapsHacksSlide(slug, fm, path.join(destDir, "03-traps-hacks.jpg"));
  await renderTiers(fm, path.join(destDir, "04-tiers.jpg"), 3, 6);
  await renderFacts(fm, path.join(destDir, "05-facts.jpg"), 4, 6);
  await renderCta(fm, heroPath, path.join(destDir, "06-cta.jpg"), 5, 6, meta.keyword || "BUDGET");

  console.log(`✓ ${slug} -> 6-slide Real Receipt carousel in social-out/${slug}-receipt/`);
}

async function generateVsPack(slugA, slugB) {
  const mdA = path.join(guidesDir, `${slugA}.md`);
  const mdB = path.join(guidesDir, `${slugB}.md`);
  if (!existsSync(mdA) || !existsSync(mdB)) {
    console.warn(`Missing guide(s) for VS pack: ${slugA}, ${slugB}`);
    return;
  }
  const fmA = parseFrontmatter(readFileSync(mdA, "utf8"));
  const fmB = parseFrontmatter(readFileSync(mdB, "utf8"));
  const heroA = path.join(root, "public", (fmA.heroImage || "").replace(/^\//, ""));
  const heroB = path.join(root, "public", (fmB.heroImage || "").replace(/^\//, ""));

  const cityA = shortCityName(slugA, fmA);
  const cityB = shortCityName(slugB, fmB);
  const dailyA = Number(fmA.dailyBudgetNum) || 35;
  const dailyB = Number(fmB.dailyBudgetNum) || 45;
  const daysA = (100 / dailyA).toFixed(1);
  const daysB = (100 / dailyB).toFixed(1);
  const metaA = SOCIAL_DATA[slugA] || {};
  const metaB = SOCIAL_DATA[slugB] || {};
  const cozyA = fmA.budgetTiers[1] || fmA.budgetTiers[0] || {};
  const cozyB = fmB.budgetTiers[1] || fmB.budgetTiers[0] || {};

  const folderName = `vs-${cityA.toLowerCase()}-vs-${cityB.toLowerCase()}`;
  const destDir = path.join(outRoot, folderName);
  mkdirSync(destDir, { recursive: true });

  // Slide 1: Split Photo Cover
  const halfW = 486;
  const photoH = 660;
  const bufA = await sharp(heroA).resize(halfW, photoH, { fit: "cover", position: "centre" }).toBuffer();
  const bufB = await sharp(heroB).resize(halfW, photoH, { fit: "cover", position: "centre" }).toBuffer();
  const maskHalf = Buffer.from(
    `<svg width="${halfW}" height="${photoH}" xmlns="http://www.w3.org/2000/svg"><rect width="${halfW}" height="${photoH}" rx="28" ry="28" fill="#fff"/></svg>`
  );
  const roundA = await sharp(bufA).composite([{ input: maskHalf, blend: "dest-in" }]).png().toBuffer();
  const roundB = await sharp(bufB).composite([{ input: maskHalf, blend: "dest-in" }]).png().toBuffer();

  const coverBg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
  </svg>`;

  const coverFg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect x="44" y="52" rx="28" ry="28" width="${halfW}" height="${photoH}" fill="none" stroke="${C.sand200}" stroke-width="3"/>
    <rect x="${W - 44 - halfW}" y="52" rx="28" ry="28" width="${halfW}" height="${photoH}" fill="none" stroke="${C.sand200}" stroke-width="3"/>

    <!-- Top pills on photos -->
    <rect x="68" y="80" rx="20" ry="20" width="210" height="46" fill="${C.tealDeep}" fill-opacity="0.92"/>
    <text x="173" y="110" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${C.white}">A) ${esc(cityA.toUpperCase())}</text>

    <rect x="${W - 68 - 210}" y="80" rx="20" ry="20" width="210" height="46" fill="${C.terra}" fill-opacity="0.92"/>
    <text x="${W - 68 - 105}" y="110" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${C.white}">B) ${esc(cityB.toUpperCase())}</text>

    <!-- Price pills bottom of photos -->
    <rect x="68" y="636" rx="26" ry="26" width="186" height="52" fill="${C.paper}" stroke="${C.teal}" stroke-width="3"/>
    <text x="161" y="670" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="${C.tealDeep}">€${dailyA} / day</text>

    <rect x="${W - 68 - 186}" y="636" rx="26" ry="26" width="186" height="52" fill="${C.paper}" stroke="${C.terra}" stroke-width="3"/>
    <text x="${W - 68 - 93}" y="670" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="${C.terra}">€${dailyB} / day</text>

    <!-- Center VS badge -->
    <circle cx="${W / 2}" cy="382" r="56" fill="${C.ink}" stroke="${C.paper}" stroke-width="7"/>
    <text x="${W / 2}" y="397" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="42" font-weight="700" fill="${C.honey}">VS</text>

    <text x="72" y="790" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="${C.teal}">SAME €100, TWO DESTINATIONS · 2027</text>
    <text x="72" y="870" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="700" fill="${C.ink}">${esc(cityA)} vs. ${esc(cityB)}</text>
    <text x="72" y="938" font-family="Arial, Helvetica, sans-serif" font-size="31" fill="${C.muted}">Where does €100 stretch further right now?</text>

    <rect x="72" y="994" rx="24" ry="24" width="${W - 144}" height="104" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
    <text x="116" y="1056" font-family="Georgia, 'Times New Roman', serif" font-size="32" font-weight="700" fill="${C.tealDeep}">${esc(cityA)}: ${daysA} days</text>
    <text x="${W / 2}" y="1056" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="${C.muted}">FOR €100</text>
    <text x="${W - 116}" y="1056" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="32" font-weight="700" fill="${C.terra}">${esc(cityB)}: ${daysB} days</text>

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(0, 5, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${C.terra}">SWIPE DUEL →</text>
  </svg>`;

  await sharp(Buffer.from(coverBg))
    .composite([
      { input: roundA, top: 52, left: 44 },
      { input: roundB, top: 52, left: W - 44 - halfW },
      { input: Buffer.from(coverFg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(path.join(destDir, "01-vs-cover.jpg"));

  // Slide 2: Side-by-side Math Duel
  const metrics = [
    { label: "STAY (private share)", a: extractEuroAmount(cozyA.stay), b: extractEuroAmount(cozyB.stay) },
    { label: "DAILY FOOD", a: extractEuroAmount(cozyA.food), b: extractEuroAmount(cozyB.food) },
    { label: "LOCAL TRANSIT", a: extractEuroAmount(cozyA.transport), b: extractEuroAmount(cozyB.transport) },
    { label: "COFFEE", a: fmA.quickFacts?.coffeePrice || "€1.50", b: fmB.quickFacts?.coffeePrice || "€2.20" },
    { label: "COZY DAILY TOTAL", a: `€${dailyA}/day`, b: `€${dailyB}/day`, highlight: true },
  ];

  const rowsHtml = metrics
    .map((m, i) => {
      const y = 340 + i * 158;
      const bg = m.highlight ? C.tealSoft : C.white;
      return `
        <rect x="64" y="${y}" rx="24" ry="24" width="${W - 128}" height="134" fill="${bg}" stroke="${C.sand200}" stroke-width="2"/>
        <text x="${W / 2}" y="${y + 42}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="1.6" fill="${C.muted}">${esc(m.label)}</text>
        <text x="116" y="${y + 102}" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="700" fill="${C.tealDeep}">${esc(m.a)}</text>
        <text x="${W - 116}" y="${y + 102}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="700" fill="${C.terra}">${esc(m.b)}</text>
      `;
    })
    .join("");

  const slide2Svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>

    <rect x="64" y="64" rx="20" ry="20" width="320" height="42" fill="${C.terraSoft}"/>
    <text x="224" y="92" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="1.8" fill="${C.terra}">HEAD-TO-HEAD MATH</text>
    <text x="64" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.ink}">Daily Cost Showdown</text>

    <rect x="64" y="238" rx="20" ry="20" width="440" height="64" fill="${C.tealDeep}"/>
    <text x="284" y="280" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="${C.white}">A) ${esc(cityA.toUpperCase())}</text>

    <rect x="${W - 64 - 440}" y="238" rx="20" ry="20" width="440" height="64" fill="${C.terra}"/>
    <text x="${W - 64 - 220}" y="280" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="${C.white}">B) ${esc(cityB.toUpperCase())}</text>

    ${rowsHtml}

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(1, 5, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">2 / 5</text>
  </svg>`;
  await sharp(Buffer.from(slide2Svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(path.join(destDir, "02-vs-math.jpg"));

  // Slide 3: Pick A if... vs Pick B if...
  const ptsA = metaA.vsPoints || ["Lower daily spend", "Relaxed local pace", "Easy budget transport"];
  const ptsB = metaB.vsPoints || ["Iconic sights & islands", "Great shoulder-season value", "Walkable neighborhoods"];

  const renderBullets = (pts, startY, color) =>
    pts
      .slice(0, 3)
      .map((p, idx) => {
        const lines = wrap(p, 44, 2);
        const y = startY + idx * 92;
        return `
          <circle cx="116" cy="${y - 8}" r="7" fill="${color}"/>
          ${svgLines(lines, 142, y, 32, `font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.ink}"`)}
        `;
      })
      .join("");

  const slide3Svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>

    <rect x="64" y="64" rx="20" ry="20" width="290" height="42" fill="${C.tealSoft}"/>
    <text x="209" y="92" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="1.8" fill="${C.tealDeep}">VIBE CHECK</text>
    <text x="64" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.ink}">Which one fits you?</text>

    <!-- Card A -->
    <rect x="64" y="246" rx="30" ry="30" width="${W - 128}" height="430" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
    <rect x="96" y="278" rx="16" ry="16" width="320" height="44" fill="${C.tealDeep}"/>
    <text x="256" y="308" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" fill="${C.white}">PICK A) ${esc(cityA.toUpperCase())} IF...</text>
    ${renderBullets(ptsA, 384, C.teal)}

    <!-- Card B -->
    <rect x="64" y="716" rx="30" ry="30" width="${W - 128}" height="430" fill="${C.white}" stroke="${C.sand200}" stroke-width="2"/>
    <rect x="96" y="748" rx="16" ry="16" width="320" height="44" fill="${C.terra}"/>
    <text x="256" y="778" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" fill="${C.white}">PICK B) ${esc(cityB.toUpperCase())} IF...</text>
    ${renderBullets(ptsB, 854, C.terra)}

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(2, 5, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">3 / 5</text>
  </svg>`;
  await sharp(Buffer.from(slide3Svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(path.join(destDir, "03-vs-vibe.jpg"));

  // Slide 4: Honest 2027 Verdict
  const bestA = wrap(metaA.vsBestFor || `Best for lower daily spend (€${dailyA}/day)`, 42, 2);
  const bestB = wrap(metaB.vsBestFor || `Best for classic sights (€${dailyB}/day)`, 42, 2);
  const slide4Svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>

    <rect x="64" y="64" rx="20" ry="20" width="320" height="42" fill="${C.terraSoft}"/>
    <text x="224" y="92" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="1.8" fill="${C.terra}">HONEST 2027 VERDICT</text>
    <text x="64" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.ink}">The Bottom Line</text>

    <rect x="64" y="256" rx="30" ry="30" width="${W - 128}" height="280" fill="${C.tealDeep}"/>
    <text x="104" y="320" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="1.8" fill="${C.honey}">BEST PURE BUDGET VALUE</text>
    <text x="104" y="388" font-family="Georgia, 'Times New Roman', serif" font-size="48" font-weight="700" fill="${C.paper}">${esc(cityA)} (€${dailyA}/day)</text>
    ${svgLines(bestA, 104, 446, 36, `font-family="Arial, Helvetica, sans-serif" font-size="27" fill="${C.tealSoft}"`)}

    <rect x="64" y="572" rx="30" ry="30" width="${W - 128}" height="280" fill="${C.white}" stroke="${C.sand200}" stroke-width="2.5"/>
    <text x="104" y="636" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="1.8" fill="${C.terra}">BEST CLASSIC VARIETY</text>
    <text x="104" y="704" font-family="Georgia, 'Times New Roman', serif" font-size="48" font-weight="700" fill="${C.ink}">${esc(cityB)} (€${dailyB}/day)</text>
    ${svgLines(bestB, 104, 762, 36, `font-family="Arial, Helvetica, sans-serif" font-size="27" fill="${C.muted}"`)}

    <rect x="64" y="892" rx="28" ry="28" width="${W - 128}" height="240" fill="${C.cream}" stroke="${C.sand300}" stroke-width="2"/>
    <text x="104" y="956" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="1.6" fill="${C.tealDeep}">PRO MOVE: DO BOTH</text>
    <text x="104" y="1016" font-family="Georgia, 'Times New Roman', serif" font-size="33" font-weight="700" fill="${C.ink}">Combine them in one shoulder-season trip</text>
    <text x="104" y="1064" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">May, June, Sept or Oct = warm water + 40% cheaper rooms.</text>

    ${airmailLine(H - 118, 68, W - 68, C.sand300)}
    ${brandMark(72, H - 54, false)}
    ${progressDots(3, 5, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">4 / 5</text>
  </svg>`;
  await sharp(Buffer.from(slide4Svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(path.join(destDir, "04-vs-verdict.jpg"));

  // Slide 5: Debate CTA
  const slide5Svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${journalDefs()}
    <rect width="${W}" height="${H}" fill="${C.ink}"/>
    <rect x="44" y="44" rx="38" ry="38" width="${W - 88}" height="${H - 180}" fill="#233035" stroke="#364a46" stroke-width="2"/>

    ${passportStamp(W - 154, 154, "VOTE", "A OR B", "2027 DUEL")}

    <rect x="84" y="130" rx="18" ry="18" width="320" height="42" fill="${C.tealDeep}"/>
    <text x="244" y="158" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="1.6" fill="${C.tealSoft}">SETTLE THE DEBATE</text>

    <text x="84" y="290" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" fill="${C.paper}">Which one are</text>
    <text x="84" y="374" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" fill="${C.paper}">you booking?</text>

    <rect x="84" y="454" rx="28" ry="28" width="430" height="170" fill="${C.tealDeep}"/>
    <text x="299" y="528" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="44" font-weight="700" fill="${C.paper}">A) ${esc(cityA)}</text>
    <text x="299" y="582" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="${C.honey}">€${dailyA} / day</text>

    <rect x="${W - 84 - 430}" y="454" rx="28" ry="28" width="430" height="170" fill="${C.terra}"/>
    <text x="${W - 84 - 215}" y="528" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="44" font-weight="700" fill="${C.paper}">B) ${esc(cityB)}</text>
    <text x="${W - 84 - 215}" y="582" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="${C.paper}">€${dailyB} / day</text>

    ${airmailLine(704, 84, W - 84, "#3b524d")}

    <text x="${W / 2}" y="782" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="31" fill="#d4ddd9">Drop A or B in the comments below</text>
    <rect x="84" y="838" rx="46" ry="46" width="${W - 168}" height="96" fill="${C.honey}"/>
    <text x="${W / 2}" y="898" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="${C.ink}">Comment EUROPE for both guides</text>

    <text x="${W / 2}" y="1008" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" letter-spacing="1.2" fill="${C.honey}">wandercheap.com/calculator</text>

    ${brandMark(72, H - 54, true)}
    ${progressDots(4, 5, true)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="#a8b8b3">5 / 5</text>
  </svg>`;
  await sharp(Buffer.from(slide5Svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(path.join(destDir, "05-vs-cta.jpg"));

  console.log(`✓ ${folderName} -> 5-slide VS Duel carousel in social-out/${folderName}/`);
}

const args = process.argv.slice(2);
const isVs = args[0] === "--vs";
const isReceipt = args.includes("--receipt");
const useAll = args.includes("--all");

if (isVs) {
  const slugA = args[1] || "albania-budget-guide";
  const slugB = args[2] || "athens-greek-islands-budget-guide";
  await generateVsPack(slugA, slugB);
} else if (isReceipt) {
  const slugs = args.filter((a) => a !== "--receipt");
  const list = slugs.length > 0 ? slugs : ["albania-budget-guide", "istanbul-budget-guide"];
  for (const slug of list) {
    await generateReceiptPack(slug);
  }
} else {
  const targetSlugs = useAll
    ? readdirSync(guidesDir)
        .filter((f) => f.endsWith(".md"))
        .map((f) => f.replace(/\.md$/, ""))
    : args.length > 0
    ? args
    : DEFAULT_SLUGS;

  let generated = 0;
  for (const slug of targetSlugs) {
    const mdPath = path.join(guidesDir, `${slug}.md`);
    if (!existsSync(mdPath)) {
      console.warn(`Skipping missing guide: ${slug}`);
      continue;
    }
    const fm = parseFrontmatter(readFileSync(mdPath, "utf8"));
    if (!fm.budgetTiers || fm.budgetTiers.length === 0) {
      if (!useAll) console.warn(`Skipping ${slug} (no budgetTiers)`);
      continue;
    }
    const heroPath = path.join(root, "public", (fm.heroImage || "").replace(/^\//, ""));
    if (!existsSync(heroPath)) {
      console.warn(`Skipping ${slug} (missing heroImage: ${heroPath})`);
      continue;
    }

    const destDir = path.join(outRoot, slug);
    mkdirSync(destDir, { recursive: true });

    await renderCover(fm, heroPath, path.join(destDir, "01-cover.jpg"));
    await renderTiers(fm, path.join(destDir, "02-tiers.jpg"));
    await renderFacts(fm, path.join(destDir, "03-facts.jpg"));
    await renderCta(fm, heroPath, path.join(destDir, "04-cta.jpg"));
    await renderGuessCard(fm, heroPath, path.join(destDir, "guess-budget.jpg"), slug);

    generated += 1;
    console.log(`✓ ${slug} -> 5 upgraded WanderCheap-themed images in social-out/${slug}/`);
  }

  console.log(`Done. Generated ${generated} social packs (${generated * 5} images) in social-out/`);
}
