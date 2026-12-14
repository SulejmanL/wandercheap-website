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
  if (clean.startsWith("/guides/") && clean.length > "/guides/".length) {
    return `/md${clean}.md`;
  }
  if (clean.startsWith("/sr/guides/") && clean.length > "/sr/guides/".length) {
    return `/md${clean}.md`;
  }
  return clean.startsWith("/sr") ? "/md/sr.md" : "/llms.txt";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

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
        return new Response(request.method === "HEAD" ? null : mdRes.body, {
          status: 200,
          headers,
        });
      }
    }

    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    const existingVary = headers.get("Vary");
    if (!existingVary) {
      headers.set("Vary", "Accept");
    } else if (!existingVary.toLowerCase().includes("accept")) {
      headers.set("Vary", `${existingVary}, Accept`);
    }
    if (!headers.has("Link")) {
      headers.set("Link", '</llms.txt>; rel="llms-txt"');
    }

    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
