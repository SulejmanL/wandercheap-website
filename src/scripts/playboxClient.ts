(function () {
const box = document.getElementById("wc-playbox");
  if (box) {
    const lang = box.getAttribute("data-lang") || "en";
    const isSr = lang === "sr";
    const guidePrefix = box.getAttribute("data-guide-prefix") || "/guides/";
    const calcHref = box.getAttribute("data-calc-href") || "/calculator";
    const quizUrl = box.getAttribute("data-quiz-url") || "/quiz-en.json";
    const curios: any[] = JSON.parse(box.getAttribute("data-curios") || "[]");
    let allQuiz: any[] = JSON.parse(box.getAttribute("data-quiz") || "[]");
    const compassData: any[] = JSON.parse(box.getAttribute("data-compass") || "[]");
    const pictureItems: any[] = JSON.parse(box.getAttribute("data-pictures") || "[]");
    const geoPlaces: any[] = JSON.parse(box.getAttribute("data-geo") || "[]");

    const fmtEur = (n: number) => (isSr ? `${Math.round(n)} €` : `€${Math.round(n)}`);

    // --- Tab switching ---
    const tabs = box.querySelectorAll("[data-pb-tab]");
    const panels = box.querySelectorAll("[data-pb-panel]");
    const activateTab = (target: string | null) => {
      tabs.forEach((t) => {
        const active = t.getAttribute("data-pb-tab") === target;
        t.setAttribute("aria-selected", String(active));
        t.className = active
          ? "inline-flex w-full lg:w-auto justify-center cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-teal px-2.5 py-2 sm:px-3 text-[11px] sm:text-xs font-bold text-white shadow-xs transition"
          : "inline-flex w-full lg:w-auto justify-center cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 sm:px-3 text-[11px] sm:text-xs font-semibold text-ink/80 transition hover:bg-paper hover:text-teal";
      });
      panels.forEach((p) => {
        p.classList.toggle("hidden", p.getAttribute("data-pb-panel") !== target);
      });
      if (target === "quiz" && !quizInitialized) {
        quizInitialized = true;
        startQuiz();
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateTab(tab.getAttribute("data-pb-tab"));
      });
    });

    window.addEventListener("wc:open-playbox", (e: Event) => {
      const mode = (e as CustomEvent<{ mode?: string }>)?.detail?.mode;
      if (mode) activateTab(mode);
      document.getElementById("travel-playbox")?.scrollIntoView({ behavior: "smooth" });
    });

    // --- Mode 1: Postcard of the Day ---
    const flipCard = document.getElementById("wc-flip-card");
    const curioStamp = document.getElementById("wc-curio-stamp");
    const curioMeta = document.getElementById("wc-curio-meta");
    const curioCounter = document.getElementById("wc-curio-counter");
    const curioTeaser = document.getElementById("wc-curio-teaser");
    const curioBackPlace = document.getElementById("wc-curio-back-place");
    const curioPricePill = document.getElementById("wc-curio-price-pill");
    const curioBackstory = document.getElementById("wc-curio-backstory");
    const curioLink = document.getElementById("wc-curio-link");

    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
    const todayIdx = curios.length ? dayOfYear % curios.length : 0;
    let curioIdx = todayIdx;

    const renderCurio = (idx: number, flipped: boolean) => {
      const c = curios[idx];
      if (!c) return;
      if (flipCard) flipCard.classList.toggle("is-flipped", Boolean(flipped));
      if (curioStamp) {
        curioStamp.textContent =
          idx === todayIdx
            ? isSr
              ? "✦ Razglednica dana"
              : "✦ Today's Postcard"
            : isSr
              ? "✦ Iz arhive priča"
              : "✦ From the Archive";
      }
      if (curioMeta) curioMeta.textContent = `${c.city} · ${c.country} · ${c.era}`;
      if (curioCounter) {
        curioCounter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(curios.length).padStart(2, "0")}`;
      }
      if (curioTeaser) curioTeaser.textContent = c.teaser;
      if (curioBackPlace) curioBackPlace.textContent = `${c.city} · ${c.country} · ${c.era}`;
      if (curioPricePill) curioPricePill.textContent = c.priceFact;
      if (curioBackstory) curioBackstory.textContent = c.backstory;
      if (curioLink) {
        if (c.slug) {
          curioLink.setAttribute("href", `${guidePrefix}${c.slug}`);
          curioLink.textContent = isSr ? "Otvori vodič za ovu destinaciju →" : "Read this destination guide →";
        } else {
          curioLink.setAttribute("href", `${calcHref}?dest=${encodeURIComponent(c.destId)}&days=5`);
          curioLink.textContent = isSr ? "Izračunaj budžet za ovaj grad →" : "Estimate budget for this city →";
        }
      }
    };

    const nextCurio = () => {
      curioIdx = (curioIdx + 1) % curios.length;
      renderCurio(curioIdx, false);
    };

    document.getElementById("wc-curio-flip-btn")?.addEventListener("click", () => {
      flipCard?.classList.add("is-flipped");
    });
    document.getElementById("wc-curio-flip-back-btn")?.addEventListener("click", () => {
      flipCard?.classList.remove("is-flipped");
    });
    document.getElementById("wc-curio-next-btn")?.addEventListener("click", nextCurio);
    document.getElementById("wc-curio-next-back-btn")?.addEventListener("click", () => {
      flipCard?.classList.remove("is-flipped");
      setTimeout(nextCurio, 220);
    });

    renderCurio(todayIdx, false);

    // --- Mode 2: Spin the Budget Compass ---
    let compBudget = 400;
    let compDays = 5;
    let compVibe = "all";
    let lastCompId = "";
    let spinning = false;

    const compBudgetBtns = box.querySelectorAll("[data-comp-budget]");
    const compDayBtns = box.querySelectorAll("[data-comp-days]");
    const compVibeBtns = box.querySelectorAll("[data-comp-vibe]");
    const compSpinBtn = document.getElementById("wc-comp-spin");
    const compIconEl = document.getElementById("wc-comp-icon");
    const compDialEl = document.getElementById("wc-comp-dial");
    const compAvatarEl = document.getElementById("wc-comp-avatar");
    const compStatusEl = document.getElementById("wc-comp-status");
    const compCityEl = document.getElementById("wc-comp-city");
    const compCountryEl = document.getElementById("wc-comp-country");
    const compCostEl = document.getElementById("wc-comp-cost");
    const compFactEl = document.getElementById("wc-comp-fact");
    const compCalcLink = document.getElementById("wc-comp-calc-link");
    const compGuideLink = document.getElementById("wc-comp-guide-link");

    const getMatchingCities = () => {
      const byVibe = compVibe === "all" ? compassData : compassData.filter((c) => c.vibe === compVibe);
      const within = byVibe.filter((c) => c.cozyDailyEur * compDays + c.flightEur <= compBudget + 40);
      if (within.length > 0) return within;
      // Fallback: cheapest options matching vibe
      return [...byVibe].sort((a, b) => a.cozyDailyEur * compDays + a.flightEur - (b.cozyDailyEur * compDays + b.flightEur)).slice(0, 3);
    };

    const renderCompassCity = (city: any) => {
      if (!city) return;
      const total = city.cozyDailyEur * compDays + city.flightEur;
      if (compCityEl) compCityEl.textContent = city.name;
      if (compCountryEl) {
        compCountryEl.textContent = `${city.country} · ${fmtEur(city.cozyDailyEur)}${isSr ? "/dan" : "/day"} + ${isSr ? "let ~" : "flight ~"}${fmtEur(city.flightEur)}`;
      }
      if (compCostEl) {
        compCostEl.textContent = `${compDays}d ≈ ${fmtEur(total)}`;
      }
      if (compFactEl) compFactEl.textContent = city.fact;
      if (compCalcLink) {
        compCalcLink.setAttribute("href", `${calcHref}?dest=${encodeURIComponent(city.destId)}&days=${compDays}`);
      }
      if (compGuideLink) {
        if (city.slug) {
          compGuideLink.setAttribute("href", `${guidePrefix}${city.slug}`);
          compGuideLink.classList.remove("hidden");
          compGuideLink.classList.add("inline-flex");
        } else {
          compGuideLink.classList.add("hidden");
          compGuideLink.classList.remove("inline-flex");
        }
      }
    };

    const spinCompass = (animate: boolean) => {
      if (spinning) return;
      const pool = getMatchingCities();
      if (!pool.length) return;
      const nonRepeat = pool.length > 1 ? pool.filter((c) => c.destId !== lastCompId) : pool;
      const chosen = nonRepeat[Math.floor(Math.random() * nonRepeat.length)];
      lastCompId = chosen.destId;

      if (!animate) {
        renderCompassCity(chosen);
        return;
      }

      spinning = true;
      if (compDialEl) {
        compDialEl.classList.remove("is-spinning");
        void compDialEl.offsetWidth;
        compDialEl.classList.add("is-spinning");
      }
      if (compAvatarEl) {
        compAvatarEl.classList.remove("is-spinning");
        void compAvatarEl.offsetWidth;
        compAvatarEl.classList.add("is-spinning");
      }
      if (compIconEl) {
        compIconEl.style.display = "inline-block";
        compIconEl.style.transition = "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)";
        compIconEl.style.transform = "rotate(720deg)";
      }
      if (compStatusEl) {
        compStatusEl.textContent = isSr
          ? "✦ Kompas traži idealan grad..."
          : "✦ Kompas is scouting your next city...";
      }

      let ticks = 0;
      const iv = setInterval(() => {
        const preview = compassData[Math.floor(Math.random() * compassData.length)];
        renderCompassCity(preview);
        ticks++;
        if (ticks >= 10) {
          clearInterval(iv);
          renderCompassCity(chosen);
          if (compStatusEl) {
            compStatusEl.textContent = isSr
              ? "✦ Kompas predlaže ovu destinaciju"
              : "✦ Kompas recommends this match";
          }
          if (compIconEl) {
            compIconEl.style.transition = "none";
            compIconEl.style.transform = "rotate(0deg)";
          }
          compDialEl?.classList.remove("is-spinning");
          compAvatarEl?.classList.remove("is-spinning");
          spinning = false;
        }
      }, 90);
    };

    compBudgetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        compBudget = Number(btn.getAttribute("data-comp-budget") || "400");
        compBudgetBtns.forEach((b) => {
          b.className =
            b === btn
              ? "cursor-pointer rounded-full border border-teal bg-teal px-3.5 py-1.5 font-mono text-xs font-bold text-white transition"
              : "cursor-pointer rounded-full border border-sand-300 bg-paper px-3.5 py-1.5 font-mono text-xs font-bold text-ink hover:border-teal transition";
        });
        spinCompass(false);
      });
    });

    compDayBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        compDays = Number(btn.getAttribute("data-comp-days") || "5");
        compDayBtns.forEach((b) => {
          b.className =
            b === btn
              ? "flex-1 cursor-pointer rounded-xl border border-teal bg-teal-soft py-2 font-mono text-xs font-bold text-teal-deep transition"
              : "flex-1 cursor-pointer rounded-xl border border-sand-300 bg-paper py-2 font-mono text-xs font-bold text-ink hover:border-teal transition";
        });
        spinCompass(false);
      });
    });

    compVibeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        compVibe = btn.getAttribute("data-comp-vibe") || "all";
        compVibeBtns.forEach((b) => {
          b.className =
            b === btn
              ? "cursor-pointer rounded-xl border border-teal bg-teal-soft px-3 py-2 text-xs font-semibold text-teal-deep transition"
              : "cursor-pointer rounded-xl border border-sand-300 bg-paper px-3 py-2 text-xs font-semibold text-ink hover:border-teal transition";
        });
        spinCompass(false);
      });
    });

    compSpinBtn?.addEventListener("click", () => spinCompass(true));
    spinCompass(false);

    // --- Mode 3: Guess the Price (100-Question Non-Repeating Deck) ---
    const quizActive = document.getElementById("wc-quiz-active");
    const quizDone = document.getElementById("wc-quiz-done");
    const quizPlace = document.getElementById("wc-quiz-place");
    const quizBankMeta = document.getElementById("wc-quiz-bank-meta");
    const quizProgress = document.getElementById("wc-quiz-progress");
    const quizQuestion = document.getElementById("wc-quiz-question");
    const quizOptions = document.getElementById("wc-quiz-options");
    const quizFeedback = document.getElementById("wc-quiz-feedback");
    const quizVerdict = document.getElementById("wc-quiz-verdict");
    const quizNote = document.getElementById("wc-quiz-note");
    const quizNextBtn = document.getElementById("wc-quiz-next");
    const quizRank = document.getElementById("wc-quiz-rank");
    const quizScoreLine = document.getElementById("wc-quiz-score-line");
    const quizCopyBtn = document.getElementById("wc-quiz-copy");

    const ROUND_SIZE = 5;
    const SEEN_KEY = `wc_quiz_seen_v2_${lang}`;
    let fullBankLoaded = false;
    let loadingBank: Promise<void> | null = null;
    let seenIds = new Set<string>();
    let lastRoundIds: string[] = [];
    let quizDeck: any[] = [];
    let qIdx = 0;
    let score = 0;
    let answered = false;

    try {
      const saved = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]");
      if (Array.isArray(saved)) saved.forEach((id) => seenIds.add(String(id)));
    } catch {}

    const saveSeen = () => {
      try {
        localStorage.setItem(SEEN_KEY, JSON.stringify([...seenIds]));
      } catch {}
    };

    const shuffle = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const ensureFullQuizBank = async () => {
      if (fullBankLoaded) return;
      if (!loadingBank) {
        loadingBank = fetch(quizUrl)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (Array.isArray(data) && data.length >= 20) {
              allQuiz = data;
              fullBankLoaded = true;
            }
          })
          .catch(() => {});
      }
      await loadingBank;
    };

    const drawUniqueRound = () => {
      let pool = allQuiz.filter((q) => !seenIds.has(q.id));
      if (pool.length < ROUND_SIZE) {
        // Full 100-question cycle finished: reset seen pool while still excluding the immediately previous round
        const prevSet = new Set(lastRoundIds);
        seenIds = new Set();
        pool = allQuiz.filter((q) => !prevSet.has(q.id));
        if (pool.length < ROUND_SIZE) pool = [...allQuiz];
      }
      const picked = shuffle(pool).slice(0, ROUND_SIZE);
      lastRoundIds = picked.map((q) => q.id);
      picked.forEach((q) => seenIds.add(q.id));
      saveSeen();
      return picked;
    };

    const startQuiz = async () => {
      await ensureFullQuizBank();
      quizDeck = drawUniqueRound();
      qIdx = 0;
      score = 0;
      quizDone?.classList.add("hidden");
      quizActive?.classList.remove("hidden");
      renderQuestion();
    };

    const renderQuestion = () => {
      const q = quizDeck[qIdx];
      if (!q || !quizOptions) return;
      answered = false;
      quizFeedback?.classList.add("hidden");
      if (quizPlace) quizPlace.textContent = q.place;
      if (quizBankMeta) {
        const totalBank = allQuiz.length;
        const playedCount = Math.min(seenIds.size, totalBank);
        quizBankMeta.textContent = isSr
          ? `Baza: ${totalBank} pitanja (${playedCount}/${totalBank})`
          : `${totalBank}-question bank (${playedCount}/${totalBank})`;
      }
      if (quizProgress) {
        quizProgress.textContent = isSr
          ? `Pitanje ${qIdx + 1} / ${quizDeck.length} · Bodovi: ${score}`
          : `Question ${qIdx + 1} / ${quizDeck.length} · Score: ${score}`;
      }
      if (quizQuestion) quizQuestion.textContent = q.question;
      if (quizNextBtn) {
        quizNextBtn.textContent =
          qIdx + 1 === quizDeck.length
            ? isSr
              ? "Prikaži rezultat →"
              : "See final rank →"
            : isSr
              ? "Sledeće pitanje →"
              : "Next question →";
      }

      // Shuffle answer option slots dynamically so correct position is always unpredictable
      const optOrder = shuffle([0, 1, 2]);
      const shuffledCorrectPos = optOrder.indexOf(q.correctIdx);
      const correctText = q.options[q.correctIdx];

      quizOptions.innerHTML = "";
      optOrder.forEach((origIdx, displayPos) => {
        const opt = q.options[origIdx];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = opt;
        btn.className =
          "cursor-pointer rounded-2xl border border-sand-300 bg-paper px-4 py-3.5 font-mono text-base font-bold text-ink transition hover:border-teal hover:bg-teal-soft/50";
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const isRight = displayPos === shuffledCorrectPos;
          if (isRight) score++;

          Array.from(quizOptions.children).forEach((child, ci) => {
            if (ci === shuffledCorrectPos) {
              child.className =
                "rounded-2xl border-2 border-teal bg-teal-soft px-4 py-3.5 font-mono text-base font-bold text-teal-deep";
            } else if (ci === displayPos) {
              child.className =
                "rounded-2xl border-2 border-terra bg-terra/10 px-4 py-3.5 font-mono text-base font-bold text-terra";
            } else {
              child.className =
                "rounded-2xl border border-sand-200 bg-paper/60 px-4 py-3.5 font-mono text-base font-bold text-muted opacity-65";
            }
          });

          if (quizVerdict) {
            quizVerdict.textContent = isRight
              ? isSr
                ? "✓ Tačno!"
                : "✓ Spot on!"
              : isSr
                ? `✕ Blizu, tačan odgovor je ${correctText}`
                : `✕ Close, the real local price is ${correctText}`;
            quizVerdict.className = isRight
              ? "font-mono text-xs font-bold uppercase tracking-wider text-teal-deep"
              : "font-mono text-xs font-bold uppercase tracking-wider text-terra";
          }
          if (quizNote) quizNote.textContent = q.note;
          if (quizProgress) {
            quizProgress.textContent = isSr
              ? `Pitanje ${qIdx + 1} / ${quizDeck.length} · Bodovi: ${score}`
              : `Question ${qIdx + 1} / ${quizDeck.length} · Score: ${score}`;
          }
          quizFeedback?.classList.remove("hidden");
        });
        quizOptions.appendChild(btn);
      });
    };

    const getRank = (s: number) => {
      if (s >= 5) return isSr ? "🏆 Majstor malog budžeta" : "🏆 Budget Travel Grandmaster";
      if (s >= 3) return isSr ? "🎒 Pametni lokalni putnik" : "🎒 Savvy Local Explorer";
      return isSr ? "🕶️ Turista u potrazi za kafom" : "🕶️ Airport-Water Survivor";
    };

    quizNextBtn?.addEventListener("click", () => {
      if (qIdx + 1 < quizDeck.length) {
        qIdx++;
        renderQuestion();
      } else {
        quizActive?.classList.add("hidden");
        quizDone?.classList.remove("hidden");
        if (quizRank) quizRank.textContent = getRank(score);
        if (quizScoreLine) {
          const remaining = Math.max(0, allQuiz.length - seenIds.size);
          quizScoreLine.textContent = isSr
            ? `Pogodio si ${score} od ${quizDeck.length} realnih lokalnih cena. Ostalo je još ${remaining} novih pitanja bez ponavljanja.`
            : `You nailed ${score} out of ${quizDeck.length} real local prices. ${remaining} fresh unseen questions remain in the bank.`;
        }
      }
    });

    document.getElementById("wc-quiz-restart")?.addEventListener("click", () => {
      startQuiz();
    });

    quizCopyBtn?.addEventListener("click", async () => {
      const summary = isSr
        ? `WanderCheap (Putuj jeftino) Kviz cena: ${score}/${quizDeck.length} (${getRank(score)}) · https://wandercheap.com/sr`
        : `WanderCheap Local Price Quiz: ${score}/${quizDeck.length} (${getRank(score)}) · https://wandercheap.com`;
      try {
        await navigator.clipboard.writeText(summary);
        const orig = quizCopyBtn.textContent;
        quizCopyBtn.textContent = isSr ? "Kopirano!" : "Copied!";
        setTimeout(() => {
          quizCopyBtn.textContent = orig;
        }, 2000);
      } catch {
        window.prompt("Score:", summary);
      }
    });

    // Load full 100-question bank lazily when user opens the Quiz tab (zero impact on initial page load)
    let quizInitialized = false;

    // --- Mode 4: Guess What's in the Picture (5 Attempts + Distance + Associations) ---
    const MAX_PIC_ATTEMPTS = 5;
    const picImg = document.getElementById("wc-pic-img") as HTMLImageElement | null;
    const picCounter = document.getElementById("wc-pic-counter");
    const picStreakEl = document.getElementById("wc-pic-streak");
    const picCaption = document.getElementById("wc-pic-caption");
    const picGeoBadge = document.getElementById("wc-pic-geo-badge");
    const picReveal = document.getElementById("wc-pic-reveal");
    const picRevealTitle = document.getElementById("wc-pic-reveal-title");
    const picRevealFact = document.getElementById("wc-pic-reveal-fact");
    const picGuideLink = document.getElementById("wc-pic-guide-link");
    const picAttemptsLabel = document.getElementById("wc-pic-attempts-label");
    const picDots = document.getElementById("wc-pic-dots");
    const picForm = document.getElementById("wc-pic-form") as HTMLFormElement | null;
    const picInput = document.getElementById("wc-pic-input") as HTMLInputElement | null;
    const picSubmit = document.getElementById("wc-pic-submit") as HTMLButtonElement | null;
    const picHistory = document.getElementById("wc-pic-history");
    const picHintBtn = document.getElementById("wc-pic-hint-btn") as HTMLButtonElement | null;
    const picEndBtn = document.getElementById("wc-pic-end-btn");
    const picNextBtn = document.getElementById("wc-pic-next-btn");
    const picNextRevealBtn = document.getElementById("wc-pic-next-reveal");
    const picChips = box.querySelectorAll("[data-pic-chip]");

    const PIC_SESSION_KEY = `wc_pic_session_${lang}`;
    let picIdx = 0;
    let picAttempts = 0;
    let picScore = 0;
    let picStreak = 0;
    let picFinished = false;
    let picDotStates: string[] = [];

    try {
      const savedPic = JSON.parse(sessionStorage.getItem(PIC_SESSION_KEY) || "null");
      if (savedPic && typeof savedPic.score === "number" && typeof savedPic.streak === "number") {
        picScore = savedPic.score;
        picStreak = savedPic.streak;
      }
    } catch {}

    const savePicSession = () => {
      try {
        sessionStorage.setItem(PIC_SESSION_KEY, JSON.stringify({ score: picScore, streak: picStreak }));
      } catch {}
    };

    const updatePicScoreUI = () => {
      if (picStreakEl) {
        picStreakEl.textContent = isSr
          ? `${picScore} bod · 🔥${picStreak}`
          : `${picScore} pts · 🔥${picStreak}`;
      }
      if (picEndBtn) {
        picEndBtn.classList.toggle("hidden", picScore === 0 && picStreak === 0);
      }
    };

    const normText = (s: unknown) =>
      String(s || "")
        .toLowerCase()
        .replace(/đ/g, "dj")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const R = 6371;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
      return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    };

    const bearingLabel = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
      const x =
        Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
        Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
      const brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
      const dirs = isSr
        ? ["sever ↑", "severoistok ↗", "istok →", "jugoistok ↘", "jug ↓", "jugozapad ↙", "zapad ←", "severozapad ↖"]
        : ["north ↑", "northeast ↗", "east →", "southeast ↘", "south ↓", "southwest ↙", "west ←", "northwest ↖"];
      return dirs[Math.round(brng / 45) % 8];
    };

    const updatePicDots = () => {
      if (picAttemptsLabel) {
        picAttemptsLabel.textContent = isSr
          ? `Pokušaj ${picAttempts} / ${MAX_PIC_ATTEMPTS}`
          : `Attempt ${picAttempts} / ${MAX_PIC_ATTEMPTS}`;
      }
      if (!picDots) return;
      Array.from(picDots.children).forEach((dot, i) => {
        const st = picDotStates[i];
        if (st === "win") dot.className = "h-2.5 w-2.5 rounded-full bg-teal";
        else if (st === "warm") dot.className = "h-2.5 w-2.5 rounded-full bg-honey";
        else if (st === "miss") dot.className = "h-2.5 w-2.5 rounded-full bg-terra";
        else dot.className = "h-2.5 w-2.5 rounded-full bg-sand-300";
      });
    };

    const appendPicEntry = (guessLabel: string, badgeText: string, badgeTone: string, clueText: string, clueTag = "") => {
      if (!picHistory) return;
      const toneClass =
        badgeTone === "win"
          ? "border-teal/40 bg-teal-soft/60 text-teal-deep"
          : badgeTone === "warm"
            ? "border-honey/40 bg-terra-soft/75 text-terra-deep"
            : "border-sand-200 bg-paper text-ink";
      const pillClass =
        badgeTone === "win"
          ? "bg-teal text-white"
          : badgeTone === "warm"
            ? "bg-honey text-white"
            : "bg-terra/15 text-terra-deep";

      const row = document.createElement("div");
      row.className = `rounded-2xl border p-3 ${toneClass}`;

      const top = document.createElement("div");
      top.className = "flex flex-wrap items-center justify-between gap-2";

      const left = document.createElement("span");
      left.className = "font-mono text-xs font-bold";
      left.textContent = guessLabel;

      const right = document.createElement("span");
      right.className = `rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${pillClass}`;
      right.textContent = badgeText;

      top.appendChild(left);
      top.appendChild(right);
      row.appendChild(top);

      if (clueText) {
        const clue = document.createElement("p");
        clue.className = "mt-2 text-[13px] leading-relaxed font-medium text-ink";
        if (clueTag) {
          const tag = document.createElement("span");
          tag.className =
            "mr-2 inline-block rounded-md border border-teal/30 bg-teal-soft px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-teal-deep";
          tag.textContent = clueTag;
          clue.appendChild(tag);
        }
        clue.appendChild(document.createTextNode(clueText));
        row.appendChild(clue);
      }

      picHistory.prepend(row);
    };

    const finishPictureRound = (won: boolean) => {
      const item = pictureItems[picIdx];
      if (!item) return;
      picFinished = true;
      if (picInput) picInput.disabled = true;
      if (picSubmit) picSubmit.disabled = true;
      if (picHintBtn) picHintBtn.disabled = true;

      let earned = 0;
      if (won) {
        earned = Math.max(20, 120 - picAttempts * 20);
        picScore += earned;
        picStreak++;
      } else {
        picStreak = 0;
      }
      savePicSession();
      updatePicScoreUI();

      if (picCaption) picCaption.textContent = `${item.city} · ${item.country}`;
      if (picGeoBadge) {
        picGeoBadge.textContent = won
          ? isSr
            ? `✓ +${earned} poena!`
            : `✓ +${earned} pts!`
          : isSr
            ? "Otkriveno"
            : "Revealed";
      }
      if (picRevealTitle) picRevealTitle.textContent = `${item.title} (${item.city}, ${item.country})`;
      if (picRevealFact) picRevealFact.textContent = item.funFact;
      if (picGuideLink) {
        if (item.slug) {
          picGuideLink.setAttribute("href", `${guidePrefix}${item.slug}`);
          picGuideLink.classList.remove("hidden");
        } else {
          picGuideLink.classList.add("hidden");
        }
      }
      picReveal?.classList.remove("hidden");
    };

    const loadPictureRound = (idx: number, isInitial = false) => {
      const item = pictureItems[idx];
      if (!item) return;
      picIdx = idx;
      picAttempts = 0;
      picFinished = false;
      picDotStates = [];
      if (picImg && !isInitial) {
        const smSrc = item.image.replace(/\.webp$/, "-sm.webp");
        picImg.setAttribute("src", smSrc);
        picImg.setAttribute("srcset", `${smSrc} 520w, ${item.image} 960w`);
        picImg.setAttribute("data-full-src", item.image);
      }
      if (picCounter) {
        picCounter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(pictureItems.length).padStart(2, "0")}`;
      }
      if (picCaption) picCaption.textContent = isSr ? "Zagonetna lokacija" : "Mystery Location";
      if (picGeoBadge) picGeoBadge.textContent = isSr ? "5 pokušaja" : "5 attempts";
      if (picHistory) picHistory.innerHTML = "";
      if (picInput) {
        picInput.value = "";
        picInput.disabled = false;
      }
      if (picSubmit) picSubmit.disabled = false;
      if (picHintBtn) picHintBtn.disabled = false;
      picReveal?.classList.add("hidden");
      updatePicDots();
      updatePicScoreUI();

      // Pre-decode next image only after user starts playing (keeps initial mobile load lazy)
      if (!isInitial) {
        const nextItem = pictureItems[(idx + 1) % pictureItems.length];
        if (nextItem?.image) {
          const pre = new Image();
          pre.src = window.innerWidth <= 640
            ? nextItem.image.replace(/\.webp$/, "-sm.webp")
            : nextItem.image;
          if (pre.decode) pre.decode().catch(() => {});
        }
      }
    };

    const handlePictureGuess = (rawInput: unknown, isManualHint = false) => {
      if (picFinished) return;
      const item = pictureItems[picIdx];
      if (!item) return;

      const trimmed = String(rawInput || "").trim();
      if (!trimmed && !isManualHint) return;

      const clueIdx = Math.min(picAttempts, item.clues.length - 1);
      const clueTag = `💡 ${isSr ? "Asocijacija" : "Association"} #${picAttempts + 1}`;
      const nextClue = item.clues[clueIdx];
      picAttempts++;

      if (isManualHint) {
        picDotStates.push("warm");
        updatePicDots();
        appendPicEntry(
          isSr ? "Tražena asocijacija" : "Clue requested",
          isSr ? "Trag otkriven" : "Clue unlocked",
          "warm",
          nextClue,
          clueTag
        );
        if (picAttempts >= MAX_PIC_ATTEMPTS) finishPictureRound(false);
        return;
      }

      const norm = normText(trimmed);
      const cityNorm = normText(item.city);
      const titleNorm = normText(item.title);
      const countryNorm = normText(item.country);
      const continentNorm = normText(item.continent);

      const isExactWin =
        norm === cityNorm ||
        norm === titleNorm ||
        item.acceptedAnswers.some((a: string) => norm === normText(a) || (norm.length >= 4 && normText(a).includes(norm)));

      if (isExactWin) {
        const earned = Math.max(20, 120 - picAttempts * 20);
        picDotStates.push("win");
        updatePicDots();
        appendPicEntry(
          trimmed,
          isSr ? `🎯 Tačno! +${earned} poena` : `🎯 Spot on! +${earned} pts`,
          "win",
          `${item.title} — ${item.city}, ${item.country}`
        );
        finishPictureRound(true);
        return;
      }

      if (norm === countryNorm) {
        picDotStates.push("win");
        updatePicDots();
        appendPicEntry(
          trimmed,
          isSr ? "✓ Tačna država! (0 km)" : "✓ Right country! (0 km)",
          "win",
          nextClue,
          clueTag
        );
        if (picAttempts >= MAX_PIC_ATTEMPTS) finishPictureRound(false);
        return;
      }

      if (norm === continentNorm) {
        picDotStates.push("warm");
        updatePicDots();
        appendPicEntry(
          trimmed,
          isSr ? "✓ Tačan kontinent!" : "✓ Right continent!",
          "warm",
          nextClue,
          clueTag
        );
        if (picAttempts >= MAX_PIC_ATTEMPTS) finishPictureRound(false);
        return;
      }

      const geoMatch = geoPlaces.find((g: any) => g.names.some((n: string) => normText(n) === norm));
      if (geoMatch) {
        const km = haversineKm(geoMatch.lat, geoMatch.lon, item.lat, item.lon);
        const dir = bearingLabel(geoMatch.lat, geoMatch.lon, item.lat, item.lon);
        const isWarm = km < 1000;
        const tempEmoji = km < 350 ? "🔥" : km < 1000 ? "🌤️" : km < 2500 ? "🧭" : "❄️";
        picDotStates.push(isWarm ? "warm" : "miss");
        updatePicDots();
        appendPicEntry(
          trimmed,
          isSr
            ? `${tempEmoji} Nije · ~${km.toLocaleString("sr-RS")} km (${dir})`
            : `${tempEmoji} Not quite · ~${km.toLocaleString("en-US")} km (${dir})`,
          isWarm ? "warm" : "miss",
          nextClue,
          clueTag
        );
        if (picAttempts >= MAX_PIC_ATTEMPTS) finishPictureRound(false);
        return;
      }

      const isTagMatch = item.thematicTags.some((t: string) => normText(t) === norm || (norm.length >= 4 && normText(t).includes(norm)));
      if (isTagMatch) {
        picDotStates.push("warm");
        updatePicDots();
        appendPicEntry(
          trimmed,
          isSr ? "✓ Dobra asocijacija!" : "✓ Warm association!",
          "warm",
          nextClue,
          clueTag
        );
        if (picAttempts >= MAX_PIC_ATTEMPTS) finishPictureRound(false);
        return;
      }

      picDotStates.push("miss");
      updatePicDots();
      appendPicEntry(
        trimmed,
        isSr ? "✕ Nije to · probaj kontinent/državu" : "✕ Not that · try a continent/country",
        "miss",
        nextClue,
        clueTag
      );
      if (picAttempts >= MAX_PIC_ATTEMPTS) finishPictureRound(false);
    };

    picForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!picInput) return;
      const val = picInput.value;
      if (!val.trim()) return;
      picInput.value = "";
      handlePictureGuess(val, false);
    });

    picChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = chip.getAttribute("data-pic-chip");
        if (val) handlePictureGuess(val, false);
      });
    });

    picHintBtn?.addEventListener("click", () => handlePictureGuess("", true));
    const goNextPicture = () => {
      if (!picFinished && picAttempts > 0) {
        picStreak = 0;
        savePicSession();
      }
      loadPictureRound((picIdx + 1) % pictureItems.length);
    };
    picNextBtn?.addEventListener("click", goNextPicture);
    picNextRevealBtn?.addEventListener("click", goNextPicture);

    picEndBtn?.addEventListener("click", () => {
      const finalScore = picScore;
      const finalStreak = picStreak;
      picScore = 0;
      picStreak = 0;
      savePicSession();
      updatePicScoreUI();
      appendPicEntry(
        isSr ? "Igra završena" : "Game ended",
        isSr ? `Ukupno: ${finalScore} poena (niz: ${finalStreak})` : `Total: ${finalScore} pts (streak: ${finalStreak})`,
        "win",
        isSr
          ? "Poeni i niz su resetovani. Možeš odmah da započneš novu seriju!"
          : "Score and streak reset. Ready for a fresh run!"
      );
    });

    // --- Click-to-Zoom (~1.9x pure GPU FLIP transform, zero layout/blur stutter) ---
    const picZoomWrap = document.getElementById("wc-pic-zoom-wrap");
    let activeZoom: {
      backdrop: HTMLDivElement;
      clone: HTMLImageElement;
      onKey: (e: KeyboardEvent) => void;
      targetLeft: number;
      targetTop: number;
      targetW: number;
      targetH: number;
      closing: boolean;
    } | null = null;
    let zoomBusy = false;

    const closePicZoom = () => {
      if (!activeZoom || activeZoom.closing) return;
      activeZoom.closing = true;
      const { backdrop, clone, onKey, targetLeft, targetTop, targetW, targetH } = activeZoom;
      window.removeEventListener("keydown", onKey);

      const backRect = picImg?.getBoundingClientRect();
      backdrop.style.opacity = "0";

      let finished = false;
      const cleanup = () => {
        if (finished) return;
        finished = true;
        if (picImg) picImg.style.visibility = "";
        backdrop.remove();
        clone.remove();
        activeZoom = null;
      };

      if (backRect && targetW > 0 && targetH > 0) {
        const dx = backRect.left - targetLeft;
        const dy = backRect.top - targetTop;
        const sx = backRect.width / targetW;
        const sy = backRect.height / targetH;
        clone.style.boxShadow = "0 6px 20px -12px rgba(0,0,0,0.18)";
        clone.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        clone.addEventListener("transitionend", cleanup, { once: true });
        setTimeout(cleanup, 380);
      } else {
        cleanup();
      }
    };

    const openPicZoom = async () => {
      if (!picImg || activeZoom || zoomBusy) return;
      zoomBusy = true;

      try {
        const clone = document.createElement("img");
        clone.src = picImg.getAttribute("data-full-src") || picImg.currentSrc || picImg.src;
        clone.alt = picImg.alt || "";
        clone.decoding = "sync";
        clone.className = "wc-cursor-zoom-out";

        // Pre-decode full bitmap in memory BEFORE mounting or hiding thumbnail (zero frame drop)
        if (clone.decode) {
          await clone.decode().catch(() => {});
        }

        const rect = picImg.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const pad = 16;
        const maxW = Math.max(240, window.innerWidth - pad * 2);
        const maxH = Math.max(180, window.innerHeight - pad * 2);
        const scale = Math.min(1.9, maxW / rect.width, maxH / rect.height);
        const targetW = Math.round(rect.width * scale);
        const targetH = Math.round(rect.height * scale);

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const targetLeft = Math.round(
          Math.max(pad, Math.min(window.innerWidth - pad - targetW, cx - targetW / 2))
        );
        const targetTop = Math.round(
          Math.max(pad, Math.min(window.innerHeight - pad - targetH, cy - targetH / 2))
        );

        const dx = rect.left - targetLeft;
        const dy = rect.top - targetTop;
        const sx = rect.width / targetW;
        const sy = rect.height / targetH;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const backdrop = document.createElement("div");
        backdrop.className = "wc-cursor-zoom-out";
        backdrop.style.cssText =
          "position:fixed;inset:0;z-index:9998;background:rgba(18,28,25,0.52);opacity:0;will-change:opacity;transition:opacity 300ms cubic-bezier(0.2,0.9,0.25,1);";

        clone.style.cssText = `position:fixed;z-index:9999;object-fit:cover;left:${targetLeft}px;top:${targetTop}px;width:${targetW}px;height:${targetH}px;border-radius:1.25rem;transform-origin:0 0;will-change:transform;backface-visibility:hidden;transform:translate3d(${dx}px,${dy}px,0) scale(${sx},${sy});box-shadow:0 8px 24px -12px rgba(0,0,0,0.2);`;

        const onKey = (e: KeyboardEvent) => {
          if (e.key === "Escape") closePicZoom();
        };

        backdrop.addEventListener("click", closePicZoom);
        clone.addEventListener("click", closePicZoom);
        window.addEventListener("keydown", onKey);

        document.body.appendChild(backdrop);
        document.body.appendChild(clone);
        // Commit initial FLIP transform before enabling GPU transition
        void clone.offsetWidth;
        picImg.style.visibility = "hidden";

        activeZoom = {
          backdrop,
          clone,
          onKey,
          targetLeft,
          targetTop,
          targetW,
          targetH,
          closing: false,
        };

        if (reduceMotion) {
          backdrop.style.opacity = "1";
          clone.style.transform = "translate3d(0,0,0) scale(1,1)";
          clone.style.boxShadow = "0 32px 80px -16px rgba(0,0,0,0.55)";
        } else {
          requestAnimationFrame(() => {
            backdrop.style.opacity = "1";
            clone.style.transition =
              "transform 340ms cubic-bezier(0.2, 0.9, 0.25, 1), box-shadow 340ms ease";
            clone.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
            clone.style.boxShadow = "0 32px 80px -16px rgba(0,0,0,0.55)";
          });
        }
      } finally {
        zoomBusy = false;
      }
    };

    picZoomWrap?.addEventListener("click", () => {
      if (activeZoom) closePicZoom();
      else openPicZoom();
    });
    picZoomWrap?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (activeZoom) closePicZoom();
        else openPicZoom();
      }
    });

    if (pictureItems.length > 0) {
      loadPictureRound(0, true);
    }
  }
})();
