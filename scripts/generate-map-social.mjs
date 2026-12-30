// Generates Pinterest pins (1000x1500) and Instagram/Facebook cards (1080x1350) for the interactive city maps.
// The visuals are the REAL product: the OSM base map plus the circular real-photo stamps at their true positions.
// Run: node scripts/generate-map-social.mjs
// Output:
//   public/pinterest/maps/<slug>.jpg      (Pinterest 2:3, one per city)
//   social-out/maps/<slug>.jpg            (IG/FB 4:5 city card)
//   social-out/maps/00-cover.jpg, 99-cta.jpg (carousel cover + CTA)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("package.json"));
const sharp = require("sharp");
const esbuild = require("esbuild");

const built = await esbuild.build({
  entryPoints: [path.resolve("src/data/cityMaps.ts")],
  bundle: true,
  format: "esm",
  write: false,
  platform: "node",
});
const { CITY_MAPS, projectLandmark } = await import(
  "data:text/javascript;base64," + Buffer.from(built.outputFiles[0].text).toString("base64")
);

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
};

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrap(text, maxChars, maxLines) {
  const words = String(text).trim().split(/\s+/);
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

const lines = (arr, x, y0, lh, attrs, anchor = "start") =>
  arr.map((l, i) => `<text x="${x}" y="${y0 + i * lh}" text-anchor="${anchor}" ${attrs}>${esc(l)}</text>`).join("");

/** SVG fragment (size S x S) with the base map and photo stamps. `idp` makes clipPath ids unique. */
async function mapLayer(map, S, idp, minR = 14) {
  const vb = map.viewBox;
  const k = S / vb.w;
  const baseBuf = await sharp(path.resolve("public" + map.baseMap), { density: 220 }).resize(S, S).png().toBuffer();
  const r = Math.max(19 * k, minR);
  const ring = r + 5 * k;
  let defs = "";
  let body = `<image href="data:image/png;base64,${baseBuf.toString("base64")}" x="0" y="0" width="${S}" height="${S}"/>`;
  const pts = map.landmarks
    .map((lm) => ({ lm, ...projectLandmark(map, lm) }))
    .sort((a, b) => a.y - b.y);
  const leaders = [];
  const stamps = [];
  for (let i = 0; i < pts.length; i++) {
    const { lm, x, y, ax, ay } = pts[i];
    const cx = (x - vb.x) * k;
    const cy = (y - vb.y) * k;
    if (lm.dx || lm.dy) {
      const tx = (ax - vb.x) * k;
      const ty = (ay - vb.y) * k;
      leaders.push(
        `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${C.ink}" stroke-opacity=".55" stroke-width="${(1.5 * k).toFixed(1)}"/>` +
          `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(3.8 * k).toFixed(1)}" fill="${C.ink}" stroke="#fff" stroke-width="${(1.5 * k).toFixed(1)}"/>`,
      );
    }
    const thumb = path.resolve("public", lm.image.replace(/^\//, "").replace(/([^/]+)\.webp$/, "pin/$1.webp"));
    const png = await sharp(thumb).resize(96, 96).png().toBuffer();
    const id = `${idp}-${i}`;
    defs += `<clipPath id="${id}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/></clipPath>`;
    const col = lm.isFree ? C.teal : C.terra;
    const bx = cx + r * 0.8;
    const by = cy - r * 0.8;
    stamps.push(
      `<circle cx="${cx.toFixed(1)}" cy="${(cy + 2.5 * k).toFixed(1)}" r="${ring.toFixed(1)}" fill="#1b2428" opacity=".18"/>` +
        `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${ring.toFixed(1)}" fill="#fff"/>` +
        `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${ring.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${Math.max(2, 2.4 * k).toFixed(1)}"/>` +
        `<image href="data:image/png;base64,${png.toString("base64")}" x="${(cx - r).toFixed(1)}" y="${(cy - r).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>` +
        `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${(r * 0.46).toFixed(1)}" fill="${col}" stroke="#fff" stroke-width="${Math.max(1.5, 2 * k).toFixed(1)}"/>` +
        `<text x="${bx.toFixed(1)}" y="${(by + r * 0.16).toFixed(1)}" text-anchor="middle" font-family="Consolas, 'Courier New', monospace" font-size="${(r * 0.44).toFixed(1)}" font-weight="700" fill="#fff">${lm.num}</text>`,
    );
  }
  return { defs: `<defs>${defs}</defs>`, body: body + leaders.join("") + stamps.join("") };
}

const brand = (x, y, color = C.tealDeep, size = 34) =>
  `<text x="${x}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" font-weight="700" fill="${color}">wandercheap.com</text>`;

const roundedClip = (id, x, y, s, rx) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${rx}"/></clipPath>`;

function stats(map) {
  const free = map.landmarks.filter((l) => l.isFree).length;
  return { total: map.landmarks.length, free, paid: map.landmarks.length - free };
}

async function pinterestCard(map) {
  const W = 1000;
  const H = 1500;
  const S = 920;
  const ml = await mapLayer(map, S, "p");
  const st = stats(map);
  const title = wrap(map.posterTitle.en, 20, 2);
  const sub = wrap(map.posterSubtitle.en.replace(/ \u00b7 /g, ": "), 46, 2);
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  ${ml.defs}
  <defs>${roundedClip("pm", 40, 150, S, 40)}</defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <text x="40" y="96" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="3" fill="${C.terra}">ILLUSTRATED POCKET MAP  \u00b7  2027</text>
  <g clip-path="url(#pm)"><g transform="translate(40 150)">${ml.body}</g></g>
  <rect x="40" y="150" width="${S}" height="${S}" rx="40" fill="none" stroke="${C.sand300}" stroke-width="3"/>
  ${lines(title, 40, 1180, 78, `font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="700" fill="${C.ink}"`)}
  <rect x="40" y="${1180 + (title.length - 1) * 78 + 30}" rx="28" width="${230 + 20}" height="56" fill="${C.teal}"/>
  <text x="${40 + 125}" y="${1180 + (title.length - 1) * 78 + 68}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" fill="#fff">${st.total} stops \u00b7 ${st.free} free</text>
  ${lines(sub, 40, 1180 + (title.length - 1) * 78 + 150, 40, `font-family="Arial, Helvetica, sans-serif" font-size="30" fill="${C.muted}"`)}
  ${brand(40, 1450)}
  <text x="${W - 40}" y="1450" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="${C.muted}">Real photos \u00b7 2027 prices</text>
</svg>`;
  const out = path.resolve("public/pinterest/maps", `${map.slug}.jpg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  return out;
}

async function socialCard(map) {
  const W = 1080;
  const H = 1350;
  const S = 960;
  const ml = await mapLayer(map, S, "s");
  const st = stats(map);
  const chips = [`${st.total} stops`, `${st.free} free (\u20ac0)`, map.dailyBudgetBadge.en.replace(/ CITY| ISLAND| BAY/g, "")];
  let cx = 60;
  const chipSvg = chips
    .map((t, i) => {
      const w = 40 + t.length * 15.5;
      const fill = i === 1 ? C.teal : i === 0 ? C.ink : C.terra;
      const s = `<rect x="${cx}" y="1196" rx="29" width="${w.toFixed(0)}" height="58" fill="${fill}"/><text x="${(cx + w / 2).toFixed(0)}" y="1234" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="700" fill="#fff">${esc(t)}</text>`;
      cx += w + 16;
      return s;
    })
    .join("");
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  ${ml.defs}
  <defs>${roundedClip("sm", 60, 196, S, 44)}</defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <text x="60" y="78" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" letter-spacing="3" fill="${C.terra}">ILLUSTRATED POCKET MAP  \u00b7  2027</text>
  <text x="60" y="158" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" fill="${C.ink}">${esc(map.posterTitle.en)}</text>
  <g clip-path="url(#sm)"><g transform="translate(60 196)">${ml.body}</g></g>
  <rect x="60" y="196" width="${S}" height="${S}" rx="44" fill="none" stroke="${C.sand300}" stroke-width="3"/>
  ${chipSvg}
  ${brand(60, 1310)}
  <text x="${W - 60}" y="1310" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">Tap-through map on our site</text>
</svg>`;
  const out = path.resolve("social-out/maps", `${map.slug}.jpg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 90, mozjpeg: true }).toFile(out);
  return out;
}

async function coverCard() {
  const W = 1080;
  const H = 1350;
  const S = 480;
  const picks = ["prague", "istanbul", "athens", "budapest"].map((s) => CITY_MAPS.find((m) => m.slug === s));
  let defs = "";
  let body = "";
  const pos = [[50, 290], [550, 290], [50, 790], [550, 790]];
  for (let i = 0; i < picks.length; i++) {
    const m = picks[i];
    const ml = await mapLayer(m, S, `c${i}`, 13);
    const [x, y] = pos[i];
    defs += ml.defs + roundedClip(`cm${i}`, x, y, S, 30);
    const label = m.city.en;
    const lw = 40 + label.length * 15;
    body += `<g clip-path="url(#cm${i})"><g transform="translate(${x} ${y})">${ml.body}</g></g>
    <rect x="${x}" y="${y}" width="${S}" height="${S}" rx="30" fill="none" stroke="${C.sand300}" stroke-width="3"/>
    <rect x="${x + 16}" y="${y + S - 62}" rx="22" width="${lw}" height="44" fill="${C.ink}"/>
    <text x="${x + 16 + lw / 2}" y="${y + S - 32}" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="700" fill="#fff">${esc(label)}</text>`;
  }
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>${defs.replace(/<\/?defs>/g, "")}</defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <text x="50" y="82" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" letter-spacing="3" fill="${C.terra}">NEW  \u00b7  ILLUSTRATED POCKET MAPS</text>
  <text x="50" y="170" font-family="Georgia, 'Times New Roman', serif" font-size="74" font-weight="700" fill="${C.ink}">${CITY_MAPS.length} interactive city maps.</text>
  <text x="50" y="248" font-family="Georgia, 'Times New Roman', serif" font-size="46" font-style="italic" fill="${C.tealDeep}">Real prices. Zero tourist taxis.</text>
  ${body}
  ${brand(50, 1318)}
  <text x="${W - 50}" y="1318" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="${C.muted}">Swipe  \u2192</text>
</svg>`;
  const out = path.resolve("social-out/maps/00-cover.jpg");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 90, mozjpeg: true }).toFile(out);
}

async function ctaCard() {
  const W = 1080;
  const H = 1350;
  const half = Math.ceil(CITY_MAPS.length / 2);
  const col = (arr, x) =>
    arr.map((m, i) => `<text x="${x}" y="${470 + i * 74}" font-family="Georgia, serif" font-size="40" font-weight="700" fill="#fff"><tspan fill="${C.honey}">\u2713 </tspan>${esc(m.city.en)}</text>`).join("");
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="${C.tealDeep}"/>
  <text x="72" y="130" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" letter-spacing="3" fill="${C.honey}">ALL ${CITY_MAPS.length} MAPS ARE LIVE</text>
  <text x="72" y="230" font-family="Georgia, 'Times New Roman', serif" font-size="78" font-weight="700" fill="#fff">Tap any photo stamp.</text>
  <text x="72" y="320" font-family="Georgia, 'Times New Roman', serif" font-size="46" font-style="italic" fill="#cfe0d9">Price, free hours and Google Maps pin.</text>
  <line x1="72" y1="380" x2="${W - 72}" y2="380" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="14 10"/>
  ${col(CITY_MAPS.slice(0, half), 72)}
  ${col(CITY_MAPS.slice(half), 560)}
  <rect x="72" y="1000" rx="48" width="${W - 144}" height="96" fill="${C.honey}"/>
  <text x="${W / 2}" y="1062" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="700" fill="${C.ink}">wandercheap.com/maps</text>
  <text x="${W / 2}" y="1170" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#fff">Save this post. Comment MAPS for the link.</text>
  <text x="72" y="1300" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#fff">wandercheap.com</text>
</svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 90, mozjpeg: true }).toFile(path.resolve("social-out/maps/99-cta.jpg"));
}

for (const m of CITY_MAPS) {
  await pinterestCard(m);
  await socialCard(m);
  console.log("ok", m.slug);
}
await coverCard();
await ctaCard();
console.log("done");
