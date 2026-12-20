import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { SITE } from "../../data/site";

export const GET: APIRoute = async () => {
  const guides = (await getCollection("guidesSr")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const lines = [
    "# Putuj jeftino oko sveta | WanderCheap",
    "",
    "> Putuj jeftino oko sveta: vodiči za jeftina putovanja sa realnim dnevnim budžetima u evrima, trikovi za jeftine letove, lokalna hrana i miran smeštaj bez turističkih zamki.",
    "",
    `- **Adresa**: ${SITE.url}/sr`,
    `- **Engleska verzija**: ${SITE.url}/`,
    `- **Kalkulator putnog budžeta (59+ gradova)**: ${SITE.url}/sr/calculator`,
    `- **Kontakt email**: ${SITE.email}`,
    `- **Agent indeks**: ${SITE.url}/llms.txt`,
    "",
    "## Najnoviji vodiči za jeftina putovanja (EUR)",
    "",
    ...guides.map(
      (g) =>
        `- [${g.data.title}](${SITE.url}/sr/guides/${g.id}) (${g.data.budgetBadge}, ${g.data.region}): ${g.data.description}`,
    ),
    "",
    "## Alati, O nama i Uslovi",
    "",
    `- [Odakle početi](${SITE.url}/sr/start-here)`,
    `- [Kalkulator putovanja](${SITE.url}/sr/calculator)`,
    `- [Svi vodiči](${SITE.url}/sr/guides)`,
    `- [O nama](${SITE.url}/sr/about)`,
    `- [Kontakt](${SITE.url}/sr/contact)`,
    `- [Politika privatnosti](${SITE.url}/sr/privacy)`,
    `- [Uslovi korišćenja](${SITE.url}/sr/terms)`,
    `- [RSS Feed](${SITE.url}/sr/rss.xml)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
