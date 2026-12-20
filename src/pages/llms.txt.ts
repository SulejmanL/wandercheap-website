import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { SITE } from "../data/site";

export const GET: APIRoute = async () => {
  const enGuides = (await getCollection("guides")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
  const srGuides = (await getCollection("guidesSr")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const lines: string[] = [
    "# WanderCheap — Travel cheap around the world (Putuj jeftino oko sveta)",
    "",
    "> Cozy, honest budget travel guides, realistic EUR daily budgets, flight tricks, and a free 59+ city interactive trip budget calculator published in English (Travel cheap around the world) and Serbian (Putuj jeftino oko sveta).",
    "",
    "WanderCheap helps curious travelers explore Europe and the world comfortably without luxury markups or party-dorm burnout. Every guide lists real current prices in euros (EUR) for accommodation, local food, public transport, and sights.",
    "",
    "## Core Pages & Interactive Tools",
    "",
    `- [Home (English)](${SITE.url}/): Featured field dispatches, daily budget filters, and budget travel philosophy.`,
    `- [Početna / Putuj jeftino (Serbian)](${SITE.url}/sr): Srpska verzija sajta sa vodičima za jeftina putovanja i realnim cenama u evrima.`,
    `- [Interactive Trip Budget Calculator](${SITE.url}/calculator): Calculate realistic EUR trip costs across 59+ global destinations or any custom destination with editable daily prices.`,
    `- [Interaktivni kalkulator putnog budžeta (SR)](${SITE.url}/sr/calculator): Izračunaj realan trošak putovanja u evrima za 59+ gradova ili bilo koju destinaciju po želji.`,
    `- [Start Here](${SITE.url}/start-here): Curated starting roadmap for first-time readers.`,
    `- [All Field Guides & Search](${SITE.url}/guides): Full searchable library of all guides.`,
    "",
    "## English Field Guides",
    "",
    ...enGuides.map(
      (g) =>
        `- [${g.data.title}](${SITE.url}/guides/${g.id}) ([Markdown](${SITE.url}/md/guides/${g.id}.md)): ${g.data.budgetBadge} (${g.data.region}). ${g.data.description}`,
    ),
    "",
    "## Serbian Field Guides (Putuj jeftino)",
    "",
    ...srGuides.map(
      (g) =>
        `- [${g.data.title}](${SITE.url}/sr/guides/${g.id}) ([Markdown](${SITE.url}/md/sr/guides/${g.id}.md)): ${g.data.budgetBadge} (${g.data.region}). ${g.data.description}`,
    ),
    "",
    "## Machine-Readable Feeds & Policies",
    "",
    `- [MCP Server Card (SEP-1649)](${SITE.url}/.well-known/mcp/server-card.json): Discovery metadata for WanderCheap's read-only Streamable HTTP MCP server (${SITE.url}/mcp).`,
    `- [Structured Guides JSON Index](${SITE.url}/guides-index.json): Machine-readable JSON catalog of all English and Serbian guides with EUR budgets.`,
    `- [Markdown Calculator Dataset](${SITE.url}/md/calculator.md): Complete 59+ city daily EUR budget reference table.`,
    `- [RSS Feed (English)](${SITE.url}/rss.xml): Standard RSS 2.0 feed.`,
    `- [RSS Feed (Serbian)](${SITE.url}/sr/rss.xml): Srpski RSS 2.0 feed.`,
    `- [About WanderCheap](${SITE.url}/about): Editorial methodology and author background.`,
    `- [Contact](${SITE.url}/contact): Reach the editor at ${SITE.email}.`,
    `- [Privacy Policy](${SITE.url}/privacy): Privacy and zero-tracker commitment.`,
    `- [Terms of Use](${SITE.url}/terms): Content usage and live travel pricing notes.`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
