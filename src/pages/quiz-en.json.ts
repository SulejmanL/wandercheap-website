import type { APIRoute } from "astro";
import { getFullPriceQuiz } from "../data/priceQuizBank";

export const GET: APIRoute = async () => {
  return new Response(JSON.stringify(getFullPriceQuiz("en")), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
