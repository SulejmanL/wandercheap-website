/**
 * Builds the static base layer of an illustrated city map from real OpenStreetMap data,
 * plus small circular photo thumbnails for the interactive pins.
 *
 * Usage:  node scripts/build-city-map.mjs prague
 *         node scripts/build-city-map.mjs prague istanbul athens palermo plovdiv tbilisi thessaloniki
 *         npm run city-map -- prague
 *
 * Output:
 *   public/map-base/<slug>.svg                 (land, parks, water/sea, roads, bridges, tram line)
 *   public/images/maps/<slug>/pin/<id>.webp    (96x96 pin thumbnails from the 560x380 card photos)
 *
 * Geometry is projected with a simple equirectangular fit (lon span x cos(lat)); keep the numbers
 * below in sync with `geo` in src/data/cityMaps.ts.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

export const CITIES = {
  budapest: {
    fetchBbox: "47.466,18.994,47.538,19.112",
    geo: { lon0: 19.0, lonSpan: 0.105, latTop: 47.532, latSpan: 0.06, width: 900, height: 760 },
    crop: { x: 215, y: 100, w: 580, h: 580 },
    tramRef: "2",
  },
  prague: {
    fetchBbox: "50.052,14.365,50.112,14.462",
    geo: { lon0: 14.372, lonSpan: 0.086, latTop: 50.106, latSpan: 0.055, width: 900, height: 900 },
    crop: { x: 90, y: 95, w: 715, h: 715 },
    tramRef: "22",
  },
  istanbul: {
    fetchBbox: "40.972,28.925,41.052,29.050",
    geo: { lon0: 28.936, lonSpan: 0.102, latTop: 41.042, latSpan: 0.077, width: 900, height: 900 },
    crop: { x: 70, y: 70, w: 760, h: 760 },
    tramRef: "T1",
    coastal: true,
  },
  athens: {
    fetchBbox: "37.955,23.706,37.995,23.756",
    geo: { lon0: 23.712, lonSpan: 0.04, latTop: 37.989, latSpan: 0.0315, width: 900, height: 900 },
    crop: { x: 85, y: 85, w: 730, h: 730 },
  },
  palermo: {
    fetchBbox: "38.098,13.338,38.136,13.388",
    geo: { lon0: 13.344, lonSpan: 0.038, latTop: 38.13, latSpan: 0.03, width: 900, height: 900 },
    crop: { x: 85, y: 85, w: 730, h: 730 },
    coastal: true,
  },
  plovdiv: {
    fetchBbox: "42.131,24.723,42.163,24.768",
    geo: { lon0: 24.729, lonSpan: 0.034, latTop: 42.158, latSpan: 0.0252, width: 900, height: 900 },
    crop: { x: 85, y: 85, w: 730, h: 730 },
  },
  tbilisi: {
    fetchBbox: "41.678,44.774,41.722,44.832",
    geo: { lon0: 44.78, lonSpan: 0.048, latTop: 41.717, latSpan: 0.0358, width: 900, height: 900 },
    crop: { x: 80, y: 100, w: 740, h: 740 },
  },
  thessaloniki: {
    fetchBbox: "40.614,22.920,40.656,22.972",
    geo: { lon0: 22.927, lonSpan: 0.04, latTop: 40.651, latSpan: 0.0304, width: 900, height: 900 },
    crop: { x: 75, y: 115, w: 780, h: 780 },
    coastal: true,
  },
  valletta: {
    fetchBbox: "35.878,14.490,35.914,14.536",
    geo: { lon0: 14.496, lonSpan: 0.036, latTop: 35.908, latSpan: 0.029, width: 900, height: 900 },
    crop: { x: 80, y: 80, w: 740, h: 740 },
    coastal: true,
  },
  funchal: {
    fetchBbox: "32.628,-16.950,32.688,-16.882",
    geo: { lon0: -16.942, lonSpan: 0.056, latTop: 32.683, latSpan: 0.047, width: 900, height: 900 },
    crop: { x: 80, y: 95, w: 810, h: 810 },
    coastal: true,
  },
  kotor: {
    fetchBbox: "42.416,18.748,42.446,18.790",
    geo: { lon0: 18.753, lonSpan: 0.032, latTop: 42.441, latSpan: 0.0236, width: 900, height: 900 },
    crop: { x: 80, y: 80, w: 740, h: 740 },
    coastal: true,
  },
};

const endpoints = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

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

/**
 * Stitches directed `natural=coastline` ways (OSM rule: land on LEFT, water on RIGHT)
 * and closes open chains clockwise around the projected bounding rectangle so sea bays,
 * straits (Bosphorus & Golden Horn), and harbors turn into clean water polygons.
 */
function coastlinesToSeaPolygons(elements, project, rect) {
  const segs = elements
    .filter((e) => e.type === "way" && Array.isArray(e.geometry) && e.geometry.length > 1)
    .map((e) => e.geometry.slice());
  if (!segs.length) return [];

  // Directed stitch: end of A connects strictly to start of B
  const chains = [];
  const pool = segs.slice();
  while (pool.length) {
    let cur = pool.shift();
    let changed = true;
    while (changed) {
      changed = false;
      const tail = key(cur[cur.length - 1]);
      const head = key(cur[0]);
      if (tail === head) break;
      for (let i = 0; i < pool.length; i++) {
        const w = pool[i];
        if (key(w[0]) === tail) {
          cur = cur.concat(w.slice(1));
          pool.splice(i, 1);
          changed = true;
          break;
        }
        if (key(w[w.length - 1]) === head) {
          cur = w.concat(cur.slice(1));
          pool.splice(i, 1);
          changed = true;
          break;
        }
      }
    }
    chains.push(cur);
  }

  const { x0, y0, x1, y1 } = rect;
  const W = x1 - x0;
  const H = y1 - y0;
  const perim = 2 * (W + H);

  // Clip polyline segments to [x0..x1, y0..y1] so endpoints lie cleanly on the rectangle boundary
  const clipPoint = ([x, y]) => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))];
  const inside = ([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

  function segIntersectBorder(p1, p2) {
    let [ax, ay] = p1;
    let [bx, by] = p2;
    let t0 = 0;
    let t1 = 1;
    const dx = bx - ax;
    const dy = by - ay;
    const checks = [
      [-dx, ax - x0],
      [dx, x1 - ax],
      [-dy, ay - y0],
      [dy, y1 - ay],
    ];
    for (const [p, q] of checks) {
      if (p === 0) {
        if (q < 0) return null;
      } else {
        const r = q / p;
        if (p < 0) {
          if (r > t1) return null;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return null;
          if (r < t1) t1 = r;
        }
      }
    }
    return [
      [ax + t0 * dx, ay + t0 * dy],
      [ax + t1 * dx, ay + t1 * dy],
    ];
  }

  const openArcs = [];
  const closedIslands = [];

  for (const ch of chains) {
    const pts = ch.map((p) => project(p.lat, p.lon));
    if (key(ch[0]) === key(ch[ch.length - 1]) && pts.some(inside)) {
      closedIslands.push(pts.map(clipPoint));
      continue;
    }
    let cur = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const clipped = segIntersectBorder(pts[i], pts[i + 1]);
      if (!clipped) {
        if (cur.length > 1) openArcs.push(cur);
        cur = [];
        continue;
      }
      const [c0, c1] = clipped;
      if (!cur.length) cur.push(c0);
      else if (Math.hypot(cur[cur.length - 1][0] - c0[0], cur[cur.length - 1][1] - c0[1]) > 0.5) {
        if (cur.length > 1) openArcs.push(cur);
        cur = [c0];
      }
      cur.push(c1);
    }
    if (cur.length > 1) openArcs.push(cur);
  }

  // Clockwise perimeter parameter t in [0, perim): top (x0->x1), right (y0->y1), bottom (x1->x0), left (y1->y0)
  // Note: in SVG coordinates (+x right, +y down), moving top->right->bottom->left is CLOCKWISE visually,
  // which keeps the interior on the RIGHT of an arc exiting at B and re-entering at A!
  const perimT = ([x, y]) => {
    const dTop = Math.abs(y - y0);
    const dRight = Math.abs(x - x1);
    const dBot = Math.abs(y - y1);
    const dLeft = Math.abs(x - x0);
    const m = Math.min(dTop, dRight, dBot, dLeft);
    if (m === dTop) return Math.max(0, Math.min(W, x - x0));
    if (m === dRight) return W + Math.max(0, Math.min(H, y - y0));
    if (m === dBot) return W + H + Math.max(0, Math.min(W, x1 - x));
    return 2 * W + H + Math.max(0, Math.min(H, y1 - y));
  };

  const corners = [
    { t: W, pt: [x1, y0] },
    { t: W + H, pt: [x1, y1] },
    { t: 2 * W + H, pt: [x0, y1] },
    { t: 0, pt: [x0, y0] },
  ];

  // Snap open arcs whose start & end actually sit near the border
  const onBorder = ([x, y]) =>
    Math.min(Math.abs(y - y0), Math.abs(x - x1), Math.abs(y - y1), Math.abs(x - x0)) < 2.5;

  const validArcs = openArcs
    .filter((a) => a.length > 1 && onBorder(a[0]) && onBorder(a[a.length - 1]))
    .map((pts, idx) => ({
      idx,
      pts,
      tIn: perimT(pts[0]),
      tOut: perimT(pts[pts.length - 1]),
      used: false,
    }));

  const cwDist = (from, to) => {
    const d = (to - from) % perim;
    return d <= 0.001 ? d + perim : d;
  };

  const cornerPointsBetween = (tFrom, tTo) => {
    const span = cwDist(tFrom, tTo);
    const hit = corners
      .map((c) => ({ pt: c.pt, d: cwDist(tFrom, c.t) }))
      .filter((c) => c.d > 0.01 && c.d < span - 0.01)
      .sort((a, b) => a.d - b.d);
    return hit.map((h) => h.pt);
  };

  const seaPolys = [];
  for (const startArc of validArcs) {
    if (startArc.used) continue;
    let ring = [];
    let cur = startArc;
    let guard = 0;
    while (!cur.used && guard++ < 50) {
      cur.used = true;
      ring = ring.concat(cur.pts);
      // Walk clockwise along border from cur.tOut to the nearest arc entry (tIn)
      let best = null;
      let bestD = Infinity;
      for (const cand of validArcs) {
        if (cand.used && cand !== startArc) continue;
        const d = cwDist(cur.tOut, cand.tIn);
        if (d < bestD) {
          bestD = d;
          best = cand;
        }
      }
      if (!best) break;
      ring = ring.concat(cornerPointsBetween(cur.tOut, best.tIn));
      if (best === startArc) break;
      cur = best;
    }
    if (ring.length >= 3) seaPolys.push(ring);
  }

  return [...seaPolys, ...closedIslands];
}

function ringsOf(el) {
  if (el.type === "way" && el.geometry) {
    const g = el.geometry.filter(Boolean);
    return g.length > 3 && key(g[0]) === key(g[g.length - 1]) ? { outer: [g], inner: [] } : { outer: [], inner: [] };
  }
  if (el.type === "relation") {
    const outer = [];
    const inner = [];
    for (const m of el.members ?? []) {
      if (m.type !== "way" || !m.geometry) continue;
      const g = m.geometry.filter(Boolean);
      if (g.length < 2) continue;
      (m.role === "inner" ? inner : outer).push(g);
    }
    return { outer: stitch(outer), inner: stitch(inner) };
  }
  return { outer: [], inner: [] };
}

const area = (pts) => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a / 2);
};

async function buildCity(slug) {
  const city = CITIES[slug];
  if (!city) throw new Error(`Unknown city "${slug}". Known: ${Object.keys(CITIES).join(", ")}`);

  const { geo, crop } = city;
  const project = (lat, lon) => [((lon - geo.lon0) / geo.lonSpan) * geo.width, ((geo.latTop - lat) / geo.latSpan) * geo.height];
  const BOX = { x0: crop.x - 28, y0: crop.y - 28, x1: crop.x + crop.w + 28, y1: crop.y + crop.h + 28 };
  const inBox = ([x, y]) => x >= BOX.x0 && x <= BOX.x1 && y >= BOX.y0 && y <= BOX.y1;
  const toProj = (ring) => ring.map((p) => project(p.lat, p.lon));
  const touchesBox = (pts) => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [x, y] of pts) {
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
    }
    return !(maxX < BOX.x0 || minX > BOX.x1 || maxY < BOX.y0 || minY > BOX.y1);
  };

  const cacheDir = path.join(os.tmpdir(), "wandercheap-osm", slug);
  fs.mkdirSync(cacheDir, { recursive: true });
  const B = city.fetchBbox;
  // Tight bbox around the visible crop for dense minor streets (keeps mega-cities like Istanbul fast & light)
  const minLon = (geo.lon0 + (Math.max(0, BOX.x0) / geo.width) * geo.lonSpan).toFixed(4);
  const maxLon = (geo.lon0 + (Math.min(geo.width, BOX.x1) / geo.width) * geo.lonSpan).toFixed(4);
  const maxLat = (geo.latTop - (Math.max(0, BOX.y0) / geo.height) * geo.latSpan).toFixed(4);
  const minLat = (geo.latTop - (Math.min(geo.height, BOX.y1) / geo.height) * geo.latSpan).toFixed(4);
  const BM = `${minLat},${minLon},${maxLat},${maxLon}`;

  const queries = {
    water: `[out:json][timeout:90];(way["waterway"="riverbank"](${BM});way["natural"="water"](${BM});relation["waterway"="riverbank"](${BM});relation["natural"="water"]["water"!="river"](${BM});way["water"="river"](${BM}););out geom;`,
    parks: `[out:json][timeout:120];(way["leisure"="park"](${BM});relation["leisure"="park"](${BM});way["landuse"="forest"](${BM});relation["landuse"="forest"](${BM});way["natural"="wood"](${BM});relation["natural"="wood"](${BM});way["leisure"="garden"](${BM}););out geom;`,
    roadsMajor: `[out:json][timeout:120];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"](${BM}););out geom;`,
    roadsMinor: `[out:json][timeout:180];(way["highway"~"^(residential|unclassified|living_street|pedestrian)$"](${BM}););out geom;`,
    ...(city.coastal ? { coastline: `[out:json][timeout:120];(way["natural"="coastline"](${B}););out geom;` } : {}),
    ...(city.tramRef ? { tram: `[out:json][timeout:60];(relation["route"~"^(tram|light_rail)$"]["ref"="${city.tramRef}"](${BM}););out geom;` } : {}),
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function ensureData(name) {
    const file = path.join(cacheDir, `${name}.json`);
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8")).elements;
    for (let attempt = 0; attempt < 2; attempt++) {
      for (const ep of endpoints) {
        try {
          await sleep(900);
          const res = await fetch(ep, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "WanderCheapEditorial/1.0 (https://wandercheap.com)" },
            body: "data=" + encodeURIComponent(queries[name]),
          });
          if (!res.ok) continue;
          const text = await res.text();
          JSON.parse(text);
          fs.writeFileSync(file, text);
          console.log(`[${slug}] fetched ${name} (${(text.length / 1024).toFixed(0)} KB)`);
          return JSON.parse(text).elements;
        } catch {
          /* try next endpoint */
        }
      }
      await sleep(2500);
    }
    throw new Error(`[${slug}] Could not download OSM layer "${name}"`);
  }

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

  const water = await ensureData("water");
  const parks = await ensureData("parks");
  const roadsMajor = await ensureData("roadsMajor");
  const roadsMinor = await ensureData("roadsMinor");
  const coastline = city.coastal ? await ensureData("coastline") : [];
  const tram = city.tramRef ? await ensureData("tram") : [];

  let seaPath = "";
  const seaRings = city.coastal ? coastlinesToSeaPolygons(coastline, project, BOX) : [];
  if (seaRings.length) {
    seaPath = seaRings
      .map((r) => simplify(r, 0.7))
      .filter((s) => s.length >= 3)
      .map((s) => "M" + s.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L") + "Z")
      .join("");
  }

  const waterPath = polygonsToPath(water, { eps: 0.7, minArea: 40 }) + seaPath;
  const parksPath = polygonsToPath(parks, { eps: 0.8, minArea: 280 });

  const roads = (pred) => roadsMajor.filter((e) => e.geometry && e.tags?.tunnel !== "yes" && pred(e.tags ?? {})).map((e) => e.geometry);
  const primary = linesToPath(roads((t) => /^(motorway|trunk|primary)$/.test(t.highway)), { eps: 0.9 });
  const secondary = linesToPath(roads((t) => t.highway === "secondary"), { eps: 0.9 });
  const tertiary = linesToPath(roads((t) => t.highway === "tertiary"), { eps: 0.9 });
  const minor = linesToPath(
    roadsMinor.filter((e) => e.geometry && e.tags?.tunnel !== "yes").map((e) => e.geometry),
    { eps: 1.15, minLen: 26 },
  );

  // Water-crossing bridges (test against both inland water relations and coastal sea polygons)
  const waterByEl = water
    .map((el) => {
      const { outer, inner } = ringsOf(el);
      return [...outer, ...inner].map(toProj);
    })
    .filter((r) => r.length);
  if (seaRings.length) waterByEl.push(seaRings);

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
      .filter(
        (e) =>
          e.geometry &&
          e.tags?.bridge === "yes" &&
          /^(motorway|trunk|primary|secondary|tertiary)$/.test(e.tags.highway ?? "") &&
          sample(e.geometry).filter(inWater).length >= 3,
      )
      .map((e) => e.geometry),
    { eps: 0.4 },
  );

  const tramGeoms = [];
  for (const rel of tram) for (const m of rel.members ?? []) if (m.type === "way" && m.geometry && !m.role) tramGeoms.push(m.geometry);
  const tramPath = tramGeoms.length ? linesToPath(tramGeoms, { eps: 0.7 }) : "";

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
${bridges ? `<path d="${bridges}" stroke="#d3c4a4" stroke-width="6" stroke-linecap="butt"/>\n<path d="${bridges}" stroke="#fff" stroke-width="4.4" stroke-linecap="butt"/>` : ""}
${tramPath ? `<path d="${tramPath}" stroke="#c4893b" stroke-width="1.7" stroke-dasharray="5 3"/>` : ""}
</g>
</svg>
`;

  const outSvg = path.resolve("public/map-base", `${slug}.svg`);
  fs.mkdirSync(path.dirname(outSvg), { recursive: true });
  fs.writeFileSync(outSvg, svg);
  console.log(`[${slug}] wrote ${path.relative(process.cwd(), outSvg)} (${(svg.length / 1024).toFixed(1)} KB)`);

  const photoDir = path.resolve("public/images/maps", slug);
  const pinDir = path.join(photoDir, "pin");
  if (fs.existsSync(photoDir)) {
    fs.mkdirSync(pinDir, { recursive: true });
    let count = 0;
    for (const f of fs.readdirSync(photoDir)) {
      if (!f.endsWith(".webp")) continue;
      const buf = await sharp(path.join(photoDir, f))
        .resize(96, 96, { fit: "cover", position: "attention" })
        .webp({ quality: 64, effort: 6, smartSubsample: true })
        .toBuffer();
      fs.writeFileSync(path.join(pinDir, f), buf);
      count++;
    }
    if (count) console.log(`[${slug}] generated ${count} pin thumbnails`);
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve("scripts/build-city-map.mjs");
if (isDirectRun) {
  const args = process.argv.slice(2);
  const targets = args.length ? args : ["budapest"];
  for (const s of targets) {
    await buildCity(s);
  }
}

export { buildCity };
