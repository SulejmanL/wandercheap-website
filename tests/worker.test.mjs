import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";
import { GUIDE_BOOKING_META, buildKiwiUrl } from "../src/data/affiliates.ts";

test("worker canonicalizes www, trailing slashes, and /contacts/* subpaths", async () => {
  const res1 = await worker.fetch(new Request("https://www.wandercheap.com/guides/"), {}, {});
  assert.equal(res1.status, 301);
  assert.equal(res1.headers.get("Location"), "https://wandercheap.com/guides");

  const res2 = await worker.fetch(new Request("https://wandercheap.com/contacts/team"), {}, {});
  assert.equal(res2.status, 301);
  assert.equal(res2.headers.get("Location"), "https://wandercheap.com/contact");

  const res3 = await worker.fetch(new Request("https://wandercheap.com/sr/contacts/info"), {}, {});
  assert.equal(res3.status, 301);
  assert.equal(res3.headers.get("Location"), "https://wandercheap.com/sr/contact");
});

test("worker unsubscribe POST rejects invalid token with HTTP 400 instead of false-positive 200", async () => {
  const req = new Request("https://wandercheap.com/api/unsubscribe", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "token=invalid&lang=en",
  });
  const res = await worker.fetch(req, {}, {});
  assert.equal(res.status, 400);
  const html = await res.text();
  assert.equal(html.includes("You've been unsubscribed"), false);
});

test("worker /api/flight-estimates restricts CORS to wandercheap.com and omits raw n8n host from CSP", async () => {
  const req = new Request("https://wandercheap.com/api/flight-estimates?origin=NON", {
    headers: { Origin: "https://evil.example.com" },
  });
  const res = await worker.fetch(req, {}, {});
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), "https://wandercheap.com");
  const csp = res.headers.get("Content-Security-Policy") || "";
  assert.equal(csp.includes("n8n.srv1528732.hstgr.cloud"), false);
  assert.equal(csp.includes("static.cloudflareinsights.com"), true);
});

test("worker serves localized /sr/404 when a /sr/* asset returns 404", async () => {
  const mockEnv = {
    ASSETS: {
      async fetch(req) {
        const u = new URL(req.url);
        if (u.pathname === "/sr/404") {
          return new Response('<html lang="sr"><body>404 SR</body></html>', { status: 200 });
        }
        return new Response('<html lang="en"><body>404 EN</body></html>', { status: 404 });
      },
    },
  };
  const res = await worker.fetch(new Request("https://wandercheap.com/sr/guides/ne-postoji"), mockEnv, {});
  assert.equal(res.status, 404);
  const html = await res.text();
  assert.equal(html.includes('lang="sr"'), true);
});

test("GUIDE_BOOKING_META includes Prague and Montenegro and buildKiwiUrl attaches valid shmarker", () => {
  assert.equal(GUIDE_BOOKING_META["prague-budget-guide"]?.iata, "PRG");
  assert.equal(GUIDE_BOOKING_META["montenegro-budget-guide"]?.iata, "TIV");
  const kiwiUrl = buildKiwiUrl({ originIata: "BEG", destIata: "MLA", adults: 2 });
  assert.equal(kiwiUrl.includes("shmarker=825659"), true);
  assert.equal(kiwiUrl.includes("%20shmarker"), false);
});
