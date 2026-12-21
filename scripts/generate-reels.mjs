// Generates 1080x1920 (9:16) H.264 MP4 Reels from English guide frontmatter and real photos in public/images/.
// Uses sharp for crisp transparent text overlays + FFmpeg for smooth Ken Burns zoompan & MP4 encoding.
// Run: node scripts/generate-reels.mjs [--all | slug1 slug2 ...]
import { readFileSync, readdirSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const guidesDir = path.join(root, "src/content/guides");
const outDir = path.join(root, "social-out/reels");
const tmpDir = path.join(outDir, ".tmp");

const W = 1080;
const H = 1920;
const FPS = 30;

const DEFAULT_SLUGS = [
  "budapest-budget-guide",
  "istanbul-budget-guide",
  "albania-budget-guide",
  "athens-greek-islands-budget-guide",
  "tbilisi-georgia-budget-guide",
];

function findFfmpeg() {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return "ffmpeg";
  } catch {}

  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const linkExe = path.join(localAppData, "Microsoft/WinGet/Links/ffmpeg.exe");
    if (existsSync(linkExe)) return linkExe;

    const wingetDir = path.join(localAppData, "Microsoft/WinGet/Packages");
    if (existsSync(wingetDir)) {
      const pkgs = readdirSync(wingetDir).filter((d) => d.startsWith("Gyan.FFmpeg"));
      for (const pkg of pkgs) {
        const sub = path.join(wingetDir, pkg);
        for (const entry of readdirSync(sub)) {
          const candidate = path.join(sub, entry, "bin/ffmpeg.exe");
          if (existsSync(candidate)) return candidate;
        }
      }
    }
  }
  throw new Error("FFmpeg not found. Install it with: winget install Gyan.FFmpeg");
}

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

async function prepBg(heroPath, outPath) {
  // 1.15x resolution for smooth Ken Burns zoompan without upscaling artifacts
  await sharp(heroPath)
    .resize(Math.round(W * 1.15), Math.round(H * 1.15), { fit: "cover", position: "centre" })
    .jpeg({ quality: 92 })
    .toFile(outPath);
}

async function svgToPng(svg, outPath) {
  await sharp(Buffer.from(svg)).png().toFile(outPath);
}

function encodeReel(ffmpeg, scenes, outMp4) {
  const inputs = [];
  const filters = [];

  scenes.forEach((s, idx) => {
    inputs.push("-loop", "1", "-t", String(s.duration), "-i", s.bg);
    inputs.push("-loop", "1", "-t", String(s.duration), "-i", s.overlay);
    const bgIdx = idx * 2;
    const ovIdx = idx * 2 + 1;
    const frames = Math.round(s.duration * FPS);
    filters.push(
      `[${bgIdx}:v]zoompan=z='min(zoom+0.0012,1.12)':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${FPS},setsar=1[bg${idx}]`,
      `[${ovIdx}:v]format=rgba[ov${idx}]`,
      `[bg${idx}][ov${idx}]overlay=0:0:shortest=1[v${idx}]`
    );
  });

  const concatInputs = scenes.map((_, i) => `[v${i}]`).join("");
  filters.push(`${concatInputs}concat=n=${scenes.length}:v=1:a=0,format=yuv420p[outv]`);

  execFileSync(
    ffmpeg,
    [
      "-y",
      ...inputs,
      "-filter_complex",
      filters.join(";"),
      "-map",
      "[outv]",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "20",
      "-movflags",
      "+faststart",
      outMp4,
    ],
    { stdio: "pipe" }
  );
}

async function buildDestinationReel(ffmpeg, slug, fm, heroPath) {
  const work = path.join(tmpDir, slug);
  mkdirSync(work, { recursive: true });
  const bgPath = path.join(work, "bg.jpg");
  await prepBg(heroPath, bgPath);

  const city = shortRegionCity(fm.region);
  const badge = fm.budgetBadge || `€${fm.dailyBudgetNum || 40} / DAY`;
  const tiers = fm.budgetTiers.slice(0, 2);
  const qf = fm.quickFacts || {};

  // Scene 1: Hook (2.8s)
  const hookLines = wrap(`How much does 1 day in ${city} REALLY cost?`, 22, 3);
  const ov1 = path.join(work, "ov1.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1F2A28" stop-opacity="0.72"/>
          <stop offset="50%" stop-color="#1F2A28" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#1F2A28" stop-opacity="0.78"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#g1)"/>
      <rect x="80" y="340" rx="34" ry="34" width="280" height="68" fill="#C4623F"/>
      <text x="220" y="385" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#FFFFFF">${esc(badge)}</text>
      ${svgLines(hookLines, 80, 500, 88, `font-family="Georgia, 'Times New Roman', serif" font-size="70" font-weight="700" fill="#FFFFFF"`)}
      <text x="80" y="1540" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#F6EFE3">2027 REAL EURO MATH</text>
    </svg>`,
    ov1
  );

  // Scene 2: Tiers (3.2s)
  const ov2 = path.join(work, "ov2.png");
  let tierCards = "";
  tiers.forEach((t, i) => {
    const y = 520 + i * 360;
    const stay = wrap(`Stay: ${t.stay || ""}`, 40, 2);
    const food = wrap(`Food: ${t.food || ""}`, 40, 2);
    tierCards += `
      <rect x="76" y="${y}" rx="30" ry="30" width="${W - 152}" height="310" fill="#F6EFE3" fill-opacity="0.95"/>
      <text x="120" y="${y + 72}" font-family="Georgia, 'Times New Roman', serif" font-size="44" font-weight="700" fill="#1F2A28">${esc(t.label)}</text>
      <rect x="${W - 310}" y="${y + 28}" rx="26" ry="26" width="194" height="58" fill="${i === 0 ? "#3E6B5C" : "#C4623F"}"/>
      <text x="${W - 213}" y="${y + 68}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#FFFFFF">€${esc(t.total)}/day</text>
      ${svgLines(stay, 120, y + 142, 40, `font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#1F2A28"`)}
      ${svgLines(food, 120, y + 232, 40, `font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#4A4A44"`)}
    `;
  });
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="#1F2A28" fill-opacity="0.45"/>
      <text x="80" y="420" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#FFFFFF">${esc(city)} Daily Breakdown</text>
      ${tierCards}
    </svg>`,
    ov2
  );

  // Scene 3: Fast Facts (2.6s)
  const ov3 = path.join(work, "ov3.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="#1F2A28" fill-opacity="0.48"/>
      <rect x="76" y="480" rx="32" ry="32" width="${W - 152}" height="740" fill="#F6EFE3" fill-opacity="0.95"/>
      <text x="124" y="575" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#C4623F">QUICK CHEAT SHEET</text>
      <text x="124" y="655" font-family="Georgia, 'Times New Roman', serif" font-size="54" font-weight="700" fill="#1F2A28">${esc(city)} Facts</text>
      <text x="124" y="765" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#3E6B5C">BEST TIME TO GO</text>
      <text x="124" y="815" font-family="Georgia, 'Times New Roman', serif" font-size="38" fill="#1F2A28">${esc(qf.bestTime || "Spring & Autumn")}</text>
      <text x="124" y="915" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#3E6B5C">COFFEE PRICE</text>
      <text x="124" y="965" font-family="Georgia, 'Times New Roman', serif" font-size="38" fill="#1F2A28">${esc(qf.coffeePrice || "€2.00")}</text>
      <text x="124" y="1065" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#3E6B5C">CURRENCY</text>
      <text x="124" y="1115" font-family="Georgia, 'Times New Roman', serif" font-size="38" fill="#1F2A28">${esc(qf.currency || "EUR")}</text>
    </svg>`,
    ov3
  );

  // Scene 4: CTA (2.2s)
  const ov4 = path.join(work, "ov4.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="#1F2A28" fill-opacity="0.78"/>
      <rect x="76" y="600" rx="34" ry="34" width="${W - 152}" height="560" fill="#2A3835" stroke="#3E6B5C" stroke-width="4"/>
      <text x="${W / 2}" y="720" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="#FFFFFF">Want the full ${esc(city)} guide?</text>
      <text x="${W / 2}" y="795" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#E6E1D6">+ free Trip Budget Calculator</text>
      <rect x="130" y="880" rx="48" ry="48" width="${W - 260}" height="104" fill="#C4623F"/>
      <text x="${W / 2}" y="944" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="700" fill="#FFFFFF">Comment BUDGET below</text>
      <text x="${W / 2}" y="1065" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#A9B7B2">wandercheap.com/calculator</text>
    </svg>`,
    ov4
  );

  const outMp4 = path.join(outDir, `${slug}.mp4`);
  encodeReel(
    ffmpeg,
    [
      { bg: bgPath, overlay: ov1, duration: 2.8 },
      { bg: bgPath, overlay: ov2, duration: 3.2 },
      { bg: bgPath, overlay: ov3, duration: 2.6 },
      { bg: bgPath, overlay: ov4, duration: 2.2 },
    ],
    outMp4
  );
  return outMp4;
}

async function buildTop3Reel(ffmpeg) {
  const picks = [
    { slug: "tbilisi-georgia-budget-guide", label: "1. Tbilisi, Georgia", price: "€32 / day", note: "€18 private room + €2.50 khachapuri" },
    { slug: "istanbul-budget-guide", label: "2. Istanbul (Kadıköy)", price: "€36 / day", note: "€20 guesthouse + €1 Bosphorus ferries" },
    { slug: "budapest-budget-guide", label: "3. Budapest, Hungary", price: "€44 / day", note: "€13 thermal baths + €7.50 lunch" },
  ];

  const work = path.join(tmpDir, "top3");
  mkdirSync(work, { recursive: true });
  const scenes = [];

  for (let i = 0; i < picks.length; i++) {
    const p = picks[i];
    const mdPath = path.join(guidesDir, `${p.slug}.md`);
    if (!existsSync(mdPath)) continue;
    const fm = parseFrontmatter(readFileSync(mdPath, "utf8"));
    const heroPath = path.join(root, "public", (fm.heroImage || "").replace(/^\//, ""));
    const bgPath = path.join(work, `bg${i}.jpg`);
    await prepBg(heroPath, bgPath);

    if (i === 0) {
      const ovHook = path.join(work, "ov-hook.png");
      await svgToPng(
        `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
          <rect width="${W}" height="${H}" fill="#1F2A28" fill-opacity="0.45"/>
          <rect x="80" y="520" rx="28" ry="28" width="380" height="62" fill="#C4623F"/>
          <text x="270" y="562" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#FFFFFF">2027 REAL EURO MATH</text>
          <text x="80" y="690" font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="700" fill="#FFFFFF">3 European cities</text>
          <text x="80" y="780" font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="700" fill="#FFFFFF">STILL under €45/day</text>
        </svg>`,
        ovHook
      );
      scenes.push({ bg: bgPath, overlay: ovHook, duration: 2.4 });
    }

    const ovCity = path.join(work, `ov-city-${i}.png`);
    await svgToPng(
      `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1F2A28" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#1F2A28" stop-opacity="0.72"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#gc)"/>
        <rect x="80" y="560" rx="32" ry="32" width="${W - 160}" height="340" fill="#F6EFE3" fill-opacity="0.95"/>
        <text x="128" y="660" font-family="Georgia, 'Times New Roman', serif" font-size="54" font-weight="700" fill="#1F2A28">${esc(p.label)}</text>
        <rect x="128" y="695" rx="28" ry="28" width="240" height="64" fill="#C4623F"/>
        <text x="248" y="738" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">${esc(p.price)}</text>
        <text x="128" y="832" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#3E6B5C">${esc(p.note)}</text>
      </svg>`,
      ovCity
    );
    scenes.push({ bg: bgPath, overlay: ovCity, duration: 2.7 });
  }

  if (scenes.length > 0) {
    const lastBg = scenes[scenes.length - 1].bg;
    const ovCta = path.join(work, "ov-cta.png");
    await svgToPng(
      `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${W}" height="${H}" fill="#1F2A28" fill-opacity="0.78"/>
        <text x="${W / 2}" y="760" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#FFFFFF">Want all 3 guides +</text>
        <text x="${W / 2}" y="840" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#FFFFFF">free Trip Calculator?</text>
        <rect x="130" y="920" rx="48" ry="48" width="${W - 260}" height="104" fill="#C4623F"/>
        <text x="${W / 2}" y="984" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="700" fill="#FFFFFF">Comment EUROPE below</text>
      </svg>`,
      ovCta
    );
    scenes.push({ bg: lastBg, overlay: ovCta, duration: 2.2 });

    const outMp4 = path.join(outDir, "top-3-under-45-europe.mp4");
    encodeReel(ffmpeg, scenes, outMp4);
    console.log("✓ top-3-under-45-europe.mp4");
  }
}

const ffmpeg = findFfmpeg();
mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const args = process.argv.slice(2);
const useAll = args.includes("--all");
const targetSlugs = useAll
  ? readdirSync(guidesDir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.replace(/\.md$/, ""))
  : args.length > 0
  ? args
  : DEFAULT_SLUGS;

if (!args.length || useAll) {
  await buildTop3Reel(ffmpeg);
}

let count = 0;
for (const slug of targetSlugs) {
  const mdPath = path.join(guidesDir, `${slug}.md`);
  if (!existsSync(mdPath)) continue;
  const fm = parseFrontmatter(readFileSync(mdPath, "utf8"));
  if (!fm.budgetTiers || fm.budgetTiers.length === 0) continue;
  const heroPath = path.join(root, "public", (fm.heroImage || "").replace(/^\//, ""));
  if (!existsSync(heroPath)) continue;

  await buildDestinationReel(ffmpeg, slug, fm, heroPath);
  count += 1;
  console.log(`✓ ${slug}.mp4`);
}

rmSync(tmpDir, { recursive: true, force: true });
console.log(`Done. Generated ${count} destination Reels + roundup in social-out/reels/`);
