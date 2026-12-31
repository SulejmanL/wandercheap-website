export interface RawQuizEntry {
  id: string;
  correctIdx: 0 | 1 | 2;
  en: {
    place: string;
    question: string;
    options: [string, string, string];
    note: string;
  };
  sr: {
    place: string;
    question: string;
    options: [string, string, string];
    note: string;
  };
}

export const QUIZ_BANK_A: RawQuizEntry[] = [
  // 1-12: Balkans & Adriatic
  {
    id: "q-01-kotor-espresso",
    correctIdx: 1,
    en: {
      place: "Kotor · Montenegro",
      question: "What does a morning espresso cost inside Kotor's medieval Old Town walls?",
      options: ["€4.20", "€1.80", "€0.60"],
      note: "About €1.60 to €2.00 on a quiet stone piazza, especially before cruise groups arrive.",
    },
    sr: {
      place: "Kotor · Crna Gora",
      question: "Koliko košta jutarnji espreso unutar zidina Starog grada u Kotoru?",
      options: ["4,20 €", "1,80 €", "0,60 €"],
      note: "Oko 1,60 do 2,00 € na mirnoj kamenoj pjaci, naročito pre nego što stignu grupe sa kruzera.",
    },
  },
  {
    id: "q-02-sarajevo-cevapi",
    correctIdx: 0,
    en: {
      place: "Sarajevo · BiH",
      question: "How much is a classic portion of 10 ćevapi in warm somun bread in Baščaršija?",
      options: ["€5.00", "€12.50", "€18.00"],
      note: "Roughly €4.50 to €5.50 (9 to 11 BAM) at legendary Old Town grill spots, onions included.",
    },
    sr: {
      place: "Sarajevo · BiH",
      question: "Koliko košta porcija od 10 ćevapa u vrućem somunu na Baščaršiji?",
      options: ["5,00 €", "12,50 €", "18,00 €"],
      note: "Oko 4,50 do 5,50 € (9 do 11 KM) u čuvenim ćevabdžinicama u centru, luk je gratis.",
    },
  },
  {
    id: "q-03-plovdiv-theatre",
    correctIdx: 2,
    en: {
      place: "Plovdiv · Bulgaria",
      question: "How much is the entry ticket to Plovdiv's 2nd-century Ancient Roman Theatre?",
      options: ["€14.00", "€22.00", "€3.00"],
      note: "Just €3.00 to climb the sunlit marble rows built under Emperor Trajan.",
    },
    sr: {
      place: "Plovdiv · Bugarska",
      question: "Koliko košta ulaznica za antičko Rimsko pozorište iz 2. veka u Plovdivu?",
      options: ["14,00 €", "22,00 €", "3,00 €"],
      note: "Svega 3,00 € za šetnju mermernim redovima iz doba cara Trajana.",
    },
  },
  {
    id: "q-04-plovdiv-banitsa",
    correctIdx: 1,
    en: {
      place: "Plovdiv · Bulgaria",
      question: "What do a hot cheese banitsa pastry and cold ayran yogurt drink cost together?",
      options: ["€6.80", "€2.00", "€9.50"],
      note: "Roughly €1.80 to €2.30 at a corner Bulgarian bakery for a filling breakfast.",
    },
    sr: {
      place: "Plovdiv · Bugarska",
      question: "Koliko zajedno koštaju topla banica sa sirom i hladan ajran u lokalnoj pekari?",
      options: ["6,80 €", "2,00 €", "9,50 €"],
      note: "Oko 1,80 do 2,30 € u komšijskoj pekari za obilan jutarnji obrok.",
    },
  },
  {
    id: "q-05-belgrade-burek",
    correctIdx: 0,
    en: {
      place: "Belgrade · Serbia",
      question: "How much does a quarter-kilo slice of hot cheese burek with yogurt cost in Belgrade?",
      options: ["€2.30", "€6.90", "€10.50"],
      note: "Around €2.00 to €2.60 at neighborhood bakeries, still the undisputed Balkan breakfast.",
    },
    sr: {
      place: "Beograd · Srbija",
      question: "Koliko zajedno koštaju četvrtina vrućeg bureka sa sirom i jogurt u pekari u Beogradu?",
      options: ["2,30 €", "6,90 €", "10,50 €"],
      note: "Oko 2,00 do 2,60 € u kvartovskim pekarama, i dalje nenadmašan doručak.",
    },
  },
  {
    id: "q-06-mostar-coffee",
    correctIdx: 2,
    en: {
      place: "Mostar · BiH",
      question: "What does traditional Bosnian coffee in a copper džezva cost near Old Bridge?",
      options: ["€7.00", "€5.20", "€2.00"],
      note: "Around €1.80 to €2.50 served with a cube of Turkish delight and river views.",
    },
    sr: {
      place: "Mostar · BiH",
      question: "Koliko košta domaća bosanska kafa u bakarnom džezvi blizu Starog mosta?",
      options: ["7,00 €", "5,20 €", "2,00 €"],
      note: "Oko 1,80 do 2,50 € uz kocku rahat-lokuma i pogled na Neretvu.",
    },
  },
  {
    id: "q-07-ohrid-boat",
    correctIdx: 1,
    en: {
      place: "Lake Ohrid · N. Macedonia",
      question: "How much is a short wooden boat hop from Ohrid harbor to Kaneo cliff beach?",
      options: ["€18.00", "€5.00", "€25.00"],
      note: "About €4 to €6 per person for the scenic ride right beneath St. John at Kaneo.",
    },
    sr: {
      place: "Ohrid · S. Makedonija",
      question: "Koliko košta kratka vožnja čamcem od luke u Ohridu do plaže ispod crkve Kaneo?",
      options: ["18,00 €", "5,00 €", "25,00 €"],
      note: "Oko 4 do 6 € po osobi za vožnju sa najlepšim pogledom na jezero.",
    },
  },
  {
    id: "q-08-berat-dinner",
    correctIdx: 0,
    en: {
      place: "Berat · Albania",
      question: "What does a homemade Albanian dinner (stuffed peppers, salad, bread) cost in Berat?",
      options: ["€7.50", "€21.00", "€32.00"],
      note: "Family-run tavernas in Mangalem serve generous home cooking for €6 to €9.",
    },
    sr: {
      place: "Berat · Albanija",
      question: "Koliko košta domaća večera (punjene paprike, salata, hleb) u porodičnoj taverni u Beratu?",
      options: ["7,50 €", "21,00 €", "32,00 €"],
      note: "Porodične taverne u kvartu Mangalem služe obilnu domaću hranu za 6 do 9 €.",
    },
  },
  {
    id: "q-09-sofia-metro",
    correctIdx: 2,
    en: {
      place: "Sofia · Bulgaria",
      question: "How much is a single ride on the Sofia Metro directly from the airport into downtown?",
      options: ["€6.50", "€11.00", "€0.80"],
      note: "Just €0.80 (1.60 BGN) and you tap your bank card straight at the turnstile.",
    },
    sr: {
      place: "Sofija · Bugarska",
      question: "Koliko košta pojedinačna karta za metro u Sofiji od aerodroma pravo do centra?",
      options: ["6,50 €", "11,00 €", "0,80 €"],
      note: "Svega 0,80 € (1,60 leva), a samo prisloniš platnu karticu na rampi.",
    },
  },
  {
    id: "q-10-dubrovnik-walls",
    correctIdx: 1,
    en: {
      place: "Dubrovnik · Croatia",
      question: "How much is the adult high-season ticket to walk Dubrovnik's medieval City Walls?",
      options: ["€10.00", "€40.00", "€5.00"],
      note: "€40 in peak season! Smart move: buy the Dubrovnik Pass for the exact same price to unlock museums and buses too.",
    },
    sr: {
      place: "Dubrovnik · Hrvatska",
      question: "Koliko u sezoni košta ulaznica za šetnju gradskim zidinama Dubrovnika?",
      options: ["10,00 €", "40,00 €", "5,00 €"],
      note: "Čak 40 € u sezoni! Pametan trik: za istu cenu uzmi Dubrovnik Pass koji pokriva i muzeje i gradski prevoz.",
    },
  },
  {
    id: "q-11-split-ferry",
    correctIdx: 0,
    en: {
      place: "Split → Brač · Croatia",
      question: "How much is a Jadrolinija foot-passenger ferry ticket from Split to Supetar on Brač?",
      options: ["€6.00", "€24.00", "€38.00"],
      note: "Around €5.50 to €6.50 each way for a 50-minute Adriatic island crossing.",
    },
    sr: {
      place: "Split → Brač · Hrvatska",
      question: "Koliko košta karta za Jadrolinija trajekt za pešaka od Splita do Supetra na Braču?",
      options: ["6,00 €", "24,00 €", "38,00 €"],
      note: "Oko 5,50 do 6,50 € u jednom pravcu za 50 minuta plovidbe do ostrva.",
    },
  },
  {
    id: "q-12-ljubljana-bled",
    correctIdx: 2,
    en: {
      place: "Ljubljana → Bled · Slovenia",
      question: "How much is the direct regional bus from Ljubljana to Lake Bled?",
      options: ["€19.00", "€28.00", "€6.30"],
      note: "Roughly €6.30 each way (about 75 minutes) with frequent departures all day.",
    },
    sr: {
      place: "Ljubljana → Bled · Slovenija",
      question: "Koliko košta direktan regionalni autobus od Ljubljane do Bledskog jezera?",
      options: ["19,00 €", "28,00 €", "6,30 €"],
      note: "Oko 6,30 € u jednom pravcu za nešto više od sat vremena vožnje.",
    },
  },

  // 13-24: Greece & Cyprus
  {
    id: "q-13-skg-bus",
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
    id: "q-14-bougatsa",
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
      note: "Oko 2,50 do 3,00 € za bogatu porciju hrskave bugace sa kremom ili sirom.",
    },
  },
  {
    id: "q-15-skg-metro",
    correctIdx: 2,
    en: {
      place: "Thessaloniki · Greece",
      question: "What does a single ticket cost on Thessaloniki's sleek new underground Metro?",
      options: ["€3.40", "€2.10", "€0.60"],
      note: "Only €0.60 for a 70-minute ticket, making it one of the cheapest metro rides in Europe.",
    },
    sr: {
      place: "Solun · Grčka",
      question: "Koliko košta pojedinačna karta za novi solunski metro?",
      options: ["3,40 €", "2,10 €", "0,60 €"],
      note: "Samo 0,60 € za 70 minuta vožnje, jedan od najjeftinijih metroa u Evropi.",
    },
  },
  {
    id: "q-16-athens-gyros",
    correctIdx: 1,
    en: {
      place: "Athens · Greece",
      question: "How much is a loaded pita gyros wrap at a neighborhood grill away from Plaka?",
      options: ["€10.50", "€4.00", "€1.20"],
      note: "Roughly €3.80 to €4.50 for a hot pita stuffed with pork or chicken, tomato, fries, and tzatziki.",
    },
    sr: {
      place: "Atina · Grčka",
      question: "Koliko košta bogat pita giros u kvartovskom roštilju van turističke Plake?",
      options: ["10,50 €", "4,00 €", "1,20 €"],
      note: "Oko 3,80 do 4,50 € za punu pitu sa mesom, pomfritom, paradajzom i cacikijem.",
    },
  },
  {
    id: "q-17-athens-airport",
    correctIdx: 0,
    en: {
      place: "Athens · Greece",
      question: "How much is the 24/7 X95 express bus from Athens Airport straight to Syntagma Square?",
      options: ["€5.50", "€18.00", "€27.00"],
      note: "€5.50 compared to €9 for the metro or €40+ for a flat-rate airport taxi.",
    },
    sr: {
      place: "Atina · Grčka",
      question: "Koliko košta X95 ekspres autobus (radi 00-24) od atinskog aerodroma do trga Sintagma?",
      options: ["5,50 €", "18,00 €", "27,00 €"],
      note: "5,50 € u poređenju sa 9 € za metro ili preko 40 € za taksi.",
    },
  },
  {
    id: "q-18-freddo-espresso",
    correctIdx: 2,
    en: {
      place: "Greece",
      question: "What does a takeaway iced freddo espresso cost at a Greek neighborhood bakery?",
      options: ["€5.90", "€4.40", "€2.20"],
      note: "About €2.00 to €2.50 takeaway, roughly half of what beachfront lounges charge.",
    },
    sr: {
      place: "Grčka",
      question: "Koliko košta hladni fredo espreso za poneti u grčkoj kvartovskoj pekari?",
      options: ["5,90 €", "4,40 €", "2,20 €"],
      note: "Oko 2,00 do 2,50 € za poneti, upola jeftinije nego u kafićima na plaži.",
    },
  },
  {
    id: "q-19-crete-dakos",
    correctIdx: 1,
    en: {
      place: "Chania · Crete",
      question: "How much does a generous Cretan dakos salad (barley rusk, tomato, mizithra cheese) cost?",
      options: ["€15.00", "€6.50", "€1.90"],
      note: "Around €6 to €7.50 in traditional Cretan tavernas, often big enough for a light lunch.",
    },
    sr: {
      place: "Hanja · Krit",
      question: "Koliko košta bogata kritska dakos salata (dvopek, paradajz, sir i maslinovo ulje) u taverni?",
      options: ["15,00 €", "6,50 €", "1,90 €"],
      note: "Oko 6 do 7,50 € u tradicionalnim tavernama, često dovoljna za ceo lagan ručak.",
    },
  },
  {
    id: "q-20-santorini-bus",
    correctIdx: 0,
    en: {
      place: "Santorini · Greece",
      question: "How much is the public KTEL bus ride from Fira to sunset-famous Oia on Santorini?",
      options: ["€2.00", "€14.00", "€25.00"],
      note: "Only €2.00 in cash on board, saving you €35+ over a private transfer or taxi.",
    },
    sr: {
      place: "Santorini · Grčka",
      question: "Koliko košta javni KTEL autobus od Fire do čuvenog zalaska sunca u Iji na Santoriniju?",
      options: ["2,00 €", "14,00 €", "25,00 €"],
      note: "Svega 2,00 € u kešu kod konduktera, štedi preko 35 € u odnosu na taksi.",
    },
  },
  {
    id: "q-21-corfu-green-bus",
    correctIdx: 2,
    en: {
      place: "Corfu · Greece",
      question: "What does a regional Green Bus ticket from Corfu Town to Paleokastritsa cove cost?",
      options: ["€12.50", "€9.00", "€2.50"],
      note: "Around €2.30 to €2.60 each way for a 45-minute ride to emerald Ionian coves.",
    },
    sr: {
      place: "Krf · Grčka",
      question: "Koliko košta regionalni Zeleni autobus od grada Krfa do zaliva Paleokastrica?",
      options: ["12,50 €", "9,00 €", "2,50 €"],
      note: "Oko 2,30 do 2,60 € u jednom pravcu do smaragdnih uvala Jonskog mora.",
    },
  },
  {
    id: "q-22-cyprus-bus",
    correctIdx: 1,
    en: {
      place: "Paphos · Cyprus",
      question: "How much is a single daytime city bus ride (including airport route 612) in Paphos?",
      options: ["€7.50", "€2.00", "€12.00"],
      note: "€2.00 per ride, or €6.50 for an unlimited full-day bus pass along the coast.",
    },
    sr: {
      place: "Pafos · Kipar",
      question: "Koliko košta dnevna gradska autobuska karta (uključujući bus 612 sa aerodroma) u Pafosu?",
      options: ["7,50 €", "2,00 €", "12,00 €"],
      note: "2,00 € po vožnji, ili 6,50 € za celodnevnu neograničenu kartu duž obale.",
    },
  },
  {
    id: "q-23-sithonia-bus",
    correctIdx: 0,
    en: {
      place: "Thessaloniki → Sithonia",
      question: "Roughly how much is the KTEL bus from Thessaloniki down to Nikiti or Neos Marmaras?",
      options: ["€13.00", "€36.00", "€52.00"],
      note: "Around €11 to €16 depending on the beach village, with zero rental-car deposits needed.",
    },
    sr: {
      place: "Solun → Sitonija",
      question: "Otprilike koliko košta KTEL autobus iz Soluna do Nikitija ili Neos Marmarasa?",
      options: ["13,00 €", "36,00 €", "52,00 €"],
      note: "Oko 11 do 16 € u zavisnosti od mesta na Sitoniji, bez depozita za rent-a-car.",
    },
  },
  {
    id: "q-24-meteora-monastery",
    correctIdx: 2,
    en: {
      place: "Meteora · Greece",
      question: "How much is the entrance fee for each clifftop monastery in Meteora?",
      options: ["€18.00", "€12.00", "€5.00"],
      note: "€5.00 cash per monastery (recently raised from €3), while sunset rock viewpoints are €0.",
    },
    sr: {
      place: "Meteori · Grčka",
      question: "Koliko košta ulaznica za svaki manastir na stenama Meteora?",
      options: ["18,00 €", "12,00 €", "5,00 €"],
      note: "5,00 € u kešu po manastiru, dok su spektakularni vidikovci za zalazak sunca potpuno besplatni.",
    },
  },

  // 25-38: Italy & Malta
  {
    id: "q-25-gozo-ferry",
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
    id: "q-26-pastizz",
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
    id: "q-27-valletta-ferry",
    correctIdx: 2,
    en: {
      place: "Valletta → Birgu · Malta",
      question: "How much is the public harbour ferry from Valletta across Grand Harbour to Birgu?",
      options: ["€12.00", "€7.50", "€2.00"],
      note: "Just €2.00 each way for the exact same harbour views as €45 tourist cruises.",
    },
    sr: {
      place: "Valeta → Birgu · Malta",
      question: "Koliko košta javni trajekt od Valete preko Velike luke do starog grada Birgu?",
      options: ["12,00 €", "7,50 €", "2,00 €"],
      note: "Svega 2,00 € u jednom pravcu za isti pogled na luku kao na turama od 45 €.",
    },
  },
  {
    id: "q-28-malta-tallinja",
    correctIdx: 1,
    en: {
      place: "Malta & Gozo",
      question: "What does the 7-day unlimited Tallinja Explore bus card cost across Malta and Gozo?",
      options: ["€58.00", "€25.00", "€9.00"],
      note: "€25 for seven full days of unlimited public buses across both islands.",
    },
    sr: {
      place: "Malta i Gozo",
      question: "Koliko košta sedmodnevna neograničena Tallinja Explore autobuska kartica za Maltu i Gozo?",
      options: ["58,00 €", "25,00 €", "9,00 €"],
      note: "25 € za punih sedam dana neograničene vožnje javnim busevima po oba ostrva.",
    },
  },
  {
    id: "q-29-palermo-espresso",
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
    id: "q-30-cefalu-train",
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
  {
    id: "q-31-palermo-arancina",
    correctIdx: 0,
    en: {
      place: "Palermo · Sicily",
      question: "How much does a golden fried Sicilian arancina rice ball cost at Ballarò Market?",
      options: ["€2.50", "€7.50", "€11.00"],
      note: "Usually €2.00 to €2.80 piping hot, and locals insist you call it arancina (feminine) in Palermo.",
    },
    sr: {
      place: "Palermo · Sicilija",
      question: "Koliko košta vruća hrskava sicilijanska arancina na pijaci Ballarò u Palermu?",
      options: ["2,50 €", "7,50 €", "11,00 €"],
      note: "Oko 2,00 do 2,80 € vrela iz friteze, a lokalci insistiraju da je zoveš arancina u ženskom rodu.",
    },
  },
  {
    id: "q-32-naples-margherita",
    correctIdx: 2,
    en: {
      place: "Naples · Italy",
      question: "What does an authentic wood-fired Pizza Margherita cost at historic pizzerias in Naples?",
      options: ["€16.00", "€12.50", "€6.00"],
      note: "€5.50 to €7.00 at iconic Centro Storico pizzerias, folded 'a portafoglio' for even less (€3).",
    },
    sr: {
      place: "Napulj · Italija",
      question: "Koliko košta autentična napuljska pica Margarita iz peći na drva u istorijskim picerijama?",
      options: ["16,00 €", "12,50 €", "6,00 €"],
      note: "5,50 do 7,00 € u starom centru, a presavijena ulična varijanta (a portafoglio) je oko 3 €.",
    },
  },
  {
    id: "q-33-rome-metro",
    correctIdx: 0,
    en: {
      place: "Rome · Italy",
      question: "How much is a standard 100-minute BIT metro and bus ticket in Rome?",
      options: ["€1.50", "€4.80", "€7.20"],
      note: "Still just €1.50, and you can tap your contactless card directly at every metro gate.",
    },
    sr: {
      place: "Rim · Italija",
      question: "Koliko košta standardna BIT karta od 100 minuta za metro i autobuse u Rimu?",
      options: ["1,50 €", "4,80 €", "7,20 €"],
      note: "I dalje samo 1,50 €, a karticu možeš direktno da prisloniš na rampu metroa.",
    },
  },
  {
    id: "q-34-rome-pantheon",
    correctIdx: 1,
    en: {
      place: "Rome · Italy",
      question: "How much is the adult entry ticket to Rome's 2,000-year-old Pantheon?",
      options: ["€22.00", "€7.00", "€35.00"],
      note: "€7.00 (raised from €5 in July 2026; €2 for EU ages 18–25), still a bargain beside the Colosseum.",
    },
    sr: {
      place: "Rim · Italija",
      question: "Koliko košta ulaznica za dve hiljade godina star rimski Panteon?",
      options: ["22,00 €", "7,00 €", "35,00 €"],
      note: "7,00 € (povećano sa 5 € u julu 2026; 2 € za mlade iz EU 18–25), i dalje veoma povoljno za Rim.",
    },
  },
  {
    id: "q-35-venice-vaporetto",
    correctIdx: 2,
    en: {
      place: "Venice · Italy",
      question: "How much is a single 75-minute Vaporetto water-bus ride along Venice's Grand Canal?",
      options: ["€2.50", "€4.00", "€9.50"],
      note: "€9.50 for one ride! Walking across Venice is free, or grab a 24-hour pass (€25) if island-hopping.",
    },
    sr: {
      place: "Venecija · Italija",
      question: "Koliko košta jedna pojedinačna vožnja Vaporetto brodićem (75 min) kroz Veneciju?",
      options: ["2,50 €", "4,00 €", "9,50 €"],
      note: "Čak 9,50 € za jednu vožnju! Pešačenje je besplatno, a ako obilaziš ostrva isplati se dnevna karta (25 €).",
    },
  },
  {
    id: "q-36-bologna-ragu",
    correctIdx: 0,
    en: {
      place: "Bologna · Italy",
      question: "What does a hearty plate of handmade tagliatelle al ragù cost in a classic Bologna osteria?",
      options: ["€13.00", "€28.00", "€5.00"],
      note: "Usually €12 to €15 in real local osterias (and never ask for 'spaghetti bolognese' here!).",
    },
    sr: {
      place: "Bolonja · Italija",
      question: "Koliko košta tanjir domaćih taljatela al ragu u tradicionalnoj bolonjskoj osteriji?",
      options: ["13,00 €", "28,00 €", "5,00 €"],
      note: "Oko 12 do 15 € u pravim lokalnim osterijama (samo nemoj tražiti 'špagete bolonjeze'!).",
    },
  },
  {
    id: "q-37-florence-panino",
    correctIdx: 1,
    en: {
      place: "Florence · Italy",
      question: "How much is a huge freshly baked schiacciata sandwich stuffed with prosciutto and pecorino?",
      options: ["€18.50", "€8.00", "€2.50"],
      note: "Roughly €7 to €9 from Florence's famous bread shops, easily feeding two hungry walkers.",
    },
    sr: {
      place: "Firenca · Italija",
      question: "Koliko košta ogroman svež schiacciata sendvič sa pršutom i pekorino sirom u Firenci?",
      options: ["18,50 €", "8,00 €", "2,50 €"],
      note: "Oko 7 do 9 € u poznatim firentinskim radnjama, često dovoljno velik za dvoje.",
    },
  },
  {
    id: "q-38-bari-focaccia",
    correctIdx: 2,
    en: {
      place: "Bari · Puglia, Italy",
      question: "How much does a crisp warm slice of tomato-and-olive Focaccia Barese cost in Old Bari?",
      options: ["€8.50", "€5.50", "€2.00"],
      note: "Around €1.80 to €2.50 straight out of wood-fired neighborhood ovens like Panificio Fiore.",
    },
    sr: {
      place: "Bari · Pulja, Italija",
      question: "Koliko košta vruće parče hrskave Focaccia Barese sa paradajzom i maslinama u starom Bariju?",
      options: ["8,50 €", "5,50 €", "2,00 €"],
      note: "Oko 1,80 do 2,50 € pravo iz peći na drva u čuvenim pekarama starog grada.",
    },
  },

  // 39-50: Spain & Portugal (Part 1)
  {
    id: "q-39-granada-tapas",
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
    id: "q-40-madeira-bus",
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
    id: "q-41-madeira-poncha",
    correctIdx: 1,
    en: {
      place: "Funchal · Madeira",
      question: "How much is a freshly mixed glass of poncha regional (rum, honey, lemon) in Old Town?",
      options: ["€9.00", "€3.20", "€0.80"],
      note: "About €3.00 to €3.50 in authentic Zona Velha taverns, whipped fresh with a wooden stick.",
    },
    sr: {
      place: "Funšal · Madeira",
      question: "Koliko košta čaša sveže umućene ponče (rum, med, limun) u starom delu Funšala?",
      options: ["9,00 €", "3,20 €", "0,80 €"],
      note: "Oko 3,00 do 3,50 € u lokalnim tavernama u kvartu Zona Velha.",
    },
  },
  {
    id: "q-42-porto-nata",
    correctIdx: 0,
    en: {
      place: "Porto · Portugal",
      question: "What does a warm cinnamon-dusted pastel de nata custard tart cost at a local bakery?",
      options: ["€1.30", "€4.50", "€6.20"],
      note: "Roughly €1.20 to €1.50 fresh from the oven, paired with a €1.10 bica espresso.",
    },
    sr: {
      place: "Porto · Portugal",
      question: "Koliko košta topao pastel de nata sa cimetom u kvartovskoj pekari u Portu?",
      options: ["1,30 €", "4,50 €", "6,20 €"],
      note: "Oko 1,20 do 1,50 € tek izvađen iz rerne, uz bica espreso za 1,10 €.",
    },
  },
  {
    id: "q-43-lisbon-sintra",
    correctIdx: 1,
    en: {
      place: "Lisbon → Sintra · Portugal",
      question: "How much is the 40-minute suburban train from Rossio Station in Lisbon to fairytale Sintra?",
      options: ["€14.50", "€2.40", "€9.80"],
      note: "Only about €2.40 each way on the Navegante card, running every 20 minutes.",
    },
    sr: {
      place: "Lisabon → Sintra · Portugal",
      question: "Koliko košta prigradski voz od 40 minuta sa stanice Rosio u Lisabonu do bajkovite Sintre?",
      options: ["14,50 €", "2,40 €", "9,80 €"],
      note: "Svega oko 2,40 € u jednom pravcu sa Navegante karticom, polazi na svakih 20 minuta.",
    },
  },
  {
    id: "q-44-porto-lisbon-bus",
    correctIdx: 2,
    en: {
      place: "Lisbon → Porto · Portugal",
      question: "What can an early-booked FlixBus or Rede Expressos coach between Lisbon and Porto cost?",
      options: ["€38.00", "€26.00", "€8.00"],
      note: "Booked a week or two ahead, fast highway coaches regularly drop to €6 to €10.",
    },
    sr: {
      place: "Lisabon → Porto · Portugal",
      question: "Koliko može da košta unapred kupljen FlixBus ili Rede Expressos autobus između Lisabona i Porta?",
      options: ["38,00 €", "26,00 €", "8,00 €"],
      note: "Kada kupiš kartu nedelju-dve ranije, udobni autobusi redovno koštaju samo 6 do 10 €.",
    },
  },
  {
    id: "q-45-barcelona-tcasual",
    correctIdx: 1,
    en: {
      place: "Barcelona · Spain",
      question: "How much is Barcelona's T-Casual card covering 10 metro and bus rides in Zone 1?",
      options: ["€32.00", "€12.55", "€4.50"],
      note: "Around €12.55 for 10 rides (~€1.25 per trip), slashing the cost of single €2.65 tickets in half.",
    },
    sr: {
      place: "Barselona · Španija",
      question: "Koliko košta T-Casual kartica sa 10 vožnji metroom i autobusom u prvoj zoni Barselone?",
      options: ["32,00 €", "12,55 €", "4,50 €"],
      note: "Oko 12,55 € za 10 vožnji (~1,25 € po vožnji), duplo jeftinije od pojedinačnih karata.",
    },
  },
  {
    id: "q-46-spain-menu-dia",
    correctIdx: 0,
    en: {
      place: "Madrid & Valencia · Spain",
      question: "What does a traditional weekday Menú del Día (starter, main, dessert, drink) cost?",
      options: ["€13.50", "€34.00", "€5.00"],
      note: "Usually €12 to €15 at local lunch spots between 13:30 and 16:00, Spain's best dining value.",
    },
    sr: {
      place: "Madrid i Valensija · Španija",
      question: "Koliko košta tradicionalni radni Menú del Día (predjelo, glavno jelo, desert i piće)?",
      options: ["13,50 €", "34,00 €", "5,00 €"],
      note: "Oko 12 do 15 € u lokalnim restoranima između 13:30 i 16:00, najbolja vrednost u Španiji.",
    },
  },
  {
    id: "q-47-seville-churros",
    correctIdx: 2,
    en: {
      place: "Seville · Spain",
      question: "How much are hot crispy churros with thick dipping chocolate at a morning churrería?",
      options: ["€11.50", "€8.00", "€3.50"],
      note: "About €3.00 to €4.00 for a steaming plate of fresh churros and hot chocolate.",
    },
    sr: {
      place: "Sevilja · Španija",
      question: "Koliko koštaju vrući čurosi sa gustom toplom čokoladom u jutarnjoj čureriji u Sevilji?",
      options: ["11,50 €", "8,00 €", "3,50 €"],
      note: "Oko 3,00 do 4,00 € za svežu porciju hrskavih čurosa i šolju guste čokolade.",
    },
  },
  {
    id: "q-48-valencia-horchata",
    correctIdx: 1,
    en: {
      place: "Valencia · Spain",
      question: "What does a chilled glass of tiger-nut horchata with sweet fartons pastries cost?",
      options: ["€9.50", "€3.80", "€0.95"],
      note: "Around €3.50 to €4.50 at historic Valencian horchaterías, pure afternoon refreshment.",
    },
    sr: {
      place: "Valensija · Španija",
      question: "Koliko koštaju hladna čaša valensijanske horćate i slatka peciva fartons?",
      options: ["9,50 €", "3,80 €", "0,95 €"],
      note: "Oko 3,50 do 4,50 € u tradicionalnim radnjama, savršeno popodnevno osveženje.",
    },
  },
  {
    id: "q-49-cordoba-mezquita",
    correctIdx: 0,
    en: {
      place: "Córdoba · Spain",
      question: "How much does entry to Córdoba's famous Mosque-Cathedral cost between 08:30 and 09:30 AM?",
      options: ["€0.00", "€13.00", "€24.00"],
      note: "€0 during the quiet early-morning slot (Monday to Saturday)! Standard daytime entry is €13.",
    },
    sr: {
      place: "Kordoba · Španija",
      question: "Koliko košta ulaz u čuvenu Džamiju-katedralu (Mezquita) u Kordobi između 08:30 i 09:30 ujutru?",
      options: ["0,00 €", "13,00 €", "24,00 €"],
      note: "Potpuno besplatno (0 €) u mirnom jutarnjem terminu od ponedeljka do subote! Redovna karta je 13 €.",
    },
  },
  {
    id: "q-50-tenerife-guagua",
    correctIdx: 2,
    en: {
      place: "Tenerife · Canary Islands",
      question: "How much is a scenic public TITSA bus ride up into Teide National Park on Tenerife?",
      options: ["€28.00", "€19.00", "€6.20"],
      note: "Around €6.20 each way from Puerto de la Cruz or Costa Adeje (vs €65+ tour coaches).",
    },
    sr: {
      place: "Tenerife · Kanarska ostrva",
      question: "Koliko košta javni TITSA autobus iz primorja sve do vulkanskog Nacionalnog parka Teide?",
      options: ["28,00 €", "19,00 €", "6,20 €"],
      note: "Oko 6,20 € u jednom pravcu, umesto 65 € i više za agencijske izlete.",
    },
  },
];
