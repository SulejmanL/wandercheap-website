// Generates 1080x1350 (4:5) Instagram & Facebook carousel slides + "Guess the Budget" engagement cards
// from English guide frontmatter and real photos in public/images/.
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

const DEFAULT_SLUGS = [
  "budapest-budget-guide",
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

async function renderCover(fm, heroPath, outPath) {
  const PHOTO_H = 820;
  const titleLines = wrap(fm.seoTitle || fm.title, 24, 3);
  const badge = fm.budgetBadge || `€${fm.dailyBudgetNum || 40} / DAY`;
  const badgeW = Math.max(210, 48 + badge.length * 22);

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1F2A28" stop-opacity="0"/>
        <stop offset="100%" stop-color="#1F2A28" stop-opacity="0.45"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="${PHOTO_H}" fill="none"/>
    <rect x="0" y="${PHOTO_H - 180}" width="${W}" height="180" fill="url(#fade)"/>
    <rect x="0" y="${PHOTO_H}" width="${W}" height="${H - PHOTO_H}" fill="#F6EFE3"/>
    <rect x="72" y="${PHOTO_H - 36}" rx="36" ry="36" width="${badgeW}" height="72" fill="#C4623F"/>
    <text x="${72 + badgeW / 2}" y="${PHOTO_H + 11}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#FFFFFF">${esc(badge)}</text>
    <text x="${W - 72}" y="${PHOTO_H + 74}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#3E6B5C">${esc(fm.region || "Travel Guide")}</text>
    ${svgLines(titleLines, 72, PHOTO_H + 145, 76, `font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" fill="#1F2A28"`)}
    <line x1="72" y1="${H - 110}" x2="${W - 72}" y2="${H - 110}" stroke="#D8CEBE" stroke-width="2"/>
    <text x="72" y="${H - 54}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#3E6B5C">wandercheap.com</text>
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#C4623F">SWIPE FOR REAL MATH →</text>
  </svg>`;

  const photo = await sharp(heroPath).resize(W, PHOTO_H, { fit: "cover", position: "centre" }).toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: "#F6EFE3" } })
    .composite([
      { input: photo, top: 0, left: 0 },
      { input: Buffer.from(svg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(outPath);
}

async function renderTiers(fm, outPath) {
  const city = shortRegionCity(fm.region);
  const tiers = fm.budgetTiers.slice(0, 3);
  const cardColors = ["#FFFFFF", "#FFFFFF", "#FFFFFF"];
  const accentColors = ["#3E6B5C", "#C4623F", "#1F2A28"];

  let cardsSvg = "";
  tiers.forEach((tier, idx) => {
    const y = 260 + idx * 315;
    const stayLines = wrap(`Stay: ${tier.stay || ""}`, 52, 2);
    const foodLines = wrap(`Food: ${tier.food || ""}`, 52, 2);
    cardsSvg += `
      <rect x="64" y="${y}" rx="28" ry="28" width="${W - 128}" height="280" fill="${cardColors[idx]}" stroke="#E2D9C8" stroke-width="2"/>
      <rect x="64" y="${y}" rx="28" ry="28" width="16" height="280" fill="${accentColors[idx]}"/>
      <text x="108" y="${y + 62}" font-family="Georgia, 'Times New Roman', serif" font-size="40" font-weight="700" fill="#1F2A28">${esc(tier.label)}</text>
      <rect x="${W - 270}" y="${y + 24}" rx="24" ry="24" width="174" height="54" fill="${accentColors[idx]}"/>
      <text x="${W - 183}" y="${y + 61}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">€${esc(tier.total)} / day</text>
      ${svgLines(stayLines, 108, y + 122, 36, `font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#37413F"`)}
      ${svgLines(foodLines, 108, y + 206, 36, `font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#6B6B63"`)}
    `;
  });

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${W}" height="${H}" fill="#F6EFE3"/>
    <text x="72" y="105" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#C4623F">REAL DAILY BREAKDOWN</text>
    <text x="72" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#1F2A28">${esc(city)}: 3 Budget Styles</text>
    ${cardsSvg}
    <text x="72" y="${H - 54}" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#3E6B5C">wandercheap.com</text>
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#6B6B63">Slide 2 / 4</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 90, mozjpeg: true }).toFile(outPath);
}

async function renderFacts(fm, outPath) {
  const city = shortRegionCity(fm.region);
  const qf = fm.quickFacts || {};
  const rows = [
    ["Best Time to Go", qf.bestTime || "Spring & Autumn"],
    ["Daily Sweet Spot", qf.sweetSpot || fm.budgetBadge || "€40 / day"],
    ["Local Currency", qf.currency || "EUR"],
    ["Coffee Price", qf.coffeePrice || "€2.00"],
  ];

  let rowsSvg = "";
  rows.forEach(([label, val], idx) => {
    const y = 260 + idx * 165;
    rowsSvg += `
      <rect x="64" y="${y}" rx="22" ry="22" width="${W - 128}" height="138" fill="#FFFFFF" stroke="#E2D9C8" stroke-width="2"/>
      <text x="100" y="${y + 54}" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#3E6B5C">${esc(label.toUpperCase())}</text>
      <text x="100" y="${y + 104}" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="700" fill="#1F2A28">${esc(val)}</text>
    `;
  });

  const jokeLines = wrap(fm.quickJoke || fm.subtitle || "", 50, 4);
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${W}" height="${H}" fill="#F6EFE3"/>
    <text x="72" y="105" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#C4623F">QUICK CHEAT SHEET</text>
    <text x="72" y="182" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#1F2A28">${esc(city)} Fast Facts</text>
    ${rowsSvg}
    <rect x="64" y="940" rx="26" ry="26" width="${W - 128}" height="280" fill="#3E6B5C"/>
    <text x="104" y="1002" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#F6EFE3">LOCAL REALITY CHECK</text>
    ${svgLines(jokeLines, 104, 1062, 42, `font-family="Georgia, 'Times New Roman', serif" font-size="30" fill="#FFFFFF"`)}
    <text x="72" y="${H - 54}" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#3E6B5C">wandercheap.com</text>
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#6B6B63">Slide 3 / 4</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 90, mozjpeg: true }).toFile(outPath);
}

async function renderCta(fm, heroPath, outPath) {
  const city = shortRegionCity(fm.region);
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${W}" height="${H}" fill="#1F2A28"/>
    <rect x="72" y="540" rx="32" ry="32" width="${W - 144}" height="620" fill="#2A3835" stroke="#3E6B5C" stroke-width="3"/>
    <text x="120" y="630" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#C4623F">FREE TRIP CALCULATOR + GUIDE</text>
    <text x="120" y="720" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#FFFFFF">Planning ${esc(city)}?</text>
    <text x="120" y="805" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#E6E1D6">Get the full neighborhood map, airport</text>
    <text x="120" y="850" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#E6E1D6">transit math &amp; custom flight calculator.</text>
    <rect x="120" y="920" rx="44" ry="44" width="${W - 240}" height="96" fill="#C4623F"/>
    <text x="${W / 2}" y="980" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">Comment BUDGET for the link</text>
    <text x="${W / 2}" y="1090" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#A9B7B2">Save this post for your next trip</text>
    <text x="72" y="${H - 54}" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#F6EFE3">wandercheap.com/calculator</text>
    <text x="${W - 72}" y="${H - 54}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#A9B7B2">Slide 4 / 4</text>
  </svg>`;

  const thumb = await sharp(heroPath).resize(W - 144, 400, { fit: "cover", position: "centre" }).toBuffer();
  await sharp(Buffer.from(svg))
    .composite([{ input: thumb, top: 84, left: 72 }])
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(outPath);
}

async function renderGuessCard(fm, heroPath, outPath, slug) {
  const PHOTO_H = 760;
  const city = shortRegionCity(fm.region);
  const real = Number(fm.dailyBudgetNum) || 40;
  const low = Math.max(18, Math.round(real * 0.65));
  const high = Math.round(real * 1.48);
  const slot = slug.length % 3;
  const options =
    slot === 0 ? [real, Math.round(real * 1.35), high] : slot === 1 ? [low, real, high] : [low, Math.max(low + 6, Math.round(real * 0.8)), real];

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="${PHOTO_H}" width="${W}" height="${H - PHOTO_H}" fill="#F6EFE3"/>
    <rect x="72" y="64" rx="28" ry="28" width="420" height="62" fill="#1F2A28" fill-opacity="0.88"/>
    <text x="282" y="105" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#FFFFFF">GUESS THE DAILY BUDGET</text>
    <text x="72" y="${PHOTO_H + 92}" font-family="Georgia, 'Times New Roman', serif" font-size="52" font-weight="700" fill="#1F2A28">1 day in ${esc(city)} costs...</text>
    <text x="72" y="${PHOTO_H + 144}" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#6B6B63">(Private room share + local meals + transit)</text>
    <rect x="72" y="${PHOTO_H + 190}" rx="24" ry="24" width="286" height="120" fill="#FFFFFF" stroke="#D8CEBE" stroke-width="2"/>
    <text x="215" y="${PHOTO_H + 264}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="700" fill="#1F2A28">A) €${options[0]}</text>
    <rect x="397" y="${PHOTO_H + 190}" rx="24" ry="24" width="286" height="120" fill="#FFFFFF" stroke="#D8CEBE" stroke-width="2"/>
    <text x="540" y="${PHOTO_H + 264}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="700" fill="#1F2A28">B) €${options[1]}</text>
    <rect x="722" y="${PHOTO_H + 190}" rx="24" ry="24" width="286" height="120" fill="#FFFFFF" stroke="#D8CEBE" stroke-width="2"/>
    <text x="865" y="${PHOTO_H + 264}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="700" fill="#1F2A28">C) €${options[2]}</text>
    <rect x="72" y="${PHOTO_H + 345}" rx="36" ry="36" width="${W - 144}" height="82" fill="#C4623F"/>
    <text x="${W / 2}" y="${PHOTO_H + 398}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">Drop A, B, or C in the comments</text>
    <text x="72" y="${H - 44}" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#3E6B5C">wandercheap.com</text>
    <text x="${W - 72}" y="${H - 44}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#6B6B63">Answer in 24h</text>
  </svg>`;

  const photo = await sharp(heroPath).resize(W, PHOTO_H, { fit: "cover", position: "centre" }).toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: "#F6EFE3" } })
    .composite([
      { input: photo, top: 0, left: 0 },
      { input: Buffer.from(svg), top: 0, left: 0 },
    ])
    .jpeg({ quality: 90, mozjpeg: true })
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
  console.log(`✓ ${slug} -> 5 images in social-out/${slug}/`);
}

console.log(`Done. Generated ${generated} social packs (${generated * 5} images) in social-out/`);
