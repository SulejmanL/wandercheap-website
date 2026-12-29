import { CATEGORIES, type CategorySlug } from "./site";

export type Lang = "en" | "sr";

export function localizePath(path: string, lang: Lang): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const stripped = clean === "/sr" ? "/" : clean.startsWith("/sr/") ? clean.slice(3) : clean;
  if (lang === "en") return stripped;
  return stripped === "/" ? "/sr" : `/sr${stripped}`;
}

export function getCategoryLabel(slug: CategorySlug, lang: Lang): { label: string; shortLabel: string; blurb: string } {
  if (lang === "en") {
    const found = CATEGORIES.find((c) => c.slug === slug) ?? CATEGORIES[0];
    return { label: found.label, shortLabel: found.shortLabel, blurb: found.blurb };
  }
  const srMap: Record<CategorySlug, { label: string; shortLabel: string; blurb: string }> = {
    "destination-guides": {
      label: "Vodiči za destinacije",
      shortLabel: "Destinacije",
      blurb: "Realni dnevni budžeti, lagani itinereri i mirni kvartovi bez turističkih zamki.",
    },
    "flight-hacks": {
      label: "Trikovi za letove",
      shortLabel: "Letovi",
      blurb: "Pozicioni letovi, pakovanje u ranac i fore koje zaista spuštaju cenu karte.",
    },
    "budget-stays": {
      label: "Pametan smeštaj",
      shortLabel: "Smeštaj",
      blurb: "Ušuškani pansioni, mirni butik hosteli i kako da spavaš kao čovek za manje od 25 €.",
    },
    "eat-like-a-local": {
      label: "Lokalna hrana",
      shortLabel: "Hrana",
      blurb: "Ulična hrana na plastičnim stolicama, jutarnje pekare i pijace gde 4 € kupuje gozbu.",
    },
    "nomad-slow-travel": {
      label: "Nomad i sporo putovanje",
      shortLabel: "Nomad",
      blurb: "Rad na daljinu sa sunčanih mesta uz brz Wi-Fi, mesečne troškove i bez sagorevanja.",
    },
  };
  return srMap[slug];
}

export const UI = {
  en: {
    siteTitle: "WanderCheap | Budget Travel Guides, Daily Costs & Flight Hacks",
    siteTagline: "See the world. Keep your rent money.",
    siteDesc:
      "Practical 2027 budget travel guides for Europe and Asia, real EUR daily travel costs, underseat flight hacks, cozy stays under €25, and a free trip budget calculator.",
    skip: "Skip to content",
    startHere: "Start Here",
    calculator: "Trip Calculator",
    calcShort: "Calculator",
    cityMaps: "City Maps",
    mapsShort: "Maps",
    about: "About",
    weeklyPostcards: "Weekly Postcards",
    allGuidesSearch: "All Field Guides & Search",
    aboutContact: "About & Contact",
    footerBlurb:
      "Honest budget travel notes, estimated daily budgets, and flight tricks for people who want warm mornings in new cities without selling a kidney for airfare.",
    footerTag: "Travel cheap around the world · Researched numbers · Zero tourist traps",
    exploreGuides: "Explore Guides",
    allFieldGuides: "All Field Guides",
    aboutUs: "About Us",
    contact: "Contact",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    rssFeed: "RSS Feed",
    copyright: "Made with warm coffee and cheap flights.",
    consentText:
      "We use Google Analytics to see which guides help most. It only runs if you accept, and you can change your mind any time.",
    consentAccept: "Accept analytics",
    consentDecline: "No thanks",
    cookieSettings: "Cookie settings",
    shareTitle: "Share this guide",
    shareCopy: "Copy link",
    shareCopied: "Link copied",
    // Home
    heroKicker: "2027 Budget Travel Guides & Real EUR Daily Costs",
    heroLine1: "See the world.",
    heroLine2: "Keep your rent money.",
    heroSub:
      "Honest €27–€50/day Europe and Asia travel guides, local street-food rules that beat €40 tourist traps, and underseat flight hacks that actually work, with researched 2027 prices and zero party-dorm burnout.",
    vibePrompt: "What's your vibe today? Filter the field notes ↓",
    filterAll: "All Guides",
    filterUnder40: "Under €35/day",
    filterUnder60: "Under €50/day",
    filterHacks: "Flights, Stays & Food",
    trust1: "✓ Estimated daily budgets",
    trust2: "✓ Quiet cozy neighborhoods",
    trust3: "✓ Zero €8 airport water",
    featuredDispatch: "Featured Dispatch",
    morningEspresso: "Morning espresso:",
    freshKicker: "Fresh From the Notebook",
    freshTitle: "Cozy Field Guides & Playbooks",
    showingGuides: (n: number) => `Showing ${n} ${n === 1 ? "guide" : "guides"}`,
    searchAllCta: "Search all guides →",
    pillarsKicker: "5 Ways to Travel Smarter",
    pillarsTitle: "Pick a corner of the map",
    explore: "Explore →",
    manifestoKicker: "Our Little Manifesto",
    manifestoTitle: "“Budget travel” shouldn't mean sleeping next to a snoring trombone.",
    manifestoBody:
      "Most budget blogs assume you either want a €550 resort or a 16-bed hostel above a techno club. WanderCheap lives in the cozy middle: slow mornings, neighborhood bakeries, clean private rooms or quiet boutique stays, and honest math.",
    p1Tag: "01 · SLOW DOWN",
    p1Title: "Stay 5 nights, spend half",
    p1Body:
      "Speed is the most expensive part of travel. Moving every 48 hours burns money on transfers and impulse meals.",
    p2Tag: "02 · PLASTIC STOOLS",
    p2Title: "Follow the tiny chairs",
    p2Body:
      "If a restaurant has laminated menus in 6 languages and a guy waving you inside, keep walking two blocks left.",
    p3Tag: "03 · HONEST MATH",
    p3Title: "No mystery budgets",
    p3Body:
      "Every guide breaks down what a bed, morning coffee, bus ticket, and good dinner actually cost today, not 2016 blog prices.",
    // Card
    coffeeLabel: "Coffee:",
    readGuide: "Read guide",
    // Guide page
    home: "Home",
    updated: "Updated",
    noteLabel: "Note:",
    bestTime: "Best Time",
    sweetSpot: "Sweet Spot",
    currency: "Currency",
    morningCoffee: "Morning Coffee",
    interactiveReceipt: "Interactive Budget",
    budgetHeading: "Estimated Daily Budget Breakdown",
    sleep: "Sleep",
    foodCoffee: "Food & Coffee",
    gettingAround: "Getting Around",
    sightsExtras: "Sights & Extras",
    vibe: "Vibe:",
    daySuffix: "/day",
    tripLength: "Trip length",
    travelers: "Travelers",
    daysLabel: "days",
    dayOne: "day",
    estimatedTripTotal: "Estimated trip total (excl. flights)",
    openFullCalc: "Trip cost calculator →",
    inThisGuide: "In This Guide",
    browseAllBack: "← Browse all field guides",
    quickAnswers: "Quick Answers",
    faqHeading: "Frequently Asked Questions",
    keepWandering: "Keep Wandering",
    moreGuides: "More cozy guides you'll like",
    allGuidesShort: "All guides →",
    // Author Box
    authorRole: "Founder & Editor, WanderCheap",
    authorBadge: "✓ Researched EUR estimates",
    authorBio:
      "I steer WanderCheap to keep travel practical, calm, and honest. Guides are researched using public information and current European and global price benchmarks, focusing on quiet local neighborhoods and slower itineraries.",
    authorAboutCta: "More about WanderCheap",
    authorStartCta: "New here? Start Here →",
    // Newsletter
    nlBadge: "Sunday Postcard · Free",
    nlTitle1: "One cozy travel dispatch a week.",
    nlTitle2: "Zero €8 airport water.",
    nlBody:
      "Estimated daily budgets, quiet neighborhoods tourists walk right past, and practical fare-finding tips, sent Sunday mornings so you can read it with coffee.",
    nlPlaceholder: "you@somewhere-sunny.com",
    nlBtn: "Send postcards",
    nlSending: "Saving...",
    nlNote: "No spam, no 47-email funnels. Unsubscribe in one click.",
    nlSuccess:
      "Almost there! Check your inbox and click the confirmation stamp so your first Sunday Postcard can arrive.",
    nlError: "Could not reach the postcard box right now. Please try again in a moment.",
    // Library
    libKicker: "Field Guide Library",
    libTitle: "Every guide, budget & trick in one place.",
    libSub: "Type a country, city, or topic (like “Thailand”, “Balkans”, or “flights”) to filter instantly.",
    libPlaceholder: "Search Kotor, Thailand, flights, stays...",
    allCategories: "All Categories",
    emptyTitle: "No postcards match that yet.",
    emptySub: "Try clearing your search or picking another category.",
    backAllGuides: "← All Field Guides",
    backHome: "← Back to WanderCheap",
    // RSS page
    rssKicker: "✦ RSS 2.0 Web Feed",
    rssTitle: "Follow WanderCheap without algorithms.",
    rssBody:
      "Copy the feed URL below and paste it into Feedly, Inoreader, NetNewsWire, or any RSS reader. Every new budget guide shows up automatically, with zero spam and zero tracking.",
    copyFeed: "Copy Feed URL",
    copied: "Copied!",
    rawXml: "Raw XML ↗",
    latestEntries: "Latest entries in this feed",
  },
  sr: {
    siteTitle: "Putuj jeftino | Jeftine destinacije, cene i vodiči (2027)",
    siteTagline: "Obiđi svet. Sačuvaj kiriju.",
    siteDesc:
      "Praktični vodiči kako putovati jeftino kroz Evropu i Aziju u 2027: najjeftinije destinacije, realne cene po danu u evrima, trikovi za letove i besplatan kalkulator troškova putovanja.",
    skip: "Preskoči na sadržaj",
    startHere: "Odakle početi",
    calculator: "Kalkulator putovanja",
    calcShort: "Kalkulator",
    cityMaps: "Turističke mape",
    mapsShort: "Mape",
    about: "O nama",
    weeklyPostcards: "Nedeljne razglednice",
    allGuidesSearch: "Svi vodiči i pretraga",
    aboutContact: "O nama i kontakt",
    footerBlurb:
      "Iskrene beleške za putovanja, procenjeni dnevni budžeti i trikovi za letove za ljude koji vole topla jutra u novim gradovima bez prodaje bubrega za avionsku kartu.",
    footerTag: "Putuj jeftino oko sveta · Istražene brojke · Nula turističkih zamki",
    exploreGuides: "Istraži vodiče",
    allFieldGuides: "Svi vodiči",
    aboutUs: "O nama",
    contact: "Kontakt",
    privacy: "Politika privatnosti",
    terms: "Uslovi korišćenja",
    rssFeed: "RSS Feed",
    copyright: "Pravljeno uz toplu kafu i jeftine letove.",
    consentText:
      "Koristimo Google Analytics da vidimo koji su vodiči najkorisniji. Radi samo ako prihvatiš, a možeš da se predomisliš u bilo kom trenutku.",
    consentAccept: "Prihvati analitiku",
    consentDecline: "Ne, hvala",
    cookieSettings: "Podešavanja kolačića",
    shareTitle: "Podeli ovaj vodič",
    shareCopy: "Kopiraj link",
    shareCopied: "Link kopiran",
    // Home
    heroKicker: "Vodiči za jeftina putovanja 2027 · Realni troškovi u EUR",
    heroLine1: "Obiđi svet.",
    heroLine2: "Sačuvaj kiriju.",
    heroSub:
      "Iskreni vodiči za Evropu i Aziju od 27 do 50 €/dan, lokalna ulična hrana bolja od turističkih zamki od 40 € i trikovi za letove sa ručnim prtljagom koji stvarno rade, uz istražene cene za 2027.",
    vibePrompt: "Kakav ti je plan danas? Filtriraj vodiče ↓",
    filterAll: "Svi vodiči",
    filterUnder40: "Ispod 35 €/dan",
    filterUnder60: "Ispod 50 €/dan",
    filterHacks: "Letovi, smeštaj i hrana",
    trust1: "✓ Procenjeni dnevni budžeti",
    trust2: "✓ Mirni lokalni kvartovi",
    trust3: "✓ Nula aerodromske vode od 8 €",
    featuredDispatch: "Izdvojena razglednica",
    morningEspresso: "Jutarnji espreso:",
    freshKicker: "Sveže iz sveske",
    freshTitle: "Topli vodiči i praktični trikovi",
    showingGuides: (n: number) => `Prikazano ${n} ${n === 1 ? "vodič" : "vodiča"}`,
    searchAllCta: "Pretraži sve vodiče →",
    pillarsKicker: "5 načina da putuješ pametnije",
    pillarsTitle: "Izaberi ćošak mape",
    explore: "Istraži →",
    manifestoKicker: "Naš mali manifest",
    manifestoTitle: "„Putovanje na budžetu“ ne mora da znači spavanje pored hrkača iz 16-krevetne sobe.",
    manifestoBody:
      "Većina blogova ide u dve krajnosti: ili resort od 550 € za noć, ili žurka hostel iznad tehno kluba. WanderCheap živi u onoj prijatnoj sredini: lagana jutra, lokalne pekare, čiste privatne sobe i poštena računica.",
    p1Tag: "01 · USPORI",
    p1Title: "Ostani 5 noći, potroši pola",
    p1Body:
      "Brzina je najskuplji deo putovanja. Selidba na svaka 48 sata guta novac na transfere i brzinske skupe obroke.",
    p2Tag: "02 · PLASTIČNE STOLICE",
    p2Title: "Prati male stolove",
    p2Body:
      "Ako restoran ima plastificiran meni na 6 jezika i čoveka koji te vuče za rukav unutra, samo produži dve ulice levo.",
    p3Tag: "03 · POŠTENA RAČUNICA",
    p3Title: "Bez magičnih budžeta",
    p3Body:
      "Svaki vodič tačno pokazuje koliko danas koštaju krevet, jutarnja kafa, autobus i dobra večera, a ne cene iz 2016.",
    // Card
    coffeeLabel: "Kafa:",
    readGuide: "Pročitaj vodič",
    // Guide page
    home: "Početna",
    updated: "Ažurirano",
    noteLabel: "Napomena:",
    bestTime: "Najbolje vreme",
    sweetSpot: "Idealni budžet",
    currency: "Valuta",
    morningCoffee: "Jutarnja kafa",
    interactiveReceipt: "Interaktivni budžet",
    budgetHeading: "Procenjena podela dnevnog budžeta",
    sleep: "Smeštaj",
    foodCoffee: "Hrana i kafa",
    gettingAround: "Lokalni prevoz",
    sightsExtras: "Obilasci i sitnice",
    vibe: "Utisak:",
    daySuffix: "/dan",
    tripLength: "Trajanje puta",
    travelers: "Broj osoba",
    daysLabel: "dana",
    dayOne: "dan",
    estimatedTripTotal: "Procenjeni trošak puta (bez aviona)",
    openFullCalc: "Kalkulator troškova →",
    inThisGuide: "U ovom vodiču",
    browseAllBack: "← Svi vodiči",
    quickAnswers: "Brzi odgovori",
    faqHeading: "Najčešća pitanja",
    keepWandering: "Nastavi istraživanje",
    moreGuides: "Još toplih vodiča za tebe",
    allGuidesShort: "Svi vodiči →",
    // Author Box
    authorRole: "Osnivač i urednik, WanderCheap",
    authorBadge: "✓ Istražene procene u EUR",
    authorBio:
      "Usmeravam WanderCheap sa ciljem da putovanja ostanu jednostavna, mirna i pošteno isplanirana. Vodiči se pripremaju iz javno dostupnih informacija i aktuelnih cenovnih okvira, sa fokusom na mirne kvartove i sporiji ritam.",
    authorAboutCta: "Više o WanderCheap",
    authorStartCta: "Prvi put ovde? Odakle početi →",
    // Newsletter
    nlBadge: "Nedeljna razglednica · Besplatno",
    nlTitle1: "Jedna topla putna razglednica nedeljno.",
    nlTitle2: "Bez aerodromske vode od 8 €.",
    nlBody:
      "Procenjeni dnevni troškovi, mirni kvartovi pored kojih turisti samo prođu i praktični saveti za jeftinije karte. Stiže nedeljom ujutru uz kafu.",
    nlPlaceholder: "ti@negde-suncano.com",
    nlBtn: "Pošalji razglednice",
    nlSending: "Čuvam...",
    nlNote: "Bez spama i dosadnih kampanja. Odjava u jednom kliku.",
    nlSuccess:
      "Skoro gotovo! Proveri svoj mejl i klikni na dugme za potvrdu kako bi ti stizale nedeljne razglednice.",
    nlError: "Trenutno nema veze sa serverom. Pokušaj ponovo za par sekundi.",
    // Library
    libKicker: "Biblioteka vodiča",
    libTitle: "Svaki vodič, budžet i trik na jednom mestu.",
    libSub: "Ukucaj državu, grad ili temu (npr. „Tajland“, „Balkan“, „letovi“) za trenutni filter.",
    libPlaceholder: "Pretraži Kotor, Tajland, letove, smeštaj...",
    allCategories: "Sve kategorije",
    emptyTitle: "Još nema razglednica za tu pretragu.",
    emptySub: "Probaj da obrišeš pretragu ili izabereš drugu kategoriju.",
    backAllGuides: "← Svi vodiči",
    backHome: "← Nazad na WanderCheap",
    // RSS page
    rssKicker: "✦ RSS 2.0 Web Feed",
    rssTitle: "Prati WanderCheap bez algoritama.",
    rssBody:
      "Kopiraj link ispod i nalepi ga u Feedly, Inoreader, NetNewsWire ili bilo koji RSS čitač. Svaki novi vodič stiže automatski, bez spama i bez praćenja.",
    copyFeed: "Kopiraj RSS link",
    copied: "Kopirano!",
    rawXml: "Sirovi XML ↗",
    latestEntries: "Najnoviji vodiči u ovom feed-u",
  },
} as const;
