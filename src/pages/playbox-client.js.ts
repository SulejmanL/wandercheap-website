import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { transformSync } from "esbuild";

function compilePlaybox() {
  const rawSource = readFileSync(resolve("src/scripts/playboxClient.ts"), "utf8");
  return transformSync(rawSource, {
    loader: "ts",
    target: "es2020",
    minify: true,
    legalComments: "none",
  }).code;
}

const prodCompiled = import.meta.env.DEV ? "" : compilePlaybox();

export const GET: APIRoute = () => {
  const code = import.meta.env.DEV ? compilePlaybox() : prodCompiled;
  return new Response(code, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": import.meta.env.DEV ? "no-store" : "public, max-age=604800",
    },
  });
};
