// Generates 1080x1920 (9:16) H.264 MP4 Reels from English guide frontmatter and real photos in public/images/.
// Uses sharp for crisp transparent text overlays + FFmpeg for smooth Ken Burns zoompan & MP4 encoding.
// Run: node scripts/generate-reels.mjs [--all | slug1 slug2 ...]
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const guidesDir = path.join(root, "src/content/guides");
const musicDir = path.join(root, "social-assets/music");
const outDir = path.join(root, "social-out/reels");
const tmpDir = path.join(outDir, ".tmp");

const W = 1080;
const H = 1920;
const FPS = 30;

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
  terraSoft: "#f8f0e2",
  honey: "#c4893b",
  white: "#ffffff",
};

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

function generateCozyTravelWav(outWavPath, durationSec = 16) {
  const sr = 44100;
  const totalSamples = Math.ceil(sr * durationSec);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const bpm = 82;
  const beatSec = 60 / bpm;
  const barSec = beatSec * 4;

  // Warm maj9 / m9 travel-journal chord progression (Fmaj9 -> Em7 -> Dm9 -> Cmaj9)
  const chords = [
    { bass: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0], top: 523.25 },
    { bass: 82.41, notes: [164.81, 196.0, 246.94, 293.66, 392.0], top: 493.88 },
    { bass: 73.42, notes: [146.83, 174.61, 220.0, 261.63, 329.63], top: 440.0 },
    { bass: 65.41, notes: [130.81, 164.81, 196.0, 246.94, 293.66], top: 392.0 },
  ];

  // Add a warm Rhodes-like note
  function addRhodes(startSec, lenSec, freq, amp, pan = 0) {
    const i0 = Math.max(0, Math.floor(startSec * sr));
    const i1 = Math.min(totalSamples, Math.floor((startSec + lenSec) * sr));
    const attack = 0.035;
    const gL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
    const gR = amp * Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / sr;
      const env =
        t < attack
          ? 0.5 * (1 - Math.cos((Math.PI * t) / attack))
          : Math.exp(-(t - attack) * 0.95);
      // Slight chorus detune between L and R
      const sigL =
        Math.sin(2 * Math.PI * freq * t) +
        0.18 * Math.exp(-t * 4.5) * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.04 * Math.exp(-t * 10) * Math.sin(2 * Math.PI * freq * 3 * t);
      const sigR =
        Math.sin(2 * Math.PI * (freq * 1.0015) * t) +
        0.18 * Math.exp(-t * 4.5) * Math.sin(2 * Math.PI * (freq * 2.001) * t) +
        0.04 * Math.exp(-t * 10) * Math.sin(2 * Math.PI * freq * 3 * t);
      left[i] += sigL * env * gL;
      right[i] += sigR * env * gR;
    }
  }

  // Soft muted lo-fi kick
  function addKick(startSec, amp = 0.22) {
    const len = 0.14;
    const i0 = Math.max(0, Math.floor(startSec * sr));
    const i1 = Math.min(totalSamples, Math.floor((startSec + len) * sr));
    let phase = 0;
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / sr;
      const f = 46 + 75 * Math.exp(-t * 34);
      phase += (2 * Math.PI * f) / sr;
      const env = Math.sin(Math.min(1, t / 0.008) * (Math.PI / 2)) * Math.exp(-t * 20);
      const s = Math.sin(phase) * env * amp;
      left[i] += s;
      right[i] += s;
    }
  }

  // Gentle brushed shaker
  let seed = 1337;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1073741823) / 1073741823;
  }
  function addShaker(startSec, amp = 0.028, decay = 42) {
    const len = 0.07;
    const i0 = Math.max(0, Math.floor(startSec * sr));
    const i1 = Math.min(totalSamples, Math.floor((startSec + len) * sr));
    let prev = 0;
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / sr;
      const n = rand();
      const hp = n - prev * 0.72;
      prev = n;
      const env = Math.sin(Math.min(1, t / 0.006) * (Math.PI / 2)) * Math.exp(-t * decay);
      left[i] += hp * env * amp * 0.92;
      right[i] += hp * env * amp * 1.08;
    }
  }

  const numBars = Math.ceil(durationSec / barSec) + 1;
  for (let b = 0; b < numBars; b++) {
    const barStart = b * barSec;
    const ch = chords[b % chords.length];

    // Warm sub-bass on beat 1 and gentle pickup on beat 3.5
    addRhodes(barStart, beatSec * 2.4, ch.bass, 0.16, 0);
    addRhodes(barStart + beatSec * 2.5, beatSec * 1.4, ch.bass, 0.11, 0);

    // Rolled chord strum on beat 1
    ch.notes.forEach((f, idx) => {
      const pan = (idx - 2) * 0.18;
      addRhodes(barStart + idx * 0.024, barSec * 0.96, f, 0.085, pan);
    });

    // Gentle melodic bell note on beat 2.5 & beat 3.5
    addRhodes(barStart + beatSec * 1.5, beatSec * 1.3, ch.top, 0.052, 0.25);
    addRhodes(barStart + beatSec * 3.0, beatSec * 1.1, ch.notes[3] * 2, 0.038, -0.25);

    // Chill lo-fi groove
    addKick(barStart, 0.21);
    addKick(barStart + beatSec * 1.55, 0.14);
    addKick(barStart + beatSec * 2.0, 0.18);

    for (let eighth = 0; eighth < 8; eighth++) {
      const swing = eighth % 2 === 1 ? 0.035 * beatSec : 0;
      const accent = eighth === 2 || eighth === 6 ? 0.042 : 0.019;
      addShaker(barStart + eighth * (beatSec / 2) + swing, accent, eighth === 2 || eighth === 6 ? 30 : 52);
    }
  }

  // Write 16-bit stereo WAV
  const dataBytes = totalSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const sL = Math.max(-0.95, Math.min(0.95, Math.tanh(left[i])));
    const sR = Math.max(-0.95, Math.min(0.95, Math.tanh(right[i])));
    buf.writeInt16LE(Math.round(sL * 32767), offset);
    buf.writeInt16LE(Math.round(sR * 32767), offset + 2);
    offset += 4;
  }
  writeFileSync(outWavPath, buf);
  return outWavPath;
}

function resolveAudioTrack(seedKey, totalDuration) {
  if (existsSync(musicDir)) {
    const tracks = readdirSync(musicDir)
      .filter((f) => /\.(mp3|wav|m4a|ogg)$/i.test(f))
      .sort();
    if (tracks.length > 0) {
      const key = String(seedKey || "").toLowerCase();
      const pickByPrefix = (prefix) => tracks.find((f) => f.toLowerCase().startsWith(prefix));
      let chosen = null;
      if (key.startsWith("vs-")) {
        chosen = pickByPrefix("01-vs-duel");
      } else if (/(albania|athens|greece|malta|madeira|palermo|sicily|portugal|andalusia)/.test(key)) {
        chosen = pickByPrefix("02-mediterranean");
      } else if (/(istanbul|tbilisi|georgia|balkan|thessaloniki|plovdiv)/.test(key)) {
        chosen = pickByPrefix("03-bazaar");
      } else if (/(top-3|budapest|prague|europe|flight|nomad|stays|eat)/.test(key)) {
        chosen = pickByPrefix("04-city-break");
      }
      if (!chosen) {
        const idx = key.length % tracks.length;
        chosen = tracks[idx];
      }
      return { path: path.join(musicDir, chosen), name: chosen, custom: true };
    }
  }
  const synthWav = path.join(tmpDir, "cozy-travel-lofi.wav");
  generateCozyTravelWav(synthWav, totalDuration + 2);
  return { path: synthWav, name: "cozy-travel-lofi.wav", custom: false };
}

function encodeReel(ffmpeg, scenes, outMp4, seedKey = "reel", audioStartSec = 0) {
  const inputs = [];
  const filters = [];
  const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0);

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

  const audio = resolveAudioTrack(seedKey, totalDuration);
  const audioIdx = scenes.length * 2;
  if (audio.custom && audioStartSec > 0) {
    inputs.push("-ss", String(audioStartSec), "-t", String(totalDuration), "-i", audio.path);
  } else {
    inputs.push("-stream_loop", "-1", "-t", String(totalDuration), "-i", audio.path);
  }

  const concatInputs = scenes.map((_, i) => `[v${i}]`).join("");
  filters.push(
    `${concatInputs}concat=n=${scenes.length}:v=1:a=0,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p[outv]`
  );

  const fadeOutStart = Math.max(0, totalDuration - 1.2).toFixed(2);
  const audioFilter = audio.custom
    ? `[${audioIdx}:a]afade=t=in:st=0:d=0.5,afade=t=out:st=${fadeOutStart}:d=1.2,volume=0.75[outa]`
    : `[${audioIdx}:a]lowpass=f=3400,aecho=0.8:0.86:48:0.16,afade=t=in:st=0:d=0.5,afade=t=out:st=${fadeOutStart}:d=1.2,volume=0.85[outa]`;
  filters.push(audioFilter);

  execFileSync(
    ffmpeg,
    [
      "-y",
      ...inputs,
      "-filter_complex",
      filters.join(";"),
      "-map",
      "[outv]",
      "-map",
      "[outa]",
      "-c:v",
      "libx264",
      "-profile:v",
      "main",
      "-level:v",
      "4.0",
      "-pix_fmt",
      "yuv420p",
      "-color_range",
      "tv",
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-g",
      "60",
      "-sc_threshold",
      "0",
      "-preset",
      "fast",
      "-crf",
      "21",
      "-c:a",
      "aac",
      "-ar",
      "48000",
      "-ac",
      "2",
      "-b:a",
      "128k",
      "-shortest",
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
    outMp4,
    slug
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
          <rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity="0.46"/>
          <rect x="80" y="510" rx="28" ry="28" width="380" height="60" fill="${C.terra}"/>
          <text x="270" y="550" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" letter-spacing="1.4" fill="${C.white}">2027 REAL EURO MATH</text>
          <text x="80" y="680" font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="700" fill="${C.paper}">3 European cities</text>
          <text x="80" y="772" font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="700" fill="${C.paper}">STILL under €45/day</text>
          <text x="80" y="850" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="${C.honey}">wandercheap.com</text>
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
            <stop offset="0%" stop-color="${C.ink}" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="${C.ink}" stop-opacity="0.68"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#gc)"/>
        <rect x="76" y="548" rx="34" ry="34" width="${W - 144}" height="360" fill="${C.ink}" fill-opacity="0.16"/>
        <rect x="72" y="540" rx="34" ry="34" width="${W - 144}" height="360" fill="${C.paper}" stroke="${C.sand200}" stroke-width="3"/>
        <text x="120" y="638" font-family="Georgia, 'Times New Roman', serif" font-size="52" font-weight="700" fill="${C.ink}">${esc(p.label)}</text>
        <rect x="120" y="672" rx="28" ry="28" width="240" height="60" fill="${C.terra}"/>
        <text x="240" y="713" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="${C.white}">${esc(p.price)}</text>
        <line x1="120" y1="768" x2="${W - 120}" y2="768" stroke="${C.sand300}" stroke-width="2" stroke-dasharray="7,7"/>
        <text x="120" y="828" font-family="Arial, Helvetica, sans-serif" font-size="31" font-weight="700" fill="${C.tealDeep}">${esc(p.note)}</text>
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
        <rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity="0.82"/>
        <rect x="76" y="630" rx="36" ry="36" width="${W - 152}" height="520" fill="#233035" stroke="${C.teal}" stroke-width="3"/>
        <text x="${W / 2}" y="745" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.paper}">Want all 3 guides +</text>
        <text x="${W / 2}" y="822" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.paper}">free Trip Calculator?</text>
        <rect x="130" y="895" rx="48" ry="48" width="${W - 260}" height="100" fill="${C.honey}"/>
        <text x="${W / 2}" y="958" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="${C.ink}">Comment EUROPE below</text>
        <text x="${W / 2}" y="1070" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="1" fill="${C.honey}">wandercheap.com/calculator</text>
      </svg>`,
      ovCta
    );
    scenes.push({ bg: lastBg, overlay: ovCta, duration: 2.2 });

    const outMp4 = path.join(outDir, "top-3-under-45-europe.mp4");
    encodeReel(ffmpeg, scenes, outMp4, "top-3-under-45-europe");
    console.log("✓ top-3-under-45-europe.mp4");
  }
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

function extractEuroAmount(str = "") {
  const m = String(str).match(/€\s*([0-9]+(?:\.[0-9]+)?)/);
  return m ? `€${m[1]}` : "Low";
}

async function buildVsReel(ffmpeg, slugA, slugB, audioStartSec = 0) {
  const mdA = path.join(guidesDir, `${slugA}.md`);
  const mdB = path.join(guidesDir, `${slugB}.md`);
  if (!existsSync(mdA) || !existsSync(mdB)) {
    throw new Error(`Missing guide(s) for VS reel: ${slugA}, ${slugB}`);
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
  const cozyA = fmA.budgetTiers[1] || fmA.budgetTiers[0] || {};
  const cozyB = fmB.budgetTiers[1] || fmB.budgetTiers[0] || {};

  const pairKey = `vs-${cityA.toLowerCase()}-vs-${cityB.toLowerCase()}`;
  const work = path.join(tmpDir, pairKey);
  mkdirSync(work, { recursive: true });

  const bgA = path.join(work, "bgA.jpg");
  const bgB = path.join(work, "bgB.jpg");
  const bgSplit = path.join(work, "bgSplit.jpg");
  await prepBg(heroA, bgA);
  await prepBg(heroB, bgB);

  // Split background (top half A, bottom half B) for Scene 1 & Scene 4
  const sw = Math.round(W * 1.15);
  const sh = Math.round(H * 1.15);
  const halfH = Math.floor(sh / 2);
  const topBuf = await sharp(heroA).resize(sw, halfH, { fit: "cover", position: "centre" }).toBuffer();
  const botBuf = await sharp(heroB).resize(sw, sh - halfH, { fit: "cover", position: "centre" }).toBuffer();
  await sharp({
    create: { width: sw, height: sh, channels: 3, background: { r: 27, g: 36, b: 40 } },
  })
    .composite([
      { input: topBuf, top: 0, left: 0 },
      { input: botBuf, top: halfH, left: 0 },
    ])
    .jpeg({ quality: 92 })
    .toFile(bgSplit);

  // Scene 1: Hook (2.4s) — all content strictly in y: 280-1420 safe zone
  const ov1 = path.join(work, "ov1.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity="0.54"/>
      <rect x="76" y="470" rx="34" ry="34" width="${W - 152}" height="520" fill="${C.paper}" fill-opacity="0.96" stroke="${C.sand200}" stroke-width="3"/>
      <rect x="124" y="518" rx="22" ry="22" width="440" height="48" fill="${C.terraSoft}"/>
      <text x="344" y="550" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="1.8" fill="${C.terra}">SAME €100, TWO COUNTRIES</text>
      <text x="124" y="662" font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="700" fill="${C.ink}">${esc(cityA)} vs. ${esc(cityB)}</text>
      <text x="124" y="734" font-family="Arial, Helvetica, sans-serif" font-size="33" fill="${C.muted}">Where does €100 stretch further</text>
      <text x="124" y="778" font-family="Arial, Helvetica, sans-serif" font-size="33" fill="${C.muted}">in 2027? Real daily math.</text>
      <line x1="124" y1="836" x2="${W - 124}" y2="836" stroke="${C.sand300}" stroke-width="2" stroke-dasharray="7,7"/>
      <text x="124" y="902" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="${C.tealDeep}">A) ${esc(cityA)}   vs   B) ${esc(cityB)}</text>
      <text x="${W - 124}" y="902" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="${C.terra}">wandercheap.com</text>
    </svg>`,
    ov1
  );

  // Scene 2: City A Card (2.8s)
  const ov2 = path.join(work, "ov2.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity="0.46"/>
      <rect x="76" y="480" rx="34" ry="34" width="${W - 152}" height="600" fill="${C.paper}" fill-opacity="0.96" stroke="${C.sand200}" stroke-width="3"/>
      <rect x="120" y="528" rx="20" ry="20" width="230" height="48" fill="${C.tealDeep}"/>
      <text x="235" y="560" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.white}">OPTION A</text>
      <rect x="${W - 350}" y="522" rx="28" ry="28" width="230" height="60" fill="${C.terra}"/>
      <text x="${W - 235}" y="562" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="${C.white}">€${dailyA} / day</text>

      <text x="120" y="668" font-family="Georgia, 'Times New Roman', serif" font-size="66" font-weight="700" fill="${C.ink}">${esc(cityA)}</text>
      <line x1="120" y1="708" x2="${W - 120}" y2="708" stroke="${C.sand300}" stroke-width="2" stroke-dasharray="7,7"/>

      <text x="120" y="776" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="${C.ink}">Stay: ${esc(extractEuroAmount(cozyA.stay))} / night (private share)</text>
      <text x="120" y="838" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="${C.muted}">Food: ${esc(extractEuroAmount(cozyA.food))} / day · Coffee: ${esc(fmA.quickFacts?.coffeePrice || "€1.20")}</text>
      <text x="120" y="900" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="${C.muted}">Transit: ${esc(extractEuroAmount(cozyA.transport))} / day</text>

      <rect x="120" y="948" rx="22" ry="22" width="${W - 240}" height="84" fill="${C.tealSoft}"/>
      <text x="${W / 2}" y="1002" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="36" font-weight="700" fill="${C.tealDeep}">€100 lasts ~${daysA} days here</text>
    </svg>`,
    ov2
  );

  // Scene 3: City B Card (2.8s)
  const ov3 = path.join(work, "ov3.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity="0.46"/>
      <rect x="76" y="480" rx="34" ry="34" width="${W - 152}" height="600" fill="${C.paper}" fill-opacity="0.96" stroke="${C.sand200}" stroke-width="3"/>
      <rect x="120" y="528" rx="20" ry="20" width="230" height="48" fill="${C.terra}"/>
      <text x="235" y="560" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" fill="${C.white}">OPTION B</text>
      <rect x="${W - 350}" y="522" rx="28" ry="28" width="230" height="60" fill="${C.ink}"/>
      <text x="${W - 235}" y="562" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="${C.white}">€${dailyB} / day</text>

      <text x="120" y="668" font-family="Georgia, 'Times New Roman', serif" font-size="66" font-weight="700" fill="${C.ink}">${esc(cityB)}</text>
      <line x1="120" y1="708" x2="${W - 120}" y2="708" stroke="${C.sand300}" stroke-width="2" stroke-dasharray="7,7"/>

      <text x="120" y="776" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="${C.ink}">Stay: ${esc(extractEuroAmount(cozyB.stay))} / night (private share)</text>
      <text x="120" y="838" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="${C.muted}">Food: ${esc(extractEuroAmount(cozyB.food))} / day · Coffee: ${esc(fmB.quickFacts?.coffeePrice || "€2.00")}</text>
      <text x="120" y="900" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="${C.muted}">Transit: ${esc(extractEuroAmount(cozyB.transport))} / day (slow ferries)</text>

      <rect x="120" y="948" rx="22" ry="22" width="${W - 240}" height="84" fill="${C.terraSoft}"/>
      <text x="${W / 2}" y="1002" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="36" font-weight="700" fill="${C.terra}">€100 lasts ~${daysB} days here</text>
    </svg>`,
    ov3
  );

  // Scene 4: Head-to-Head Scorecard (2.8s)
  const ov4 = path.join(work, "ov4.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity="0.62"/>
      <rect x="76" y="450" rx="34" ry="34" width="${W - 152}" height="680" fill="${C.paper}" fill-opacity="0.97" stroke="${C.sand200}" stroke-width="3"/>
      <text x="124" y="534" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" letter-spacing="1.8" fill="${C.terra}">2027 SCORECARD</text>
      <text x="124" y="610" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700" fill="${C.ink}">${esc(cityA)} vs. ${esc(cityB)}</text>
      <line x1="124" y1="648" x2="${W - 124}" y2="648" stroke="${C.sand300}" stroke-width="2" stroke-dasharray="7,7"/>

      <rect x="124" y="684" rx="22" ry="22" width="${W - 248}" height="116" fill="${C.tealSoft}"/>
      <text x="156" y="732" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${C.tealDeep}">CHEAPER DAILY COST</text>
      <text x="156" y="778" font-family="Georgia, 'Times New Roman', serif" font-size="36" font-weight="700" fill="${C.ink}">${esc(cityA)} (€${dailyA} vs €${dailyB}/day)</text>

      <rect x="124" y="824" rx="22" ry="22" width="${W - 248}" height="116" fill="${C.terraSoft}"/>
      <text x="156" y="872" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${C.terra}">EASIER ISLAND HOPPING</text>
      <text x="156" y="918" font-family="Georgia, 'Times New Roman', serif" font-size="36" font-weight="700" fill="${C.ink}">${esc(cityB)} (€11–€39 deck ferries)</text>

      <rect x="124" y="964" rx="22" ry="22" width="${W - 248}" height="116" fill="${C.cream}"/>
      <text x="156" y="1012" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${C.muted}">BEST SEASON FOR BOTH</text>
      <text x="156" y="1058" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="700" fill="${C.ink}">May, June, Sept &amp; early Oct</text>
    </svg>`,
    ov4
  );

  // Scene 5: Comment Debate CTA (2.4s)
  const ov5 = path.join(work, "ov5.png");
  await svgToPng(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity="0.82"/>
      <rect x="76" y="500" rx="36" ry="36" width="${W - 152}" height="620" fill="#233035" stroke="${C.teal}" stroke-width="3"/>
      <text x="${W / 2}" y="608" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" letter-spacing="2" fill="${C.honey}">SETTLE THE DEBATE</text>
      <text x="${W / 2}" y="700" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="${C.paper}">Team ${esc(cityA)} or</text>
      <text x="${W / 2}" y="772" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="${C.paper}">Team ${esc(cityB)}?</text>
      <text x="${W / 2}" y="846" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#d4ddd9">Drop A or B in the comments</text>
      <rect x="130" y="902" rx="48" ry="48" width="${W - 260}" height="96" fill="${C.honey}"/>
      <text x="${W / 2}" y="962" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="33" font-weight="700" fill="${C.ink}">Comment EUROPE for both guides</text>
      <text x="${W / 2}" y="1068" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="1" fill="${C.honey}">wandercheap.com/calculator</text>
    </svg>`,
    ov5
  );

  const outMp4 = path.join(outDir, `${pairKey}.mp4`);
  encodeReel(
    ffmpeg,
    [
      { bg: bgSplit, overlay: ov1, duration: 2.4 },
      { bg: bgA, overlay: ov2, duration: 2.8 },
      { bg: bgB, overlay: ov3, duration: 2.8 },
      { bg: bgSplit, overlay: ov4, duration: 2.8 },
      { bg: bgSplit, overlay: ov5, duration: 2.4 },
    ],
    outMp4,
    pairKey,
    audioStartSec
  );
  console.log(`✓ ${pairKey}.mp4 (audio start: ${audioStartSec}s)`);
  return outMp4;
}

const ffmpeg = findFfmpeg();
mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const rawArgs = process.argv.slice(2);
let audioStartSec = 0;
const args = [];
for (let i = 0; i < rawArgs.length; i++) {
  if (rawArgs[i] === "--audio-start" && rawArgs[i + 1]) {
    audioStartSec = Math.max(0, Number(rawArgs[i + 1]) || 0);
    i++;
  } else {
    args.push(rawArgs[i]);
  }
}

const isVs = args[0] === "--vs";
const useAll = args.includes("--all");
const onlyTop3 = args.includes("--top3");

if (isVs) {
  const slugA = args[1] || "albania-budget-guide";
  const slugB = args[2] || "athens-greek-islands-budget-guide";
  await buildVsReel(ffmpeg, slugA, slugB, audioStartSec);
  rmSync(tmpDir, { recursive: true, force: true });
  console.log("Done. Generated VS Duel Reel in social-out/reels/");
} else {
  const targetSlugs = onlyTop3
    ? []
    : useAll
    ? readdirSync(guidesDir)
        .filter((f) => f.endsWith(".md"))
        .map((f) => f.replace(/\.md$/, ""))
    : args.length > 0
    ? args
    : DEFAULT_SLUGS;

  if (!args.length || useAll || onlyTop3) {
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
}
