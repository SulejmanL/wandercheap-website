import type { APIRoute } from "astro";
import { SITE } from "../../data/site";
import { getCalculatorDestinations } from "../../data/calculatorDestinations";

export const GET: APIRoute = async () => {
  const dests = getCalculatorDestinations("en");

  const lines = [
    "# WanderCheap Interactive Trip Budget Calculator (EUR Dataset)",
    "",
    "> Realistic daily travel budgets in euros (EUR) across 59+ European and global destinations covering Shoestring, Cozy Budget, and Slow Comfort tiers.",
    "",
    `- **Interactive Tool (EN)**: ${SITE.url}/calculator`,
    `- **Interaktivni kalkulator (SR)**: ${SITE.url}/sr/calculator`,
    "",
    "| Destination | Country | Shoestring/day | Cozy Budget/day | Slow Comfort/day | Typical EU Flight |",
    "| :--- | :--- | :--- | :--- | :--- | :--- |",
    ...dests.map((d) => {
      const sum = (t: (typeof d.tiers)[number]) => t.stay + t.food + t.transport + t.fun;
      const link = d.slug ? `[${d.name}](${SITE.url}/guides/${d.slug})` : d.name;
      return `| ${link} | ${d.country} | €${sum(d.tiers[0])} | €${sum(d.tiers[1])} | €${sum(d.tiers[2])} | €${d.flightDefault} |`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
