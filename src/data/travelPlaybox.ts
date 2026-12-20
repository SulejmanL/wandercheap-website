import type { Lang } from "./i18n";

export type PostcardStampKind =
  | "columns"
  | "cup"
  | "ferry"
  | "sled"
  | "amphora"
  | "cat"
  | "tiles"
  | "fountain"
  | "clocks"
  | "mountain"
  | "patio"
  | "lake"
  | "dome";

export interface TravelCurio {
  id: string;
  city: string;
  country: string;
  era: string;
  teaser: string;
  backstory: string;
  priceFact: string;
  slug?: string;
  destId: string;
  image: string;
  caption: string;
  stampKind: PostcardStampKind;
}

export interface PriceQuizItem {
  id: string;
  place: string;
  question: string;
  options: [string, string, string];
  correctIdx: 0 | 1 | 2;
  note: string;
}

export interface CompassCity {
  destId: string;
  code: string;
  bearing: string;
  image: string;
  name: string;
  country: string;
  vibe: "sea" | "city" | "nature";
  cozyDailyEur: number;
  flightEur: number;
  fact: string;
  slug?: string;
}

export interface PictureGuessItem {
  id: string;
  image: string;
  lat: number;
  lon: number;
  slug?: string;
  title: string;
  city: string;
  country: string;
  continent: string;
  acceptedAnswers: string[];
  thematicTags: string[];
  clues: string[];
  funFact: string;
}

export interface GeoPlace {
  lat: number;
  lon: number;
  kind: "continent" | "country" | "city";
  names: string[];
}

interface RawCurio {
  id: string;
  destId: string;
  slug?: string;
  image: string;
  stampKind: PostcardStampKind;
  en: Omit<TravelCurio, "id" | "destId" | "slug" | "image" | "stampKind">;
  sr: Omit<TravelCurio, "id" | "destId" | "slug" | "image" | "stampKind">;
}

const RAW_CURIOS: RawCurio[] = [
  {
    id: "plovdiv-hm-stadium",
    destId: "plovdiv",
    slug: "plovdiv-bulgaria-budget-guide",
    image: "/images/guess/plovdiv-sm.webp",
    stampKind: "columns",
    en: {
      city: "Plovdiv",
      country: "Bulgaria",
      era: "2nd Century AD",
      caption: "Ancient Philippopolis · Plovdiv",
      teaser: "Where can you ride a modern clothing-store escalator straight into a 30,000-seat Roman stadium for €0?",
      backstory: "In Plovdiv's main pedestrian street, the 2nd-century Roman Stadium of Philippopolis stretches underground beneath the shops. Walk into the H&M store and head down to the basement to stand face to face with original marble stadium tiers right behind the sweater racks.",
      priceFact: "€0 entry · Full city budget ~€30/day",
    },
    sr: {
      city: "Plovdiv",
      country: "Bugarska",
      era: "2. vek n. e.",
      caption: "Antički Filipopolj · Plovdiv",
      teaser: "Gde možeš da se spustiš pokretnim stepenicama u modernoj prodavnici garderobe pravo na rimski stadion za 30.000 gledalaca za 0 €?",
      backstory: "Ispod glavne pešačke ulice u Plovdivu prostire se Rimski stadion Filipopolja iz 2. veka. Dovoljno je da uđeš u H&M prodavnicu i siđeš u podrum da bi stao tik uz antičke mermerne tribine odmah iza polica sa garderobom.",
      priceFact: "Ulaz 0 € · Ceo grad ~30 €/dan",
    },
  },
  {
    id: "thessaloniki-frappe",
    destId: "thessaloniki",
    slug: "thessaloniki-greece-budget-guide",
    image: "/images/thessaloniki-sm.webp",
    stampKind: "cup",
    en: {
      city: "Thessaloniki",
      country: "Greece",
      era: "1957",
      caption: "Thessaloniki Seafront · 1957",
      teaser: "Which iconic iced coffee was invented purely by accident at a 1957 Greek trade fair?",
      backstory: "During the 1957 Thessaloniki International Fair, Nescafé employee Dimitris Vakondios could not find hot water during his break. He shook instant coffee with cold water and sugar in a cocktail shaker instead, accidentally inventing Greece's national drink: the iced frappé.",
      priceFact: "Takeaway freddo espresso ~€2.20",
    },
    sr: {
      city: "Solun",
      country: "Grčka",
      era: "1957.",
      caption: "Solunska obala · Sajam 1957.",
      teaser: "Koja čuvena ledena kafa je izmišljena potpuno slučajno na sajmu u Grčkoj 1957. godine?",
      backstory: "Tokom Međunarodnog sajma u Solunu 1957. godine, radnik Nescaféa Dimitris Vakondios nije mogao da nađe vrelu vodu na pauzi. Uzeo je šejker, izmućkao instant kafu sa hladnom vodom i šećerom i slučajno stvorio čuveni grčki frape.",
      priceFact: "Fredo espreso za poneti ~2,20 €",
    },
  },
  {
    id: "malta-temples",
    destId: "malta",
    slug: "malta-valletta-gozo-guide",
    image: "/images/inline/gozo-bay.webp",
    stampKind: "columns",
    en: {
      city: "Gozo",
      country: "Malta",
      era: "3600 BC",
      caption: "Limestone Coast · Gozo",
      teaser: "Which tiny Mediterranean island hides freestanding stone temples roughly 1,000 years older than Egypt's Great Pyramid?",
      backstory: "Gozo's Ġgantija Temples were raised around 3600 BC by prehistoric islanders using limestone slabs weighing up to 50 tons. Local folklore insisted only giants could have carried them, which is literally what Ġgantija means in Maltese.",
      priceFact: "Gozo round-trip foot ferry €4.65",
    },
    sr: {
      city: "Gozo",
      country: "Malta",
      era: "3600. p. n. e.",
      caption: "Krečnjačka obala · Ostrvo Gozo",
      teaser: "Koje maleno mediteransko ostrvo čuva kamene hramove starije oko 1.000 godina od Keopsove piramide u Egiptu?",
      backstory: "Hramovi Ġgantija na ostrvu Gozo podignuti su oko 3600. godine pre nove ere od krečnjačkih blokova teških i do 50 tona. Narodno predanje je tvrdilo da su ih mogli podići samo džinovi, što reč Ġgantija bukvalno i znači na malteškom.",
      priceFact: "Povratni trajekt za Gozo 4,65 €",
    },
  },
  {
    id: "madeira-toboggan",
    destId: "madeira",
    slug: "madeira-budget-guide",
    image: "/images/madeira-sm.webp",
    stampKind: "sled",
    en: {
      city: "Funchal",
      country: "Madeira · Portugal",
      era: "1850",
      caption: "Monte Hills · Funchal 1850",
      teaser: "Where did 19th-century commuters slide downhill to town in wicker laundry baskets steered by straw-hatted runners?",
      backstory: "Starting in 1850, residents of Monte high above Funchal used two-seater wicker sleds greased with tallow to zip 2 kilometers down steep cobblestone streets in ten minutes. Two drivers in white linen and rubber-soled boots still steer them down the tarmac today.",
      priceFact: "SIGA island buses €2.60 flat fare",
    },
    sr: {
      city: "Funšal",
      country: "Madeira · Portugal",
      era: "1850.",
      caption: "Padine Montea · Funšal 1850.",
      teaser: "Gde su se stanovnici u 19. veku spuštali u grad u pletenim korpama koje su gurali vozači u slamnatim šeširima?",
      backstory: "Još od 1850. godine stanovnici brdskog naselja Monte iznad Funšala koristili su pletene sanke od pruća za brzi spust niz dva kilometra strme ulice do centra za deset minuta. Dvojica vozača u belim košuljama sa gumenim đonovima i danas ih voze niz asfalt.",
      priceFact: "Regionalni SIGA busevi 2,60 €",
    },
  },
  {
    id: "palermo-cathedral",
    destId: "palermo",
    slug: "palermo-sicily-budget-guide",
    image: "/images/inline/palermo-cathedral.webp",
    stampKind: "columns",
    en: {
      city: "Palermo",
      country: "Sicily · Italy",
      era: "9th to 12th Century",
      caption: "Southern Portico · Palermo",
      teaser: "Which European cathedral still carries a verse from the Quran carved right into its main porch column?",
      backstory: "Palermo Cathedral served in turn as a Roman temple, a Byzantine church, a grand mosque during Sicily's Arab period, and a Norman cathedral. Walk up to the first column on the left side of the southern portico and you can still spot the Arabic inscription untouched in the stone.",
      priceFact: "Standing espresso €1.20 · Arancina €2.50",
    },
    sr: {
      city: "Palermo",
      country: "Sicilija · Italija",
      era: "9. do 12. vek",
      caption: "Južni portik · Katedrala u Palermu",
      teaser: "Koja evropska katedrala i danas na prednjem stubu ulaza čuva stih iz Kurana uklesan u kamenu?",
      backstory: "Katedrala u Palermu je tokom dva milenijuma bila rimski hram, vizantijska crkva, velika džamija u arapskom periodu i normanska katedrala. Na prvom stubu levo od južnog ulaza i danas jasno stoji sačuvan arapski natpis.",
      priceFact: "Espreso za šankom 1,20 € · Arancina 2,50 €",
    },
  },
  {
    id: "granada-free-tapas",
    destId: "andalusia",
    slug: "andalusia-spring-budget-guide",
    image: "/images/guess/andalusia-sm.webp",
    stampKind: "cup",
    en: {
      city: "Granada",
      country: "Andalusia · Spain",
      era: "13th Century Legend",
      caption: "Old Taverns · Granada",
      teaser: "Why does ordering a single €2.80 drink in Granada automatically bring a free hot plate of food to your table?",
      backstory: "The word 'tapa' literally means lid. Legend credits King Alfonso X with ordering taverns to serve a small snack atop every glass so drinkers would not get tipsy on an empty stomach, and also to keep summer dust and flies out of the sherry. Granada kept the tradition genuinely free.",
      priceFact: "Drink + free hot tapa ~€2.80",
    },
    sr: {
      city: "Granada",
      country: "Andaluzija · Španija",
      era: "Legenda 13. veka",
      caption: "Stare taverne · Granada",
      teaser: "Zašto u Granadi uz jedno piće od 2,80 € na sto automatski stiže besplatan topao tanjir hrane?",
      backstory: "Reč 'tapa' bukvalno znači poklopac. Prema predanju, kralj Alfonso X je naredio krčmama da preko čaše služe zalogaj hrane da gosti ne bi pili na prazan stomak, ali i da bi piće bilo zaštićeno od letnje prašine. Granada je do danas sačuvala običaj da je tapas zaista besplatno posluženje.",
      priceFact: "Piće + besplatan topli tapas ~2,80 €",
    },
  },
  {
    id: "tbilisi-wine-cradle",
    destId: "tbilisi",
    slug: "tbilisi-georgia-budget-guide",
    image: "/images/guess/tbilisi-sm.webp",
    stampKind: "amphora",
    en: {
      city: "Tbilisi",
      country: "Georgia",
      era: "6000 BC",
      caption: "Qvevri Cellars · Old Tbilisi",
      teaser: "Where have people been fermenting wine underground inside beeswax-lined clay amphorae for 8,000 straight years?",
      backstory: "Archaeologists found grape-wine residue inside buried clay vessels (qvevri) just south of Tbilisi dating back to 6000 BC, making Georgia the oldest continuous wine culture on Earth. Even the English word 'wine' traces back to the ancient Georgian word 'ghvino'.",
      priceFact: "Amber wine glass €2.50 · Khinkali €0.50",
    },
    sr: {
      city: "Tbilisi",
      country: "Gruzija",
      era: "6000. p. n. e.",
      caption: "Vinski podrumi · Stari Tbilisi",
      teaser: "Gde ljudi već 8.000 godina bez prekida prave vino u glinenim amforama zakopanim pod zemljom?",
      backstory: "Arheolozi su južno od Tbilisija pronašli tragove fermentisanog vina u zakopanim glinenim posudama (kvevri) starim 8.000 godina, što Gruziju čini najstarijom vinskom kulturom sveta. Čak i reč vino vuče koren iz drevne gruzijske reči 'gvino'.",
      priceFact: "Čaša vina 2,50 € · Kinkali 0,50 €",
    },
  },
  {
    id: "kotor-cats",
    destId: "balkans",
    slug: "balkans-budget-guide",
    image: "/images/guess/kotor-sm.webp",
    stampKind: "cat",
    en: {
      city: "Kotor",
      country: "Montenegro",
      era: "Venetian Era",
      caption: "Venetian Harbor · Kotor",
      teaser: "Why does Kotor's medieval Old Town have its own Cat Museum and dozens of fearless feline locals on every stone step?",
      backstory: "For centuries, Kotor was a busy Adriatic trading port under Venetian protection. Ships arriving from across the Mediterranean carried cats aboard to guard grain and silk from rats, and generations of those seafaring cats stayed behind to claim Kotor's sunniest limestone squares.",
      priceFact: "Old Town espresso €1.80 · Burek €2.20",
    },
    sr: {
      city: "Kotor",
      country: "Crna Gora",
      era: "Mletačko doba",
      caption: "Mletačka luka · Stari Kotor",
      teaser: "Zašto stari grad Kotor ima sopstveni Muzej mačaka i desetine neustrašivih mačaka na svakom kamenom stepeniku?",
      backstory: "Vekovima je Kotor bio prometna trgovačka luka pod mletačkom zaštitom. Brodovi koji su pristizali sa celog Mediterana dovozili su mačke da čuvaju brodske zalihe od miševa, a generacije tih morskih mačaka ostale su da vladaju najsunčanijim kotorskim pjacama.",
      priceFact: "Espreso u Starom gradu 1,80 € · Burek 2,20 €",
    },
  },
  {
    id: "porto-azulejos",
    destId: "portugal",
    slug: "shoulder-season-portugal",
    image: "/images/guess/portugal-sm.webp",
    stampKind: "tiles",
    en: {
      city: "Porto",
      country: "Portugal",
      era: "1916",
      caption: "São Bento Hall · Porto 1916",
      teaser: "Which everyday commuter train station doubles as a free museum lined with 20,000 hand-painted blue ceramic tiles?",
      backstory: "Porto's São Bento railway station was built on the ruins of a 16th-century Benedictine monastery. Painter Jorge Colaço spent eleven years crafting 20,000 tin-glazed azulejo tiles depicting Portuguese battles and royal weddings, and you can walk right in for €0 before catching a coastal train.",
      priceFact: "Pastel de nata €1.20 · Station entry €0",
    },
    sr: {
      city: "Porto",
      country: "Portugal",
      era: "1916.",
      caption: "Stanica São Bento · Porto 1916.",
      teaser: "Koja obična gradska železnička stanica služi kao besplatan muzej obložen sa 20.000 ručno oslikanih plavih pločica?",
      backstory: "Železnička stanica São Bento u Portu podignuta je na temeljima manastira iz 16. veka. Slikar Žorž Kolaso proveo je jedanaest godina oslikavajući 20.000 plavih azuležo pločica sa prizorima portugalske istorije, a ulaz u hol je potpuno besplatan.",
      priceFact: "Pastel de nata 1,20 € · Ulaz u stanicu 0 €",
    },
  },
  {
    id: "chiang-mai-moat",
    destId: "thailand",
    slug: "northern-thailand-budget-guide",
    image: "/images/thailand-sm.webp",
    stampKind: "mountain",
    en: {
      city: "Chiang Mai",
      country: "Thailand",
      era: "1296",
      caption: "Lanna Brick Ramparts · 1296",
      teaser: "Which northern Thai city is still wrapped inside a perfect 1.5-kilometer square brick wall and water moat built in 1296?",
      backstory: "King Mangrai founded Chiang Mai ('New City') in 1296 as the capital of the Lanna Kingdom, orienting its brick ramparts and four corner fortresses by traditional auspicious geometry. Seven centuries later, night markets and €1.80 khao soi noodle stalls still buzz right outside Tha Phae Gate.",
      priceFact: "Bowl of khao soi €1.80 · City budget ~€27/day",
    },
    sr: {
      city: "Čijang Maj",
      country: "Tajland",
      era: "1296.",
      caption: "Zidine kraljevstva Lana · 1296.",
      teaser: "Koji grad na severu Tajlanda i danas stoji unutar savršenog kvadratnog šanca sa vodom i zidina iz 1296. godine?",
      backstory: "Kralj Mangraj osnovao je Čijang Maj („Novi grad“) 1296. kao prestonicu kraljevstva Lana, gradeći opečene bedeme i šanac dug po 1,5 kilometar sa svake strane. Sedam vekova kasnije, noćne pijace i činije khao soi nudli za 1,80 € i dalje vreve tik ispred kapije Ta Pe.",
      priceFact: "Činija khao soi nudli 1,80 € · Budžet ~27 €/dan",
    },
  },
  {
    id: "sarajevo-sebilj",
    destId: "sarajevo",
    slug: "balkans-budget-guide",
    image: "/images/balkans-sm.webp",
    stampKind: "fountain",
    en: {
      city: "Sarajevo",
      country: "Bosnia & Herzegovina",
      era: "1753",
      caption: "Baščaršija Quarter · 1753",
      teaser: "Which Ottoman wooden fountain comes with a centuries-old travel superstition promising you will return to the city?",
      backstory: "Local legend around Baščaršija's carved wooden Sebilj fountain says anyone who drinks its cold mountain water will inevitably come back to Sarajevo one day. Historically, a 'sebilj' was a charitable water kiosk where an attendant handed out free cups to weary travelers.",
      priceFact: "Bosnian coffee + lokum ~€2.00",
    },
    sr: {
      city: "Sarajevo",
      country: "BiH",
      era: "1753.",
      caption: "Baščaršija · Sarajevo 1753.",
      teaser: "Koja drvena osmanska česma nosi vekovno putničko verovanje da ćeš se sigurno vratiti u grad ako se sa nje napiješ vode?",
      backstory: "Stara sarajevska legenda oko Sebilja na Baščaršiji kaže da će svako ko popije hladnu planinsku vodu sa ove česme jednog dana ponovo doći u Sarajevo. Istorijski, sebilj je bio dobrotvorna česma sa koje se putnicima namernicima delila besplatna voda.",
      priceFact: "Bosanska kafa i rahatluk ~2,00 €",
    },
  },
  {
    id: "malta-365-churches",
    destId: "malta",
    slug: "malta-valletta-gozo-guide",
    image: "/images/inline/mdina-street.webp",
    stampKind: "clocks",
    en: {
      city: "Valletta",
      country: "Malta",
      era: "16th Century",
      caption: "Twin Bell Towers · Malta",
      teaser: "Why do many Maltese churches display two separate clock faces on their facade showing completely different times?",
      backstory: "Across Malta and Gozo you will spot church towers with two clocks: the right-hand dial tells the real time, while the left-hand dial is intentionally painted wrong. Local folklore says the fake clock confuses the devil so he cannot show up on time to disrupt Sunday Mass.",
      priceFact: "Valletta to Birgu harbour ferry €2.00",
    },
    sr: {
      city: "Valeta",
      country: "Malta",
      era: "16. vek",
      caption: "Zvonici sa dva sata · Malta",
      teaser: "Zašto mnoge crkve na Malti na fasadi imaju dva odvojena sata koji pokazuju potpuno različito vreme?",
      backstory: "Širom Malte i Goza videćeš zvonike sa po dva sata: desni pokazuje tačno vreme, dok je levi namerno podešen pogrešno. Narodno verovanje kaže da lažni sat služi da zbuni đavola kako ne bi stigao na vreme da omete nedeljnu misu.",
      priceFact: "Trajekt Valeta do Birgua 2,00 €",
    },
  },
  {
    id: "istanbul-two-continents",
    destId: "istanbul",
    slug: "istanbul-budget-guide",
    image: "/images/inline/istanbul-ferry.webp",
    stampKind: "ferry",
    en: {
      city: "Istanbul",
      country: "Turkey",
      era: "660 BC to Today",
      caption: "Vapur Ferry · Bosphorus Strait",
      teaser: "Where can you commute from Europe to Asia in 20 minutes while drinking hot tulip-glass tea for less than a euro?",
      backstory: "Istanbul's public Vapur ferries cross the Bosphorus from Karaköy or Eminönü to Kadıköy dozens of times a day. For less than €1 on an Istanbulkart, you cross between two continents while seagulls race the wake and onboard tea vendors pour fresh black çay.",
      priceFact: "Bosphorus public ferry under €1.00",
    },
    sr: {
      city: "Istanbul",
      country: "Turska",
      era: "660. p. n. e. do danas",
      caption: "Brod Vapur · Bosforski moreuz",
      teaser: "Gde za manje od jednog evra možeš za 20 minuta da pređeš iz Evrope u Aziju uz vruć crni čaj na palubi?",
      backstory: "Javni gradski brodovi Vapur u Istanbulu svakodnevno povezuju evropsku i azijsku stranu (Karakoj ili Eminonu do Kadikoja). Za manje od 1 € uz Istanbulkart prelaziš sa kontinenta na kontinent dok galebovi prate brod, a konobari nose svež čaj.",
      priceFact: "Gradski brod preko Bosfora ispod 1,00 €",
    },
  },
  {
    id: "cordoba-patios",
    destId: "andalusia",
    slug: "andalusia-spring-budget-guide",
    image: "/images/andalusia-sm.webp",
    stampKind: "patio",
    en: {
      city: "Córdoba",
      country: "Andalusia · Spain",
      era: "Roman & Moorish Roots",
      caption: "Courtyard Patios · Córdoba",
      teaser: "Why did families in Córdoba turn their private home courtyards into vertical walls of hundreds of flowering pots?",
      backstory: "In dry Andalusian summers, Roman and Moorish builders designed houses around shaded inner courtyards with central fountains to create natural air conditioning. Every May during the UNESCO-listed Fiesta de los Patios, residents open these hidden floral courtyards to visitors completely free.",
      priceFact: "May patio festival entry €0 · Salmorejo €5",
    },
    sr: {
      city: "Kordoba",
      country: "Andaluzija · Španija",
      era: "Rimski i mavarski koreni",
      caption: "Cvetna dvorišta · Kordoba",
      teaser: "Zašto su porodice u Kordobi pretvorile unutrašnja dvorišta svojih kuća u vertikalne bašte sa stotinama saksija?",
      backstory: "Zbog suvih andaluzijskih leta, još su rimski i mavarski graditelji pravili kuće oko hladovitih dvorišta sa fontanom kao prirodni klima-uređaj. Svakog maja tokom UNESCO festivala Fiesta de los Patios, meštani besplatno otvaraju ova skrivena cvetna dvorišta za posetioce.",
      priceFact: "Majski festival dvorišta 0 € · Salmoreho 5 €",
    },
  },
  {
    id: "madeira-levadas",
    destId: "madeira",
    slug: "madeira-budget-guide",
    image: "/images/guess/madeira-sm.webp",
    stampKind: "mountain",
    en: {
      city: "Laurisilva",
      country: "Madeira · Portugal",
      era: "15th Century",
      caption: "Laurisilva Aqueducts · Madeira",
      teaser: "Which Atlantic island hides 2,100 kilometers of hand-carved mountain water channels you can hike right beside?",
      backstory: "Starting in the 1400s, Madeirans chiseled more than 2,100 kilometers of narrow stone aqueducts called levadas along sheer cliffs to carry rain from the misty north to banana terraces in the sunny south. The inspection paths beside them now form Europe's wildest flat-grade hiking network.",
      priceFact: "Official PR trail pass €3.00",
    },
    sr: {
      city: "Laurisilva",
      country: "Madeira · Portugal",
      era: "15. vek",
      caption: "Kamene levade · Madeira",
      teaser: "Koje atlantsko ostrvo krije 2.100 kilometara rukom klesanih planinskih kanala duž kojih danas vode najlepše šetnje?",
      backstory: "Još od 15. veka stanovnici Madeire uklesali su preko 2.100 kilometara uskih kamenih kanala zvanih levade duž strmih litica kako bi sproveli kišnicu sa severa na plantaže banana na jugu. Staze za njihovo održavanje danas čine mrežu čarobnih ravnih staza kroz drevnu šumu.",
      priceFact: "Eko-taksa za zvanične PR staze 3,00 €",
    },
  },
  {
    id: "plovdiv-head-nod",
    destId: "plovdiv",
    slug: "plovdiv-bulgaria-budget-guide",
    image: "/images/plovdiv-sm.webp",
    stampKind: "cup",
    en: {
      city: "Plovdiv",
      country: "Bulgaria",
      era: "Living Folklore",
      caption: "Kapana Quarter · Plovdiv",
      teaser: "Why might a friendly Bulgarian baker shake their head left and right right after happily agreeing with your order?",
      backstory: "In Bulgaria, traditional head gestures run opposite to most of Europe: a horizontal side-to-side turn often means yes, while an upward chin nod can mean no. Listen for the spoken words 'da' (yes) and 'ne' (no), and laugh along with one of the Balkans' most charming travel quirks.",
      priceFact: "Hot cheese banitsa + ayran ~€2.00",
    },
    sr: {
      city: "Plovdiv",
      country: "Bugarska",
      era: "Živi običaj",
      caption: "Četvrt Kapana · Plovdiv",
      teaser: "Zašto će ti ljubazni pekar u Bugarskoj često odmahnuti glavom levo-desno baš kad se slaže sa tvojom porudžbinom?",
      backstory: "U Bugarskoj tradicionalni pokreti glavom rade obrnuto od ostatka Evrope: blago odmahivanje levo-desno često znači da, dok klimanje gore-dole znači ne. Prati izgovorene reči 'da' i 'ne' i uživaj u jednoj od najšarmantnijih balkanskih zanimljivosti.",
      priceFact: "Topla banica sa sirom + ajran ~2,00 €",
    },
  },
  {
    id: "ohrid-pearls",
    destId: "ohrid",
    slug: "balkans-budget-guide",
    image: "/images/inline/ohrid-lake.webp",
    stampKind: "lake",
    en: {
      city: "Lake Ohrid",
      country: "North Macedonia",
      era: "3 Million Years Old",
      caption: "Varoš Shore · Lake Ohrid",
      teaser: "Which European lake is one of the oldest on Earth and produces pearls made from a secret fish-scale emulsion?",
      backstory: "Lake Ohrid formed roughly 2 to 3 million years ago, housing over 200 endemic species found nowhere else. Since the 1920s, only two local families have guarded the recipe for Ohrid pearls, coated with shimmering essence extracted from scales of the endemic plasica fish.",
      priceFact: "Cozy lakefront stay & food ~€37/day",
    },
    sr: {
      city: "Ohridsko jezero",
      country: "Severna Makedonija",
      era: "Starost ~3 miliona godina",
      caption: "Obala Varoši · Ohridsko jezero",
      teaser: "Koje evropsko jezero je jedno od najstarijih na planeti i poznato po biserima čija se tajna receptura čuva u samo dve porodice?",
      backstory: "Ohridsko jezero nastalo je pre dva do tri miliona godina i dom je za preko 200 endemskih vrsta. Još od 1920-ih samo dve lokalne porodice čuvaju recept za ohridske bisere čiji sedefasti premaz nastaje od krljušti endemske ribe plašice.",
      priceFact: "Prijatan dnevni budžet na jezeru ~37 €/dan",
    },
  },
  {
    id: "budapest-baths",
    destId: "budapest",
    slug: "budapest-budget-guide",
    image: "/images/budapest-sm.webp",
    stampKind: "dome",
    en: {
      city: "Budapest",
      country: "Hungary",
      era: "16th Century Ottoman Era",
      caption: "Thermal Domes · Budapest",
      teaser: "Which European capital sits atop more than 120 natural thermal springs, letting you soak in 16th-century domed baths?",
      backstory: "Budapest lies directly over a geological fault line pouring 70 million liters of mineral-rich hot water up every single day. While Széchenyi gets the postcards, 16th-century Ottoman domes like Rudas and Veli Bej have hosted steamy neighborhood baths for over 450 years.",
      priceFact: "Local thermal bath entry ~€13–€15",
    },
    sr: {
      city: "Budimpešta",
      country: "Mađarska",
      era: "16. vek",
      caption: "Termalne kupole · Budimpešta",
      teaser: "Koja evropska prestonica leži na preko 120 prirodnih termalnih izvora pa se i danas možeš kupati pod osmanskim kupolama iz 16. veka?",
      backstory: "Budimpešta stoji direktno na geološkom rasedu iz kojeg svakog dana izbija oko 70 miliona litara tople mineralne vode. Pored čuvenog Sečenjija, turska kupatila poput Rudaša i Veli Beja pod kupolama iz 16. veka rade bez prestanka već više od 450 godina.",
      priceFact: "Ulaz u lokalne banje ~13–15 €",
    },
  },
];

interface RawQuiz {
  id: string;
  correctIdx: 0 | 1 | 2;
  en: Omit<PriceQuizItem, "id" | "correctIdx">;
  sr: Omit<PriceQuizItem, "id" | "correctIdx">;
}

const RAW_QUIZ: RawQuiz[] = [
  {
    id: "q-gozo-ferry",
    correctIdx: 0,
    en: {
      place: "Malta → Gozo",
      question: "How much is the round-trip Gozo Channel ferry for a foot passenger?",
      options: ["€4.65", "€14.50", "€26.00"],
      note: "Only €4.65 total, and you do not even pay until the return crossing back to Malta!",
    },
    sr: {
      place: "Malta → Gozo",
      question: "Koliko košta povratni Gozo Channel trajekt za pešaka?",
      options: ["4,65 €", "14,50 €", "26,00 €"],
      note: "Samo 4,65 € povratno, a kartu plaćaš tek kad se vraćaš sa Goza nazad na Maltu!",
    },
  },
  {
    id: "q-pastizz",
    correctIdx: 1,
    en: {
      place: "Rabat · Malta",
      question: "What does one hot ricotta-filled pastizz pastry cost at Crystal Palace Bar?",
      options: ["€2.90", "€0.70", "€4.20"],
      note: "About €0.60 to €0.80 each! Two hot pastizzi and milky tea come in under €2.50.",
    },
    sr: {
      place: "Rabat · Malta",
      question: "Koliko košta jedan vreli pastizz sa rikotom u čuvenoj pekari Crystal Palace?",
      options: ["2,90 €", "0,70 €", "4,20 €"],
      note: "Oko 0,60 do 0,80 € komad! Dva vrela peciva i čaj sa mlekom zajedno su ispod 2,50 €.",
    },
  },
  {
    id: "q-skg-bus",
    correctIdx: 0,
    en: {
      place: "Thessaloniki · Greece",
      question: "How much is the public 01X express bus from Thessaloniki Airport to the city center?",
      options: ["€2.00", "€9.50", "€16.00"],
      note: "Just €2.00 for a 40-minute ride straight to Aristotelous Square (a taxi runs €25 to €30).",
    },
    sr: {
      place: "Solun · Grčka",
      question: "Koliko košta gradski 01X ekspres autobus od aerodroma u Solunu do centra grada?",
      options: ["2,00 €", "9,50 €", "16,00 €"],
      note: "Svega 2,00 € za 40 minuta vožnje pravo do Aristotelovog trga (dok je taksi 25 do 30 €).",
    },
  },
  {
    id: "q-palermo-espresso",
    correctIdx: 1,
    en: {
      place: "Palermo · Sicily",
      question: "What is the normal price of an espresso drunk standing at the bar counter (al banco)?",
      options: ["€3.50", "€1.20", "€0.50"],
      note: "€1.20 standing at the counter! Sitting at a tourist piazza table can easily triple the bill.",
    },
    sr: {
      place: "Palermo · Sicilija",
      question: "Koliko košta jutarnji espreso ako ga popiješ stojeći za šankom (al banco)?",
      options: ["3,50 €", "1,20 €", "0,50 €"],
      note: "1,20 € za šankom! Sedenje za stolom na turističkom trgu lako utrostruči račun.",
    },
  },
  {
    id: "q-plovdiv-theatre",
    correctIdx: 0,
    en: {
      place: "Plovdiv · Bulgaria",
      question: "How much is the entry ticket to Plovdiv's 2nd-century Ancient Roman Theatre?",
      options: ["€3.00", "€15.00", "€24.00"],
      note: "Only €3.00 to walk the 2nd-century marble rows looking out over the Rhodope Mountains.",
    },
    sr: {
      place: "Plovdiv · Bugarska",
      question: "Koliko košta ulaznica za antičko Rimsko pozorište iz 2. veka u Plovdivu?",
      options: ["3,00 €", "15,00 €", "24,00 €"],
      note: "Samo 3,00 € za šetnju mermernim redovima iz doba cara Trajana sa pogledom na Rodope.",
    },
  },
  {
    id: "q-madeira-bus",
    correctIdx: 2,
    en: {
      place: "Madeira · Portugal",
      question: "What is the flat regional SIGA bus fare out of Funchal to coastal and mountain villages?",
      options: ["€8.50", "€12.00", "€2.60"],
      note: "€2.60 flat on most SIGA routes across the island, even from the airport into Funchal!",
    },
    sr: {
      place: "Madeira · Portugal",
      question: "Koliko košta fiksna regionalna karta za SIGA autobuse iz Funšala po ostrvu?",
      options: ["8,50 €", "12,00 €", "2,60 €"],
      note: "2,60 € na većini ruta po celom ostrvu, pa čak i sa aerodroma pravo do Funšala!",
    },
  },
  {
    id: "q-bougatsa",
    correctIdx: 1,
    en: {
      place: "Thessaloniki · Greece",
      question: "How much does a steaming morning bougatsa phyllo pastry cost near Kapani Market?",
      options: ["€6.50", "€2.60", "€0.90"],
      note: "Roughly €2.50 to €3.00 for a generous plate of flaky sweet custard or savory feta bougatsa.",
    },
    sr: {
      place: "Solun · Grčka",
      question: "Koliko košta porcija vruće jutarnje bugace kod pijace Kapani u Solunu?",
      options: ["6,50 €", "2,60 €", "0,90 €"],
      note: "Oko 2,50 do 3,00 € za bogatu porciju hrskave bugace sa vanila kremom ili feta sirom.",
    },
  },
  {
    id: "q-granada-tapas",
    correctIdx: 0,
    en: {
      place: "Granada · Spain",
      question: "How much do you pay for a cold drink plus a hot tapa plate at a neighborhood bar in Granada?",
      options: ["€2.80", "€9.50", "€14.00"],
      note: "Around €2.80 total because the tapa comes free with every drink you order!",
    },
    sr: {
      place: "Granada · Španija",
      question: "Koliko zajedno koštaju hladno piće i topao tanjir tapasa u lokalnom baru u Granadi?",
      options: ["2,80 €", "9,50 €", "14,00 €"],
      note: "Oko 2,80 € ukupno jer u Granadi uz svako piće tapas i dalje stiže besplatno!",
    },
  },
  {
    id: "q-tbilisi-khinkali",
    correctIdx: 2,
    en: {
      place: "Tbilisi · Georgia",
      question: "What is the typical price of one freshly boiled Georgian khinkali soup dumpling?",
      options: ["€2.40", "€1.70", "€0.55"],
      note: "Roughly €0.50 to €0.65 per dumpling. Six khinkali make a hearty feast for under €4!",
    },
    sr: {
      place: "Tbilisi · Gruzija",
      question: "Koliko košta jedan sveže kuvani gruzijski kinkali (knedla sa supom i mesom)?",
      options: ["2,40 €", "1,70 €", "0,55 €"],
      note: "Oko 0,50 do 0,65 € po komadu. Šest komada čini pravu gozbu za manje od 4 €!",
    },
  },
  {
    id: "q-cefalu-train",
    correctIdx: 1,
    en: {
      place: "Palermo → Cefalù",
      question: "How much is the 50-minute coastal Trenitalia regional train from Palermo to Cefalù?",
      options: ["€19.00", "€6.50", "€2.00"],
      note: "€6.50 each way with zero traffic, dropping you minutes from Cefalù's sandy bay.",
    },
    sr: {
      place: "Palermo → Čefalu",
      question: "Koliko košta regionalni Trenitalia voz od 50 minuta od Palerma do plaže u Čefaluu?",
      options: ["19,00 €", "6,50 €", "2,00 €"],
      note: "6,50 € u jednom pravcu bez gužve i stresa, na par minuta hoda od peščanog zaliva.",
    },
  },
];

interface RawCompass {
  destId: string;
  code: string;
  bearing: string;
  image: string;
  vibe: "sea" | "city" | "nature";
  cozyDailyEur: number;
  flightEur: number;
  slug?: string;
  en: { name: string; country: string; fact: string };
  sr: { name: string; country: string; fact: string };
}

const RAW_COMPASS: RawCompass[] = [
  {
    destId: "plovdiv",
    code: "PDV",
    bearing: "118° SE",
    image: "/images/guess/plovdiv-sm.webp",
    vibe: "city",
    cozyDailyEur: 30,
    flightEur: 90,
    slug: "plovdiv-bulgaria-budget-guide",
    en: { name: "Plovdiv", country: "Bulgaria", fact: "8,000 years old, €3 Roman Theatre entry, and a stadium hiding beneath H&M." },
    sr: { name: "Plovdiv", country: "Bugarska", fact: "Star 8.000 godina, rimsko pozorište za 3 € i antički stadion ispod H&M-a." },
  },
  {
    destId: "tbilisi",
    code: "TBS",
    bearing: "096° E",
    image: "/images/guess/tbilisi-sm.webp",
    vibe: "city",
    cozyDailyEur: 35,
    flightEur: 110,
    slug: "tbilisi-georgia-budget-guide",
    en: { name: "Tbilisi", country: "Georgia", fact: "Cradle of 8,000-year wine culture, carved wooden balconies, and €3 khinkali feasts." },
    sr: { name: "Tbilisi", country: "Gruzija", fact: "Kolevka vina starog 8.000 godina, drveni balkoni i gozba od kinkalija za 3 €." },
  },
  {
    destId: "balkans",
    code: "KOT",
    bearing: "194° S",
    image: "/images/guess/kotor-sm.webp",
    vibe: "sea",
    cozyDailyEur: 42,
    flightEur: 140,
    slug: "balkans-budget-guide",
    en: { name: "Kotor & Balkans", country: "Montenegro / BiH / Albania", fact: "Dramatic Adriatic fjords, €1.80 Old Town espressos, and zero luxury markups." },
    sr: { name: "Kotor i Balkan", country: "Crna Gora / BiH / Albanija", fact: "Jadranski fjord, espreso od 1,80 € u Starom gradu i bez luksuznih marži." },
  },
  {
    destId: "thessaloniki",
    code: "SKG",
    bearing: "152° SSE",
    image: "/images/thessaloniki-sm.webp",
    vibe: "sea",
    cozyDailyEur: 38,
    flightEur: 120,
    slug: "thessaloniki-greece-budget-guide",
    en: { name: "Thessaloniki & Sithonia", country: "Greece", fact: "Greece's only UNESCO City of Gastronomy plus pine-fringed turquoise coves nearby." },
    sr: { name: "Solun i Sitonija", country: "Grčka", fact: "Jedini grčki UNESCO grad gastronomije i borove tirkizne uvale na korak odatle." },
  },
  {
    destId: "malta",
    code: "MLA",
    bearing: "198° SSW",
    image: "/images/guess/malta-sm.webp",
    vibe: "sea",
    cozyDailyEur: 48,
    flightEur: 130,
    slug: "malta-valletta-gozo-guide",
    en: { name: "Malta & Gozo", country: "Malta", fact: "€2 Grand Harbour ferries, €0.70 pastizzi, and stone temples older than pyramids." },
    sr: { name: "Malta i Gozo", country: "Malta", fact: "Trajekti preko luke za 2 €, pastizzi za 0,70 € i hramovi stariji od piramida." },
  },
  {
    destId: "palermo",
    code: "PMO",
    bearing: "208° SSW",
    image: "/images/guess/palermo-sm.webp",
    vibe: "sea",
    cozyDailyEur: 48,
    flightEur: 120,
    slug: "palermo-sicily-budget-guide",
    en: { name: "Palermo & Cefalù", country: "Sicily · Italy", fact: "1,000-year Arab street markets, €2.50 arancine, and €6.50 coastal beach trains." },
    sr: { name: "Palermo i Čefalu", country: "Sicilija · Italija", fact: "Arapske pijace stare 1.000 godina, arancine od 2,50 € i voz do plaže za 6,50 €." },
  },
  {
    destId: "andalusia",
    code: "GRX",
    bearing: "242° WSW",
    image: "/images/guess/andalusia-sm.webp",
    vibe: "city",
    cozyDailyEur: 47,
    flightEur: 150,
    slug: "andalusia-spring-budget-guide",
    en: { name: "Granada & Córdoba", country: "Andalusia · Spain", fact: "Free hot tapas with every drink, jasmine-scented alleys, and Alhambra hills." },
    sr: { name: "Granada i Kordoba", country: "Andaluzija · Španija", fact: "Besplatni topli tapasi uz svako piće, ulice sa jasminom i brda Alhambre." },
  },
  {
    destId: "madeira",
    code: "FNC",
    bearing: "254° WSW",
    image: "/images/guess/madeira-sm.webp",
    vibe: "nature",
    cozyDailyEur: 50,
    flightEur: 220,
    slug: "madeira-budget-guide",
    en: { name: "Madeira", country: "Portugal", fact: "Cloud-top volcanic peaks, 2,100 km of lush levada trails, and €2.60 island buses." },
    sr: { name: "Madeira", country: "Portugal", fact: "Vulkanski vrhovi iznad oblaka, 2.100 km zelenih levada i busevi za 2,60 €." },
  },
  {
    destId: "portugal",
    code: "OPO",
    bearing: "264° W",
    image: "/images/guess/portugal-sm.webp",
    vibe: "sea",
    cozyDailyEur: 52,
    flightEur: 180,
    slug: "shoulder-season-portugal",
    en: { name: "Porto & Lagos", country: "Portugal", fact: "20,000 tiled station walls, €1.20 pastries, and golden Atlantic cliff walks." },
    sr: { name: "Porto i Lagos", country: "Portugal", fact: "Stanica sa 20.000 pločica, pastel de nata za 1,20 € i zlatne litice Atlantika." },
  },
  {
    destId: "ohrid",
    code: "OHD",
    bearing: "166° SSE",
    image: "/images/inline/ohrid-lake.webp",
    vibe: "nature",
    cozyDailyEur: 37,
    flightEur: 90,
    slug: "balkans-budget-guide",
    en: { name: "Lake Ohrid", country: "North Macedonia", fact: "A 3-million-year-old turquoise mountain lake ringed with cliffside chapels." },
    sr: { name: "Ohridsko jezero", country: "Severna Makedonija", fact: "Planinsko jezero staro 3 miliona godina sa crkvicama na steni nad vodom." },
  },
  {
    destId: "sarajevo",
    code: "SJJ",
    bearing: "212° SSW",
    image: "/images/balkans-sm.webp",
    vibe: "city",
    cozyDailyEur: 41,
    flightEur: 100,
    slug: "balkans-budget-guide",
    en: { name: "Sarajevo & Mostar", country: "Bosnia & Herzegovina", fact: "Ottoman copper alleys, mountain tram rides, and slow Bosnian coffee mornings." },
    sr: { name: "Sarajevo i Mostar", country: "BiH", fact: "Osmanske zanatske ulice, planinski vidici i spora jutra uz bosansku kafu." },
  },
  {
    destId: "budapest",
    code: "BUD",
    bearing: "346° NNW",
    image: "/images/budapest-sm.webp",
    vibe: "city",
    cozyDailyEur: 44,
    flightEur: 90,
    slug: "budapest-budget-guide",
    en: { name: "Budapest", country: "Hungary", fact: "120 natural thermal springs, Danube sunset trams, and lively ruin courtyards." },
    sr: { name: "Budimpešta", country: "Mađarska", fact: "120 prirodnih termalnih izvora, tramvaj kraj Dunava i dvorišta ruina." },
  },
  {
    destId: "krakow",
    code: "KRK",
    bearing: "356° N",
    image: "/images/europe-cheap-sm.webp",
    vibe: "city",
    cozyDailyEur: 46,
    flightEur: 110,
    en: { name: "Kraków", country: "Poland", fact: "Medieval Market Square, €5 milk-bar lunches, and Kazimierz indie cafés." },
    sr: { name: "Krakov", country: "Poljska", fact: "Srednjovekovni trg, ručak u mlečnim barovima za 5 € i kafići u Kazimiru." },
  },
  {
    destId: "istanbul",
    code: "IST",
    bearing: "126° SE",
    image: "/images/istanbul-sm.webp",
    vibe: "city",
    cozyDailyEur: 36,
    flightEur: 140,
    slug: "istanbul-budget-guide",
    en: { name: "Istanbul", country: "Turkey", fact: "Cross from Europe to Asia by ferry for under €1 with hot tea on deck." },
    sr: { name: "Istanbul", country: "Turkey" === "Turkey" ? "Turska" : "Turska", fact: "Pređi brodom iz Evrope u Aziju za manje od 1 € uz vruć čaj na palubi." },
  },
  {
    destId: "azores",
    code: "PDL",
    bearing: "274° W",
    image: "/images/madeira-sm.webp",
    vibe: "nature",
    cozyDailyEur: 62,
    flightEur: 240,
    en: { name: "Azores (São Miguel)", country: "Portugal", fact: "Emerald crater lakes, volcanic hot springs, and Europe's only tea plantations." },
    sr: { name: "Azori (Sao Migel)", country: "Portugal", fact: "Smaragdna vulkanska jezera, termalni izvori i jedine plantaže čaja u Evropi." },
  },
  {
    destId: "thailand",
    code: "CNX",
    bearing: "086° E",
    image: "/images/thailand-sm.webp",
    vibe: "nature",
    cozyDailyEur: 28,
    flightEur: 520,
    slug: "northern-thailand-budget-guide",
    en: { name: "Northern Thailand", country: "Thailand", fact: "Misty mountain temples, €1.80 khao soi bowls, and 13th-century moat walls." },
    sr: { name: "Severni Tajland", country: "Tajland", fact: "Planinski hramovi u magli, khao soi nudle za 1,80 € i bedemi iz 13. veka." },
  },
];

export function getTravelCurios(lang: Lang): TravelCurio[] {
  return RAW_CURIOS.map((c) => ({
    id: c.id,
    destId: c.destId,
    slug: c.slug,
    image: c.image,
    stampKind: c.stampKind,
    ...(lang === "sr" ? c.sr : c.en),
  }));
}

export function getPriceQuiz(lang: Lang): PriceQuizItem[] {
  return RAW_QUIZ.map((q) => ({
    id: q.id,
    correctIdx: q.correctIdx,
    ...(lang === "sr" ? q.sr : q.en),
  }));
}

export function getCompassCities(lang: Lang): CompassCity[] {
  return RAW_COMPASS.map((c) => ({
    destId: c.destId,
    code: c.code,
    bearing: c.bearing,
    image: c.image,
    vibe: c.vibe,
    cozyDailyEur: c.cozyDailyEur,
    flightEur: c.flightEur,
    slug: c.slug,
    ...(lang === "sr" ? c.sr : c.en),
  }));
}

interface RawPictureGuess {
  id: string;
  image: string;
  lat: number;
  lon: number;
  slug?: string;
  acceptedAnswers: string[];
  thematicTags: string[];
  en: {
    title: string;
    city: string;
    country: string;
    continent: string;
    clues: string[];
    funFact: string;
  };
  sr: {
    title: string;
    city: string;
    country: string;
    continent: string;
    clues: string[];
    funFact: string;
  };
}

const RAW_PICTURE_GUESS: RawPictureGuess[] = [
  {
    id: "pic-kotor",
    image: "/images/guess/kotor.webp",
    lat: 42.4247,
    lon: 18.7712,
    slug: "balkans-budget-guide",
    acceptedAnswers: ["kotor", "boka kotorska", "kotor bay", "bokokotorski zaliv", "perast"],
    thematicTags: ["more", "sea", "zaliv", "bay", "tvrdjava", "fortress", "planina", "mountain", "jadran", "adriatic", "camac", "boat", "krovovi", "rooftops"],
    en: {
      title: "Kotor Bay & Old Town",
      city: "Kotor",
      country: "Montenegro",
      continent: "Europe",
      clues: [
        "Continent & sea: Southern Europe, tucked inside a fjord-like Adriatic bay.",
        "Architecture: Terracotta rooftops enclosed by medieval Venetian stone ramparts.",
        "Culture & price: Morning espresso on a stone terrace costs around €1.80.",
        "Geography: Steep limestone cliffs rise straight behind the old walled town.",
        "Final hint: Famous Montenegrin bay linked by bus to Sarajevo and Berat.",
      ],
      funFact: "Kotor's medieval walls climb 260 meters up St. John's hill, with 1,350 stone steps leading to the fortress above the bay.",
    },
    sr: {
      title: "Bokokotorski zaliv i Stari grad",
      city: "Kotor",
      country: "Crna Gora",
      continent: "Evropa",
      clues: [
        "Kontinent i more: Južna Evropa, duboko uvučeni jadranski zaliv nalik fjordu.",
        "Arhitektura: Krovovi od terakote opasani srednjovekovnim mletačkim bedemima.",
        "Kultura i cena: Jutarnji espreso na kamenoj terasi ovde košta oko 1,80 €.",
        "Geografija: Strme krečnjačke litice uzdižu se odmah iza starog grada.",
        "Poslednji trag: Čuveni crnogorski zaliv na Jadranskom moru.",
      ],
      funFact: "Kotorski bedemi penju se 260 metara uz brdo Sveti Ivan, a do tvrđave iznad zaliva vodi tačno 1.350 kamenih stepenika.",
    },
  },
  {
    id: "pic-plovdiv",
    image: "/images/guess/plovdiv.webp",
    lat: 42.1467,
    lon: 24.7506,
    slug: "plovdiv-bulgaria-budget-guide",
    acceptedAnswers: ["plovdiv", "rimski teatar", "roman theatre", "kapana", "filipopolj", "philippopolis"],
    thematicTags: ["teatar", "theatre", "amfiteatar", "amphitheatre", "rimski", "roman", "kaldrima", "cobblestone", "brdo", "hill", "reka", "river", "balkan"],
    en: {
      title: "Old Town & Roman Theatre of Plovdiv",
      city: "Plovdiv",
      country: "Bulgaria",
      continent: "Europe",
      clues: [
        "Continent & region: Southeastern Europe, on the Balkans along the Maritsa River.",
        "History: One of the oldest continuously inhabited cities in Europe (6,000+ years).",
        "Landmark: Features a 2nd-century marble Roman theatre and revivalist wooden houses.",
        "Local vibe: Creative Kapana arts district and €0 entry to an underground stadium under H&M.",
        "Final hint: Bulgaria's second-largest city, built across seven hills.",
      ],
      funFact: "Plovdiv was European Capital of Culture in 2019, and its 2nd-century Roman Theatre still hosts live concerts every summer.",
    },
    sr: {
      title: "Stari grad i Rimski teatar u Plovdivu",
      city: "Plovdiv",
      country: "Bugarska",
      continent: "Evropa",
      clues: [
        "Kontinent i region: Jugoistočna Evropa, Balkan, na obali reke Marice.",
        "Istorija: Jedan od najstarijih neprekidno naseljenih gradova u Evropi.",
        "Znamenitost: Mermerni rimski teatar iz 2. veka i šarene kuće iz doba bugarskog preporoda.",
        "Lokalni vajb: Umetnički kvart Kapana i rimski stadion sakriven ispod prodavnice u centru.",
        "Poslednji trag: Drugi najveći grad u Bugarskoj, podignut na sedam brežuljaka.",
      ],
      funFact: "Plovdiv je bio Evropska prestonica kulture 2019. godine, a u njegovom rimskom teatru iz 2. veka i danas se održavaju koncerti.",
    },
  },
  {
    id: "pic-palermo",
    image: "/images/guess/palermo.webp",
    lat: 38.1157,
    lon: 13.3615,
    slug: "palermo-sicily-budget-guide",
    acceptedAnswers: ["palermo", "katedrala u palermu", "palermo cathedral", "sicilija", "sicily"],
    thematicTags: ["katedrala", "cathedral", "crkva", "church", "palme", "palms", "pijaca", "market", "more", "sea", "mediteran", "mediterranean", "ostrvo", "island"],
    en: {
      title: "Palermo Historic Center",
      city: "Palermo",
      country: "Italy",
      continent: "Europe",
      clues: [
        "Continent & sea: Southern Europe, on the largest island in the Mediterranean.",
        "Culture blend: Arab-Norman domes, Baroque balconies, and bustling street markets.",
        "Food clue: Home to €2.50 crispy arancini and €1.20 standing espresso.",
        "Landmark detail: Its cathedral porch column still bears a carved Quranic verse.",
        "Final hint: Capital city of Sicily.",
      ],
      funFact: "Palermo's Ballarò and Vucciria markets have operated for over a thousand years, blending Arabic, Norman, and Italian street food traditions.",
    },
    sr: {
      title: "Istorijsko jezgro Palerma",
      city: "Palermo",
      country: "Italija",
      continent: "Evropa",
      clues: [
        "Kontinent i more: Južna Evropa, na najvećem ostrvu Sredozemnog mora.",
        "Spoj kultura: Arapsko-normanske kupole, barokni balkoni i bučne ulične pijace.",
        "Ukus i cena: Dom hrskave arancine od 2,50 € i espresa za šankom od 1,20 €.",
        "Detalj znamenitosti: Na ulaznom stubu katedrale i dalje stoji uklesan arapski natpis.",
        "Poslednji trag: Glavni grad Sicilije.",
      ],
      funFact: "Pijace Ballarò i Vucciria u Palermu rade više od hiljadu godina i spajaju arapske, normanske i italijanske ukuse ulične hrane.",
    },
  },
  {
    id: "pic-malta",
    image: "/images/guess/malta.webp",
    lat: 35.8989,
    lon: 14.5146,
    slug: "malta-valletta-gozo-guide",
    acceptedAnswers: ["valeta", "valletta", "malta", "grand harbour", "mdina", "gozo"],
    thematicTags: ["luka", "harbour", "more", "sea", "kamen", "limestone", "bastion", "tvrdjava", "fortress", "ostrvo", "island", "camac", "boat"],
    en: {
      title: "Valletta & Grand Harbour",
      city: "Valletta",
      country: "Malta",
      continent: "Europe",
      clues: [
        "Continent & sea: Southern Europe, a sun-drenched archipelago south of Sicily.",
        "Material: Honey-colored limestone bastions rising straight out of deep blue water.",
        "Transport: Traditional painted wooden dghajsa boats cross the harbor for €2.",
        "History: Built by the Knights of St. John in the 16th century.",
        "Final hint: Europe's smallest capital city by area.",
      ],
      funFact: "Valletta is only 0.8 square kilometers, making it the smallest national capital in the European Union—and a UNESCO World Heritage site.",
    },
    sr: {
      title: "Valeta i Velika luka",
      city: "Valeta",
      country: "Malta",
      continent: "Evropa",
      clues: [
        "Kontinent i more: Južna Evropa, sunčani arhipelag južno od Sicilije.",
        "Materijal: Masivni bastioni od zlatno-žutog krečnjaka iznad dubokog plavog mora.",
        "Prevoz: Tradicionalni šareni drveni čamci (dghajsa) prevoze preko luke za 2 €.",
        "Istorija: Grad su u 16. veku podigli vitezovi Malteškog reda.",
        "Poslednji trag: Najmanji glavni grad u Evropskoj uniji.",
      ],
      funFact: "Valeta zauzima svega 0,8 kvadratnih kilometara, što je čini najmanjom prestonicom u EU, a ceo grad je pod zaštitom UNESCO-a.",
    },
  },
  {
    id: "pic-tbilisi",
    image: "/images/guess/tbilisi.webp",
    lat: 41.6938,
    lon: 44.8015,
    slug: "tbilisi-georgia-budget-guide",
    acceptedAnswers: ["tbilisi", "narikala", "gruzija", "georgia", "stari tbilisi", "old tbilisi"],
    thematicTags: ["reka", "river", "tvrdjava", "fortress", "balkoni", "balconies", "planina", "mountain", "kavkaz", "caucasus", "kupatila", "baths", "vino", "wine"],
    en: {
      title: "Old Tbilisi & Narikala Ridge",
      city: "Tbilisi",
      country: "Georgia",
      continent: "Asia",
      clues: [
        "Region: Crossroads of Eastern Europe and Western Asia, in the Caucasus.",
        "Architecture: Carved wooden balconies clinging to cliffs above the Mtkvari River.",
        "Culture: Ancient wine-making capital (8,000-year qvevri tradition) and sulfur baths.",
        "Price clue: City metro rides cost around €0.35 and warm khachapuri is €2.",
        "Final hint: Capital of Georgia.",
      ],
      funFact: "Tbilisi literally means 'Warm Place' in Georgian, named after the natural hot sulfur springs that still feed the historic Abanotubani bathhouses.",
    },
    sr: {
      title: "Stari Tbilisi i tvrđava Narikala",
      city: "Tbilisi",
      country: "Gruzija",
      continent: "Azija",
      clues: [
        "Region: Raskršće Evrope i Azije, u podnožju Kavkaza.",
        "Arhitektura: Drveni rezbareni balkoni na litici iznad reke Mtkvari.",
        "Kultura: Dom tradicije vina iz glinenih amfora (qvevri) stare 8.000 godina i sumpornih kupatila.",
        "Cena: Vožnja metroom košta oko 0,35 €, a vruć hačapuri oko 2 €.",
        "Poslednji trag: Glavni grad Gruzije.",
      ],
      funFact: "Ime Tbilisi na gruzijskom znači 'Toplo mesto', po prirodnim izvorima sumporne vode koji i danas greju stara kupatila u četvrti Abanotubani.",
    },
  },
  {
    id: "pic-andalusia",
    image: "/images/guess/andalusia.webp",
    lat: 37.1773,
    lon: -3.5986,
    slug: "andalusia-spring-budget-guide",
    acceptedAnswers: ["granada", "alhambra", "albaicin", "andaluzija", "andalusia", "sevilja", "seville"],
    thematicTags: ["palata", "palace", "lukovi", "arches", "narandze", "oranges", "planina", "mountain", "dvoriste", "courtyard", "mavarski", "moorish", "tapas"],
    en: {
      title: "Granada & Albaicín Quarter",
      city: "Granada",
      country: "Spain",
      continent: "Europe",
      clues: [
        "Continent & region: Southwestern Europe, in sunny Andalusia.",
        "Architecture: Whitewashed hillside alleys facing a red-stone Moorish palace.",
        "Local custom: Ordering a €2.80 drink still brings a free hot plate of tapas.",
        "Backdrop: Snow-capped Sierra Nevada peaks rise behind the city.",
        "Final hint: Spanish city famous for the Alhambra.",
      ],
      funFact: "From the Mirador de San Nicolás in Granada's Albaicín, you can watch sunset turn the Alhambra palace walls glowing terracotta against the Sierra Nevada.",
    },
    sr: {
      title: "Granada i četvrt Albaicín",
      city: "Granada",
      country: "Španija",
      continent: "Evropa",
      clues: [
        "Kontinent i region: Jugozapadna Evropa, u sunčanoj Andaluziji.",
        "Arhitektura: Bele kaldrmisane uličice sa pogledom na crvenkastu mavarsku palatu.",
        "Lokalni običaj: Uz svako piće od ~2,80 € dobijaš besplatan topao tapas.",
        "Pozadina: Iza grada se uzdižu snežni vrhovi planine Sijera Nevada.",
        "Poslednji trag: Španski grad čuven po palati Alhambra.",
      ],
      funFact: "Sa vidikovca Mirador de San Nicolás u četvrti Albaicín zalazak sunca boji zidine Alhambre u toplu terakotu dok se iza nje vide vrhovi Sijera Nevade.",
    },
  },
  {
    id: "pic-madeira",
    image: "/images/guess/madeira.webp",
    lat: 32.6669,
    lon: -16.9241,
    slug: "madeira-budget-guide",
    acceptedAnswers: ["madeira", "funsal", "funchal", "monte"],
    thematicTags: ["ostrvo", "island", "okean", "ocean", "atlantik", "atlantic", "zeleno", "green", "litice", "cliffs", "planina", "mountain", "terasa", "terrace"],
    en: {
      title: "Funchal & Madeira Terraces",
      city: "Funchal",
      country: "Portugal",
      continent: "Europe",
      clues: [
        "Ocean & region: Subtropical Atlantic island closer to Morocco than mainland Europe.",
        "Landscape: Lush emerald volcanic cliffs, banana terraces, and levada water channels.",
        "Unique ride: Wicker basket toboggans steered by straw-hatted runners down steep streets.",
        "Price clue: Flat €2.60 island bus fares link coastal towns and mountain trails.",
        "Final hint: Portuguese 'Island of Eternal Spring'.",
      ],
      funFact: "Madeira's levadas form over 2,000 kilometers of 16th-century stone irrigation channels—and today serve as the island's most scenic hiking trails.",
    },
    sr: {
      title: "Funšal i terase Madeire",
      city: "Funšal",
      country: "Portugal",
      continent: "Evropa",
      clues: [
        "Okean i region: Suptropsko ostrvo u Atlantskom okeanu, bliže Maroku nego kopnu Evrope.",
        "Pejzaž: Zelene vulkanske litice, terase banana i planinski kanali za navodnjavanje (levade).",
        "Jedinstvena atrakcija: Spust niz strme ulice u pletenim korpama (toboggan).",
        "Cena: Regionalni autobusi spajaju obalu i planine po ceni od 2,60 €.",
        "Poslednji trag: Portugalsko 'Ostrvo večnog proleća'.",
      ],
      funFact: "Mreža kanala 'levada' na Madeiri duga je preko 2.000 kilometara i danas služi kao najlepša mreža pešačkih staza kroz lovorove šume.",
    },
  },
  {
    id: "pic-portugal",
    image: "/images/guess/portugal.webp",
    lat: 38.7139,
    lon: -9.1334,
    slug: "shoulder-season-portugal",
    acceptedAnswers: ["lisabon", "lisbon", "alfama", "porto", "portugal", "tejo", "tagus"],
    thematicTags: ["tramvaj", "tram", "plocice", "tiles", "azulejos", "okean", "ocean", "reka", "river", "brdo", "hill", "krovovi", "rooftops"],
    en: {
      title: "Lisbon's Tile-Clad Hills",
      city: "Lisbon",
      country: "Portugal",
      continent: "Europe",
      clues: [
        "Continent & coast: Westernmost edge of mainland Europe, overlooking the Atlantic.",
        "Visual signature: Pastel facades, azulejo ceramic tiles, and steep cobbled hills.",
        "Local treat: Warm custard tart (pastel de nata) and espresso for under €2.50.",
        "Transport: Vintage yellow trams rattle up narrow Alfama lanes.",
        "Final hint: Capital of Portugal.",
      ],
      funFact: "Lisbon's iconic hand-painted azulejo tiles aren't just decorative—they were originally used to insulate stone homes against Atlantic humidity.",
    },
    sr: {
      title: "Lisabonska brda i azuležo fasade",
      city: "Lisabon",
      country: "Portugal",
      continent: "Evropa",
      clues: [
        "Kontinent i obala: Najzapadnija tačka kontinentalne Evrope, nadomak Atlantika.",
        "Vizuelni potpis: Pastelne fasade, keramičke pločice (azulejos) i strme kaldrmisane ulice.",
        "Lokalni zalogaj: Topli pastel de nata i espreso zajedno koštaju ispod 2,50 €.",
        "Prevoz: Žuti starinski tramvaji penju se uz uske uličice četvrti Alfama.",
        "Poslednji trag: Glavni grad Portugala.",
      ],
      funFact: "Čuvene lisabonske keramičke pločice (azulejos) nisu samo ukras—vekovima su štitile kamene kuće od vlage i slanog atlantskog vetra.",
    },
  },
];

export const GEO_PLACES: GeoPlace[] = [
  // Continents
  { lat: 48.5, lon: 14.0, kind: "continent", names: ["evropa", "europe"] },
  { lat: 34.0, lon: 100.0, kind: "continent", names: ["azija", "asia"] },
  { lat: 8.0, lon: 20.0, kind: "continent", names: ["afrika", "africa"] },
  { lat: 40.0, lon: -100.0, kind: "continent", names: ["severna amerika", "north america", "amerika", "america"] },
  { lat: -15.0, lon: -60.0, kind: "continent", names: ["juzna amerika", "south america"] },
  { lat: -25.0, lon: 133.0, kind: "continent", names: ["australija", "australia", "okeanija", "oceania"] },

  // Countries
  { lat: 42.7, lon: 19.3, kind: "country", names: ["crna gora", "montenegro"] },
  { lat: 42.7, lon: 25.5, kind: "country", names: ["bugarska", "bulgaria"] },
  { lat: 41.9, lon: 12.5, kind: "country", names: ["italija", "italy"] },
  { lat: 35.9, lon: 14.4, kind: "country", names: ["malta"] },
  { lat: 42.0, lon: 43.5, kind: "country", names: ["gruzija", "georgia"] },
  { lat: 40.4, lon: -3.7, kind: "country", names: ["spanija", "spain"] },
  { lat: 39.5, lon: -8.0, kind: "country", names: ["portugal", "portugalija"] },
  { lat: 44.0, lon: 21.0, kind: "country", names: ["srbija", "serbia"] },
  { lat: 43.9, lon: 17.7, kind: "country", names: ["bosna", "bih", "bosnia", "bosna i hercegovina", "bosnia and herzegovina"] },
  { lat: 45.1, lon: 15.2, kind: "country", names: ["hrvatska", "croatia"] },
  { lat: 39.0, lon: 22.0, kind: "country", names: ["grcka", "greece"] },
  { lat: 39.0, lon: 35.2, kind: "country", names: ["turska", "turkey", "turkiye"] },
  { lat: 46.6, lon: 2.2, kind: "country", names: ["francuska", "france"] },
  { lat: 51.1, lon: 10.4, kind: "country", names: ["nemacka", "germany"] },
  { lat: 52.3, lon: 19.1, kind: "country", names: ["poljska", "poland"] },
  { lat: 47.1, lon: 19.5, kind: "country", names: ["madjarska", "hungary"] },
  { lat: 45.9, lon: 24.9, kind: "country", names: ["rumunija", "romania"] },
  { lat: 41.1, lon: 20.1, kind: "country", names: ["albanija", "albania"] },
  { lat: 26.8, lon: 30.8, kind: "country", names: ["egipat", "egypt"] },
  { lat: 31.8, lon: -7.1, kind: "country", names: ["maroko", "morocco"] },
  { lat: 15.8, lon: 101.0, kind: "country", names: ["tajland", "thailand"] },
  { lat: 36.2, lon: 138.2, kind: "country", names: ["japan"] },
  { lat: 54.0, lon: -2.0, kind: "country", names: ["velika britanija", "uk", "united kingdom", "engleska", "england"] },
  { lat: 47.5, lon: 14.5, kind: "country", names: ["austrija", "austria"] },
  { lat: 46.8, lon: 8.2, kind: "country", names: ["svajcarska", "switzerland"] },
  { lat: 49.8, lon: 15.5, kind: "country", names: ["ceska", "czechia", "czech republic"] },

  // Cities & regions
  { lat: 42.42, lon: 18.77, kind: "city", names: ["kotor", "boka", "boka kotorska"] },
  { lat: 42.14, lon: 24.75, kind: "city", names: ["plovdiv"] },
  { lat: 38.11, lon: 13.36, kind: "city", names: ["palermo", "sicilija", "sicily"] },
  { lat: 35.89, lon: 14.51, kind: "city", names: ["valeta", "valletta"] },
  { lat: 41.69, lon: 44.80, kind: "city", names: ["tbilisi"] },
  { lat: 37.17, lon: -3.59, kind: "city", names: ["granada", "andaluzija", "andalusia"] },
  { lat: 32.66, lon: -16.92, kind: "city", names: ["funsal", "funchal", "madeira"] },
  { lat: 38.71, lon: -9.13, kind: "city", names: ["lisabon", "lisbon"] },
  { lat: 41.15, lon: -8.62, kind: "city", names: ["porto"] },
  { lat: 44.78, lon: 20.44, kind: "city", names: ["beograd", "belgrade"] },
  { lat: 43.85, lon: 18.41, kind: "city", names: ["sarajevo"] },
  { lat: 43.34, lon: 17.80, kind: "city", names: ["mostar"] },
  { lat: 42.65, lon: 18.09, kind: "city", names: ["dubrovnik"] },
  { lat: 43.50, lon: 16.44, kind: "city", names: ["split"] },
  { lat: 40.64, lon: 22.94, kind: "city", names: ["solun", "thessaloniki"] },
  { lat: 37.98, lon: 23.72, kind: "city", names: ["atina", "athens"] },
  { lat: 41.00, lon: 28.97, kind: "city", names: ["istanbul", "carigrad"] },
  { lat: 41.90, lon: 12.49, kind: "city", names: ["rim", "rome"] },
  { lat: 40.85, lon: 14.26, kind: "city", names: ["napulj", "naples"] },
  { lat: 45.44, lon: 12.31, kind: "city", names: ["venecija", "venice"] },
  { lat: 48.85, lon: 2.35, kind: "city", names: ["pariz", "paris"] },
  { lat: 51.50, lon: -0.12, kind: "city", names: ["london"] },
  { lat: 41.38, lon: 2.17, kind: "city", names: ["barselona", "barcelona"] },
  { lat: 40.41, lon: -3.70, kind: "city", names: ["madrid"] },
  { lat: 37.38, lon: -5.98, kind: "city", names: ["sevilja", "seville"] },
  { lat: 47.49, lon: 19.04, kind: "city", names: ["budimpesta", "budapest"] },
  { lat: 48.20, lon: 16.37, kind: "city", names: ["bec", "vienna"] },
  { lat: 50.07, lon: 14.43, kind: "city", names: ["prag", "prague"] },
  { lat: 50.06, lon: 19.94, kind: "city", names: ["krakov", "krakow"] },
  { lat: 42.69, lon: 23.32, kind: "city", names: ["sofija", "sofia"] },
  { lat: 30.04, lon: 31.23, kind: "city", names: ["kairo", "cairo"] },
  { lat: 31.62, lon: -7.98, kind: "city", names: ["marakes", "marrakech"] },
  { lat: 18.78, lon: 98.98, kind: "city", names: ["cijang maj", "chiang mai"] },
  { lat: 13.75, lon: 100.50, kind: "city", names: ["bangkok"] },
];

export function getPictureGuessItems(lang: Lang): PictureGuessItem[] {
  return RAW_PICTURE_GUESS.map((p) => ({
    id: p.id,
    image: p.image,
    lat: p.lat,
    lon: p.lon,
    slug: p.slug,
    acceptedAnswers: p.acceptedAnswers,
    thematicTags: p.thematicTags,
    ...(lang === "sr" ? p.sr : p.en),
  }));
}
