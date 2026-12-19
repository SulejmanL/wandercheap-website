import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { transformSync } from "esbuild";

const rawSource = readFileSync(resolve("src/scripts/playboxClient.ts"), "utf8");
const compiled = transformSync(rawSource, {
  loader: "ts",
  target: "es2020",
  minify: true,
  legalComments: "none",
});

export const GET: APIRoute = () => {
  return new Response(compiled.code, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=604800",
    },
  });
};
