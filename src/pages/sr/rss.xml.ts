import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "../../data/site";
import { UI } from "../../data/i18n";

export async function GET() {
  const guides = (await getCollection("guidesSr")).sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime(),
  );

  return rss({
    title: `${SITE.name} — ${UI.sr.siteTagline}`,
    description: UI.sr.siteDesc,
    site: SITE.url,
    items: guides.map((guide) => ({
      title: guide.data.title,
      pubDate: guide.data.pubDate,
      description: guide.data.description,
      link: `/sr/guides/${guide.id}`,
    })),
  });
}
