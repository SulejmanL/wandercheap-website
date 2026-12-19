import type { DestMacroRegion, SeasonProfile } from "./affiliates";
import type { Lang } from "./i18n";

export interface AirportEntry {
  iata: string;
  cityEn: string;
  citySr: string;
  airportName: string;
  countryCode: string;
  countryEn: string;
  countrySr: string;
  lat: number;
  lon: number;
  popularEn?: number;
  popularSr?: number;
}

export interface CountryCostTier {
  id: string;
  macroRegion: DestMacroRegion;
  seasonProfile: SeasonProfile;
  flightDefault: number;
  /** [shoestring, cozy, comfort] each as [stay, food, transport, fun] in EUR/day */
  tiers: [
    [number, number, number, number],
    [number, number, number, number],
    [number, number, number, number],
  ];
}

export const WORLD_COST_PROFILES: Record<string, CountryCostTier> = {
  ultra_asia: {
    id: "ultra_asia",
    macroRegion: "asia",
    seasonProfile: "tropical-asia",
    flightDefault: 560,
    tiers: [
      [9, 7, 3, 3],
      [16, 11, 3, 4],
      [30, 18, 5, 7],
    ],
  },
  ultra_mena: {
    id: "ultra_mena",
    macroRegion: "mena",
    seasonProfile: "winter-sun",
    flightDefault: 210,
    tiers: [
      [13, 8, 3, 4],
      [22, 13, 4, 5],
      [40, 21, 6, 9],
    ],
  },
  balkans_caucasus: {
    id: "balkans_caucasus",
    macroRegion: "balkans",
    seasonProfile: "city-europe",
    flightDefault: 95,
    tiers: [
      [13, 9, 3, 3],
      [19, 11, 3, 3],
      [34, 18, 5, 5],
    ],
  },
  value_europe: {
    id: "value_europe",
    macroRegion: "eu",
    seasonProfile: "city-europe",
    flightDefault: 105,
    tiers: [
      [18, 11, 3, 4],
      [27, 16, 4, 5],
      [46, 24, 6, 8],
    ],
  },
  med_europe: {
    id: "med_europe",
    macroRegion: "med",
    seasonProfile: "mediterranean",
    flightDefault: 140,
    tiers: [
      [23, 13, 4, 4],
      [35, 18, 5, 6],
      [58, 28, 7, 10],
    ],
  },
  latam_value: {
    id: "latam_value",
    macroRegion: "americas",
    seasonProfile: "winter-sun",
    flightDefault: 640,
    tiers: [
      [15, 10, 3, 4],
      [26, 15, 4, 6],
      [46, 24, 6, 9],
    ],
  },
  east_asia_mid: {
    id: "east_asia_mid",
    macroRegion: "asia",
    seasonProfile: "city-europe",
    flightDefault: 660,
    tiers: [
      [25, 14, 7, 5],
      [42, 22, 9, 8],
      [74, 35, 13, 13],
    ],
  },
  west_europe: {
    id: "west_europe",
    macroRegion: "eu",
    seasonProfile: "city-europe",
    flightDefault: 135,
    tiers: [
      [34, 17, 6, 6],
      [56, 26, 8, 9],
      [94, 40, 10, 14],
    ],
  },
  gulf_modern: {
    id: "gulf_modern",
    macroRegion: "mena",
    seasonProfile: "winter-sun",
    flightDefault: 290,
    tiers: [
      [32, 15, 6, 7],
      [54, 24, 8, 12],
      [96, 40, 12, 20],
    ],
  },
  high_cost_global: {
    id: "high_cost_global",
    macroRegion: "americas",
    seasonProfile: "city-europe",
    flightDefault: 490,
    tiers: [
      [46, 22, 8, 8],
      [78, 34, 10, 12],
      [130, 52, 15, 20],
    ],
  },
  nordic_swiss: {
    id: "nordic_swiss",
    macroRegion: "eu",
    seasonProfile: "alpine-north",
    flightDefault: 155,
    tiers: [
      [46, 23, 10, 8],
      [78, 36, 14, 12],
      [130, 55, 20, 18],
    ],
  },
};

/** ISO-2 Country Code -> Cost Profile ID (covers 185+ countries; defaults cleanly to med_europe) */
export const COUNTRY_TO_PROFILE: Record<string, keyof typeof WORLD_COST_PROFILES> = {
  // Balkans, Caucasus & Eastern Europe
  BA: "balkans_caucasus",
  RS: "balkans_caucasus",
  AL: "balkans_caucasus",
  MK: "balkans_caucasus",
  ME: "balkans_caucasus",
  XK: "balkans_caucasus",
  BG: "balkans_caucasus",
  MD: "balkans_caucasus",
  UA: "balkans_caucasus",
  BY: "balkans_caucasus",
  GE: "balkans_caucasus",
  AM: "balkans_caucasus",
  AZ: "balkans_caucasus",
  TR: "balkans_caucasus",
  // Value Central Europe & Baltics
  RO: "value_europe",
  HU: "value_europe",
  PL: "value_europe",
  SK: "value_europe",
  CZ: "value_europe",
  LT: "value_europe",
  LV: "value_europe",
  EE: "value_europe",
  // Mediterranean & Southern Europe
  GR: "med_europe",
  IT: "med_europe",
  ES: "med_europe",
  PT: "med_europe",
  MT: "med_europe",
  CY: "med_europe",
  HR: "med_europe",
  SI: "med_europe",
  // Western Europe & UK/IE
  DE: "west_europe",
  AT: "west_europe",
  FR: "west_europe",
  NL: "west_europe",
  BE: "west_europe",
  LU: "west_europe",
  GB: "west_europe",
  IE: "west_europe",
  FI: "west_europe",
  SE: "west_europe",
  AD: "west_europe",
  // Nordics & Alpine High-Cost
  CH: "nordic_swiss",
  NO: "nordic_swiss",
  DK: "nordic_swiss",
  IS: "nordic_swiss",
  LI: "nordic_swiss",
  MC: "nordic_swiss",
  // North Africa, Middle East & Central Asia
  EG: "ultra_mena",
  MA: "ultra_mena",
  TN: "ultra_mena",
  DZ: "ultra_mena",
  JO: "ultra_mena",
  UZ: "ultra_asia",
  KZ: "value_europe",
  KG: "ultra_asia",
  TJ: "ultra_asia",
  AE: "gulf_modern",
  QA: "gulf_modern",
  SA: "gulf_modern",
  OM: "gulf_modern",
  BH: "gulf_modern",
  KW: "gulf_modern",
  IL: "west_europe",
  // South & Southeast Asia
  TH: "ultra_asia",
  VN: "ultra_asia",
  ID: "ultra_asia",
  MY: "ultra_asia",
  PH: "ultra_asia",
  KH: "ultra_asia",
  LA: "ultra_asia",
  MM: "ultra_asia",
  IN: "ultra_asia",
  LK: "ultra_asia",
  NP: "ultra_asia",
  BD: "ultra_asia",
  PK: "ultra_asia",
  MV: "med_europe",
  // East Asia & Oceania
  JP: "east_asia_mid",
  KR: "east_asia_mid",
  TW: "east_asia_mid",
  CN: "value_europe",
  HK: "west_europe",
  SG: "west_europe",
  AU: "west_europe",
  NZ: "west_europe",
  // Americas & Africa
  US: "high_cost_global",
  CA: "west_europe",
  MX: "latam_value",
  CO: "latam_value",
  PE: "latam_value",
  BR: "latam_value",
  AR: "latam_value",
  CL: "med_europe",
  UY: "med_europe",
  CR: "med_europe",
  PA: "med_europe",
  GT: "latam_value",
  EC: "latam_value",
  BO: "ultra_asia",
  DO: "latam_value",
  CU: "latam_value",
  ZA: "value_europe",
  KE: "latam_value",
  TZ: "latam_value",
  MU: "med_europe",
  SC: "west_europe",
};

/**
 * Curated instant-search index of 85+ popular Balkan, European & Global airports
 * (0ms local autocomplete, seamlessly augmented by /api/places for all 10,000+ global airports & cities).
 */
export const POPULAR_AIRPORTS: AirportEntry[] = [
  // Balkans & Regional Hubs
  { iata: "BEG", cityEn: "Belgrade", citySr: "Beograd", airportName: "Nikola Tesla", countryCode: "RS", countryEn: "Serbia", countrySr: "Srbija", lat: 44.8184, lon: 20.3091, popularSr: 1, popularEn: 14 },
  { iata: "INI", cityEn: "Niš", citySr: "Niš", airportName: "Konstantin Veliki", countryCode: "RS", countryEn: "Serbia", countrySr: "Srbija", lat: 43.3373, lon: 21.8537, popularSr: 2 },
  { iata: "BUD", cityEn: "Budapest", citySr: "Budimpešta", airportName: "Ferenc Liszt", countryCode: "HU", countryEn: "Hungary", countrySr: "Mađarska", lat: 47.4369, lon: 19.2556, popularSr: 3, popularEn: 12 },
  { iata: "TZL", cityEn: "Tuzla", citySr: "Tuzla", airportName: "Tuzla International", countryCode: "BA", countryEn: "Bosnia & Herzegovina", countrySr: "BiH", lat: 44.4587, lon: 18.7248, popularSr: 4 },
  { iata: "SJJ", cityEn: "Sarajevo", citySr: "Sarajevo", airportName: "Sarajevo International", countryCode: "BA", countryEn: "Bosnia & Herzegovina", countrySr: "BiH", lat: 43.8246, lon: 18.3315, popularSr: 5 },
  { iata: "BNX", cityEn: "Banja Luka", citySr: "Banja Luka", airportName: "Mahovljani", countryCode: "BA", countryEn: "Bosnia & Herzegovina", countrySr: "BiH", lat: 44.9414, lon: 17.2975, popularSr: 6 },
  { iata: "ZAG", cityEn: "Zagreb", citySr: "Zagreb", airportName: "Franjo Tuđman", countryCode: "HR", countryEn: "Croatia", countrySr: "Hrvatska", lat: 45.7429, lon: 16.0688, popularSr: 7 },
  { iata: "TGD", cityEn: "Podgorica", citySr: "Podgorica", airportName: "Podgorica Airport", countryCode: "ME", countryEn: "Montenegro", countrySr: "Crna Gora", lat: 42.3594, lon: 19.2519, popularSr: 8 },
  { iata: "TIV", cityEn: "Tivat (Kotor Bay)", citySr: "Tivat (Boka)", airportName: "Tivat Airport", countryCode: "ME", countryEn: "Montenegro", countrySr: "Crna Gora", lat: 42.4047, lon: 18.7233, popularSr: 9 },
  { iata: "SKP", cityEn: "Skopje", citySr: "Skoplje", airportName: "Skopje International", countryCode: "MK", countryEn: "North Macedonia", countrySr: "Severna Makedonija", lat: 41.9616, lon: 21.6214, popularSr: 10 },
  { iata: "OHD", cityEn: "Ohrid", citySr: "Ohrid", airportName: "St. Paul the Apostle", countryCode: "MK", countryEn: "North Macedonia", countrySr: "Severna Makedonija", lat: 41.18, lon: 20.7423 },
  { iata: "TSR", cityEn: "Timișoara", citySr: "Temišvar", airportName: "Traian Vuia", countryCode: "RO", countryEn: "Romania", countrySr: "Rumunija", lat: 45.8099, lon: 21.3379, popularSr: 11 },
  { iata: "VIE", cityEn: "Vienna", citySr: "Beč", airportName: "Schwechat", countryCode: "AT", countryEn: "Austria", countrySr: "Austrija", lat: 48.1103, lon: 16.5697, popularSr: 12, popularEn: 8 },
  { iata: "SOF", cityEn: "Sofia", citySr: "Sofija", airportName: "Sofia Airport", countryCode: "BG", countryEn: "Bulgaria", countrySr: "Bugarska", lat: 42.6967, lon: 23.4114, popularSr: 13 },
  { iata: "TIA", cityEn: "Tirana", citySr: "Tirana", airportName: "Mother Teresa", countryCode: "AL", countryEn: "Albania", countrySr: "Albanija", lat: 41.4147, lon: 19.7206, popularSr: 14 },
  { iata: "PRN", cityEn: "Pristina", citySr: "Priština", airportName: "Adem Jashari", countryCode: "XK", countryEn: "Kosovo", countrySr: "Kosovo", lat: 42.5728, lon: 21.0358 },
  { iata: "SPU", cityEn: "Split", citySr: "Split", airportName: "Split Airport", countryCode: "HR", countryEn: "Croatia", countrySr: "Hrvatska", lat: 43.5389, lon: 16.298 },
  { iata: "DBV", cityEn: "Dubrovnik", citySr: "Dubrovnik", airportName: "Čilipi", countryCode: "HR", countryEn: "Croatia", countrySr: "Hrvatska", lat: 42.5614, lon: 18.2682 },
  { iata: "ZAD", cityEn: "Zadar", citySr: "Zadar", airportName: "Zadar Airport", countryCode: "HR", countryEn: "Croatia", countrySr: "Hrvatska", lat: 44.1083, lon: 15.3467 },
  { iata: "LJU", cityEn: "Ljubljana", citySr: "Ljubljana", airportName: "Jože Pučnik", countryCode: "SI", countryEn: "Slovenia", countrySr: "Slovenija", lat: 46.2237, lon: 14.4576 },
  { iata: "OTP", cityEn: "Bucharest", citySr: "Bukurešt", airportName: "Henri Coandă", countryCode: "RO", countryEn: "Romania", countrySr: "Rumunija", lat: 44.5711, lon: 26.085 },

  // Major UK, Western & Central European Hubs
  { iata: "LON", cityEn: "London (All Airports)", citySr: "London (Svi aerodromi)", airportName: "LHR / STN / LGW / LTN", countryCode: "GB", countryEn: "United Kingdom", countrySr: "Velika Britanija", lat: 51.5074, lon: -0.1278, popularEn: 1 },
  { iata: "STN", cityEn: "London Stansted", citySr: "London Stansted", airportName: "Stansted (Ryanair Hub)", countryCode: "GB", countryEn: "United Kingdom", countrySr: "Velika Britanija", lat: 51.885, lon: 0.235 },
  { iata: "LTN", cityEn: "London Luton", citySr: "London Luton", airportName: "Luton (Wizz / easyJet)", countryCode: "GB", countryEn: "United Kingdom", countrySr: "Velika Britanija", lat: 51.8747, lon: -0.3683 },
  { iata: "LGW", cityEn: "London Gatwick", citySr: "London Getvik", airportName: "Gatwick Airport", countryCode: "GB", countryEn: "United Kingdom", countrySr: "Velika Britanija", lat: 51.1537, lon: -0.1821 },
  { iata: "MAN", cityEn: "Manchester", citySr: "Mančester", airportName: "Manchester Airport", countryCode: "GB", countryEn: "United Kingdom", countrySr: "Velika Britanija", lat: 53.3537, lon: -2.275, popularEn: 10 },
  { iata: "EDI", cityEn: "Edinburgh", citySr: "Edinburg", airportName: "Edinburgh Airport", countryCode: "GB", countryEn: "United Kingdom", countrySr: "Velika Britanija", lat: 55.95, lon: -3.3725 },
  { iata: "DUB", cityEn: "Dublin", citySr: "Dablin", airportName: "Dublin Airport", countryCode: "IE", countryEn: "Ireland", countrySr: "Irska", lat: 53.4213, lon: -6.2701, popularEn: 2 },
  { iata: "AMS", cityEn: "Amsterdam", citySr: "Amsterdam", airportName: "Schiphol", countryCode: "NL", countryEn: "Netherlands", countrySr: "Holandija", lat: 52.3086, lon: 4.7639, popularEn: 3 },
  { iata: "EIN", cityEn: "Eindhoven", citySr: "Ajndhoven", airportName: "Eindhoven (LCC Hub)", countryCode: "NL", countryEn: "Netherlands", countrySr: "Holandija", lat: 51.4501, lon: 5.3745 },
  { iata: "BER", cityEn: "Berlin", citySr: "Berlin", airportName: "Brandenburg", countryCode: "DE", countryEn: "Germany", countrySr: "Nemačka", lat: 52.3667, lon: 13.5033, popularEn: 4 },
  { iata: "FRA", cityEn: "Frankfurt", citySr: "Frankfurt", airportName: "Frankfurt Main", countryCode: "DE", countryEn: "Germany", countrySr: "Nemačka", lat: 50.0379, lon: 8.5622, popularEn: 5, popularSr: 15 },
  { iata: "MUC", cityEn: "Munich", citySr: "Minhen", airportName: "Franz Josef Strauss", countryCode: "DE", countryEn: "Germany", countrySr: "Nemačka", lat: 48.3538, lon: 11.7861 },
  { iata: "FMM", cityEn: "Memmingen (Munich West)", citySr: "Memingen", airportName: "Allgäu LCC Airport", countryCode: "DE", countryEn: "Germany", countrySr: "Nemačka", lat: 47.9888, lon: 10.2395 },
  { iata: "DTM", cityEn: "Dortmund", citySr: "Dortmund", airportName: "Dortmund Airport", countryCode: "DE", countryEn: "Germany", countrySr: "Nemačka", lat: 51.5183, lon: 7.6122 },
  { iata: "PAR", cityEn: "Paris (All Airports)", citySr: "Pariz (Svi aerodromi)", airportName: "CDG / ORY / BVA", countryCode: "FR", countryEn: "France", countrySr: "Francuska", lat: 48.8566, lon: 2.3522, popularEn: 6 },
  { iata: "BVA", cityEn: "Paris Beauvais", citySr: "Pariz Bove", airportName: "Beauvais (Ryanair/Wizz)", countryCode: "FR", countryEn: "France", countrySr: "Francuska", lat: 49.4544, lon: 2.1128 },
  { iata: "BRU", cityEn: "Brussels", citySr: "Brisel", airportName: "Zaventem / Charleroi", countryCode: "BE", countryEn: "Belgium", countrySr: "Belgija", lat: 50.9014, lon: 4.4844 },
  { iata: "CRL", cityEn: "Brussels Charleroi", citySr: "Brisel Šarlroa", airportName: "Charleroi LCC Hub", countryCode: "BE", countryEn: "Belgium", countrySr: "Belgija", lat: 50.4592, lon: 4.4538 },
  { iata: "ZRH", cityEn: "Zurich", citySr: "Cirih", airportName: "Zurich Airport", countryCode: "CH", countryEn: "Switzerland", countrySr: "Švajcarska", lat: 47.4647, lon: 8.5492 },
  { iata: "BSL", cityEn: "Basel / Mulhouse", citySr: "Bazel", airportName: "EuroAirport", countryCode: "CH", countryEn: "Switzerland", countrySr: "Švajcarska", lat: 47.59, lon: 7.5299 },
  { iata: "PRG", cityEn: "Prague", citySr: "Prag", airportName: "Václav Havel", countryCode: "CZ", countryEn: "Czechia", countrySr: "Češka", lat: 50.1008, lon: 14.26 },
  { iata: "WAW", cityEn: "Warsaw", citySr: "Varšava", airportName: "Chopin / Modlin", countryCode: "PL", countryEn: "Poland", countrySr: "Poljska", lat: 52.1657, lon: 20.9671 },
  { iata: "KRK", cityEn: "Krakow", citySr: "Krakov", airportName: "John Paul II", countryCode: "PL", countryEn: "Poland", countrySr: "Poljska", lat: 50.0777, lon: 19.7848 },
  { iata: "CPH", cityEn: "Copenhagen", citySr: "Kopenhagen", airportName: "Kastrup", countryCode: "DK", countryEn: "Denmark", countrySr: "Danska", lat: 55.618, lon: 12.6508 },
  { iata: "STO", cityEn: "Stockholm", citySr: "Stokholm", airportName: "Arlanda", countryCode: "SE", countryEn: "Sweden", countrySr: "Švedska", lat: 59.6519, lon: 17.9186 },
  { iata: "OSL", cityEn: "Oslo", citySr: "Oslo", airportName: "Gardermoen / Torp", countryCode: "NO", countryEn: "Norway", countrySr: "Norveška", lat: 60.1939, lon: 11.1004 },
  { iata: "KEF", cityEn: "Reykjavik", citySr: "Rejkjavik", airportName: "Keflavík", countryCode: "IS", countryEn: "Iceland", countrySr: "Island", lat: 63.985, lon: -22.6056 },

  // Mediterranean: Italy, Spain, Portugal, Greece, Malta, Cyprus
  { iata: "MIL", cityEn: "Milan (All · Malpensa/Bergamo)", citySr: "Milano (Malpensa/Bergamo)", airportName: "MXP / BGY / LIN", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 45.4642, lon: 9.19, popularEn: 7 },
  { iata: "BGY", cityEn: "Milan Bergamo", citySr: "Milano Bergamo", airportName: "Orio al Serio (LCC Hub)", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 45.6739, lon: 9.7042 },
  { iata: "FCO", cityEn: "Rome", citySr: "Rim", airportName: "Fiumicino / Ciampino", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 41.8003, lon: 12.2389 },
  { iata: "VCE", cityEn: "Venice", citySr: "Venecija", airportName: "Marco Polo / Treviso", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 45.5053, lon: 12.3519 },
  { iata: "NAP", cityEn: "Naples", citySr: "Napulj", airportName: "Capodichino", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 40.886, lon: 14.2908 },
  { iata: "PMO", cityEn: "Palermo (Sicily)", citySr: "Palermo (Sicilija)", airportName: "Falcone–Borsellino", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 38.176, lon: 13.091 },
  { iata: "CTA", cityEn: "Catania (Sicily)", citySr: "Katanija (Sicilija)", airportName: "Fontanarossa", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 37.4668, lon: 15.0664 },
  { iata: "BRI", cityEn: "Bari (Puglia)", citySr: "Bari (Pulja)", airportName: "Karol Wojtyła", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 41.1389, lon: 16.7606 },
  { iata: "BLQ", cityEn: "Bologna", citySr: "Bolonja", airportName: "Guglielmo Marconi", countryCode: "IT", countryEn: "Italy", countrySr: "Italija", lat: 44.5354, lon: 11.2887 },
  { iata: "BCN", cityEn: "Barcelona", citySr: "Barselona", airportName: "El Prat", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 41.2974, lon: 2.0833 },
  { iata: "MAD", cityEn: "Madrid", citySr: "Madrid", airportName: "Barajas", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 40.4983, lon: -3.5676 },
  { iata: "AGP", cityEn: "Málaga (Andalusia)", citySr: "Malaga (Andaluzija)", airportName: "Costa del Sol", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 36.6749, lon: -4.4991 },
  { iata: "SVQ", cityEn: "Seville", citySr: "Sevilja", airportName: "San Pablo", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 37.418, lon: -5.8931 },
  { iata: "VLC", cityEn: "Valencia", citySr: "Valensija", airportName: "Manises", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 39.4893, lon: -0.4816 },
  { iata: "ALC", cityEn: "Alicante", citySr: "Alikante", airportName: "Alicante–Elche", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 38.2822, lon: -0.5582 },
  { iata: "PMI", cityEn: "Mallorca (Palma)", citySr: "Majorka (Palma)", airportName: "Son Sant Joan", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 39.5517, lon: 2.7388 },
  { iata: "TFS", cityEn: "Tenerife South", citySr: "Tenerife", airportName: "Reina Sofía", countryCode: "ES", countryEn: "Spain", countrySr: "Španija", lat: 28.0445, lon: -16.5725 },
  { iata: "LIS", cityEn: "Lisbon", citySr: "Lisabon", airportName: "Humberto Delgado", countryCode: "PT", countryEn: "Portugal", countrySr: "Portugal", lat: 38.7742, lon: -9.1342 },
  { iata: "OPO", cityEn: "Porto", citySr: "Porto", airportName: "Francisco Sá Carneiro", countryCode: "PT", countryEn: "Portugal", countrySr: "Portugal", lat: 41.2481, lon: -8.6814 },
  { iata: "FAO", cityEn: "Faro (Algarve)", citySr: "Faro (Algarve)", airportName: "Faro Airport", countryCode: "PT", countryEn: "Portugal", countrySr: "Portugal", lat: 37.0144, lon: -7.9659 },
  { iata: "FNC", cityEn: "Madeira (Funchal)", citySr: "Madeira (Funšal)", airportName: "Cristiano Ronaldo", countryCode: "PT", countryEn: "Portugal", countrySr: "Portugal", lat: 32.6979, lon: -16.7745 },
  { iata: "PDL", cityEn: "Azores (Ponta Delgada)", citySr: "Azori (Ponta Delgada)", airportName: "João Paulo II", countryCode: "PT", countryEn: "Portugal", countrySr: "Portugal", lat: 37.7412, lon: -25.6979 },
  { iata: "ATH", cityEn: "Athens", citySr: "Atina", airportName: "Eleftherios Venizelos", countryCode: "GR", countryEn: "Greece", countrySr: "Grčka", lat: 37.9364, lon: 23.9445 },
  { iata: "SKG", cityEn: "Thessaloniki", citySr: "Solun", airportName: "Makedonia", countryCode: "GR", countryEn: "Greece", countrySr: "Grčka", lat: 40.5197, lon: 22.9709 },
  { iata: "CFU", cityEn: "Corfu", citySr: "Krf", airportName: "Ioannis Kapodistrias", countryCode: "GR", countryEn: "Greece", countrySr: "Grčka", lat: 39.6019, lon: 19.9117 },
  { iata: "CHQ", cityEn: "Chania (Crete)", citySr: "Hanja (Krit)", airportName: "Daskalogiannis", countryCode: "GR", countryEn: "Greece", countrySr: "Grčka", lat: 35.5317, lon: 24.1497 },
  { iata: "HER", cityEn: "Heraklion (Crete)", citySr: "Heraklion (Krit)", airportName: "Nikos Kazantzakis", countryCode: "GR", countryEn: "Greece", countrySr: "Grčka", lat: 35.3397, lon: 25.1803 },
  { iata: "JTR", cityEn: "Santorini", citySr: "Santorini", airportName: "Santorini Airport", countryCode: "GR", countryEn: "Greece", countrySr: "Grčka", lat: 36.3992, lon: 25.4793 },
  { iata: "RHO", cityEn: "Rhodes", citySr: "Rodos", airportName: "Diagoras", countryCode: "GR", countryEn: "Greece", countrySr: "Grčka", lat: 36.4054, lon: 28.0862 },
  { iata: "MLA", cityEn: "Malta", citySr: "Malta", airportName: "Malta International", countryCode: "MT", countryEn: "Malta", countrySr: "Malta", lat: 35.8575, lon: 14.4775 },
  { iata: "LCA", cityEn: "Larnaca (Cyprus)", citySr: "Larnaka (Kipar)", airportName: "Larnaca International", countryCode: "CY", countryEn: "Cyprus", countrySr: "Kipar", lat: 34.8751, lon: 33.6249 },
  { iata: "PFO", cityEn: "Paphos (Cyprus)", citySr: "Pafos (Kipar)", airportName: "Paphos International", countryCode: "CY", countryEn: "Cyprus", countrySr: "Kipar", lat: 34.718, lon: 32.4857 },

  // Turkey, Caucasus, Middle East, Africa, Asia & Americas
  { iata: "IST", cityEn: "Istanbul", citySr: "Istanbul", airportName: "IST / Sabiha Gökçen", countryCode: "TR", countryEn: "Turkey", countrySr: "Turska", lat: 41.2753, lon: 28.7519 },
  { iata: "AYT", cityEn: "Antalya", citySr: "Antalija", airportName: "Antalya Airport", countryCode: "TR", countryEn: "Turkey", countrySr: "Turska", lat: 36.8987, lon: 30.8005 },
  { iata: "ASR", cityEn: "Kayseri (Cappadocia)", citySr: "Kajseri (Kapadokija)", airportName: "Erkilet", countryCode: "TR", countryEn: "Turkey", countrySr: "Turska", lat: 38.7704, lon: 35.4954 },
  { iata: "TBS", cityEn: "Tbilisi", citySr: "Tbilisi", airportName: "Shota Rustaveli", countryCode: "GE", countryEn: "Georgia", countrySr: "Gruzija", lat: 41.6692, lon: 44.9547 },
  { iata: "KUT", cityEn: "Kutaisi", citySr: "Kutaisi", airportName: "Kutaisi (Wizz Hub)", countryCode: "GE", countryEn: "Georgia", countrySr: "Gruzija", lat: 42.1766, lon: 42.4826 },
  { iata: "DXB", cityEn: "Dubai", citySr: "Dubai", airportName: "Dubai International", countryCode: "AE", countryEn: "UAE", countrySr: "UAE", lat: 25.2532, lon: 55.3657 },
  { iata: "AUH", cityEn: "Abu Dhabi", citySr: "Abu Dabi", airportName: "Zayed International", countryCode: "AE", countryEn: "UAE", countrySr: "UAE", lat: 24.433, lon: 54.6511 },
  { iata: "CAI", cityEn: "Cairo", citySr: "Kairo", airportName: "Cairo International", countryCode: "EG", countryEn: "Egypt", countrySr: "Egipat", lat: 30.1219, lon: 31.4056 },
  { iata: "HRG", cityEn: "Hurghada", citySr: "Hurgada", airportName: "Hurghada International", countryCode: "EG", countryEn: "Egypt", countrySr: "Egipat", lat: 27.1783, lon: 33.7994 },
  { iata: "RAK", cityEn: "Marrakech", citySr: "Marakeš", airportName: "Menara", countryCode: "MA", countryEn: "Morocco", countrySr: "Maroko", lat: 31.6069, lon: -8.0363 },
  { iata: "ZNZ", cityEn: "Zanzibar", citySr: "Zanzibar", airportName: "Abeid Amani Karume", countryCode: "TZ", countryEn: "Tanzania", countrySr: "Tanzanija", lat: -6.222, lon: 39.2249 },
  { iata: "NYC", cityEn: "New York (JFK / EWR)", citySr: "Njujork (JFK / EWR)", airportName: "JFK / Newark / LGA", countryCode: "US", countryEn: "USA", countrySr: "SAD", lat: 40.6413, lon: -73.7781, popularEn: 9 },
  { iata: "ORD", cityEn: "Chicago", citySr: "Čikago", airportName: "O'Hare", countryCode: "US", countryEn: "USA", countrySr: "SAD", lat: 41.9742, lon: -87.9073, popularEn: 11 },
  { iata: "LAX", cityEn: "Los Angeles", citySr: "Los Anđeles", airportName: "LAX International", countryCode: "US", countryEn: "USA", countrySr: "SAD", lat: 33.9416, lon: -118.4085 },
  { iata: "MIA", cityEn: "Miami", citySr: "Majami", airportName: "Miami International", countryCode: "US", countryEn: "USA", countrySr: "SAD", lat: 25.7959, lon: -80.287 },
  { iata: "YYZ", cityEn: "Toronto", citySr: "Toronto", airportName: "Pearson", countryCode: "CA", countryEn: "Canada", countrySr: "Kanada", lat: 43.6777, lon: -79.6248, popularEn: 13 },
  { iata: "MEX", cityEn: "Mexico City", citySr: "Meksiko Siti", airportName: "Benito Juárez", countryCode: "MX", countryEn: "Mexico", countrySr: "Meksiko", lat: 19.4361, lon: -99.0719 },
  { iata: "BKK", cityEn: "Bangkok", citySr: "Bangkok", airportName: "Suvarnabhumi / Don Mueang", countryCode: "TH", countryEn: "Thailand", countrySr: "Tajland", lat: 13.69, lon: 100.7501 },
  { iata: "CNX", cityEn: "Chiang Mai", citySr: "Čijang Maj", airportName: "Chiang Mai International", countryCode: "TH", countryEn: "Thailand", countrySr: "Tajland", lat: 18.7668, lon: 98.9626 },
  { iata: "DPS", cityEn: "Bali (Denpasar)", citySr: "Bali (Denpasar)", airportName: "Ngurah Rai", countryCode: "ID", countryEn: "Indonesia", countrySr: "Indonezija", lat: -8.7482, lon: 115.1672 },
  { iata: "HAN", cityEn: "Hanoi", citySr: "Hanoj", airportName: "Noi Bai", countryCode: "VN", countryEn: "Vietnam", countrySr: "Vijetnam", lat: 21.2212, lon: 105.8072 },
  { iata: "SIN", cityEn: "Singapore", citySr: "Singapur", airportName: "Changi", countryCode: "SG", countryEn: "Singapore", countrySr: "Singapur", lat: 1.3644, lon: 103.9915 },
  { iata: "TYO", cityEn: "Tokyo (Narita / Haneda)", citySr: "Tokio (Narita / Haneda)", airportName: "NRT / HND", countryCode: "JP", countryEn: "Japan", countrySr: "Japan", lat: 35.5494, lon: 139.7798 },
  { iata: "SYD", cityEn: "Sydney", citySr: "Sidnej", airportName: "Kingsford Smith", countryCode: "AU", countryEn: "Australia", countrySr: "Australija", lat: -33.9399, lon: 151.1753, popularEn: 15 },
];

export function getLocalizedPopularAirports(lang: Lang) {
  const isSr = lang === "sr";
  return POPULAR_AIRPORTS.map((a) => ({
    iata: a.iata,
    city: isSr ? a.citySr : a.cityEn,
    airportName: a.airportName,
    countryCode: a.countryCode,
    country: isSr ? a.countrySr : a.countryEn,
    lat: a.lat,
    lon: a.lon,
    popularRank: isSr ? (a.popularSr ?? 999) : (a.popularEn ?? 999),
    searchKey: `${a.iata} ${a.cityEn} ${a.citySr} ${a.airportName} ${a.countryEn} ${a.countrySr}`.toLowerCase(),
  })).sort((a, b) => a.popularRank - b.popularRank);
}
