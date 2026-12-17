// Generates one 1000x1500 Pinterest pin image per English guide into public/pinterest/<slug>.jpg.
// Uses the guide's hero photo, short SEO title and budget badge from frontmatter. No claims are added.
// Run: npm run pins   (sharp is already installed as an Astro dependency)
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const guidesDir = path.join(root, "src/content/guides");
const outDir = path.join(root, "public/pinterest");
mkdirSync(outDir, { recursive: true });

const W = 1000;
const H = 1500;
const PHOTO_H = 960;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function field(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, "m"));
  return m ? m[1] : "";
}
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

let count = 0;
for (const file of readdirSync(guidesDir).filter((f) => f.endsWith(".md")).sort()) {
  const slug = file.replace(/\.md$/, "");
  const fm = readFileSync(path.join(guidesDir, file), "utf8").split(/\r?\n---\r?\n/)[0];
  const title = field(fm, "seoTitle") || field(fm, "title");
  const badge = field(fm, "budgetBadge");
  const hero = path.join(root, "public", field(fm, "heroImage"));

  const lines = wrap(title, 22, 4);
  const titleSvg = lines
    .map((l, i) => `<text x="70" y="${PHOTO_H + 150 + i * 84}" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" fill="#1F2A28">${esc(l)}</text>`)
    .join("");
  const badgeW = 40 + badge.length * 22;
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <rect y="${PHOTO_H}" width="${W}" height="${H - PHOTO_H}" fill="#F6EFE3"/>
    <rect x="70" y="${PHOTO_H - 34}" rx="34" ry="34" width="${badgeW}" height="68" fill="#C4623F"/>
    <text x="${70 + badgeW / 2}" y="${PHOTO_H + 11}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#FFFFFF">${esc(badge)}</text>
    ${titleSvg}
    <text x="70" y="${H - 60}" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#3E6B5C">wandercheap.com</text>
    <text x="${W - 70}" y="${H - 60}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#6B6B63">Estimated budget guide</text>
  </svg>`;

  const photo = await sharp(hero).resize(W, PHOTO_H, { fit: "cover", position: "centre" }).toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: "#F6EFE3" } })
    .composite([{ input: photo, top: 0, left: 0 }, { input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(outDir, `${slug}.jpg`));
  count++;
}
console.log(`Generated ${count} pins in public/pinterest/`);
