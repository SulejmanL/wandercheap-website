export const SITE = {
  name: "WanderCheap",
  url: "https://wandercheap.com",
  email: "hello@wandercheap.com",
  tagline: "See the world. Keep your rent money.",
  description:
    "Practical 2027 budget travel guides for Europe and Asia, real EUR daily travel costs, underseat flight hacks, cozy stays under €25, and a free trip budget calculator.",
  author: "Sulejman Lekovic",
  newsletterWebhook: "https://n8n.srv1528732.hstgr.cloud/webhook/wandercheap-newsletter",
  // Public GA4 measurement ID (not a secret). Loaded only after the visitor accepts analytics.
  ga4Id: "G-4MQHDLB7Y9",
  // Public Pinterest domain-claim token (a meta tag value, not a secret).
  pinterestDomainVerify: "cf6833647e1069cf11a408d99d8b2e16",
  // Real profile URLs only. An empty string hides the link everywhere (footer, schema sameAs).
  social: {
    pinterest: "https://www.pinterest.com/wandercheaptravel/",
    instagram: "https://www.instagram.com/wandercheap.blog",
    facebook: "https://www.facebook.com/wandercheap",
  },
};

export type CategorySlug =
  | "destination-guides"
  | "flight-hacks"
  | "budget-stays"
  | "eat-like-a-local"
  | "nomad-slow-travel";

export interface CategoryInfo {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  blurb: string;
  badgeColor: string;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "destination-guides",
    label: "Destination Guides",
    shortLabel: "Destinations",
    blurb: "Estimated daily budgets, slow itineraries, and neighborhood picks with zero tourist-trap fluff.",
    badgeColor: "bg-teal-soft text-teal-deep border-teal/20",
  },
  {
    slug: "flight-hacks",
    label: "Flight Hacks",
    shortLabel: "Flight Hacks",
    blurb: "Positioning flights, carry-on Tetris, and pricing tricks that actually beat the algorithm.",
    badgeColor: "bg-terra-soft text-terra-deep border-terra/20",
  },
  {
    slug: "budget-stays",
    label: "Budget Stays",
    shortLabel: "Stays",
    blurb: "Cozy guesthouses, quiet boutique hostels, and how to sleep like a human for under €25.",
    badgeColor: "bg-amber-50 text-amber-900 border-amber-300/60",
  },
  {
    slug: "eat-like-a-local",
    label: "Eat Like a Local",
    shortLabel: "Food",
    blurb: "Plastic-stool street food, morning bakeries, and markets where €4 buys dinner and a story.",
    badgeColor: "bg-emerald-50 text-emerald-900 border-emerald-300/50",
  },
  {
    slug: "nomad-slow-travel",
    label: "Nomad & Slow Travel",
    shortLabel: "Nomad",
    blurb: "Working remotely from sunny places with fast Wi-Fi, monthly rent math, and zero burnout.",
    badgeColor: "bg-sky-50 text-sky-900 border-sky-300/50",
  },
];

export function getCategory(slug: string): CategoryInfo {
  return CATEGORIES.find((c) => c.slug === slug) ?? CATEGORIES[0];
}
