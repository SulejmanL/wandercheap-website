import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { SITE } from "../data/site";

export const GET: APIRoute = async () => {
  const enGuides = (await getCollection("guides")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
  const srGuides = (await getCollection("guidesSr")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const mapEntry = (
    g: CollectionEntry<"guides"> | CollectionEntry<"guidesSr">,
    lang: "en" | "sr",
  ) => ({
    id: g.id,
    lang,
    title: g.data.title,
    description: g.data.description,
    category: g.data.category,
    region: g.data.region,
    budgetBadge: g.data.budgetBadge,
    dailyBudgetEur: g.data.dailyBudgetNum,
    readTime: g.data.readTime,
    url: `${SITE.url}${lang === "sr" ? "/sr" : ""}/guides/${g.id}`,
    markdownUrl: `${SITE.url}/md${lang === "sr" ? "/sr" : ""}/guides/${g.id}.md`,
    pinImage: `${SITE.url}/pinterest/${g.id}.jpg`,
  });

  const payload = {
    site: SITE.name,
    alternateName: "Putuj jeftino",
    slogan: "Travel cheap around the world",
    url: SITE.url,
    email: SITE.email,
    currency: "EUR",
    guides: [
      ...enGuides.map((g) => mapEntry(g, "en")),
      ...srGuides.map((g) => mapEntry(g, "sr")),
    ],
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
