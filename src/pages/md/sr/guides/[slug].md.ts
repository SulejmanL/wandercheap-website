import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { renderGuideMarkdown } from "../../../../data/markdownRender";

export const getStaticPaths: GetStaticPaths = async () => {
  const guides = await getCollection("guidesSr");
  return guides.map((guide) => ({
    params: { slug: guide.id },
    props: { guide },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const md = renderGuideMarkdown(props.guide, "sr");
  return new Response(md, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
