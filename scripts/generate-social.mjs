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

async function renderTiers(fm, outPath) {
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
    ${progressDots(1, 4, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">2 / 4</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(outPath);
}

async function renderFacts(fm, outPath) {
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
    ${progressDots(2, 4, false)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.muted}">3 / 4</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(outPath);
}

async function renderCta(fm, heroPath, outPath) {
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
    <text x="${W / 2}" y="926" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="33" font-weight="700" fill="${C.ink}">Comment BUDGET for the link</text>

    <text x="${W / 2}" y="1028" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#a8b8b3">Save this post for your next trip</text>
    <text x="${W / 2}" y="1072" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="1.2" fill="${C.honey}">wandercheap.com/calculator</text>

    ${brandMark(72, H - 54, true)}
    ${progressDots(3, 4, true)}
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="#a8b8b3">4 / 4</text>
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
  const city = shortRegionCity(fm.region);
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

const args = process.argv.slice(2);
const useAll = args.includes("--all");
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
