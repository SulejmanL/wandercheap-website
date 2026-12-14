import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "../data/site";

export async function GET() {
  const guides = (await getCollection("guides")).sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime(),
  );

  return rss({
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    site: SITE.url,
    stylesheet: "/rss-style.xsl",
    items: guides.map((guide) => ({
      title: guide.data.title,
      pubDate: guide.data.pubDate,
      description: guide.data.description,
      link: `/guides/${guide.id}`,
    })),
  });
}
