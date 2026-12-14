import type { Lang } from "./i18n";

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
  name: string;
  country: string;
  vibe: "sea" | "city" | "nature";
  cozyDailyEur: number;
  flightEur: number;
  fact: string;
  slug?: string;
}

interface RawCurio {
  id: string;
  destId: string;
  slug?: string;
  en: Omit<TravelCurio, "id" | "destId" | "slug">;
  sr: Omit<TravelCurio, "id" | "destId" | "slug">;
}

const RAW_CURIOS: RawCurio[] = [
  {
    id: "plovdiv-hm-stadium",
    destId: "plovdiv",
    slug: "plovdiv-bulgaria-budget-guide",
    en: {
      city: "Plovdiv",
      country: "Bulgaria",
      era: "2nd Century AD",
      teaser: "Where can you ride a modern clothing-store escalator straight into a 30,000-seat Roman stadium for €0?",
      backstory: "In Plovdiv's main pedestrian street, the 2nd-century Roman Stadium of Philippopolis stretches underground beneath the shops. Walk into the H&M store and head down to the basement to stand face to face with original marble stadium tiers right behind the sweater racks.",
      priceFact: "€0 entry · Full city budget ~€30/day",
    },
    sr: {
      city: "Plovdiv",
      country: "Bugarska",
      era: "2. vek n. e.",
      teaser: "Gde možeš da se spustiš pokretnim stepenicama u modernoj prodavnici garderobe pravo na rimski stadion za 30.000 gledalaca za 0 €?",
      backstory: "Ispod glavne pešačke ulice u Plovdivu prostire se Rimski stadion Filipopolja iz 2. veka. Dovoljno je da uđeš u H&M prodavnicu i siđeš u podrum da bi stao tik uz antičke mermerne tribine odmah iza polica sa garderobom.",
      priceFact: "Ulaz 0 € · Ceo grad ~30 €/dan",
    },
  },
  {
    id: "thessaloniki-frappe",
    destId: "thessaloniki",
    slug: "thessaloniki-greece-budget-guide",
    en: {
      city: "Thessaloniki",
      country: "Greece",
      era: "1957",
      teaser: "Which iconic iced coffee was invented purely by accident at a 1957 Greek trade fair?",
      backstory: "During the 1957 Thessaloniki International Fair, Nescafé employee Dimitris Vakondios could not find hot water during his break. He shook instant coffee with cold water and sugar in a cocktail shaker instead, accidentally inventing Greece's national drink: the iced frappé.",
      priceFact: "Takeaway freddo espresso ~€2.20",
    },
    sr: {
      city: "Solun",
      country: "Grčka",
      era: "1957.",
      teaser: "Koja čuvena ledena kafa je izmišljena potpuno slučajno na sajmu u Grčkoj 1957. godine?",
      backstory: "Tokom Međunarodnog sajma u Solunu 1957. godine, radnik Nescaféa Dimitris Vakondios nije mogao da nađe vrelu vodu na pauzi. Uzeo je šejker, izmućkao instant kafu sa hladnom vodom i šećerom i slučajno stvorio čuveni grčki frape.",
      priceFact: "Fredo espreso za poneti ~2,20 €",
    },
  },
  {
    id: "malta-temples",
    destId: "malta",
    slug: "malta-valletta-gozo-guide",
    en: {
      city: "Gozo",
      country: "Malta",
      era: "3600 BC",
      teaser: "Which tiny Mediterranean island hides freestanding stone temples roughly 1,000 years older than Egypt's Great Pyramid?",
      backstory: "Gozo's Ġgantija Temples were raised around 3600 BC by prehistoric islanders using limestone slabs weighing up to 50 tons. Local folklore insisted only giants could have carried them, which is literally what Ġgantija means in Maltese.",
      priceFact: "Gozo round-trip foot ferry €4.65",
    },
    sr: {
      city: "Gozo",
      country: "Malta",
      era: "3600. p. n. e.",
      teaser: "Koje maleno mediteransko ostrvo čuva kamene hramove starije oko 1.000 godina od Keopsove piramide u Egiptu?",
      backstory: "Hramovi Ġgantija na ostrvu Gozo podignuti su oko 3600. godine pre nove ere od krečnjačkih blokova teških i do 50 tona. Narodno predanje je tvrdilo da su ih mogli podići samo džinovi, što reč Ġgantija bukvalno i znači na malteškom.",
      priceFact: "Povratni trajekt za Gozo 4,65 €",
    },
  },
  {
    id: "madeira-toboggan",
    destId: "madeira",
    slug: "madeira-budget-guide",
    en: {
      city: "Funchal",
      country: "Madeira · Portugal",
      era: "1850",
      teaser: "Where did 19th-century commuters slide downhill to town in wicker laundry baskets steered by straw-hatted runners?",
      backstory: "Starting in 1850, residents of Monte high above Funchal used two-seater wicker sleds greased with tallow to zip 2 kilometers down steep cobblestone streets in ten minutes. Two drivers in white linen and rubber-soled boots still steer them down the tarmac today.",
      priceFact: "SIGA island buses €2.60 flat fare",
    },
    sr: {
      city: "Funšal",
      country: "Madeira · Portugal",
      era: "1850.",
      teaser: "Gde su se stanovnici u 19. veku spuštali u grad u pletenim korpama koje su gurali vozači u slamnatim šeširima?",
      backstory: "Još od 1850. godine stanovnici brdskog naselja Monte iznad Funšala koristili su pletene sanke od pruća za brzi spust niz dva kilometra strme ulice do centra za deset minuta. Dvojica vozača u belim košuljama sa gumenim đonovima i danas ih voze niz asfalt.",
      priceFact: "Regionalni SIGA busevi 2,60 €",
    },
  },
  {
    id: "palermo-cathedral",
    destId: "palermo",
    slug: "palermo-sicily-budget-guide",
    en: {
      city: "Palermo",
      country: "Sicily · Italy",
      era: "9th to 12th Century",
      teaser: "Which European cathedral still carries a verse from the Quran carved right into its main porch column?",
      backstory: "Palermo Cathedral served in turn as a Roman temple, a Byzantine church, a grand mosque during Sicily's Arab period, and a Norman cathedral. Walk up to the first column on the left side of the southern portico and you can still spot the Arabic inscription untouched in the stone.",
      priceFact: "Standing espresso €1.20 · Arancina €2.50",
    },
    sr: {
      city: "Palermo",
      country: "Sicilija · Italija",
      era: "9. do 12. vek",
      teaser: "Koja evropska katedrala i danas na prednjem stubu ulaza čuva stih iz Kurana uklesan u kamenu?",
      backstory: "Katedrala u Palermu je tokom dva milenijuma bila rimski hram, vizantijska crkva, velika džamija u arapskom periodu i normanska katedrala. Na prvom stubu levo od južnog ulaza i danas jasno stoji sačuvan arapski natpis.",
      priceFact: "Espreso za šankom 1,20 € · Arancina 2,50 €",
    },
  },
  {
    id: "granada-free-tapas",
    destId: "andalusia",
    slug: "andalusia-spring-budget-guide",
    en: {
      city: "Granada",
      country: "Andalusia · Spain",
      era: "13th Century Legend",
      teaser: "Why does ordering a single €2.80 drink in Granada automatically bring a free hot plate of food to your table?",
      backstory: "The word 'tapa' literally means lid. Legend credits King Alfonso X with ordering taverns to serve a small snack atop every glass so drinkers would not get tipsy on an empty stomach, and also to keep summer dust and flies out of the sherry. Granada kept the tradition genuinely free.",
      priceFact: "Drink + free hot tapa ~€2.80",
    },
    sr: {
      city: "Granada",
      country: "Andaluzija · Španija",
      era: "Legenda 13. veka",
      teaser: "Zašto u Granadi uz jedno piće od 2,80 € na sto automatski stiže besplatan topao tanjir hrane?",
      backstory: "Reč 'tapa' bukvalno znači poklopac. Prema predanju, kralj Alfonso X je naredio krčmama da preko čaše služe zalogaj hrane da gosti ne bi pili na prazan stomak, ali i da bi piće bilo zaštićeno od letnje prašine. Granada je do danas sačuvala običaj da je tapas zaista besplatan.",
      priceFact: "Piće + besplatan topli tapas ~2,80 €",
    },
  },
  {
    id: "tbilisi-wine-cradle",
    destId: "tbilisi",
    slug: "tbilisi-georgia-budget-guide",
    en: {
      city: "Tbilisi",
      country: "Georgia",
      era: "6000 BC",
      teaser: "Where have people been fermenting wine underground inside beeswax-lined clay amphorae for 8,000 straight years?",
      backstory: "Archaeologists found grape-wine residue inside buried clay vessels (qvevri) just south of Tbilisi dating back to 6000 BC, making Georgia the oldest continuous wine culture on Earth. Even the English word 'wine' traces back to the ancient Georgian word 'ghvino'.",
      priceFact: "Amber wine glass €2.50 · Khinkali €0.50",
    },
    sr: {
      city: "Tbilisi",
      country: "Gruzija",
      era: "6000. p. n. e.",
      teaser: "Gde ljudi već 8.000 godina bez prekida prave vino u glinenim amforama zakopanim pod zemljom?",
      backstory: "Arheolozi su južno od Tbilisija pronašli tragove fermentisanog vina u zakopanim glinenim posudama (kvevri) starim 8.000 godina, što Gruziju čini najstarijom vinskom kulturom sveta. Čak i reč vino vuče koren iz drevne gruzijske reči 'gvino'.",
      priceFact: "Čaša vina 2,50 € · Kinkali 0,50 €",
    },
  },
  {
    id: "kotor-cats",
    destId: "balkans",
    slug: "balkans-budget-guide",
    en: {
      city: "Kotor",
      country: "Montenegro",
      era: "Venetian Era",
      teaser: "Why does Kotor's medieval Old Town have its own Cat Museum and dozens of fearless feline locals on every stone step?",
      backstory: "For centuries, Kotor was a busy Adriatic trading port under Venetian protection. Ships arriving from across the Mediterranean carried cats aboard to guard grain and silk from rats, and generations of those seafaring cats stayed behind to claim Kotor's sunniest limestone squares.",
      priceFact: "Old Town espresso €1.80 · Burek €2.20",
    },
    sr: {
      city: "Kotor",
      country: "Crna Gora",
      era: "Mletačko doba",
      teaser: "Zašto stari grad Kotor ima sopstveni Muzej mačaka i desetine neustrašivih mačaka na svakom kamenom stepeniku?",
      backstory: "Vekovima je Kotor bio prometna trgovačka luka pod mletačkom zaštitom. Brodovi koji su pristizali sa celog Mediterana dovozili su mačke da čuvaju brodske zalihe od miševa, a generacije tih morskih mačaka ostale su da vladaju najsunčanijim kotorskim pjacama.",
      priceFact: "Espreso u Starom gradu 1,80 € · Burek 2,20 €",
    },
  },
  {
    id: "porto-azulejos",
    destId: "portugal",
    slug: "shoulder-season-portugal",
    en: {
      city: "Porto",
      country: "Portugal",
      era: "1916",
      teaser: "Which everyday commuter train station doubles as a free museum lined with 20,000 hand-painted blue ceramic tiles?",
      backstory: "Porto's São Bento railway station was built on the ruins of a 16th-century Benedictine monastery. Painter Jorge Colaço spent eleven years crafting 20,000 tin-glazed azulejo tiles depicting Portuguese battles and royal weddings, and you can walk right in for €0 before catching a coastal train.",
      priceFact: "Pastel de nata €1.20 · Station entry €0",
    },
    sr: {
      city: "Porto",
      country: "Portugal",
      era: "1916.",
      teaser: "Koja obična gradska železnička stanica služi kao besplatan muzej obložen sa 20.000 ručno oslikanih plavih pločica?",
      backstory: "Železnička stanica São Bento u Portu podignuta je na temeljima manastira iz 16. veka. Slikar Žorž Kolaso proveo je jedanaest godina oslikavajući 20.000 plavih azuležo pločica sa prizorima portugalske istorije, a ulaz u hol je potpuno besplatan.",
      priceFact: "Pastel de nata 1,20 € · Ulaz u stanicu 0 €",
    },
  },
  {
    id: "chiang-mai-moat",
    destId: "thailand",
    slug: "northern-thailand-budget-guide",
    en: {
      city: "Chiang Mai",
      country: "Thailand",
      era: "1296",
      teaser: "Which northern Thai city is still wrapped inside a perfect 1.5-kilometer square brick wall and water moat built in 1296?",
      backstory: "King Mangrai founded Chiang Mai ('New City') in 1296 as the capital of the Lanna Kingdom, orienting its brick ramparts and four corner fortresses by traditional auspicious geometry. Seven centuries later, night markets and €1.80 khao soi noodle stalls still buzz right outside Tha Phae Gate.",
      priceFact: "Bowl of khao soi €1.80 · City budget ~€27/day",
    },
    sr: {
      city: "Čijang Maj",
      country: "Tajland",
      era: "1296.",
      teaser: "Koji grad na severu Tajlanda i danas stoji unutar savršenog kvadratnog šanca sa vodom i zidina iz 1296. godine?",
      backstory: "Kralj Mangraj osnovao je Čijang Maj („Novi grad“) 1296. kao prestonicu kraljevstva Lana, gradeći opečene bedeme i šanac dug po 1,5 kilometar sa svake strane. Sedam vekova kasnije, noćne pijace i činije khao soi nudli za 1,80 € i dalje vreve tik ispred kapije Ta Pe.",
      priceFact: "Činija khao soi nudli 1,80 € · Budžet ~27 €/dan",
    },
  },
  {
    id: "sarajevo-sebilj",
    destId: "sarajevo",
    slug: "balkans-budget-guide",
    en: {
      city: "Sarajevo",
      country: "Bosnia & Herzegovina",
      era: "1753",
      teaser: "Which Ottoman wooden fountain comes with a centuries-old travel superstition promising you will return to the city?",
      backstory: "Local legend around Baščaršija's carved wooden Sebilj fountain says anyone who drinks its cold mountain water will inevitably come back to Sarajevo one day. Historically, a 'sebilj' was a charitable water kiosk where an attendant handed out free cups to weary travelers.",
      priceFact: "Bosnian coffee + lokum ~€2.00",
    },
    sr: {
      city: "Sarajevo",
      country: "BiH",
      era: "1753.",
      teaser: "Koja drvena osmanska česma nosi vekovno putničko verovanje da ćeš se sigurno vratiti u grad ako se sa nje napiješ vode?",
      backstory: "Stara sarajevska legenda oko Sebilja na Baščaršiji kaže da će svako ko popije hladnu planinsku vodu sa ove česme jednog dana ponovo doći u Sarajevo. Istorijski, sebilj je bio dobrotvorna česma sa koje se putnicima namernicima delila besplatna voda.",
      priceFact: "Bosanska kafa i rahatluk ~2,00 €",
    },
  },
  {
    id: "malta-365-churches",
    destId: "malta",
    slug: "malta-valletta-gozo-guide",
    en: {
      city: "Valletta",
      country: "Malta",
      era: "16th Century",
      teaser: "Why do many Maltese churches display two separate clock faces on their facade showing completely different times?",
      backstory: "Across Malta and Gozo you will spot church towers with two clocks: the right-hand dial tells the real time, while the left-hand dial is intentionally painted wrong. Local folklore says the fake clock confuses the devil so he cannot show up on time to disrupt Sunday Mass.",
      priceFact: "Valletta to Birgu harbour ferry €2.00",
    },
    sr: {
      city: "Valeta",
      country: "Malta",
      era: "16. vek",
      teaser: "Zašto mnoge crkve na Malti na fasadi imaju dva odvojena sata koji pokazuju potpuno različito vreme?",
      backstory: "Širom Malte i Goza videćeš zvonike sa po dva sata: desni pokazuje tačno vreme, dok je levi namerno podešen pogrešno. Narodno verovanje kaže da lažni sat služi da zbuni đavola kako ne bi stigao na vreme da omete nedeljnu misu.",
      priceFact: "Trajekt Valeta do Birgua 2,00 €",
    },
  },
  {
    id: "istanbul-two-continents",
    destId: "istanbul",
    en: {
      city: "Istanbul",
      country: "Turkey",
      era: "660 BC to Today",
      teaser: "Where can you commute from Europe to Asia in 20 minutes while drinking hot tulip-glass tea for less than a euro?",
      backstory: "Istanbul's public Vapur ferries cross the Bosphorus from Karaköy or Eminönü to Kadıköy dozens of times a day. For less than €1 on an Istanbulkart, you cross between two continents while seagulls race the wake and onboard tea vendors pour fresh black çay.",
      priceFact: "Bosphorus public ferry under €1.00",
    },
    sr: {
      city: "Istanbul",
      country: "Turska",
      era: "660. p. n. e. do danas",
      teaser: "Gde za manje od jednog evra možeš za 20 minuta da pređeš iz Evrope u Aziju uz vruć crni čaj na palubi?",
      backstory: "Javni gradski brodovi Vapur u Istanbulu svakodnevno povezuju evropsku i azijsku stranu (Karakoj ili Eminonu do Kadikoja). Za manje od 1 € uz Istanbulkart prelaziš sa kontinenta na kontinent dok galebovi prate brod, a konobari nose svež čaj.",
      priceFact: "Gradski brod preko Bosfora ispod 1,00 €",
    },
  },
  {
    id: "cordoba-patios",
    destId: "andalusia",
    slug: "andalusia-spring-budget-guide",
    en: {
      city: "Córdoba",
      country: "Andalusia · Spain",
      era: "Roman & Moorish Roots",
      teaser: "Why did families in Córdoba turn their private home courtyards into vertical walls of hundreds of flowering pots?",
      backstory: "In dry Andalusian summers, Roman and Moorish builders designed houses around shaded inner courtyards with central fountains to create natural air conditioning. Every May during the UNESCO-listed Fiesta de los Patios, residents open these hidden floral courtyards to visitors completely free.",
      priceFact: "May patio festival entry €0 · Salmorejo €5",
    },
    sr: {
      city: "Kordoba",
      country: "Andaluzija · Španija",
      era: "Rimski i mavarski koreni",
      teaser: "Zašto su porodice u Kordobi pretvorile unutrašnja dvorišta svojih kuća u vertikalne bašte sa stotinama saksija?",
      backstory: "Zbog suvih andaluzijskih leta, još su rimski i mavarski graditelji pravili kuće oko hladovitih dvorišta sa fontanom kao prirodni klima-uređaj. Svakog maja tokom UNESCO festivala Fiesta de los Patios, meštani besplatno otvaraju ova skrivena cvetna dvorišta za posetioce.",
      priceFact: "Majski festival dvorišta 0 € · Salmoreho 5 €",
    },
  },
  {
    id: "madeira-levadas",
    destId: "madeira",
    slug: "madeira-budget-guide",
    en: {
      city: "Laurisilva",
      country: "Madeira · Portugal",
      era: "15th Century",
      teaser: "Which Atlantic island hides 2,100 kilometers of hand-carved mountain water channels you can hike right beside?",
      backstory: "Starting in the 1400s, Madeirans chiseled more than 2,100 kilometers of narrow stone aqueducts called levadas along sheer cliffs to carry rain from the misty north to banana terraces in the sunny south. The inspection paths beside them now form Europe's wildest flat-grade hiking network.",
      priceFact: "Official PR trail pass €3.00",
    },
    sr: {
      city: "Laurisilva",
      country: "Madeira · Portugal",
      era: "15. vek",
      teaser: "Koje atlantsko ostrvo krije 2.100 kilometara rukom klesanih planinskih kanala duž kojih danas vode najlepše šetnje?",
      backstory: "Još od 15. veka stanovnici Madeire uklesali su preko 2.100 kilometara uskih kamenih kanala zvanih levade duž strmih litica kako bi sproveli kišnicu sa severa na plantaže banana na jugu. Staze za njihovo održavanje danas čine mrežu čarobnih ravnih staza kroz drevnu šumu.",
      priceFact: "Eko-taksa za zvanične PR staze 3,00 €",
    },
  },
  {
    id: "plovdiv-head-nod",
    destId: "plovdiv",
    slug: "plovdiv-bulgaria-budget-guide",
    en: {
      city: "Plovdiv",
      country: "Bulgaria",
      era: "Living Folklore",
      teaser: "Why might a friendly Bulgarian baker shake their head left and right right after happily agreeing with your order?",
      backstory: "In Bulgaria, traditional head gestures run opposite to most of Europe: a horizontal side-to-side turn often means yes, while an upward chin nod can mean no. Listen for the spoken words 'da' (yes) and 'ne' (no), and laugh along with one of the Balkans' most charming travel quirks.",
      priceFact: "Hot cheese banitsa + ayran ~€2.00",
    },
    sr: {
      city: "Plovdiv",
      country: "Bugarska",
      era: "Živi običaj",
      teaser: "Zašto će ti ljubazni pekar u Bugarskoj često odmahnuti glavom levo-desno baš kad se slaže sa tvojom porudžbinom?",
      backstory: "U Bugarskoj tradicionalni pokreti glavom rade obrnuto od ostatka Evrope: blago odmahivanje levo-desno često znači da, dok klimanje gore-dole znači ne. Prati izgovorene reči 'da' i 'ne' i uživaj u jednoj od najšarmantnijih balkanskih zanimljivosti.",
      priceFact: "Topla banica sa sirom + ajran ~2,00 €",
    },
  },
  {
    id: "ohrid-pearls",
    destId: "ohrid",
    en: {
      city: "Lake Ohrid",
      country: "North Macedonia",
      era: "3 Million Years Old",
      teaser: "Which European lake is one of the oldest on Earth and produces pearls made from a secret fish-scale emulsion?",
      backstory: "Lake Ohrid formed roughly 2 to 3 million years ago, housing over 200 endemic species found nowhere else. Since the 1920s, only two local families have guarded the recipe for Ohrid pearls, coated with shimmering essence extracted from scales of the endemic plasica fish.",
      priceFact: "Cozy lakefront stay & food ~€37/day",
    },
    sr: {
      city: "Ohridsko jezero",
      country: "Severna Makedonija",
      era: "Starost ~3 miliona godina",
      teaser: "Koje evropsko jezero je jedno od najstarijih na planeti i poznato po biserima čija se tajna receptura čuva u samo dve porodice?",
      backstory: "Ohridsko jezero nastalo je pre dva do tri miliona godina i dom je za preko 200 endemskih vrsta. Još od 1920-ih samo dve lokalne porodice čuvaju recept za ohridske bisere čiji sedefasti premaz nastaje od krljušti endemske ribe plašice.",
      priceFact: "Prijatan dnevni budžet na jezeru ~37 €/dan",
    },
  },
  {
    id: "budapest-baths",
    destId: "budapest",
    en: {
      city: "Budapest",
      country: "Hungary",
      era: "16th Century Ottoman Era",
      teaser: "Which European capital sits atop more than 120 natural thermal springs, letting you soak in 16th-century domed baths?",
      backstory: "Budapest lies directly over a geological fault line pouring 70 million liters of mineral-rich hot water up every single day. While Széchenyi gets the postcards, 16th-century Ottoman domes like Rudas and Király have hosted steamy neighborhood baths for over 450 years.",
      priceFact: "Cozy city budget ~€57/day",
    },
    sr: {
      city: "Budimpešta",
      country: "Mađarska",
      era: "16. vek",
      teaser: "Koja evropska prestonica leži na preko 120 prirodnih termalnih izvora pa se i danas možeš kupati pod osmanskim kupolama iz 16. veka?",
      backstory: "Budimpešta stoji direktno na geološkom rasedu iz kojeg svakog dana izbija oko 70 miliona litara tople mineralne vode. Pored čuvenog Sečenjija, turska kupatila poput Rudaša pod kupolama iz 16. veka rade bez prestanka već više od 450 godina.",
      priceFact: "Prijatan gradski budžet ~57 €/dan",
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
    vibe: "city",
    cozyDailyEur: 30,
    flightEur: 90,
    slug: "plovdiv-bulgaria-budget-guide",
    en: { name: "Plovdiv", country: "Bulgaria", fact: "8,000 years old, €3 Roman Theatre entry, and a stadium hiding beneath H&M." },
    sr: { name: "Plovdiv", country: "Bugarska", fact: "Star 8.000 godina, rimsko pozorište za 3 € i antički stadion ispod H&M-a." },
  },
  {
    destId: "tbilisi",
    vibe: "city",
    cozyDailyEur: 35,
    flightEur: 110,
    slug: "tbilisi-georgia-budget-guide",
    en: { name: "Tbilisi", country: "Georgia", fact: "Cradle of 8,000-year wine culture, carved wooden balconies, and €3 khinkali feasts." },
    sr: { name: "Tbilisi", country: "Gruzija", fact: "Kolevka vina starog 8.000 godina, drveni balkoni i gozba od kinkalija za 3 €." },
  },
  {
    destId: "balkans",
    vibe: "sea",
    cozyDailyEur: 42,
    flightEur: 140,
    slug: "balkans-budget-guide",
    en: { name: "Kotor & Balkans", country: "Montenegro / BiH / Albania", fact: "Dramatic Adriatic fjords, €1.80 Old Town espressos, and zero luxury markups." },
    sr: { name: "Kotor i Balkan", country: "Crna Gora / BiH / Albanija", fact: "Jadranski fjord, espreso od 1,80 € u Starom gradu i bez luksuznih marži." },
  },
  {
    destId: "thessaloniki",
    vibe: "sea",
    cozyDailyEur: 38,
    flightEur: 120,
    slug: "thessaloniki-greece-budget-guide",
    en: { name: "Thessaloniki & Sithonia", country: "Greece", fact: "Greece's only UNESCO City of Gastronomy plus pine-fringed turquoise coves nearby." },
    sr: { name: "Solun i Sitonija", country: "Grčka", fact: "Jedini grčki UNESCO grad gastronomije i borove tirkizne uvale na korak odatle." },
  },
  {
    destId: "malta",
    vibe: "sea",
    cozyDailyEur: 48,
    flightEur: 130,
    slug: "malta-valletta-gozo-guide",
    en: { name: "Malta & Gozo", country: "Malta", fact: "€2 Grand Harbour ferries, €0.70 pastizzi, and stone temples older than pyramids." },
    sr: { name: "Malta i Gozo", country: "Malta", fact: "Trajekti preko luke za 2 €, pastizzi za 0,70 € i hramovi stariji od piramida." },
  },
  {
    destId: "palermo",
    vibe: "sea",
    cozyDailyEur: 48,
    flightEur: 120,
    slug: "palermo-sicily-budget-guide",
    en: { name: "Palermo & Cefalù", country: "Sicily · Italy", fact: "1,000-year Arab street markets, €2.50 arancine, and €6.50 coastal beach trains." },
    sr: { name: "Palermo i Čefalu", country: "Sicilija · Italija", fact: "Arapske pijace stare 1.000 godina, arancine od 2,50 € i voz do plaže za 6,50 €." },
  },
  {
    destId: "andalusia",
    vibe: "city",
    cozyDailyEur: 47,
    flightEur: 150,
    slug: "andalusia-spring-budget-guide",
    en: { name: "Granada & Córdoba", country: "Andalusia · Spain", fact: "Free hot tapas with every drink, jasmine-scented alleys, and Alhambra hills." },
    sr: { name: "Granada i Kordoba", country: "Andaluzija · Španija", fact: "Besplatni topli tapasi uz svako piće, ulice sa jasminom i brda Alhambre." },
  },
  {
    destId: "madeira",
    vibe: "nature",
    cozyDailyEur: 50,
    flightEur: 220,
    slug: "madeira-budget-guide",
    en: { name: "Madeira", country: "Portugal", fact: "Cloud-top volcanic peaks, 2,100 km of lush levada trails, and €2.60 island buses." },
    sr: { name: "Madeira", country: "Portugal", fact: "Vulkanski vrhovi iznad oblaka, 2.100 km zelenih levada i busevi za 2,60 €." },
  },
  {
    destId: "portugal",
    vibe: "sea",
    cozyDailyEur: 52,
    flightEur: 180,
    slug: "shoulder-season-portugal",
    en: { name: "Porto & Lagos", country: "Portugal", fact: "20,000 tiled station walls, €1.20 pastries, and golden Atlantic cliff walks." },
    sr: { name: "Porto i Lagos", country: "Portugal", fact: "Stanica sa 20.000 pločica, pastel de nata za 1,20 € i zlatne litice Atlantika." },
  },
  {
    destId: "ohrid",
    vibe: "nature",
    cozyDailyEur: 37,
    flightEur: 90,
    en: { name: "Lake Ohrid", country: "North Macedonia", fact: "A 3-million-year-old turquoise mountain lake ringed with cliffside chapels." },
    sr: { name: "Ohridsko jezero", country: "Severna Makedonija", fact: "Planinsko jezero staro 3 miliona godina sa crkvicama na steni nad vodom." },
  },
  {
    destId: "sarajevo",
    vibe: "city",
    cozyDailyEur: 41,
    flightEur: 100,
    en: { name: "Sarajevo & Mostar", country: "Bosnia & Herzegovina", fact: "Ottoman copper alleys, mountain tram rides, and slow Bosnian coffee mornings." },
    sr: { name: "Sarajevo i Mostar", country: "BiH", fact: "Osmanske zanatske ulice, planinski vidici i spora jutra uz bosansku kafu." },
  },
  {
    destId: "budapest",
    vibe: "city",
    cozyDailyEur: 57,
    flightEur: 90,
    en: { name: "Budapest", country: "Hungary", fact: "120 natural thermal springs, Danube sunset trams, and lively ruin courtyards." },
    sr: { name: "Budimpešta", country: "Mađarska", fact: "120 prirodnih termalnih izvora, tramvaj kraj Dunava i dvorišta ruina." },
  },
  {
    destId: "krakow",
    vibe: "city",
    cozyDailyEur: 53,
    flightEur: 110,
    en: { name: "Krakow", country: "Poland", fact: "Medieval Market Square, €5 milk-bar lunches, and Kazimierz indie cafes." },
    sr: { name: "Krakov", country: "Poljska", fact: "Srednjovekovni trg, ručak u mlečnim barovima za 5 € i kafići u Kazimiru." },
  },
  {
    destId: "istanbul",
    vibe: "city",
    cozyDailyEur: 57,
    flightEur: 140,
    en: { name: "Istanbul", country: "Turkey", fact: "Cross from Europe to Asia by ferry for under €1 with hot tea on deck." },
    sr: { name: "Istanbul", country: "Turska", fact: "Pređi brodom iz Evrope u Aziju za manje od 1 € uz vruć čaj na palubi." },
  },
  {
    destId: "azores",
    vibe: "nature",
    cozyDailyEur: 67,
    flightEur: 250,
    en: { name: "Azores (São Miguel)", country: "Portugal", fact: "Emerald crater lakes, volcanic hot springs, and Europe's only tea plantations." },
    sr: { name: "Azori (Sao Migel)", country: "Portugal", fact: "Smaragdna vulkanska jezera, termalni izvori i jedine plantaže čaja u Evropi." },
  },
  {
    destId: "thailand",
    vibe: "nature",
    cozyDailyEur: 31,
    flightEur: 540,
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
    vibe: c.vibe,
    cozyDailyEur: c.cozyDailyEur,
    flightEur: c.flightEur,
    slug: c.slug,
    ...(lang === "sr" ? c.sr : c.en),
  }));
}
