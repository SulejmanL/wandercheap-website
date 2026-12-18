import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const budgetTierSchema = z.object({
  label: z.string(),
  total: z.number(),
  stay: z.string(),
  food: z.string(),
  transport: z.string(),
  fun: z.string(),
  vibe: z.string(),
});

const guideSchema = z.object({
  title: z.string(),
  seoTitle: z.string().max(52).optional(),
  subtitle: z.string(),
  description: z.string(),
  category: z.enum([
    "destination-guides",
    "flight-hacks",
    "budget-stays",
    "eat-like-a-local",
    "nomad-slow-travel",
  ]),
  region: z.string(),
  pillar: z.string().optional(),
  budgetBadge: z.string(),
  dailyBudgetNum: z.number(),
  readTime: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  heroImage: z.string(),
  heroAlt: z.string(),
  featured: z.boolean().default(false),
  quickFacts: z.object({
    bestTime: z.string(),
    sweetSpot: z.string(),
    currency: z.string(),
    coffeePrice: z.string(),
  }),
  quickJoke: z.string(),
  aiNote: z.string().optional(),
  visited: z.boolean().default(false),
  firstHandNotes: z.string().optional(),
  budgetTiers: z.array(budgetTierSchema).optional(),
  faq: z
    .array(
      z.object({
        q: z.string(),
        a: z.string(),
      }),
    )
    .optional(),
});

const guides = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides" }),
  schema: guideSchema,
});

const guidesSr = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides-sr" }),
  schema: guideSchema,
});

export const collections = { guides, guidesSr };
