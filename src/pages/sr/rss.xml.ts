import { existsSync, statSync } from "node:fs";
import path from "node:path";
import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "../../data/site";
import { UI } from "../../data/i18n";

export async function GET() {
  const guides = (await getCollection("guidesSr")).sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime(),
  );

  return rss({
    title: UI.sr.siteTitle,
    description: UI.sr.siteDesc,
    site: SITE.url,
    trailingSlash: false,
    items: guides.map((guide) => {
      const pinPath = path.resolve(process.cwd(), "public/pinterest", `${guide.id}.jpg`);
      const hasPin = existsSync(pinPath);
      return {
        title: guide.data.title,
        pubDate: guide.data.pubDate,
        description: guide.data.description,
        link: `/sr/guides/${guide.id}`,
        ...(hasPin
          ? {
              enclosure: {
                url: `${SITE.url}/pinterest/${guide.id}.jpg`,
                length: statSync(pinPath).size,
                type: "image/jpeg",
              },
            }
          : {}),
      };
    }),
  });
}
