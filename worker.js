const MCP_SERVER_INFO = {
  name: "com.wandercheap/travel-guides",
  version: "1.0.0",
};

const MCP_TOOLS = [
  {
    name: "search_wandercheap_guides",
    description:
      "Search WanderCheap (Putuj jeftino) budget travel guides by destination, keyword, category, language (en or sr), or maximum daily budget in EUR.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "City, country, or topic keyword (e.g. Malta, Sicily, Plovdiv, flights, stays).",
        },
        lang: {
          type: "string",
          enum: ["en", "sr"],
          description: "Language of guides to return (en or sr). Defaults to en.",
        },
        maxDailyBudgetEur: {
          type: "number",
          description: "Optional maximum daily budget in euros.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "estimate_trip_budget",
    description:
      "Calculate a realistic European or global trip budget in EUR given destination price tier (budget, mid, pricey), days, travelers, room sharing, and optional flight cost per person.",
    inputSchema: {
      type: "object",
      properties: {
        destination: {
          type: "string",
          description: "Destination name (e.g. Malta, Plovdiv, Rome, Bali).",
        },
        tier: {
          type: "string",
          enum: ["budget", "mid", "pricey"],
          description: "Price level: budget (~34 EUR/day), mid (~58 EUR/day), pricey (~104 EUR/day).",
        },
        days: {
          type: "number",
          description: "Trip length in days (1 to 90).",
        },
        travelers: {
          type: "number",
          description: "Number of travelers (1 to 20).",
        },
        shareRoom: {
          type: "boolean",
          description: "Whether travelers share rooms (~25% stay savings when travelers > 1).",
        },
        flightPerPersonEur: {
          type: "number",
          description: "Optional round-trip flight cost per person in EUR.",
        },
      },
      required: ["destination", "days"],
      additionalProperties: false,
    },
  },
];

const SECURITY_HEADERS = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://static.cloudflareinsights.com https://emrldtp.com https://*.emrldtp.com https://*.travelpayouts.com https://*.stay22.com; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https://flagcdn.com https://www.google-analytics.com https://www.googletagmanager.com; connect-src 'self' https://cloudflareinsights.com https://*.cloudflareinsights.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://emrldtp.com https://*.emrldtp.com https://*.travelpayouts.com https://tp.media https://*.tp.media https://*.tpo.mx https://*.stay22.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
};

function applySecurityHeaders(headers) {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(k)) headers.set(k, v);
  }
}

function mcpHeaders(extra = {}) {
  return {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id",
    "X-Content-Type-Options": "nosniff",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    ...extra,
  };
}

function jsonRpcResult(id, result) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id: id ?? null, result }), {
    status: 200,
    headers: mcpHeaders(),
  });
}

function jsonRpcError(id, code, message, status = 200) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }), {
    status,
    headers: mcpHeaders(),
  });
}

async function handleMcpRequest(request, env) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: mcpHeaders() });
  }

  if (request.method === "GET") {
    return new Response(
      JSON.stringify({
        name: MCP_SERVER_INFO.name,
        version: MCP_SERVER_INFO.version,
        transport: "streamable-http",
        serverCard: "https://wandercheap.com/.well-known/mcp/server-card.json",
        tools: MCP_TOOLS.map((t) => t.name),
      }),
      { status: 200, headers: mcpHeaders() },
    );
  }

  if (request.method !== "POST") {
    return jsonRpcError(null, -32600, "Method not allowed. Use POST for MCP JSON-RPC.", 405);
  }

  if (Number(request.headers.get("content-length") || 0) > 65536) {
    return jsonRpcError(null, -32600, "Payload too large.", 413);
  }

  let body;
  try {
    const rawText = await request.text();
    if (rawText.length > 65536) {
      return jsonRpcError(null, -32600, "Payload too large.", 413);
    }
    body = JSON.parse(rawText);
  } catch {
    return jsonRpcError(null, -32700, "Parse error: invalid JSON body.", 400);
  }

  const { id, method, params } = body || {};

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return new Response(null, { status: 202, headers: mcpHeaders() });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: "2025-03-26",
      capabilities: { tools: { listChanged: false } },
      serverInfo: MCP_SERVER_INFO,
    });
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: MCP_TOOLS });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === "search_wandercheap_guides") {
      const origin = new URL(request.url).origin;
      const idxRes = await env.ASSETS.fetch(new Request(`${origin}/guides-index.json`));
      if (!idxRes.ok) {
        return jsonRpcError(id, -32603, "Could not load guides index.");
      }
      const data = await idxRes.json();
      const q = String(args.query || "").toLowerCase().trim();
      const targetLang = args.lang === "sr" ? "sr" : "en";
      const maxEur = typeof args.maxDailyBudgetEur === "number" ? args.maxDailyBudgetEur : Infinity;
      const matches = (data.guides || []).filter((g) => {
        if (g.lang !== targetLang) return false;
        if (g.dailyBudgetEur > maxEur) return false;
        if (!q) return true;
        return `${g.title} ${g.region} ${g.description} ${g.category}`.toLowerCase().includes(q);
      });
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify({ count: matches.length, currency: "EUR", guides: matches }, null, 2),
          },
        ],
      });
    }

    if (toolName === "estimate_trip_budget") {
      const presets = {
        budget: { stay: 18, food: 10, transport: 3, fun: 3 },
        mid: { stay: 32, food: 16, transport: 5, fun: 5 },
        pricey: { stay: 62, food: 26, transport: 8, fun: 8 },
      };
      const p = presets[args.tier] || presets.mid;
      const days = Math.max(1, Math.min(90, Number(args.days) || 7));
      const people = Math.max(1, Math.min(20, Number(args.travelers) || 2));
      const share = args.shareRoom !== false;
      const flight = Math.max(0, Number(args.flightPerPersonEur) || 0);
      const stayMult = people > 1 && share ? people * 0.75 : people;
      const stayTotal = Math.round(p.stay * days * stayMult);
      const foodTotal = Math.round(p.food * days * people);
      const transportTotal = Math.round(p.transport * days * people);
      const funTotal = Math.round(p.fun * days * people);
      const flightsTotal = Math.round(flight * people);
      const grandTotal = stayTotal + foodTotal + transportTotal + funTotal + flightsTotal;

      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                destination: String(args.destination || "Custom"),
                currency: "EUR",
                days,
                travelers: people,
                breakdownEur: { stayTotal, foodTotal, transportTotal, funTotal, flightsTotal },
                grandTotalEur: grandTotal,
                perPersonEur: Math.round(grandTotal / people),
                calculatorUrl: "https://wandercheap.com/calculator",
              },
              null,
              2,
            ),
          },
        ],
      });
    }

    return jsonRpcError(id, -32602, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}

function wantsMarkdown(request) {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  const accept = (request.headers.get("accept") || "").toLowerCase();
  if (!accept.includes("text/markdown")) return false;

  const getQ = (mime) => {
    const re = new RegExp(mime.replace("/", "\\/") + "(?:[^,]*;\\s*q=([0-9.]+))?");
    const match = accept.match(re);
    if (!match) return -1;
    return match[1] !== undefined ? Number.parseFloat(match[1]) : 1;
  };

  const mdQ = getQ("text/markdown");
  const htmlQ = getQ("text/html");
  return mdQ > 0 && mdQ >= htmlQ;
}

function resolveMarkdownPath(pathname) {
  const clean = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (clean === "/") return "/md/index.md";
  if (clean === "/sr") return "/md/sr.md";
  if (clean === "/calculator" || clean === "/sr/calculator") return "/md/calculator.md";
  if (/^\/guides\/[a-z0-9-]+$/.test(clean)) {
    return `/md${clean}.md`;
  }
  if (/^\/sr\/guides\/[a-z0-9-]+$/.test(clean)) {
    return `/md${clean}.md`;
  }
  return clean.startsWith("/sr") ? "/md/sr.md" : "/llms.txt";
}

async function handleFlightEstimates(request, env, ctx) {
  if (request.method !== "GET") {
    const headers = new Headers({ "Content-Type": "application/json; charset=utf-8" });
    applySecurityHeaders(headers);
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers });
  }

  const url = new URL(request.url);
  const origin = (url.searchParams.get("origin") || "LON").toUpperCase();
  const dest = (url.searchParams.get("dest") || "").toUpperCase();
  const rawMonth = (url.searchParams.get("month") || "").trim();
  const month = /^\d{4}-\d{2}(-\d{2})?$/.test(rawMonth) ? rawMonth : "";

  const reqOrigin = (request.headers.get("origin") || "").toLowerCase();
  const allowedCorsOrigin =
    reqOrigin === "https://wandercheap.com" ||
    reqOrigin === "https://www.wandercheap.com" ||
    reqOrigin.startsWith("http://localhost:") ||
    reqOrigin.startsWith("http://127.0.0.1:")
      ? reqOrigin
      : "https://wandercheap.com";
  const baseCorsHeaders = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": allowedCorsOrigin,
    Vary: "Origin",
  };

  const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  if (isRateLimited(`fl:${clientIp}`, 90, 60000)) {
    const headers = new Headers({ ...baseCorsHeaders, "Cache-Control": "no-store" });
    applySecurityHeaders(headers);
    return new Response(JSON.stringify({ live: false, error: "Rate limit exceeded" }), {
      status: 429,
      headers,
    });
  }

  if (!/^[A-Z]{3}$/.test(origin) || origin === "NON") {
    const headers = new Headers({ ...baseCorsHeaders, "Cache-Control": "public, max-age=3600" });
    applySecurityHeaders(headers);
    return new Response(JSON.stringify({ live: false, origin: "NONE", currency: "EUR", fares: {}, offer: null }), {
      status: 200,
      headers,
    });
  }

  const token = env?.TRAVELPAYOUTS_API_TOKEN;
  if (!token) {
    const headers = new Headers({ ...baseCorsHeaders, "Cache-Control": "public, max-age=300" });
    applySecurityHeaders(headers);
    return new Response(JSON.stringify({ live: false, origin, currency: "EUR", fares: {}, offer: null }), {
      status: 200,
      headers,
    });
  }

  const cache = typeof caches !== "undefined" ? caches.default : null;

  // Route-specific v3 lookup: returns exact price + exact departure & return dates so eSky link dates match!
  if (/^[A-Z]{3}$/.test(dest) && dest !== origin) {
    const routeCacheUrl = `${url.origin}/api/flight-estimates?origin=${origin}&dest=${dest}&month=${encodeURIComponent(month.slice(0, 7))}`;
    const routeCacheKey = new Request(routeCacheUrl, { method: "GET" });
    if (cache) {
      const hit = await cache.match(routeCacheKey);
      if (hit) return hit;
    }

    let bestOffer = null;
    const fetchV3 = async (depParam) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const q = new URLSearchParams({
        origin,
        destination: dest,
        one_way: "false",
        sorting: "price",
        limit: "10",
        currency: "eur",
        token,
      });
      if (depParam) q.set("departure_at", depParam);
      const res = await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${q.toString()}`, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      const rows = Array.isArray(data?.data) ? data.data : [];
      for (const row of rows) {
        const p = Number(row?.price);
        const depDate = String(row?.departure_at || "").slice(0, 10);
        const retDate = String(row?.return_at || "").slice(0, 10);
        if (Number.isFinite(p) && p > 10 && /^\d{4}-\d{2}-\d{2}$/.test(depDate)) {
          return {
            price: Math.round(p),
            originAirport: String(row?.origin_airport || origin).toUpperCase(),
            destAirport: String(row?.destination_airport || dest).toUpperCase(),
            departureDate: depDate,
            returnDate: /^\d{4}-\d{2}-\d{2}$/.test(retDate) ? retDate : "",
            airline: String(row?.airline || ""),
            transfers: Number(row?.transfers ?? 0),
          };
        }
      }
      return null;
    };

    try {
      if (month) {
        bestOffer = await fetchV3(month.slice(0, 7));
      }
      if (!bestOffer) {
        bestOffer = await fetchV3("");
      }
    } catch {
      // Graceful fallback
    }

    const resHeaders = new Headers({
      ...baseCorsHeaders,
      "Cache-Control": bestOffer ? "public, max-age=21600" : "public, max-age=900",
    });
    applySecurityHeaders(resHeaders);
    const response = new Response(
      JSON.stringify({
        live: Boolean(bestOffer),
        origin,
        dest,
        currency: "EUR",
        offer: bestOffer,
        updatedAt: new Date().toISOString().slice(0, 10),
      }),
      { status: 200, headers: resHeaders },
    );
    if (cache && ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(cache.put(routeCacheKey, response.clone()));
    }
    return response;
  }

  // Broad origin map fallback (v1/prices/cheap)
  const cacheKey = new Request(`${url.origin}/api/flight-estimates?origin=${origin}`, { method: "GET" });
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }

  const fares = {};
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const apiUrl = `https://api.travelpayouts.com/v1/prices/cheap?origin=${origin}&currency=EUR&token=${encodeURIComponent(token)}`;
    const apiRes = await fetch(apiUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);

    if (apiRes.ok) {
      const payload = await apiRes.json();
      const rawData = payload?.data || {};
      for (const [destCode, offers] of Object.entries(rawData)) {
        if (!/^[A-Z]{3}$/.test(destCode) || typeof offers !== "object" || !offers) continue;
        let minPrice = Infinity;
        for (const offer of Object.values(offers)) {
          const p = Number(offer?.price);
          if (Number.isFinite(p) && p > 10 && p < minPrice) minPrice = p;
        }
        if (Number.isFinite(minPrice)) fares[destCode] = Math.round(minPrice);
      }
    }
  } catch {
    // Graceful fallback when upstream API is unreachable
  }

  const hasFares = Object.keys(fares).length > 0;
  const resHeaders = new Headers({
    ...baseCorsHeaders,
    "Cache-Control": hasFares ? "public, max-age=86400" : "public, max-age=900",
  });
  applySecurityHeaders(resHeaders);

  const response = new Response(
    JSON.stringify({
      live: hasFares,
      origin,
      currency: "EUR",
      fares,
      updatedAt: new Date().toISOString().slice(0, 10),
    }),
    { status: 200, headers: resHeaders },
  );

  if (cache && ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
  }

  return response;
}

async function handlePlacesSearch(request, _env, ctx) {
  if (request.method !== "GET") {
    const headers = new Headers({ "Content-Type": "application/json; charset=utf-8" });
    applySecurityHeaders(headers);
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers });
  }

  const url = new URL(request.url);
  const rawQ = (url.searchParams.get("q") || "").trim().slice(0, 48);
  if (rawQ.length < 2) {
    const headers = new Headers({
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    });
    applySecurityHeaders(headers);
    return new Response(JSON.stringify({ places: [] }), { status: 200, headers });
  }

  const qNorm = rawQ.toLowerCase();
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const cacheKey = new Request(`${url.origin}/api/places?q=${encodeURIComponent(qNorm)}`, { method: "GET" });
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }

  const places = [];
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3200);
    const apiUrl = `https://autocomplete.travelpayouts.com/places2?term=${encodeURIComponent(rawQ)}&locale=en&types[]=city&types[]=airport`;
    const apiRes = await fetch(apiUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);

    if (apiRes.ok) {
      const items = await apiRes.json();
      if (Array.isArray(items)) {
        for (const item of items) {
          const code = String(item?.code || "").toUpperCase();
          if (!/^[A-Z]{3}$/.test(code)) continue;
          const isAirport = item?.type === "airport";
          const cityCode = String(item?.city_code || code).toUpperCase();
          const cityName = String(item?.city_name || item?.name || "").trim();
          const airportName = isAirport
            ? String(item?.name || `${cityName} Airport`).trim()
            : String(item?.main_airport_name || `${cityName} Airport`).trim();
          places.push({
            type: isAirport ? "airport" : "city",
            iata: code,
            cityCode: /^[A-Z]{3}$/.test(cityCode) ? cityCode : code,
            name: String(item?.name || cityName).trim(),
            cityName: cityName || code,
            airportName,
            countryCode: String(item?.country_code || "").toUpperCase().slice(0, 2),
            countryName: String(item?.country_name || "").trim(),
            lat: Number(item?.coordinates?.lat) || 0,
            lon: Number(item?.coordinates?.lon) || 0,
          });
          if (places.length >= 16) break;
        }
      }
    }
  } catch {
    // Graceful fallback when upstream autocomplete is unreachable
  }

  const resHeaders = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": places.length > 0 ? "public, max-age=604800" : "public, max-age=600",
  });
  applySecurityHeaders(resHeaders);

  const response = new Response(JSON.stringify({ places }), { status: 200, headers: resHeaders });
  if (cache && ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
  }
  return response;
}

const DEFAULT_NEWSLETTER_WEBHOOK_URL = "https://n8n.srv1528732.hstgr.cloud/webhook/wandercheap-newsletter";
const DEFAULT_CONFIRM_WEBHOOK_URL = "https://n8n.srv1528732.hstgr.cloud/webhook/wandercheap-confirm";
const DEFAULT_UNSUBSCRIBE_WEBHOOK_URL = "https://n8n.srv1528732.hstgr.cloud/webhook/wandercheap-unsubscribe";

function buildWebhookHeaders(env) {
  const h = { "Content-Type": "application/json" };
  if (env?.N8N_WEBHOOK_SECRET) {
    h["X-Webhook-Secret"] = String(env.N8N_WEBHOOK_SECRET);
  }
  return h;
}

function maskEmail(raw) {
  const s = String(raw || "").trim();
  const at = s.indexOf("@");
  if (at <= 0) return "";
  const local = s.slice(0, at);
  const domain = s.slice(at + 1);
  const maskedLocal =
    local.length <= 2
      ? `${local[0] || "*"}***`
      : `${local[0]}***${local[local.length - 1]}`;
  return `${maskedLocal}@${domain}`;
}

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "mailchuwee.com",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamailblock.com",
  "sharklasers.com",
  "grr.la",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
  "dispostable.com",
  "maildrop.cc",
  "fakeinbox.com",
  "getnada.com",
  "mohmal.com",
  "throwawaymail.com",
  "mailnesia.com",
  "burnermail.io",
]);

const signupRateMap = new Map();

function isRateLimited(key, maxHits, windowMs) {
  const now = Date.now();
  if (signupRateMap.size > 500) {
    for (const [k, entry] of signupRateMap) {
      if (now > entry.resetAt) signupRateMap.delete(k);
    }
    while (signupRateMap.size > 500) {
      const oldestKey = signupRateMap.keys().next().value;
      if (oldestKey === undefined) break;
      signupRateMap.delete(oldestKey);
    }
  }
  const existing = signupRateMap.get(key);
  if (!existing || now > existing.resetAt) {
    signupRateMap.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  existing.count += 1;
  return existing.count > maxHits;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function renderVintagePostcardPage({ lang, badge, stamp, title, heading, bodyHtml, primaryLabel, primaryHref, secondaryLabel, secondaryHref, formHtml = "" }) {
  const isSr = lang === "sr";
  const stripes = Array.from({ length: 18 }, (_, i) => {
    const color = i % 3 === 0 ? "#C46D45" : i % 3 === 1 ? "#FAF7F2" : "#3E6B5C";
    return `<span style="flex:1;height:6px;background:${color};"></span>`;
  }).join("");

  return `<!doctype html><html lang="${isSr ? "sr" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)}</title></head><body style="margin:0;background:#F3ECE1;color:#1B2428;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:20px;"><main style="width:100%;max-width:500px;background:#FAF7F2;border:1px solid #DFD5C3;border-radius:24px;overflow:hidden;box-shadow:0 22px 48px -28px rgba(27,36,40,0.25);"><div style="display:flex;width:100%;">${stripes}</div><div style="padding:30px 28px 28px;"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px dashed #D6CAB6;"><span style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#945D18;font-weight:700;">✦ ${escapeHtml(badge)}</span><span style="font-family:ui-monospace,SFMono-Regular,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#3E6B5C;border:1px dashed #C4893B;background:#F8F0E2;padding:4px 9px;border-radius:8px;font-weight:700;">${escapeHtml(stamp)}</span></div><h1 style="font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;margin:0 0 12px;color:#1B2428;">${escapeHtml(heading)}</h1><p style="font-size:15px;line-height:1.65;color:#475451;margin:0 0 24px;">${bodyHtml}</p>${formHtml}${primaryLabel && primaryHref ? `<a href="${escapeHtml(primaryHref)}" style="display:inline-block;background:#3E6B5C;color:#FFFFFF;text-decoration:none;padding:13px 24px;border-radius:999px;font-weight:700;font-size:14px;">${escapeHtml(primaryLabel)}</a>` : ""}${secondaryLabel && secondaryHref ? `<div style="margin-top:16px;"><a href="${escapeHtml(secondaryHref)}" style="font-size:13px;color:#58656B;text-decoration:underline;">${escapeHtml(secondaryLabel)}</a></div>` : ""}</div><div style="display:flex;width:100%;">${stripes}</div></main></body></html>`;
}

async function handleNewsletterConfirm(request, env) {
  const url = new URL(request.url);
  const token = (url.searchParams.get("token") || "").trim();
  const isSr = url.searchParams.get("lang") === "sr";
  const lang = isSr ? "sr" : "en";

  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
  });
  applySecurityHeaders(headers);

  if (request.method === "HEAD") {
    return new Response(null, { status: 200, headers });
  }

  const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  let confirmed = false;
  let confirmedEmail = "";

  if (/^[a-f0-9]{32}$/i.test(token) && !isRateLimited(`cf:${clientIp}`, 15, 600000)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const confirmUrl = env?.CONFIRM_WEBHOOK_URL || DEFAULT_CONFIRM_WEBHOOK_URL;
      const res = await fetch(confirmUrl, {
        method: "POST",
        headers: buildWebhookHeaders(env),
        body: JSON.stringify({ token: token.toLowerCase(), lang }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        confirmed = Boolean(data?.ok);
        confirmedEmail = typeof data?.email === "string" ? maskEmail(data.email) : "";
      }
    } catch {
      // Graceful fallback
    }
  }

  const safeEmail = confirmedEmail ? ` (<strong>${escapeHtml(confirmedEmail)}</strong>)` : "";
  const html = confirmed
    ? renderVintagePostcardPage({
        lang,
        badge: isSr ? "Nedeljna razglednica · Potvrđeno" : "Sunday Postcard · Confirmed",
        stamp: "PAR AVION ✈",
        title: isSr ? "Prijava potvrđena | WanderCheap" : "Subscription Confirmed | WanderCheap",
        heading: isSr ? "Pečat je udaren — na listi si!" : "Postmark stamped — you're on the list!",
        bodyHtml: isSr
          ? `Tvoja adresa${safeEmail} je potvrđena. Svake nedelje ujutru stiže ti jedna kratka vintage razglednica sa realnim dnevnim troškovima u evrima i mirnim lokalnim kvartovima.`
          : `Your address${safeEmail} is confirmed. Every Sunday morning you'll get one cozy vintage postcard with researched daily EUR math and quiet local neighborhoods.`,
        primaryLabel: isSr ? "Otvori kalkulator putovanja →" : "Open Trip Budget Calculator →",
        primaryHref: isSr ? "/sr/calculator" : "/calculator",
        secondaryLabel: isSr ? "← Nazad na sve vodiče" : "← Browse all field guides",
        secondaryHref: isSr ? "/sr/guides" : "/guides",
      })
    : renderVintagePostcardPage({
        lang,
        badge: isSr ? "Nedeljna razglednica" : "Sunday Postcard",
        stamp: "EXPIRED / INVALID",
        title: isSr ? "Link nije važeći | WanderCheap" : "Invalid Confirmation Link | WanderCheap",
        heading: isSr ? "Ovaj link za potvrdu nije pronađen." : "We couldn't verify this confirmation link.",
        bodyHtml: isSr
          ? "Moguće je da je link zastareo ili neispravan. Možeš se ponovo prijaviti na početnoj stranici za nekoliko sekundi."
          : "The confirmation link may have expired or been copied incompletely. You can request a fresh postcard confirmation on the homepage.",
        primaryLabel: isSr ? "← Nazad na WanderCheap" : "← Back to WanderCheap",
        primaryHref: isSr ? "/sr#newsletter" : "/#newsletter",
      });

  return new Response(html, { status: confirmed ? 200 : 400, headers });
}

async function handleUnsubscribe(request, env) {
  const url = new URL(request.url);
  let token = (url.searchParams.get("token") || "").trim();
  let rawLang = url.searchParams.get("lang") || "";
  let isPreview = url.searchParams.get("preview") === "1";

  if (request.method === "POST") {
    const ct = (request.headers.get("content-type") || "").toLowerCase();
    try {
      if (ct.includes("application/x-www-form-urlencoded")) {
        const formText = (await request.text()).slice(0, 2048);
        const params = new URLSearchParams(formText);
        token = (params.get("token") || token).trim();
        rawLang = params.get("lang") || rawLang;
        if (params.get("preview") === "1") isPreview = true;
      } else if (ct.includes("application/json")) {
        const raw = (await request.text()).slice(0, 2048);
        const parsed = JSON.parse(raw);
        if (typeof parsed?.token === "string") token = parsed.token.trim();
        if (typeof parsed?.lang === "string") rawLang = parsed.lang;
        if (parsed?.preview === "1" || parsed?.preview === true) isPreview = true;
      }
    } catch {
      // Ignore malformed body and fall back to URL query
    }
  }

  const isSr = rawLang === "sr";
  const lang = isSr ? "sr" : "en";
  const validToken = /^[a-f0-9]{32}$/i.test(token);

  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
  });
  applySecurityHeaders(headers);

  if (request.method === "HEAD") {
    return new Response(null, { status: 200, headers });
  }

  // On GET, render a 1-click confirmation button so email security scanners pre-fetching links never accidentally unsubscribe readers
  if (request.method === "GET") {
    if (!validToken && !isPreview) {
      const invalidHtml = renderVintagePostcardPage({
        lang,
        badge: isSr ? "Odjava sa liste" : "Unsubscribe",
        stamp: "POSTCARD BOX",
        title: isSr ? "Odjava sa liste | WanderCheap" : "Unsubscribe | WanderCheap",
        heading: isSr ? "Link za odjavu nije potpun." : "This unsubscribe link is incomplete.",
        bodyHtml: isSr
          ? "Otvori link za odjavu direktno sa dna poslednje nedeljne razglednice ili odgovori na mejl sa „Odjava“."
          : "Please use the unsubscribe link directly at the bottom of your latest Sunday Postcard, or reply to any postcard with “Unsubscribe”.",
        primaryLabel: isSr ? "← Nazad na WanderCheap" : "← Back to WanderCheap",
        primaryHref: isSr ? "/sr" : "/",
      });
      return new Response(invalidHtml, { status: 400, headers });
    }

    const hiddenInputs = isPreview
      ? `<input type="hidden" name="preview" value="1"><input type="hidden" name="lang" value="${lang}">`
      : `<input type="hidden" name="token" value="${escapeHtml(token.toLowerCase())}"><input type="hidden" name="lang" value="${lang}">`;
    const previewNotice = isPreview
      ? `<div style="margin:0 0 18px;padding:10px 13px;border-radius:10px;background:#F8F0E2;border:1px dashed #C4893B;font-size:12.5px;color:#7A4B10;">${
          isSr
            ? "<strong>Preview mod:</strong> Ovo je bezbedna simulacija iz admin nacrta — klik na dugme ispod prikazuje završni ekran odjave bez menjanja baze."
            : "<strong>Preview mode:</strong> Safe simulation from your admin draft — clicking below previews the final screen without modifying any database row."
        }</div>`
      : "";

    const formHtml = `${previewNotice}<form method="POST" action="/api/unsubscribe" style="margin:0 0 12px;">${hiddenInputs}<button type="submit" style="cursor:pointer;border:0;background:#945D18;color:#FFFFFF;padding:13px 24px;border-radius:999px;font-weight:700;font-size:14px;font-family:inherit;">${isSr ? "Potvrdi odjavu u jednom kliku" : "Confirm one-click unsubscribe"}</button></form>`;
    const confirmGetHtml = renderVintagePostcardPage({
      lang,
      badge: isSr ? "Nedeljna razglednica · Odjava" : "Sunday Postcard · Unsubscribe",
      stamp: isPreview ? "PREVIEW MODE" : "1-CLICK",
      title: isSr ? "Potvrdi odjavu | WanderCheap" : "Confirm Unsubscribe | WanderCheap",
      heading: isSr ? "Želiš da pauziraš nedeljne razglednice?" : "Pause your Sunday Postcards?",
      bodyHtml: isSr
        ? "Klikni na dugme ispod i odmah te skidamo sa liste za slanje. Uvek si dobrodošao nazad na sajtu kad zatreba novi plan puta."
        : "Click the button below and we'll remove your address right away. You're always welcome back whenever you start planning your next trip.",
      primaryLabel: "",
      primaryHref: "",
      secondaryLabel: isSr ? "Ipak ostajem — nazad na WanderCheap" : "Keep my postcards — back to WanderCheap",
      secondaryHref: isSr ? "/sr" : "/",
      formHtml,
    });
    return new Response(confirmGetHtml, { status: 200, headers });
  }

  if (!validToken && !isPreview) {
    const invalidPostHtml = renderVintagePostcardPage({
      lang,
      badge: isSr ? "Odjava sa liste" : "Unsubscribe",
      stamp: "POSTCARD BOX",
      title: isSr ? "Odjava sa liste | WanderCheap" : "Unsubscribe | WanderCheap",
      heading: isSr ? "Link za odjavu nije potpun." : "This unsubscribe link is incomplete.",
      bodyHtml: isSr
        ? "Otvori link za odjavu direktno sa dna poslednje nedeljne razglednice ili odgovori na mejl sa „Odjava“."
        : "Please use the unsubscribe link directly at the bottom of your latest Sunday Postcard, or reply to any postcard with “Unsubscribe”.",
      primaryLabel: isSr ? "← Nazad na WanderCheap" : "← Back to WanderCheap",
      primaryHref: isSr ? "/sr" : "/",
    });
    return new Response(invalidPostHtml, { status: 400, headers });
  }

  const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  let unsubscribedOk = isPreview;
  let unsubscribedEmail = "";
  if (validToken && !isPreview && !isRateLimited(`unsub:${clientIp}`, 15, 600000)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const unsubUrl = env?.UNSUBSCRIBE_WEBHOOK_URL || DEFAULT_UNSUBSCRIBE_WEBHOOK_URL;
      const res = await fetch(unsubUrl, {
        method: "POST",
        headers: buildWebhookHeaders(env),
        body: JSON.stringify({ token: token.toLowerCase(), lang }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.ok !== false) {
          unsubscribedOk = true;
          if (typeof data?.email === "string") unsubscribedEmail = maskEmail(data.email);
        }
      }
    } catch {
      unsubscribedOk = false;
    }
  }

  if (!unsubscribedOk) {
    const retryHtml = renderVintagePostcardPage({
      lang,
      badge: isSr ? "Odjava sa liste" : "Unsubscribe",
      stamp: "RETRY",
      title: isSr ? "Odjava trenutno nije uspela | WanderCheap" : "Unsubscribe Temporarily Unavailable | WanderCheap",
      heading: isSr ? "Trenutno nismo uspeli da potvrdimo odjavu." : "We couldn't complete your unsubscribe right now.",
      bodyHtml: isSr
        ? "Naš poštanski server je trenutno zauzet. Pokušaj ponovo za par sekundi ili samo odgovori na bilo koju nedeljnu razglednicu sa „Odjava“."
        : "Our mail server had a brief hiccup. Please try the link again in a moment, or reply to any Sunday Postcard with “Unsubscribe” and we'll remove you right away.",
      primaryLabel: isSr ? "Pokušaj ponovo" : "Try again",
      primaryHref: `${url.pathname}?token=${encodeURIComponent(token.toLowerCase())}&lang=${lang}`,
      secondaryLabel: isSr ? "← Nazad na WanderCheap" : "← Back to WanderCheap",
      secondaryHref: isSr ? "/sr" : "/",
    });
    return new Response(retryHtml, { status: 502, headers });
  }

  const safeEmail = isPreview
    ? isSr
      ? "<strong>preview@wandercheap.com</strong> <em>(demo simulacija — baza nije menjana)</em>"
      : "<strong>preview@wandercheap.com</strong> <em>(preview simulation — database unchanged)</em>"
    : unsubscribedEmail
      ? `<strong>${escapeHtml(unsubscribedEmail)}</strong>`
      : isSr
        ? "Tvoja adresa"
        : "Your email";
  const doneHtml = renderVintagePostcardPage({
    lang,
    badge: isSr ? "Odjavljeno" : "Unsubscribed",
    stamp: isPreview ? "PREVIEW MODE" : "FAREWELL ✦",
    title: isSr ? "Odjava sa liste | WanderCheap" : "Unsubscribed | WanderCheap",
    heading: isSr ? "Uspešno si odjavljen sa liste." : "You've been unsubscribed.",
    bodyHtml: isSr
      ? `${safeEmail} više neće dobijati nedeljne razglednice. Srećan put i mirni kvartovi gde god da kreneš!`
      : `${safeEmail} will no longer receive Sunday Postcards. Safe travels and quiet neighborhoods wherever you head next!`,
    primaryLabel: isSr ? "← Nazad na WanderCheap" : "← Back to WanderCheap",
    primaryHref: isSr ? "/sr" : "/",
  });

  return new Response(doneHtml, { status: 200, headers });
}

async function handleNewsletterSignup(request, env) {
  const jsonHeaders = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  applySecurityHeaders(jsonHeaders);

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
      status: 405,
      headers: jsonHeaders,
    });
  }

  if (Number(request.headers.get("content-length") || 0) > 4096) {
    return new Response(JSON.stringify({ ok: false, error: "Payload too large" }), {
      status: 413,
      headers: jsonHeaders,
    });
  }

  // Layer 1: Same-origin browser enforcement (drops direct headless curl/proxy POST bots silently)
  const origin = (request.headers.get("origin") || "").toLowerCase();
  const secFetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase();
  const allowedOrigin =
    origin === "https://wandercheap.com" ||
    origin === "https://www.wandercheap.com" ||
    origin.startsWith("http://localhost:") ||
    origin.startsWith("http://127.0.0.1:");
  if (!allowedOrigin || (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none")) {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: jsonHeaders });
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4096) {
      return new Response(JSON.stringify({ ok: false, error: "Payload too large" }), {
        status: 413,
        headers: jsonHeaders,
      });
    }
    body = JSON.parse(raw);
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "Invalid JSON" }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  // Layer 2: Honeypot + human interaction & form dwell-time check
  if (typeof body?.website === "string" && body.website.trim()) {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: jsonHeaders });
  }
  const renderedAt = Number(body?.ts || 0);
  const elapsed = Date.now() - renderedAt;
  if (body?.hi !== 1 || !Number.isFinite(renderedAt) || elapsed < 900) {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: jsonHeaders });
  }

  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i.test(email)) {
    return new Response(JSON.stringify({ ok: false, error: "Invalid email" }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  // Layer 3: Disposable domain filter
  const domain = email.split("@")[1] || "";
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: jsonHeaders });
  }

  // Layer 4: Per-IP and per-email cooldown
  const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  if (isRateLimited(`ip:${clientIp}`, 5, 600000) || isRateLimited(`em:${email}`, 2, 300000)) {
    return new Response(JSON.stringify({ ok: false, error: "Too many attempts. Please try again in a few minutes." }), {
      status: 429,
      headers: jsonHeaders,
    });
  }

  const lang = body?.lang === "sr" ? "sr" : "en";
  const page = typeof body?.page === "string" ? body.page.slice(0, 200) : "/";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const newsletterUrl = env?.NEWSLETTER_WEBHOOK_URL || DEFAULT_NEWSLETTER_WEBHOOK_URL;
    const upstream = await fetch(newsletterUrl, {
      method: "POST",
      headers: buildWebhookHeaders(env),
      body: JSON.stringify({ email, lang, page }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      return new Response(JSON.stringify({ ok: false, error: "Upstream unavailable" }), {
        status: 502,
        headers: jsonHeaders,
      });
    }
    return new Response(JSON.stringify({ ok: true, email }), { status: 200, headers: jsonHeaders });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "Upstream timeout" }), {
      status: 502,
      headers: jsonHeaders,
    });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const isApexOrWww = url.hostname === "wandercheap.com" || url.hostname === "www.wandercheap.com";
    const needsCanonicalRedirect =
      isApexOrWww &&
      (url.hostname === "www.wandercheap.com" ||
        url.protocol === "http:" ||
        (url.pathname.length > 1 && url.pathname.endsWith("/") && url.pathname !== "/mcp/"));

    if (needsCanonicalRedirect) {
      const target = new URL(request.url);
      target.protocol = "https:";
      target.hostname = "wandercheap.com";
      if (target.pathname === "/contacts" || target.pathname.startsWith("/contacts/")) {
        target.pathname = "/contact";
      } else if (target.pathname === "/sr/contacts" || target.pathname.startsWith("/sr/contacts/")) {
        target.pathname = "/sr/contact";
      } else if (target.pathname.length > 1 && target.pathname.endsWith("/")) {
        target.pathname = target.pathname.replace(/\/+$/, "");
      }
      const headers = new Headers({ Location: target.toString() });
      applySecurityHeaders(headers);
      return new Response(null, { status: 301, headers });
    }

    if (url.pathname === "/contacts" || url.pathname.startsWith("/contacts/")) {
      const headers = new Headers({ Location: `${url.origin}/contact` });
      applySecurityHeaders(headers);
      return new Response(null, { status: 301, headers });
    }

    if (url.pathname === "/sr/contacts" || url.pathname.startsWith("/sr/contacts/")) {
      const headers = new Headers({ Location: `${url.origin}/sr/contact` });
      applySecurityHeaders(headers);
      return new Response(null, { status: 301, headers });
    }

    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      return handleMcpRequest(request, env);
    }

    if (url.pathname === "/api/flight-estimates") {
      return handleFlightEstimates(request, env, ctx);
    }

    if (url.pathname === "/api/places") {
      return handlePlacesSearch(request, env, ctx);
    }

    if (url.pathname === "/api/newsletter") {
      return handleNewsletterSignup(request, env);
    }

    if (url.pathname === "/api/newsletter/confirm") {
      return handleNewsletterConfirm(request, env);
    }

    if (url.pathname === "/api/unsubscribe") {
      return handleUnsubscribe(request, env);
    }

    if (wantsMarkdown(request)) {
      const mdPath = resolveMarkdownPath(url.pathname);
      const mdUrl = new URL(mdPath, url.origin);
      const mdReq = new Request(mdUrl.toString(), {
        method: request.method,
        headers: { Accept: "text/markdown, text/plain;q=0.9, */*;q=0.1" },
      });
      const mdRes = await env.ASSETS.fetch(mdReq);
      if (mdRes.ok) {
        const headers = new Headers(mdRes.headers);
        headers.set("Content-Type", "text/markdown; charset=utf-8");
        headers.set("Vary", "Accept");
        headers.set("Link", '</llms.txt>; rel="llms-txt"');
        headers.set("Cache-Control", "public, max-age=3600");
        applySecurityHeaders(headers);
        return new Response(request.method === "HEAD" ? null : mdRes.body, {
          status: 200,
          headers,
        });
      }
    }

    let assetRes = await env.ASSETS.fetch(request);
    if (
      assetRes.status === 404 &&
      (url.pathname === "/sr" || url.pathname.startsWith("/sr/")) &&
      url.pathname !== "/sr/404"
    ) {
      const sr404Res = await env.ASSETS.fetch(new Request(new URL("/sr/404", url.origin).toString()));
      if (sr404Res.ok || sr404Res.status === 404) {
        assetRes = new Response(sr404Res.body, {
          status: 404,
          statusText: "Not Found",
          headers: sr404Res.headers,
        });
      }
    }
    const headers = new Headers(assetRes.headers);
    if (!headers.has("Link")) {
      headers.set("Link", '</llms.txt>; rel="llms-txt"');
    }
    if (
      (url.pathname === "/llms.txt" ||
        url.pathname.startsWith("/md/") ||
        url.pathname === "/rss.xml" ||
        url.pathname === "/sr/rss.xml") &&
      !headers.has("X-Robots-Tag")
    ) {
      headers.set("X-Robots-Tag", "noindex, follow");
    }
    applySecurityHeaders(headers);

    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
