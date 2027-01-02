import type { Lang } from "./i18n";

/**
 * Central Affiliate Configuration for WanderCheap.
 * Drop your approved partner IDs here once registered (no other code changes required):
 * - travelpayoutsMarker: Your Travelpayouts Partner Marker ID (e.g. "543210")
 * - travelpayoutsBookingProgramId: Travelpayouts Booking.com program ID if using tp.media (default "2076")
 * - travelpayoutsKiwiProgramId: Travelpayouts Kiwi.com program ID if using tp.media (default "111")
 * - bookingAid: Direct Booking.com Affiliate ID (`aid`) if approved directly
 * - skyscannerAssociateId: Skyscanner / Impact associate ID
 * - eskyPartnerId: eSky Partner ID (`partner_id`)
 */
export const AFFILIATE_CONFIG = {
  travelpayoutsMarker: "825659",
  travelpayoutsTrs: "620640",
  bookingAid: "",
  stay22Aid: "6b26f7133af9d25955851b25",
  skyscannerAssociateId: "",
  kiwiAffilId: "",
  eskyPartnerId: "",
} as const;

export const AFFILIATE_REL = "sponsored nofollow noopener noreferrer";

/**
 * Direct Travelpayouts short links (`*.tpo.mx`) generated from dashboard.
 * Kept centralized here for contextual inline recommendations and comparison guides.
 */
export const TRAVELPAYOUTS_PARTNER_LINKS = {
  yesim: "https://yesim.tpo.mx/Oull6TlT",
  saily: "https://saily.tpo.mx/N5fApOFk",
  airalo: "https://airalo.tpo.mx/MyoMVqYk",
  localrent: "https://localrent.tpo.mx/QJnmxq9h",
  tiqets: "https://tiqets.tpo.mx/OcFHsqgA",
  klook: "https://klook.tpo.mx/BcN3UlPC",
  wegotrip: "https://wegotrip.tpo.mx/GbE3cFOk",
  kiwitaxi: "https://kiwi.tpo.mx/E1J9y8Iw",
} as const;

export type DestMacroRegion = "eu" | "med" | "balkans" | "mena" | "asia" | "americas";
export type SeasonProfile = "mediterranean" | "city-europe" | "alpine-north" | "tropical-asia" | "winter-sun";

/**
 * 12-month accommodation & flight multipliers (index 0 = Jan ... 11 = Dec).
 * Base 1.00 = shoulder-season benchmark shown in WanderCheap guides (May / Oct).
 */
export const SEASON_PROFILES: Record<
  SeasonProfile,
  { stay: [number, number, number, number, number, number, number, number, number, number, number, number]; flight: [number, number, number, number, number, number, number, number, number, number, number, number] }
> = {
  mediterranean: {
    stay: [0.76, 0.78, 0.86, 0.96, 1.0, 1.18, 1.38, 1.42, 1.14, 1.0, 0.82, 0.8],
    flight: [0.78, 0.8, 0.88, 0.98, 1.0, 1.16, 1.34, 1.38, 1.1, 0.98, 0.82, 0.92],
  },
  "city-europe": {
    stay: [0.8, 0.82, 0.9, 0.98, 1.02, 1.12, 1.18, 1.16, 1.06, 1.0, 0.88, 1.14],
    flight: [0.8, 0.82, 0.9, 0.98, 1.0, 1.12, 1.22, 1.24, 1.04, 0.98, 0.86, 1.18],
  },
  "alpine-north": {
    stay: [1.12, 1.14, 1.02, 0.9, 0.96, 1.14, 1.28, 1.28, 1.02, 0.92, 0.86, 1.18],
    flight: [1.04, 1.06, 0.96, 0.92, 0.98, 1.12, 1.26, 1.26, 1.0, 0.92, 0.86, 1.16],
  },
  "tropical-asia": {
    stay: [1.22, 1.18, 1.06, 0.98, 0.86, 0.84, 0.9, 0.92, 0.82, 0.9, 1.04, 1.24],
    flight: [1.16, 1.1, 1.02, 0.98, 0.9, 0.94, 1.08, 1.1, 0.88, 0.94, 1.04, 1.26],
  },
  "winter-sun": {
    stay: [1.06, 1.08, 1.04, 1.0, 0.96, 0.98, 1.12, 1.16, 1.02, 1.0, 0.98, 1.14],
    flight: [1.04, 1.06, 1.02, 1.0, 0.96, 1.02, 1.18, 1.22, 1.0, 1.0, 0.98, 1.18],
  },
};

/** Map guide slugs to destination booking queries & IATA codes for guide-level CTAs */
export const GUIDE_BOOKING_META: Record<
  string,
  { cityEn: string; citySr: string; bookingQuery: string; iata: string; defaultOriginEn: string; defaultOriginSr: string }
> = {
  "balkans-budget-guide": {
    cityEn: "Kotor & Sarajevo",
    citySr: "Kotor i Sarajevo",
    bookingQuery: "Kotor, Montenegro",
    iata: "TIV",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "albania-budget-guide": {
    cityEn: "Albania & Riviera",
    citySr: "Albanija i Rivijera",
    bookingQuery: "Himare, Albania",
    iata: "TIA",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "budapest-budget-guide": {
    cityEn: "Budapest",
    citySr: "Budimpešta",
    bookingQuery: "Budapest, Hungary",
    iata: "BUD",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "malta-valletta-gozo-guide": {
    cityEn: "Malta & Gozo",
    citySr: "Malta i Gozo",
    bookingQuery: "Valletta, Malta",
    iata: "MLA",
    defaultOriginEn: "LON",
    defaultOriginSr: "INI",
  },
  "thessaloniki-greece-budget-guide": {
    cityEn: "Thessaloniki",
    citySr: "Solun",
    bookingQuery: "Thessaloniki, Greece",
    iata: "SKG",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "madeira-budget-guide": {
    cityEn: "Madeira (Funchal)",
    citySr: "Madeira (Funšal)",
    bookingQuery: "Funchal, Madeira, Portugal",
    iata: "FNC",
    defaultOriginEn: "LON",
    defaultOriginSr: "BUD",
  },
  "palermo-sicily-budget-guide": {
    cityEn: "Palermo, Sicily",
    citySr: "Palermo, Sicilija",
    bookingQuery: "Palermo, Sicily, Italy",
    iata: "PMO",
    defaultOriginEn: "LON",
    defaultOriginSr: "BUD",
  },
  "rome-budget-guide": {
    cityEn: "Rome",
    citySr: "Rim",
    bookingQuery: "Rome, Italy",
    iata: "FCO",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "andalusia-spring-budget-guide": {
    cityEn: "Granada & Andalusia",
    citySr: "Granada i Andaluzija",
    bookingQuery: "Granada, Spain",
    iata: "AGP",
    defaultOriginEn: "LON",
    defaultOriginSr: "BUD",
  },
  "plovdiv-bulgaria-budget-guide": {
    cityEn: "Plovdiv",
    citySr: "Plovdiv",
    bookingQuery: "Plovdiv, Bulgaria",
    iata: "SOF",
    defaultOriginEn: "LON",
    defaultOriginSr: "INI",
  },
  "shoulder-season-portugal": {
    cityEn: "Porto & Portugal",
    citySr: "Porto i Portugal",
    bookingQuery: "Porto, Portugal",
    iata: "OPO",
    defaultOriginEn: "LON",
    defaultOriginSr: "BUD",
  },
  "tbilisi-georgia-budget-guide": {
    cityEn: "Tbilisi, Georgia",
    citySr: "Tbilisi, Gruzija",
    bookingQuery: "Tbilisi, Georgia",
    iata: "TBS",
    defaultOriginEn: "BER",
    defaultOriginSr: "BUD",
  },
  "istanbul-budget-guide": {
    cityEn: "Istanbul",
    citySr: "Istanbul",
    bookingQuery: "Istanbul, Turkey",
    iata: "IST",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "athens-greek-islands-budget-guide": {
    cityEn: "Athens & Islands",
    citySr: "Atina i ostrva",
    bookingQuery: "Athens, Greece",
    iata: "ATH",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "cheapest-greek-islands-without-a-car": {
    cityEn: "Greek Islands",
    citySr: "Grčka ostrva",
    bookingQuery: "Naxos, Greece",
    iata: "ATH",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "northern-thailand-budget-guide": {
    cityEn: "Chiang Mai",
    citySr: "Čijang Maj",
    bookingQuery: "Chiang Mai, Thailand",
    iata: "CNX",
    defaultOriginEn: "LON",
    defaultOriginSr: "VIE",
  },
  "cheapest-places-to-travel-europe": {
    cityEn: "Budget Europe",
    citySr: "Povoljna Evropa",
    bookingQuery: "Budapest, Hungary",
    iata: "BUD",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "cheap-digital-nomad-cities-europe": {
    cityEn: "Plovdiv & Bansko",
    citySr: "Plovdiv i Bansko",
    bookingQuery: "Bansko, Bulgaria",
    iata: "SOF",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "prague-budget-guide": {
    cityEn: "Prague",
    citySr: "Prag",
    bookingQuery: "Prague, Czech Republic",
    iata: "PRG",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
  "montenegro-budget-guide": {
    cityEn: "Kotor & Bay",
    citySr: "Kotor i Boka",
    bookingQuery: "Kotor, Montenegro",
    iata: "TIV",
    defaultOriginEn: "LON",
    defaultOriginSr: "BEG",
  },
};

/** Compute default sample check-in/check-out dates ~6 weeks out (or in chosen monthIndex) */
export function getSampleTripDates(days = 7, monthIndex: number | null = null): {
  checkin: string;
  checkout: string;
  skyIn: string;
  skyOut: string;
} {
  const now = new Date();
  let start: Date;
  if (monthIndex !== null && monthIndex >= 0 && monthIndex <= 11) {
    let year = now.getFullYear();
    const candidate = new Date(Date.UTC(year, monthIndex, 10));
    if (candidate.getTime() < now.getTime() + 7 * 86400000) {
      year += 1;
    }
    start = new Date(Date.UTC(year, monthIndex, 10));
  } else {
    start = new Date(now.getTime() + 42 * 86400000);
  }
  const end = new Date(start.getTime() + Math.max(1, days) * 86400000);

  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const sky = (d: Date) => iso(d).slice(2).replace(/-/g, "");

  return {
    checkin: iso(start),
    checkout: iso(end),
    skyIn: sky(start),
    skyOut: sky(end),
  };
}

export function buildBookingUrl(opts: {
  query: string;
  checkin?: string;
  checkout?: string;
  adults?: number;
  rooms?: number;
  lang?: Lang;
}): string {
  const params = new URLSearchParams({
    ss: opts.query,
    selected_currency: "EUR",
    group_adults: String(Math.max(1, opts.adults ?? 2)),
    no_rooms: String(Math.max(1, opts.rooms ?? 1)),
    lang: opts.lang === "sr" ? "sr" : "en-us",
    nflt: "review_score=80",
    order: "review_score_and_price",
  });
  if (opts.checkin && opts.checkout) {
    params.set("checkin", opts.checkin);
    params.set("checkout", opts.checkout);
  }
  if (AFFILIATE_CONFIG.bookingAid) {
    params.set("aid", AFFILIATE_CONFIG.bookingAid);
  }
  return `https://www.booking.com/searchresults.html?${params.toString()}`;
}

export function buildKiwiUrl(opts: {
  originIata?: string;
  destIata?: string;
  checkin?: string;
  checkout?: string;
  adults?: number;
}): string {
  const orig = opts.originIata && opts.originIata !== "NONE" ? opts.originIata : "LON";
  const dest = opts.destIata && opts.destIata.length === 3 ? opts.destIata : "anywhere";
  const params = new URLSearchParams({
    from: orig,
    to: dest,
    adults: String(Math.max(1, opts.adults ?? 2)),
    currency: "eur",
  });
  if (opts.checkin) params.set("departure", opts.checkin);
  if (opts.checkout) params.set("return", opts.checkout);
  if (AFFILIATE_CONFIG.kiwiAffilId) params.set("affilid", AFFILIATE_CONFIG.kiwiAffilId);
  if (AFFILIATE_CONFIG.travelpayoutsMarker) params.set("shmarker", AFFILIATE_CONFIG.travelpayoutsMarker);
  return `https://www.kiwi.com/deep?${params.toString()}`;
}

export function buildAviasalesUrl(
  opts: {
    originIata?: string;
    destIata?: string;
    checkin?: string;
    checkout?: string;
    adults?: number;
  } = {},
): string {
  const orig = (opts.originIata && opts.originIata !== "NONE" ? opts.originIata : "LON").toUpperCase();
  const dest = (opts.destIata || "").toUpperCase();
  const adults = Math.max(1, Math.min(9, opts.adults ?? 2));
  const toDdMm = (iso?: string) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
    return `${iso.slice(8, 10)}${iso.slice(5, 7)}`;
  };
  const depDdMm = toDdMm(opts.checkin);
  const retDdMm = toDdMm(opts.checkout);
  const qp = new URLSearchParams({ currency: "eur" });
  if (AFFILIATE_CONFIG.travelpayoutsMarker) {
    qp.set("marker", AFFILIATE_CONFIG.travelpayoutsMarker);
  }
  if (/^[A-Z]{3}$/.test(orig) && /^[A-Z]{3}$/.test(dest) && orig !== dest && depDdMm) {
    const searchCode = `${orig}${depDdMm}${dest}${retDdMm}${adults}`;
    return `https://www.aviasales.com/search/${searchCode}?${qp.toString()}`;
  }
  return `https://www.aviasales.com/?${qp.toString()}`;
}

export function buildEskyUrl(
  opts: {
    originIata?: string;
    destIata?: string;
    checkin?: string;
    checkout?: string;
    adults?: number;
    lang?: Lang;
  } = {},
): string {
  const isSr = opts.lang === "sr";
  const orig = (opts.originIata && opts.originIata !== "NONE" ? opts.originIata : isSr ? "BEG" : "LON").toUpperCase();
  const dest = (opts.destIata || "").toUpperCase();

  if (/^[A-Z]{3}$/.test(orig) && /^[A-Z]{3}$/.test(dest) && orig !== dest) {
    const dates =
      opts.checkin && opts.checkout
        ? { checkin: opts.checkin, checkout: opts.checkout }
        : getSampleTripDates(7, null);
    const selectBase = isSr ? "https://www2.esky.rs/flights/select" : "https://www2.esky.com/flights/select";
    const params = new URLSearchParams({
      ot: "RoundTrip",
      "tr[0][d]": orig,
      "tr[0][a]": dest,
      "tr[0][dd]": dates.checkin,
      "tr[1][d]": dest,
      "tr[1][a]": orig,
      "tr[1][dd]": dates.checkout,
      pa: String(Math.max(1, Math.min(9, opts.adults ?? 2))),
      py: "0",
      pc: "0",
      pi: "0",
      sc: "economy",
    });
    if (AFFILIATE_CONFIG.eskyPartnerId) {
      params.set("partner_id", AFFILIATE_CONFIG.eskyPartnerId);
    }
    return `${selectBase}?${params.toString()}`;
  }

  const fallbackBase = isSr ? "https://www.esky.rs/avionske-karte" : "https://www.esky.com/";
  if (AFFILIATE_CONFIG.eskyPartnerId) {
    return `${fallbackBase}?partner_id=${encodeURIComponent(AFFILIATE_CONFIG.eskyPartnerId)}`;
  }
  return fallbackBase;
}
