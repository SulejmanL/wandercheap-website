/**
 * Builds the static base layer of an illustrated city map from real OpenStreetMap data,
 * plus small circular photo thumbnails for the interactive pins.
 *
 * Usage:  node scripts/build-city-map.mjs budapest
 *         npm run city-map -- budapest
 *
 * Output:
 *   public/map-base/<slug>.svg                 (land, parks, water, roads, bridges, tram line)
 *   public/images/maps/<slug>/pin/<id>.webp    (96x96 pin thumbnails from the 560x380 card photos)
 *
 * Geometry is projected with a simple equirectangular fit (lon span x cos(lat)); keep the numbers
 * below in sync with `geo` in src/data/cityMaps.ts.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const CITIES = {
  budapest: {
    fetchBbox: "47.466,18.994,47.538,19.112", // south,west,north,east (padded)
    geo: { lon0: 19.0, lonSpan: 0.105, latTop: 47.532, latSpan: 0.06, width: 900, height: 760 },
    crop: { x: 215, y: 100, w: 580, h: 580 },
    tramRef: "2",
  },
};

const slug = process.argv[2] ?? "budapest";
const city = CITIES[slug];
if (!city) {
  console.error(`Unknown city "${slug}". Known: ${Object.keys(CITIES).join(", ")}`);
  process.exit(1);
}

const { geo, crop } = city;
const project = (lat, lon) => [((lon - geo.lon0) / geo.lonSpan) * geo.width, ((geo.latTop - lat) / geo.latSpan) * geo.height];
const BOX = { x0: crop.x - 24, y0: crop.y - 24, x1: crop.x + crop.w + 24, y1: crop.y + crop.h + 24 };
const inBox = ([x, y]) => x >= BOX.x0 && x <= BOX.x1 && y >= BOX.y0 && y <= BOX.y1;

/* ---------- OSM download (cached in the OS temp dir) ---------- */
const cacheDir = path.join(os.tmpdir(), "wandercheap-osm", slug);
fs.mkdirSync(cacheDir, { recursive: true });
const B = city.fetchBbox;
const queries = {
  water: `[out:json][timeout:120];(relation["waterway"="riverbank"](${B});way["waterway"="riverbank"](${B});relation["natural"="water"](${B});way["natural"="water"](${B}););out geom;`,
  parks: `[out:json][timeout:120];(way["leisure"="park"](${B});relation["leisure"="park"](${B});way["landuse"="forest"](${B});relation["landuse"="forest"](${B});way["natural"="wood"](${B});relation["natural"="wood"](${B});way["leisure"="garden"](${B}););out geom;`,
  roadsMajor: `[out:json][timeout:120];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"](${B}););out geom;`,
  roadsMinor: `[out:json][timeout:180];(way["highway"~"^(residential|unclassified|living_street|pedestrian)$"](${B}););out geom;`,
  tram: `[out:json][timeout:60];(relation["route"="tram"]["ref"="${city.tramRef}"](${B}););out geom;`,
};
const endpoints = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];

async function ensureData(name) {
  const file = path.join(cacheDir, `${name}.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8")).elements;
  for (const ep of endpoints) {
    try {
      const res = await fetch(ep, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "WanderCheapEditorial/1.0 (https://wandercheap.com)" },
        body: "data=" + encodeURIComponent(queries[name]),
      });
      if (!res.ok) continue;
      const text = await res.text();
      JSON.parse(text);
      fs.writeFileSync(file, text);
      console.log(`fetched ${name} (${(text.length / 1024).toFixed(0)} KB)`);
      return JSON.parse(text).elements;
    } catch {
      /* try next endpoint */
    }
  }
  throw new Error(`Could not download OSM layer "${name}"`);
}

/* ---------- geometry helpers ---------- */
const fmt = (n) => {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};

function simplify(points, eps) {
  if (points.length < 3) return points;
  const keep = new Array(points.length).fill(false);
  keep[0] = keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = 0;
    let idx = -1;
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i];
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
      const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (maxD > eps && idx > -1) {
      keep[idx] = true;
      stack.push([a, idx], [idx, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

const key = (p) => `${p.lat},${p.lon}`;
function stitch(ways) {
  const rings = [];
  const remaining = ways.filter((w) => w.length > 1).map((w) => w.slice());
  while (remaining.length) {
    let cur = remaining.shift();
    let guard = 0;
    while (key(cur[0]) !== key(cur[cur.length - 1]) && guard++ < 5000) {
      const end = key(cur[cur.length - 1]);
      let found = -1;
      let rev = false;
      for (let i = 0; i < remaining.length; i++) {
        const w = remaining[i];
        if (key(w[0]) === end) {
          found = i;
          break;
        }
        if (key(w[w.length - 1]) === end) {
          found = i;
          rev = true;
          break;
        }
      }
      if (found < 0) break;
      let w = remaining.splice(found, 1)[0];
      if (rev) w = w.slice().reverse();
      cur = cur.concat(w.slice(1));
    }
    if (cur.length > 3 && key(cur[0]) === key(cur[cur.length - 1])) rings.push(cur);
  }
  return rings;
}

function ringsOf(el) {
  if (el.type === "way" && el.geometry) {
    const g = el.geometry;
    return g.length > 3 && key(g[0]) === key(g[g.length - 1]) ? { outer: [g], inner: [] } : { outer: [], inner: [] };
  }
  if (el.type === "relation") {
    const outer = [];
    const inner = [];
    for (const m of el.members ?? []) {
      if (m.type !== "way" || !m.geometry) continue;
      (m.role === "inner" ? inner : outer).push(m.geometry);
    }
    return { outer: stitch(outer), inner: stitch(inner) };
  }
  return { outer: [], inner: [] };
}

const toProj = (ring) => ring.map((p) => project(p.lat, p.lon));
const area = (pts) => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a / 2);
};
const touchesBox = (pts) => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return !(maxX < BOX.x0 || minX > BOX.x1 || maxY < BOX.y0 || minY > BOX.y1);
};

function polygonsToPath(elements, { eps, minArea }) {
  const parts = [];
  for (const el of elements) {
    const { outer, inner } = ringsOf(el);
    for (const r of [...outer, ...inner]) {
      const pts = toProj(r);
      if (!touchesBox(pts) || area(pts) < minArea) continue;
      const s = simplify(pts, eps);
      if (s.length < 3) continue;
      parts.push("M" + s.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L") + "Z");
    }
  }
  return parts.join("");
}

function linesToPath(geoms, { eps, minLen = 0 }) {
  const parts = [];
  for (const g of geoms) {
    const pts = g.map((p) => project(p.lat, p.lon));
    let run = [];
    const flush = () => {
      if (run.length > 1) {
        let len = 0;
        for (let i = 1; i < run.length; i++) len += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]);
        if (len >= minLen) parts.push("M" + simplify(run, eps).map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L"));
      }
      run = [];
    };
    for (let i = 0; i < pts.length; i++) {
      if (inBox(pts[i])) {
        if (run.length === 0 && i > 0) run.push(pts[i - 1]);
        run.push(pts[i]);
      } else if (run.length) {
        run.push(pts[i]);
        flush();
      }
    }
    flush();
  }
  return parts.join("");
}

/* ---------- build layers ---------- */
const water = await ensureData("water");
const parks = await ensureData("parks");
const roadsMajor = await ensureData("roadsMajor");
const roadsMinor = await ensureData("roadsMinor");
const tram = await ensureData("tram");

const waterPath = polygonsToPath(water, { eps: 0.7, minArea: 40 });
const parksPath = polygonsToPath(parks, { eps: 0.8, minArea: 320 });

const roads = (pred) => roadsMajor.filter((e) => e.geometry && e.tags?.tunnel !== "yes" && pred(e.tags ?? {})).map((e) => e.geometry);
const primary = linesToPath(roads((t) => /^(motorway|trunk|primary)$/.test(t.highway)), { eps: 0.9 });
const secondary = linesToPath(roads((t) => t.highway === "secondary"), { eps: 0.9 });
const tertiary = linesToPath(roads((t) => t.highway === "tertiary"), { eps: 0.9 });
const minor = linesToPath(
  roadsMinor.filter((e) => e.geometry && e.tags?.tunnel !== "yes").map((e) => e.geometry),
  { eps: 1.1, minLen: 26 },
);

// Only bridges that actually cross water (Danube bridges), not road overpasses
const waterByEl = water
  .map((el) => {
    const { outer, inner } = ringsOf(el);
    return [...outer, ...inner].map(toProj);
  })
  .filter((r) => r.length);
const inWater = ([x, y]) =>
  waterByEl.some((rings) => {
    let c = 0;
    for (const ring of rings) {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) c++;
    }
    return c % 2 === 1;
  });
const sample = (g) => {
  const pts = g.map((p) => project(p.lat, p.lon));
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
    for (let s = 0; s <= steps; s++) out.push([x1 + ((x2 - x1) * s) / steps, y1 + ((y2 - y1) * s) / steps]);
  }
  return out;
};
const bridges = linesToPath(
  roadsMajor
    .filter((e) => e.geometry && e.tags?.bridge === "yes" && /^(motorway|trunk|primary|secondary|tertiary)$/.test(e.tags.highway ?? "") && sample(e.geometry).filter(inWater).length >= 3)
    .map((e) => e.geometry),
  { eps: 0.4 },
);

const tramGeoms = [];
for (const rel of tram) for (const m of rel.members ?? []) if (m.type === "way" && m.geometry && !m.role) tramGeoms.push(m.geometry);
const tramPath = linesToPath(tramGeoms, { eps: 0.7 });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${crop.x} ${crop.y} ${crop.w} ${crop.h}" width="${crop.w}" height="${crop.h}">
<rect x="${crop.x}" y="${crop.y}" width="${crop.w}" height="${crop.h}" fill="#f0e9dc"/>
<path d="${parksPath}" fill="#d9e5cf" fill-rule="evenodd"/>
<path d="${waterPath}" fill="#c4d9dc" stroke="#b2cbcf" stroke-width=".8" fill-rule="evenodd"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="${minor}" stroke="#fff" stroke-width="1" opacity=".55"/>
<path d="${tertiary}" stroke="#fff" stroke-width="1.8" opacity=".85"/>
<path d="${secondary}" stroke="#e6dcc9" stroke-width="4"/>
<path d="${secondary}" stroke="#fff" stroke-width="2.7"/>
<path d="${primary}" stroke="#dfd2ba" stroke-width="5.4"/>
<path d="${primary}" stroke="#fffaf0" stroke-width="3.8"/>
<path d="${bridges}" stroke="#d3c4a4" stroke-width="6" stroke-linecap="butt"/>
<path d="${bridges}" stroke="#fff" stroke-width="4.4" stroke-linecap="butt"/>
<path d="${tramPath}" stroke="#c4893b" stroke-width="1.7" stroke-dasharray="5 3"/>
</g>
</svg>
`;

const outSvg = path.resolve("public/map-base", `${slug}.svg`);
fs.mkdirSync(path.dirname(outSvg), { recursive: true });
fs.writeFileSync(outSvg, svg);
console.log(`wrote ${path.relative(process.cwd(), outSvg)} (${(svg.length / 1024).toFixed(1)} KB)`);

/* ---------- pin thumbnails ---------- */
const photoDir = path.resolve("public/images/maps", slug);
const pinDir = path.join(photoDir, "pin");
if (fs.existsSync(photoDir)) {
  fs.mkdirSync(pinDir, { recursive: true });
  for (const f of fs.readdirSync(photoDir)) {
    if (!f.endsWith(".webp")) continue;
    const buf = await sharp(path.join(photoDir, f))
      .resize(96, 96, { fit: "cover", position: "attention" })
      .webp({ quality: 64, effort: 6, smartSubsample: true })
      .toBuffer();
    fs.writeFileSync(path.join(pinDir, f), buf);
    console.log(`pin/${f} ${(buf.length / 1024).toFixed(1)} KiB`);
  }
}
