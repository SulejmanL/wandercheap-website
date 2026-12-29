import { TRAVELPAYOUTS_PARTNER_LINKS } from "./affiliates";
import type { Lang } from "./i18n";

export type LandmarkCategory = "free" | "landmark" | "bath";

export type LandmarkIconId =
  | "parliament"
  | "fishermans-bastion"
  | "buda-castle"
  | "chain-bridge"
  | "basilica"
  | "lukacs-bath"
  | "heroes-square"
  | "szechenyi-bath"
  | "market-hall"
  | "gellert-hill";

export interface CityMapLandmark {
  id: LandmarkIconId;
  num: string;
  /** Real-world coordinates; projected with `CityMapData.geo`. */
  lat: number;
  lon: number;
  /** Optional visual nudge (SVG units) so crowded pins do not overlap; a leader line is drawn to the true spot. */
  dx?: number;
  dy?: number;
  /** Which side of the photo stamp the name pill sits on. */
  labelSide: "l" | "r" | "t" | "b";
  category: LandmarkCategory;
  isFree: boolean;
  image: string;
  localName: string;
  mapLabel: Record<Lang, string>;
  name: Record<Lang, string>;
  imageAlt: Record<Lang, string>;
  priceBadge: Record<Lang, string>;
  bestTime: Record<Lang, string>;
  transit: Record<Lang, string>;
  summary: Record<Lang, string>;
  budgetTip: Record<Lang, string>;
  googleMapsUrl: string;
  actionUrl?: string;
  actionLabel?: Record<Lang, string>;
  isAffiliate?: boolean;
  affiliatePartner?: string;
}

export interface CityMapGeo {
  lon0: number;
  lonSpan: number;
  latTop: number;
  latSpan: number;
  width: number;
  height: number;
}

export interface CityMapData {
  slug: string;
  guideSlug: string;
  calcDestId: string;
  /** Projection used for the base SVG built by scripts/build-city-map.mjs (keep in sync). */
  geo: CityMapGeo;
  /** Visible window of the projected plane (SVG viewBox). */
  viewBox: { x: number; y: number; w: number; h: number };
  /** Tighter square window used on phones (name pills hidden there, so stamps can be larger). */
  compactViewBox: { x: number; y: number; w: number; h: number };
  baseMap: string;
  riverLabelPath: string;
  country: Record<Lang, string>;
  city: Record<Lang, string>;
  posterTitle: Record<Lang, string>;
  posterSubtitle: Record<Lang, string>;
  seoTitle: Record<Lang, string>;
  seoDesc: Record<Lang, string>;
  intro: Record<Lang, string>;
  dailyBudgetBadge: Record<Lang, string>;
  heroPreviewImage: string;
  updatedDate: string;
  walkingRouteTip: Record<Lang, string>;
  faq: Record<Lang, Array<{ q: string; a: string }>>;
  landmarks: CityMapLandmark[];
}

export interface UpcomingCityMap {
  city: Record<Lang, string>;
  country: Record<Lang, string>;
  guideSlug: string;
  previewImage: string;
  highlights: Record<Lang, string>;
}

export const CITY_MAPS: CityMapData[] = [
  {
    slug: "budapest",
    guideSlug: "budapest-budget-guide",
    calcDestId: "budapest",
    geo: { lon0: 19.0, lonSpan: 0.105, latTop: 47.532, latSpan: 0.06, width: 900, height: 760 },
    viewBox: { x: 215, y: 100, w: 580, h: 580 },
    compactViewBox: { x: 250, y: 118, w: 500, h: 500 },
    baseMap: "/map-base/budapest.svg",
    riverLabelPath: "M 371 338 C 371 395, 385 440, 402 472 S 450 548, 482 604",
    country: { en: "Hungary", sr: "Mađarska" },
    city: { en: "Budapest", sr: "Budimpešta" },
    posterTitle: {
      en: "Budapest Tourist Map",
      sr: "Turistička mapa Budimpešte",
    },
    posterSubtitle: {
      en: "Top 10 Places to Visit · Entry Prices, Free Hours & Tram 2 Route",
      sr: "Top 10 mesta za obilazak · Cene ulaza, besplatni sati i linija Tramvaja 2",
    },
    seoTitle: {
      en: "Budapest Tourist Map (2027): Top 10 Sights & Prices",
      sr: "Mapa Budimpešte (2027): Top 10 znamenitosti i cene",
    },
    seoDesc: {
      en: "Interactive Budapest tourist map for 2027: top 10 attractions across Buda & Pest with real photos, entry prices, free hours, Tram 2 stops, and Google Maps pins.",
      sr: "Interaktivna turistička mapa Budimpešte za 2027: 10 glavnih znamenitosti u Budimu i Pešti sa slikama, cenama ulaznica, besplatnim terminima i Google Maps lokacijama.",
    },
    intro: {
      en: "Unfold our illustrated pocket map of Budapest across the Danube. Tap any drawn landmark on Buda's green hills or Pest's grand boulevards to see a real photo, 2027 ticket cost in euros, exact metro or tram stop, and how to visit for free or half the tourist price.",
      sr: "Rasklopi našu ilustrovanu džepnu mapu Budimpešte sa obe strane Dunava. Klikni na bilo koju nacrtanu znamenitost u zelenom Budimu ili duž bulevara Pešte da vidiš pravu fotografiju, cenu ulaza za 2027. u evrima, najbliži tramvaj ili metro i trik kako da prođeš besplatno ili duplo povoljnije.",
    },
    dailyBudgetBadge: { en: "€44 / DAY CITY", sr: "BUDŽET 44 € / DAN" },
    heroPreviewImage: "/images/budapest-sm.webp",
    updatedDate: "2026-12-29",
    walkingRouteTip: {
      en: "Zero-taxi sightseeing loop: Ride yellow Tram 2 along the eastern Pest riverfront from Parliament (#01) past Chain Bridge (#04) down to Central Market Hall (#09) for €1.15, then walk across green Liberty Bridge up to Gellért Hill (#10) for sunset.",
      sr: "Pešačko-tramvajska tura bez taksija: Vozi se žutim Tramvajem 2 uz obalu Pešte od Parlamenta (#01) pored Lančanog mosta (#04) sve do Velike tržnice (#09) za 1,15 €, pa pređi peške zeleni Most slobode do brda Gelert (#10) za zalazak sunca.",
    },
    faq: {
      en: [
        {
          q: "Are Buda and Pest walkable without taking taxis?",
          a: "Yes. Central Pest and the Buda Castle District sit right across the Danube from each other. Walking across Széchenyi Chain Bridge or Liberty Bridge takes 10 minutes, while Scenic Tram 2 (Pest bank), Bus 16 (up Castle Hill), and historic Metro Line M1 (under Andrássy Avenue to Heroes' Square and Széchenyi Bath) connect every landmark on this map using a single BudapestGO transit pass.",
        },
        {
          q: "Which top Budapest attractions on this tourist map are completely free?",
          a: "Five of Budapest's ten best sights cost €0: the Buda Castle Royal Courtyards & Gardens, Széchenyi Chain Bridge, Heroes' Square & Vajdahunyad Castle Courtyard in City Park, Central Market Hall, and the Gellért Hill panoramic terraces. Fisherman's Bastion's lower terraces are also free 24/7, and its upper fairy-tale towers are free early in the morning before ticket booths open around 09:00.",
        },
        {
          q: "Which thermal bath on the map is better for budget travelers: Lukács or Széchenyi?",
          a: "Lukács Thermal Bath (#06 on the northern Buda riverfront) is where locals actually soak: weekday entry runs €13 to €15 versus €29 to €34 at Széchenyi (#08 in City Park). Visit Széchenyi's grand yellow courtyard from outside while walking City Park, then spend half the price soaking for three hours at historic Lukács.",
        },
      ],
      sr: [
        {
          q: "Da li se znamenitosti u Budimu i Pešti mogu obići peške i gradskim prevozom?",
          a: "Da, veoma lako. Centar Pešte i Budimski zamak gledaju jedan na drugog preko Dunava. Prelazak peške preko Lančanog mosta ili Mosta slobode traje 10 minuta, dok žuti Tramvaj 2 (obala Pešte), autobus 16 (penje se na Budimski zamak) i istorijski žuti metro M1 (ispod Andraši bulevara do Trga heroja i banje Sečenji) povezuju svih 10 tačaka sa mape.",
        },
        {
          q: "Koje znamenitosti na mapi Budimpešte su potpuno besplatne?",
          a: "Čak pet od deset glavnih atrakcija košta 0 €: dvorišta i vrtovi Budimskog zamka, Lančani most, Trg heroja sa dvorištem zamka Vajdahunjad, Velika gradska tržnica i panoramske terase na brdu Gelert. Donje terase Ribarskog bastiona su takođe besplatne 24/7, dok su gornje kule besplatne rano ujutru pre otvaranja biletarnice u 09:00.",
        },
        {
          q: "Koja termalna banja sa mape je isplativija: Lukač ili Sečenji?",
          a: "Banja Lukač (#06 na budimskoj obali) je omiljeno mesto samih stanovnika Budimpešte i radnim danom košta 13 do 15 €, naspram 29 do 34 € koliko košta turistička banja Sečenji (#08 u Gradskom parku).",
        },
      ],
    },
    landmarks: [
      {
        id: "parliament",
        num: "01",
        lat: 47.5072,
        dx: 6,
        dy: -6,
        lon: 19.0457,
        labelSide: "r",
        category: "landmark",
        isFree: false,
        image: "/images/maps/budapest/parliament.webp",
        localName: "Országház",
        mapLabel: { en: "Parliament", sr: "Parlament" },
        name: { en: "Hungarian Parliament Building", sr: "Zgrada Mađarskog parlamenta" },
        imageAlt: {
          en: "Neo-Gothic dome and spires of the Hungarian Parliament Building along the Danube in Budapest",
          sr: "Neogotička kupola i tornjevi Mađarskog parlamenta na obali Dunava u Budimpešti",
        },
        priceBadge: { en: "€16 EU · €0 Exterior", sr: "16 € EU · 0 € spolja" },
        bestTime: { en: "08:30 or Blue Hour", sr: "08:30 ili sumrak" },
        transit: { en: "M2 / Tram 2 · Kossuth Lajos tér", sr: "M2 / Tramvaj 2 · Kossuth Lajos tér" },
        summary: {
          en: "Budapest's crown jewel stretching 268 meters along the Pest riverfront, famous for its crimson 96-meter dome and gilded neo-Gothic halls.",
          sr: "Najpoznatiji simbol Budimpešte dug 268 metara uz samu obalu Pešte, prepoznatljiv po crvenoj kupoli visokoj 96 metara i raskošnim dvoranama.",
        },
        budgetTip: {
          en: "Official 45-min interior tours (~€16 EEA / ~€32 non-EEA) sell out days ahead on jegymester.hu. On a tight budget, skip the €65 reseller tours: admire Kossuth Square & the Shoes on the Danube memorial for €0, then shoot the full facade illuminated from Batthyány tér directly across the river on Metro M2.",
          sr: "Zvanični unutrašnji obilazak (~16 € za EU / ~32 € van EU na državnom portalu jegymester.hu) rasproda se danima unapred. Za 0 € prošetaj Košutovim trgom i obalom do spomenika Cipele na Dunavu, a najlepšu večernju fotografiju cele fasade napravi sa stanice Batthyány tér pravo preko reke.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Hungarian+Parliament+Building+Budapest",
        actionUrl: "https://jegymester.hu/production/480000/parlamenti-latogatas",
        actionLabel: { en: "Official State Ticket Portal", sr: "Zvanični portal za karte" },
      },
      {
        id: "fishermans-bastion",
        num: "02",
        lat: 47.5019,
        lon: 19.0348,
        dx: -6,
        dy: -9,
        labelSide: "t",
        category: "free",
        isFree: true,
        image: "/images/maps/budapest/fishermans-bastion.webp",
        localName: "Halászbástya",
        mapLabel: { en: "Fisherman's Bastion", sr: "Ribarski bastion" },
        name: { en: "Fisherman's Bastion & Matthias Church", sr: "Ribarski bastion i Crkva Sv. Matije" },
        imageAlt: {
          en: "Stone fairy-tale conical towers and arches of Fisherman's Bastion on Buda Castle Hill",
          sr: "Bajkovite kamene kule i lukovi Ribarskog bastiona na Budimskom brdu",
        },
        priceBadge: { en: "FREE · €0 Terraces", sr: "BESPLATNO · 0 €" },
        bestTime: { en: "07:15 to 08:45 AM", sr: "07:15 do 08:45 ujutru" },
        transit: { en: "Bus 16 · Szentháromság tér", sr: "Autobus 16 · Szentháromság tér" },
        summary: {
          en: "Seven neo-Romanesque stone lookout turrets framing panoramic Danube and Parliament views right beside colorful diamond-tiled Matthias Church.",
          sr: "Sedam belih kamenih kula i terasa koje kao ram uokviruju najlepši pogled na Dunav i Parlament, tik uz šareni krov Crkve Svetog Matije.",
        },
        budgetTip: {
          en: "85% of the panoramic stone balconies (all lower arcades) are 100% free all day, and even the gated upper turret walkway (~€3.80 daytime) is open for €0 before 09:00 AM with soft sunrise light on Parliament across the water.",
          sr: "Donje kamene arkade sa istim pogledom na Parlament su 100% besplatne ceo dan, a čak je i gornja galerija sa kulama (~3,80 € danju) potpuno besplatna pre 09:00 ujutru kada jutarnje sunce direktno obasjava Peštu bez gužve.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Fishermans+Bastion+Budapest",
        actionUrl: TRAVELPAYOUTS_PARTNER_LINKS.wegotrip,
        actionLabel: { en: "Castle Hill Audio Walk (WeGoTrip)", sr: "Audio-šetnja kroz Budim (WeGoTrip)" },
        isAffiliate: true,
        affiliatePartner: "wegotrip",
      },
      {
        id: "buda-castle",
        num: "03",
        lat: 47.4961,
        lon: 19.0396,
        dx: -10,
        dy: 10,
        labelSide: "b",
        category: "free",
        isFree: true,
        image: "/images/maps/budapest/buda-castle.webp",
        localName: "Budavári Palota",
        mapLabel: { en: "Buda Castle", sr: "Budimski zamak" },
        name: { en: "Buda Castle & Várkert Bazár Gardens", sr: "Budimski zamak i Kraljevski vrtovi" },
        imageAlt: {
          en: "Green baroque dome and palace wings of Buda Castle overlooking the Danube",
          sr: "Zelena barokna kupola i krila Budimskog zamka iznad Dunava",
        },
        priceBadge: { en: "FREE · €0 Courtyards", sr: "BESPLATNO · 0 € dvorišta" },
        bestTime: { en: "Late Afternoon", sr: "Kasno popodne" },
        transit: { en: "Bus 16 or Free Várkert Elevators", sr: "Bus 16 ili besplatni liftovi Várkert" },
        summary: {
          en: "The hilltop royal palace complex of Hungarian kings, surrounded by cobbled lanes, Matthias Fountain, and terraced neo-Renaissance river gardens.",
          sr: "Kraljevski dvorski kompleks na vrhu brda sa kaldrmisanim pasažima, Matijinom fontanom i kaskadnim renesansnim vrtovima Várkert Bazár.",
        },
        budgetTip: {
          en: "Never pay €13 round-trip for the tourist Castle Hill Funicular (Siklo)! Walk two minutes south along the Buda riverfront to Várkert Bazár (Castle Garden Bazaar) and ride the hidden public escalators and glass elevator straight up into the €0 palace courtyards.",
          sr: "Nikada ne plaćaj 13 € za kratku turističku uspinjaču (Sikló)! Prošetaj dva minuta južnije obalom do kompleksa Várkert Bazár i popni se besplatnim javnim pokretnim stepenicama i staklenim liftom pravo u besplatna dvorišta zamka.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Buda+Castle+Budapest",
      },
      {
        id: "chain-bridge",
        num: "04",
        lat: 47.499,
        lon: 19.0435,
        dx: 8,
        dy: -6,
        labelSide: "t",
        category: "free",
        isFree: true,
        image: "/images/maps/budapest/chain-bridge.webp",
        localName: "Széchenyi Lánchíd",
        mapLabel: { en: "Chain Bridge", sr: "Lančani most" },
        name: { en: "Széchenyi Chain Bridge & Tram 2 Embankment", sr: "Sečenjijev lančani most i kej Tramvaja 2" },
        imageAlt: {
          en: "Illuminated stone arches and suspension chains of Széchenyi Chain Bridge over the Danube",
          sr: "Osvetljeni kameni lukovi i lanci Sečenjijevog lančanog mosta preko Dunava",
        },
        priceBadge: { en: "FREE · €0 Walk", sr: "BESPLATNO · 0 € šetnja" },
        bestTime: { en: "Evening Lights", sr: "Večernja rasveta" },
        transit: { en: "Tram 2 · Széchenyi István tér", sr: "Tramvaj 2 · Széchenyi István tér" },
        summary: {
          en: "The historic 1849 suspension bridge guarded by stone lions that first united Buda and Pest, newly restored as a calm pedestrian-friendly crossing.",
          sr: "Čuveni viseći most iz 1849. godine sa kamenim lavovima koji je prvi spojio Budim i Peštu, obnovljen sa širokim pešačkim stazama.",
        },
        budgetTip: {
          en: "Skip €35 evening sightseeing boats: hop yellow Tram 2 right beneath the Pest bridgehead using your regular BudapestGO pass (or a €1.15 single ticket) for a slow window-seat glide under all central bridges illuminated in gold.",
          sr: "Preskoči turistička krstarenja od 35 €: sedni do prozora u žuti Tramvaj 2 odmah ispod mosta uz običnu BudapestGO kartu (ili pojedinačnu vožnju od 1,15 €) za najlepšu panoramsku vožnju tik uz osvetljeni Dunav.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Szechenyi+Chain+Bridge+Budapest",
      },
      {
        id: "basilica",
        num: "05",
        lat: 47.5009,
        lon: 19.0539,
        labelSide: "r",
        category: "landmark",
        isFree: false,
        image: "/images/maps/budapest/basilica.webp",
        localName: "Szent István-bazilika",
        mapLabel: { en: "St. Stephen's Basilica", sr: "Bazilika Sv. Stefana" },
        name: { en: "St. Stephen's Basilica & Panorama Dome", sr: "Bazilika Svetog Stefana i vidikovac" },
        imageAlt: {
          en: "Neoclassical dome and twin bell towers of St. Stephen's Basilica in central Pest",
          sr: "Neoklasična kupola i zvonici Bazilike Svetog Stefana u centru Pešte",
        },
        priceBadge: { en: "~€6 Church · €11 Dome", sr: "~6 € crkva · 11 € kupola" },
        bestTime: { en: "09:15 AM Opening", sr: "09:15 po otvaranju" },
        transit: { en: "M1 / M2 / M3 · Deák Ferenc tér", sr: "M1 / M2 / M3 · Deák Ferenc tér" },
        summary: {
          en: "Pest's grandest neoclassical church (matching Parliament's exact 96-meter height), featuring a 360-degree outdoor cupola walkway over central rooftops.",
          sr: "Najveća crkva u Budimpešti (visoka tačno 96 metara, u ravni sa Parlamentom), poznata po kružnoj spoljnoj terasi na kupoli sa pogledom od 360 stepeni.",
        },
        budgetTip: {
          en: "The open piazza in front is free and gorgeous at twilight, just walk two blocks north toward Arany János utca before ordering coffee or lunch so you pay €7 for a local napi menü instead of €22 piazza tourist prices.",
          sr: "Sam trg ispred bazilike je besplatan i prelep u sumrak, ali za kafu i ručak obavezno produži dve ulice severnije ka stanici Arany János utca gde lokalni dnevni meni (napi menü) košta 7 € umesto 22 € na samom trgu.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=St+Stephens+Basilica+Budapest",
        actionUrl: TRAVELPAYOUTS_PARTNER_LINKS.tiqets,
        actionLabel: { en: "Check Basilica & Dome Tickets (Tiqets)", sr: "Proveri karte za baziliku i kupolu (Tiqets)" },
        isAffiliate: true,
        affiliatePartner: "tiqets",
      },
      {
        id: "lukacs-bath",
        num: "06",
        lat: 47.5167,
        lon: 19.0365,
        labelSide: "r",
        category: "bath",
        isFree: false,
        image: "/images/maps/budapest/lukacs-bath.webp",
        localName: "Szent Lukács Gyógyfürdő",
        mapLabel: { en: "Lukács Thermal Bath", sr: "Banja Lukač" },
        name: { en: "Szent Lukács Thermal Bath (Local Favorite)", sr: "Termalna banja Sveti Lukač (lokalni favorit)" },
        imageAlt: {
          en: "Shaded yellow courtyard buildings of historic Szent Lukács Thermal Bath in Buda",
          sr: "Istorijsko žuto dvorište u hladu platana u termalnoj banji Sveti Lukač u Budimu",
        },
        priceBadge: { en: "€13–€15 Weekday", sr: "13–15 € radnim danom" },
        bestTime: { en: "Mon–Thu Morning", sr: "Pon–čet prepodne" },
        transit: { en: "Tram 4 / 6 / 17 · Margit híd, budai hídfő", sr: "Tramvaj 4 / 6 / 17 · Margit híd" },
        summary: {
          en: "An authentic 19th-century mineral thermal bathhouse shaded by sycamore trees where Budapest writers, swimmers, and locals soak year-round.",
          sr: "Autentična mineralna banja iz 19. veka u hladu starih platana u kojoj se kupaju sami stanovnici Budimpešte, daleko od turističke gužve.",
        },
        budgetTip: {
          en: "Our #1 budget swap in Budapest: weekday locker admission costs roughly half of Széchenyi or Gellért (€13 to €15 vs €30+). Pack flip-flops and a microfiber towel in your daypack so you pay €0 in rental markups.",
          sr: "Broj 1 ušteda u Budimpešti: celodnevna karta radnim danom sa ormarićem košta duplo manje nego u Sečenjiju (13 do 15 € naspram 30+ €). Ponesi svoje papuče i mali peškir u rancu da ne plaćaš iznajmljivanje.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Szent+Lukacs+Thermal+Bath+Budapest",
        actionUrl: "https://en.lukacsfurdo.hu/",
        actionLabel: { en: "Official Lukács Bath Rates", sr: "Zvanični cenovnik banje Lukač" },
      },
      {
        id: "heroes-square",
        num: "07",
        lat: 47.5149,
        dx: -4,
        dy: 8,
        lon: 19.0771,
        labelSide: "b",
        category: "free",
        isFree: true,
        image: "/images/maps/budapest/heroes-square.webp",
        localName: "Hősök tere",
        mapLabel: { en: "Heroes' Square", sr: "Trg heroja" },
        name: { en: "Heroes' Square & Vajdahunyad Castle Park", sr: "Trg heroja i zamak Vajdahunjad" },
        imageAlt: {
          en: "Millennium Monument column and twin colonnades at Heroes' Square in Budapest",
          sr: "Milenijumski stub i kolonade na Trgu heroja u Budimpešti",
        },
        priceBadge: { en: "FREE · €0 Open Air", sr: "BESPLATNO · 0 €" },
        bestTime: { en: "Morning Stroll", sr: "Jutarnja šetnja" },
        transit: { en: "M1 Historic Yellow Metro · Hősök tere", sr: "M1 žuti metro · Hősök tere" },
        summary: {
          en: "Monumental UNESCO square at the end of leafy Andrássy Avenue, opening straight into City Park's lake and fairy-tale Vajdahunyad Castle courtyards.",
          sr: "Monumentalni UNESCO trg na kraju zelenog Andraši bulevara koji uvodi pravo u jezero Gradskog parka i bajkovito dvorište zamka Vajdahunjad.",
        },
        budgetTip: {
          en: "Ride continental Europe's oldest underground railway (1896 Yellow Line M1, covered by your regular transit pass) up Andrássy út, explore Heroes' Square and Vajdahunyad Castle courtyards for €0, and climb the free green rooftop promenade of the Museum of Ethnography nearby.",
          sr: "Stigni najstarijim metroom na evropskom kontinentu (žuta linija M1 iz 1896, važi obična gradska karta), obiđi Trg heroja i dvorište zamka Vajdahunjad za 0 €, pa se popni na besplatni zeleni krov-vidikovac novog Etnografskog muzeja pored.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Heroes+Square+Budapest",
      },
      {
        id: "szechenyi-bath",
        num: "08",
        lat: 47.5189,
        dx: 8,
        dy: -8,
        lon: 19.0818,
        labelSide: "l",
        category: "bath",
        isFree: false,
        image: "/images/maps/budapest/szechenyi-bath.webp",
        localName: "Széchenyi Gyógyfürdő",
        mapLabel: { en: "Széchenyi Bath", sr: "Banja Sečenji" },
        name: { en: "Széchenyi Thermal Bath (City Park)", sr: "Termalna banja Sečenji (Gradski park)" },
        imageAlt: {
          en: "Neo-baroque domes and yellow palace exterior of Széchenyi Thermal Bath in City Park",
          sr: "Neobarokne kupole i žuta palata termalne banje Sečenji u Gradskom parku",
        },
        priceBadge: { en: "€29–€34 Entry", sr: "29–34 € ulaz" },
        bestTime: { en: "Before 09:00 Weekday", sr: "Radni dan pre 09:00" },
        transit: { en: "M1 Yellow Metro · Széchenyi fürdő", sr: "M1 žuti metro · Széchenyi fürdő" },
        summary: {
          en: "Europe's most photographed neo-baroque bath palace, famous for its steaming 38°C outdoor yellow courtyard pools where locals play chess.",
          sr: "Najpoznatija neobarokna banjska palata u Evropi, čuvena po toplim otvorenim bazenima od 38 °C u žutom dvorištu gde se igra šah u vodi.",
        },
        budgetTip: {
          en: "If Széchenyi is on your bucket list, go Monday to Thursday before 09:00 AM for lower morning rates and peaceful steam. Otherwise, admire its palace domes during your free City Park walk and soak at Lukács (#06) for half the cost.",
          sr: "Ako baš želiš kupanje u Sečenjiju, biraj ponedeljak do četvrtka pre 09:00 ujutru zbog niže jutarnje tarife i mirnih bazena. Za uštedu od 16+ € po osobi, slikaj palatu spolja u šetnji parkom, a kupaj se u banji Lukač (#06).",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Szechenyi+Thermal+Bath+Budapest",
        actionUrl: TRAVELPAYOUTS_PARTNER_LINKS.tiqets,
        actionLabel: { en: "Compare Fast-Track Pass (Tiqets)", sr: "Proveri ulaznicu bez reda (Tiqets)" },
        isAffiliate: true,
        affiliatePartner: "tiqets",
      },
      {
        id: "market-hall",
        num: "09",
        lat: 47.4875,
        lon: 19.0583,
        labelSide: "r",
        category: "free",
        isFree: true,
        image: "/images/maps/budapest/market-hall.webp",
        localName: "Nagyvásárcsarnok",
        mapLabel: { en: "Central Market Hall", sr: "Velika tržnica" },
        name: { en: "Central Market Hall (Great Market Hall)", sr: "Velika gradska tržnica (Nagyvásárcsarnok)" },
        imageAlt: {
          en: "Colorful Zsolnay ceramic roof tiles and brick facade of Budapest's Central Market Hall",
          sr: "Šareni Žolnai crep i fasada od cigle Velike gradske tržnice u Budimpešti",
        },
        priceBadge: { en: "FREE · €0 Entry", sr: "BESPLATNO · 0 € ulaz" },
        bestTime: { en: "08:30 to 11:00 AM", sr: "08:30 do 11:00" },
        transit: { en: "M4 / Tram 2 / 47 / 49 · Fővám tér", sr: "M4 / Tramvaj 2 / 47 / 49 · Fővám tér" },
        summary: {
          en: "Soaring 1897 wrought-iron market cathedral covered in colorful Zsolnay tiles right at the Pest foot of green Liberty Bridge.",
          sr: "Velelepna tržnica iz 1897. godine sa visokim čeličnim svodovima i šarenim Žolnai krovom odmah pored zelenog Mosta slobode.",
        },
        budgetTip: {
          en: "Browse the ground-floor produce stalls for authentic DOP Hungarian paprika tins, pickled goods, and fresh bakery strudel (€1.80 to €3), but skip the overpriced upstairs tourist food stalls where sour cream on lángos gets billed as an extra.",
          sr: "U prizemlju kupi pravu mađarsku papriku u limenci, voće i svežu štrudlu (1,80 do 3 €), ali preskoči skupe turističke štandove sa hranom na gornjem spratu gde svaki dodatak na langošu posebno naplaćuju (zatvoreno nedeljom).",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Central+Market+Hall+Budapest",
      },
      {
        id: "gellert-hill",
        num: "10",
        lat: 47.4863,
        lon: 19.046,
        labelSide: "l",
        category: "free",
        isFree: true,
        image: "/images/maps/budapest/gellert-hill.webp",
        localName: "Gellért-hegy",
        mapLabel: { en: "Gellért Hill", sr: "Brdo Gelert" },
        name: { en: "Gellért Hill & Danube Sunset Terraces", sr: "Brdo Gelert i vidikovci za zalazak sunca" },
        imageAlt: {
          en: "Golden-hour panoramic view from Gellért Hill looking across Budapest's Danube bridges and Parliament",
          sr: "Panoramski pogled u zlatni sat sa brda Gelert na mostove Dunava i Parlament u Budimpešti",
        },
        priceBadge: { en: "FREE · €0 Panorama", sr: "BESPLATNO · 0 € vidikovac" },
        bestTime: { en: "45 Min Before Sunset", sr: "45 min pre zalaska" },
        transit: { en: "M4 / Tram 19 / 49 · Szent Gellért tér", sr: "M4 / Tramvaj 19 / 49 · Szent Gellért tér" },
        summary: {
          en: "Steep wooded dolomite cliff rising 235 meters straight above the Danube, offering Budapest's widest sweeping panorama over every bridge.",
          sr: "Zelena stena visoka 235 metara tik iznad Dunava sa koje puca najširi besplatan pogled na sve mostove, Budimski zamak i Peštu.",
        },
        budgetTip: {
          en: "Cross green Liberty Bridge on foot from Central Market Hall (#09) and climb the shaded Philosophy Garden & Bishop Szent Gellért statue trails for a €0 sunset overlook without crowds.",
          sr: "Pređi peške preko zelenog Mosta slobode pravo od Velike tržnice (#09) i popni se stazama kroz hladovinu do statue Svetog Gelerta i Vrta filozofije za nestvaran zalazak sunca od 0 €.",
        },
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Gellert+Hill+Viewpoint+Budapest",
      },
    ],
  },
];

export const UPCOMING_CITY_MAPS: UpcomingCityMap[] = [
  {
    city: { en: "Prague", sr: "Prag" },
    country: { en: "Czechia", sr: "Češka" },
    guideSlug: "prague-budget-guide",
    previewImage: "/images/prague-sm.webp",
    highlights: {
      en: "Charles Bridge at dawn, Tram 22 castle climb & Vinohrady local stops",
      sr: "Karlov most u zoru, uspon Tramvajem 22 do zamka i kvart Vinohradi",
    },
  },
  {
    city: { en: "Istanbul", sr: "Istanbul" },
    country: { en: "Turkey", sr: "Turska" },
    guideSlug: "istanbul-budget-guide",
    previewImage: "/images/istanbul-sm.webp",
    highlights: {
      en: "Bosphorus €1.10 public ferries, Sultanahmet domes & Kadıköy food lanes",
      sr: "Javni trajekti preko Bosfora za 1,10 €, Sultanahmet i ulice Kadikoja",
    },
  },
  {
    city: { en: "Athens", sr: "Atina" },
    country: { en: "Greece", sr: "Grčka" },
    guideSlug: "athens-greek-islands-budget-guide",
    previewImage: "/images/athens-sm.webp",
    highlights: {
      en: "8 AM Acropolis route, €0 sunset hills, Koukaki & Piraeus ferry gates",
      sr: "Akropolj u 08:00, besplatna brda za zalazak, Kukaki i luka Pirej",
    },
  },
];

/** Projects a landmark into the map plane. (ax, ay) is the true spot, (x, y) the nudged pin position. */
export function projectLandmark(map: CityMapData, lm: CityMapLandmark) {
  const { lon0, lonSpan, latTop, latSpan, width, height } = map.geo;
  const ax = Math.round(((lm.lon - lon0) / lonSpan) * width * 10) / 10;
  const ay = Math.round(((latTop - lm.lat) / latSpan) * height * 10) / 10;
  return { ax, ay, x: ax + (lm.dx ?? 0), y: ay + (lm.dy ?? 0) };
}

export function getCityMapBySlug(slug: string): CityMapData | undefined {
  return CITY_MAPS.find((m) => m.slug === slug);
}

export function getCityMapByGuideSlug(guideSlug: string): CityMapData | undefined {
  return CITY_MAPS.find((m) => m.guideSlug === guideSlug);
}
