import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { SITE } from "../../data/site";

export const GET: APIRoute = async () => {
  const guides = (await getCollection("guides")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const lines = [
    "# WanderCheap: See the world. Keep your rent money.",
    "",
    `> ${SITE.description}`,
    "",
    `- **Canonical URL**: ${SITE.url}/`,
    `- **Serbian Version (Putuj lagano)**: ${SITE.url}/sr`,
    `- **Interactive Trip Budget Calculator (59+ Cities)**: ${SITE.url}/calculator`,
    `- **Contact Email**: ${SITE.email}`,
    `- **Agent Index**: ${SITE.url}/llms.txt`,
    "",
    "## Latest Budget Travel Field Guides (EUR)",
    "",
    ...guides.map(
      (g) =>
        `- [${g.data.title}](${SITE.url}/guides/${g.id}) (${g.data.budgetBadge}, ${g.data.region}): ${g.data.description}`,
    ),
    "",
    "## Tools, About & Legal",
    "",
    `- [Start Here](${SITE.url}/start-here)`,
    `- [Trip Budget Calculator](${SITE.url}/calculator)`,
    `- [All Guides](${SITE.url}/guides)`,
    `- [About WanderCheap](${SITE.url}/about)`,
    `- [Contact](${SITE.url}/contact)`,
    `- [Privacy Policy](${SITE.url}/privacy)`,
    `- [Terms of Use](${SITE.url}/terms)`,
    `- [RSS Feed](${SITE.url}/rss.xml)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
