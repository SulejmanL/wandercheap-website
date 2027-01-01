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

    // Phones: after a result expands a panel, gently bring its primary button into view
    // (only if it landed below the fold; never scrolls on desktop or with reduced motion).
    const revealOnPhone = (el: Element | null) => {
      if (!el || window.innerWidth >= 640) return;
      requestAnimationFrame(() => {
        try {
          const r = el.getBoundingClientRect();
          const overflow = r.bottom - (window.innerHeight - 16);
          if (overflow <= 0 || r.height === 0) return;
          const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
          window.scrollBy({ top: Math.min(overflow, Math.max(0, r.top - 72)), behavior: reduced ? "auto" : "smooth" });
        } catch {}
      });
    };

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

    // --- Mode 1: Retro Carte Postale of the Day ---
    const STAMP_SKETCHES: Record<string, string> = {
      columns: '<path d="M6 33h36M11 33V15M20 33V15M28 33V15M37 33V15M8 15h32L24 7 8 15Z" />',
      cup: '<path d="M12 16h19v9a8 8 0 0 1-8 8h-3a8 8 0 0 1-8-8v-9Zm19 2h3a3.5 3.5 0 0 1 0 7h-3M17 11c0-2 2-3 2-5M24 11c0-2 2-3 2-5M10 35h23" />',
      ferry: '<path d="M5 31c4 2 8-2 12 0s8-2 12 0 8-2 14 0M9 26l4-7h22l4 7M16 19v-6h14v6M22 13V8h4v5M35 9c2-1.5 4-1 5 0 1-1 3-1.5 4 0" />',
      sled: '<path d="M6 33l36-9M13 26l3-10h16l2 7M11 29c2 2 5 2 8 1l18-4.5c2-.5 3-2 2.5-3.5M19 16v-4h10v4" />',
      amphora: '<path d="M19 8h10M21 8v4c-5 3-7 8-6 13 1 5 5 9 9 11 4-2 8-6 9-11 1-5-1-10-6-13V8M15 15c-3 0-4 3-2 5M33 15c3 0 4 3 2 5" />',
      cat: '<path d="M16 34h16M18 34c-1-6 0-12 3-15l-1-6 4 3h4l4-3-1 6c3 3 4 9 3 15M32 31c5 0 7-4 5-8M22 19h.5M26 19h.5" />',
      tiles: '<rect x="9" y="6" width="30" height="28" rx="2" /><path d="M24 6v28M9 20h30M24 12l6 8-6 8-6-8 6-8ZM14 11l3 3M34 11l-3 3M14 29l3-3M34 29l-3-3" />',
      fountain: '<path d="M8 34h32M13 34V19h22v15M10 19l14-10 14 10M24 9V5M19 34v-8a5 5 0 0 1 10 0v8" />',
      clocks: '<rect x="8" y="10" width="14" height="24" /><rect x="26" y="10" width="14" height="24" /><circle cx="15" cy="18" r="4.2" /><circle cx="33" cy="18" r="4.2" /><path d="M15 18v-2.5M15 18l2 1M33 18v2.2M33 18l-2-1.2M12 10l3-4 3 4M30 10l3-4 3 4" />',
      mountain: '<path d="M5 33l13-19 7 10 7-13 11 22H5Zm13-19l4 6 3-3M9 12h6M33 9h5" />',
      patio: '<path d="M10 34V19a14 14 0 0 1 28 0v15M6 34h36M24 16v7M20 23h8l-1.5 6h-5L20 23ZM14 13h2M32 13h2" />',
      lake: '<path d="M5 29c5 2 9-2 14 0s9-2 14 0 7-1 10 0M8 34c6 1.5 11-1.5 16 0s11-1.5 16 0M16 24l6-12 5 7 5-5 6 10M22 12V8M20.5 9.5h3" />',
      dome: '<path d="M7 34h34M11 34v-8h26v8M13 26a11 11 0 0 1 22 0M24 15v-3M18 10c0-2 1.5-3 1.5-4.5M30 10c0-2 1.5-3 1.5-4.5" />',
    };

    const flipCard = document.getElementById("wc-flip-card");
    const curioStamp = document.getElementById("wc-curio-stamp");
    const curioMeta = document.getElementById("wc-curio-meta");
    const curioCounter = document.getElementById("wc-curio-counter");
    const curioFrontNo = document.getElementById("wc-curio-front-no");
    const curioSketch = document.getElementById("wc-curio-sketch");
    const curioTeaser = document.getElementById("wc-curio-teaser");
    const curioBackEras = box.querySelectorAll("[data-curio-era]");
    const curioBackPlace = document.getElementById("wc-curio-back-place");
    const curioSealCity = document.getElementById("wc-curio-seal-city");
    const curioPhoto = document.getElementById("wc-curio-photo") as HTMLImageElement | null;
    const curioCaption = document.getElementById("wc-curio-caption");
    const curioAddrCity = document.getElementById("wc-curio-addr-city");
    const curioPrices = box.querySelectorAll("[data-curio-price]");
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
      const numLabel = `${String(idx + 1).padStart(2, "0")}/${String(curios.length).padStart(2, "0")}`;
      if (flipCard) flipCard.classList.toggle("is-flipped", Boolean(flipped));
      if (curioStamp) {
        curioStamp.textContent =
          idx === todayIdx
            ? isSr
              ? "Razglednica dana"
              : "Today's Postcard"
            : isSr
              ? "Iz arhive priča"
              : "Archive Dispatch";
      }
      if (curioMeta) curioMeta.textContent = `${c.city} · ${c.country} · ${c.era}`;
      if (curioCounter) curioCounter.textContent = numLabel;
      if (curioFrontNo) curioFrontNo.textContent = numLabel;
      if (curioSketch) {
        curioSketch.innerHTML = STAMP_SKETCHES[c.stampKind] || STAMP_SKETCHES.columns;
      }
      if (curioTeaser) curioTeaser.textContent = c.teaser;
      curioBackEras.forEach((el) => {
        el.textContent = c.era;
      });
      if (curioBackPlace) curioBackPlace.textContent = `${c.city} · ${c.country}`;
      if (curioSealCity) curioSealCity.textContent = c.city;
      if (curioPhoto && c.image) {
        curioPhoto.loading = "eager";
        curioPhoto.src = c.image;
        curioPhoto.alt = c.caption || `${c.city}, ${c.country}`;
        if (curioPhoto.decode) curioPhoto.decode().catch(() => {});
      }
      // Pre-warm next curio photo in browser cache so Next -> Flip never stalls mid-rotation
      const nextC = curios[(idx + 1) % curios.length];
      if (nextC?.image) {
        const pre = new Image();
        pre.src = nextC.image;
      }
      if (curioCaption) curioCaption.textContent = c.caption || `${c.city} · ${c.country}`;
      if (curioAddrCity) curioAddrCity.textContent = `${c.city}, ${c.country}`;
      curioPrices.forEach((el) => {
        el.textContent = c.priceFact;
      });
      if (curioBackstory) curioBackstory.textContent = c.backstory;
      if (curioLink) {
        if (c.slug) {
          curioLink.setAttribute("href", `${guidePrefix}${c.slug}`);
          curioLink.textContent = isSr ? "Vodič →" : "Guide →";
        } else {
          curioLink.setAttribute("href", `${calcHref}?dest=${encodeURIComponent(c.destId)}&days=5`);
          curioLink.textContent = isSr ? "Kalkulator →" : "Calculator →";
        }
      }
    };

    const nextCurio = () => {
      curioIdx = (curioIdx + 1) % curios.length;
      renderCurio(curioIdx, false);
    };

    box.querySelectorAll("[data-curio-surface]").forEach((surface) => {
      surface.addEventListener("click", (e) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest("[data-no-flip], a")) return;
        const side = surface.getAttribute("data-curio-surface");
        if (side === "front") {
          flipCard?.classList.add("is-flipped");
          playPostcardFlip(true);
        } else {
          flipCard?.classList.remove("is-flipped");
          playPostcardFlip(false);
        }
      });
    });

    document.getElementById("wc-curio-next-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      playPostcardSlide();
      nextCurio();
    });
    document.getElementById("wc-curio-next-back-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      playPostcardSlide();
      flipCard?.classList.remove("is-flipped");
      setTimeout(nextCurio, 270);
    });

    renderCurio(todayIdx, false);

    // --- Mode 2: Expedition Roulette Compass Game ---
    const COMP_DAYS = 5;
    let compBudget = 400;
    let compVibe = "all";
    let lastCompId = "";
    let spinning = false;
    let currentNeedleDeg = 30;
    let rimCities: any[] = [];

    const MUTE_KEY = "wc_comp_mute";
    let soundMuted = false;
    try {
      soundMuted = localStorage.getItem(MUTE_KEY) === "1";
    } catch {}

    // --- Sound engine (Web Audio) ---
    // Mobile rules learned the hard way:
    // 1. iOS/WebKit only unlocks output if a buffer is STARTED synchronously inside the user gesture
    //    (touchend / click / keydown). Doing it after `await resume()` is too late.
    // 2. resume() can hang forever on iOS after an "interrupted" state (calls, lock screen, tab switch).
    //    If it has not finished within RESUME_STUCK_MS, rebuild the context inside the next gesture.
    // 3. The output device needs a few ms to wake up; sounds scheduled exactly at currentTime right after
    //    resume lose their attack (or vanish entirely for 30 ms ticks). Schedule with a small lead.
    const AudioCtor: typeof AudioContext | undefined =
      typeof window !== "undefined" ? window.AudioContext || (window as any).webkitAudioContext : undefined;
    const RESUME_STUCK_MS = 700;
    const MAX_SOUND_WAIT_MS = 1200;
    const LEAD_RUNNING = 0.012;
    const LEAD_WAKE = 0.06;

    let audioCtx: AudioContext | null = null;
    let masterGain: GainNode | null = null;
    let resumePending: Promise<void> | null = null;
    // 0 = idle, >0 = resume() started at this performance.now(), -1 = last resume() rejected
    let resumeStartedAt = 0;

    const ctxState = (ctx: AudioContext | null) => (ctx ? (ctx.state as string) : "closed");

    const getAudioOut = (ctx: AudioContext): GainNode => {
      if (!masterGain || masterGain.context !== ctx) {
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(soundMuted ? 0 : 1, ctx.currentTime);
        masterGain.connect(ctx.destination);
      }
      return masterGain;
    };

    // Must run synchronously inside a user gesture to unlock iOS/WebKit output
    const playSilentUnlock = (ctx: AudioContext) => {
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {}
    };

    const createFreshContext = (): AudioContext | null => {
      if (!AudioCtor) return null;
      const old = audioCtx;
      audioCtx = null;
      masterGain = null;
      resumePending = null;
      resumeStartedAt = 0;
      if (old && ctxState(old) !== "closed") {
        try {
          old.close().catch(() => {});
        } catch {}
      }
      try {
        audioCtx = new AudioCtor({ latencyHint: "interactive" });
      } catch {
        try {
          audioCtx = new AudioCtor();
        } catch {
          audioCtx = null;
          return null;
        }
      }
      getAudioOut(audioCtx);
      return audioCtx;
    };

    // Call synchronously from every user gesture. Creates, unlocks and resumes the context.
    const primeAudio = (): AudioContext | null => {
      if (soundMuted || !AudioCtor) return null;
      try {
        let ctx = audioCtx;
        const state = ctxState(ctx);
        const stuck =
          state !== "running" &&
          (resumeStartedAt === -1 ||
            (resumeStartedAt > 0 && performance.now() - resumeStartedAt > RESUME_STUCK_MS));
        if (!ctx || state === "closed" || stuck) ctx = createFreshContext();
        if (!ctx) return null;
        if (ctxState(ctx) !== "running") {
          playSilentUnlock(ctx);
          if (!resumePending) {
            const c = ctx;
            resumeStartedAt = performance.now();
            resumePending = c.resume().then(
              () => {
                if (audioCtx !== c) return;
                resumePending = null;
                resumeStartedAt = ctxState(c) === "running" ? 0 : -1;
              },
              () => {
                if (audioCtx !== c) return;
                resumePending = null;
                resumeStartedAt = -1;
              }
            );
          }
        }
        return ctx;
      } catch {
        return null;
      }
    };

    // fn receives t0 (when to start, already including wake-up lead) and lateSec
    // (how long the user waited for the context to wake, so timed sequences can skip ahead).
    const withAudio = (fn: (ctx: AudioContext, out: GainNode, t0: number, lateSec: number) => void) => {
      if (soundMuted) return;
      const ctx = primeAudio();
      if (!ctx) return;
      try {
        if (ctxState(ctx) === "running") {
          fn(ctx, getAudioOut(ctx), ctx.currentTime + LEAD_RUNNING, 0);
          return;
        }
        const askedAt = performance.now();
        let done = false;
        const run = () => {
          if (done) return;
          if (soundMuted || audioCtx !== ctx || ctxState(ctx) !== "running") return;
          done = true;
          ctx.removeEventListener("statechange", run);
          const late = performance.now() - askedAt;
          if (late > MAX_SOUND_WAIT_MS) return;
          try {
            fn(ctx, getAudioOut(ctx), ctx.currentTime + LEAD_WAKE, late / 1000);
          } catch {}
        };
        // Some WebKit builds flip state before/after the promise settles: listen to both
        ctx.addEventListener("statechange", run);
        (resumePending || Promise.resolve()).then(run, () => {});
        setTimeout(() => ctx.removeEventListener("statechange", run), MAX_SOUND_WAIT_MS + 50);
      } catch {}
    };

    const onGestureUnlock = () => {
      primeAudio();
    };
    box.addEventListener("touchend", onGestureUnlock, { passive: true });
    box.addEventListener("click", onGestureUnlock, { passive: true });
    box.addEventListener("keydown", onGestureUnlock, { passive: true });

    // Suspend while hidden (battery + avoids the iOS "interrupted" trap); next tap resumes it
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "hidden" || !audioCtx) return;
      if (ctxState(audioCtx) === "running") {
        try {
          audioCtx.suspend().catch(() => {});
        } catch {}
      }
      resumePending = null;
      resumeStartedAt = 0;
    });
    // Back/forward cache restores a frozen context that often never produces sound again
    window.addEventListener("pageshow", (e: PageTransitionEvent) => {
      if (!e.persisted || !audioCtx) return;
      try {
        audioCtx.close().catch(() => {});
      } catch {}
      audioCtx = null;
      masterGain = null;
      resumePending = null;
      resumeStartedAt = 0;
    });

    const scheduleBrassTickAt = (ctx: AudioContext, out: AudioNode, when: number, speedRatio: number) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const ratio = Math.min(1, Math.max(0, speedRatio));
        const baseFreq = 380 + ratio * 240;
        osc.frequency.setValueAtTime(baseFreq, when);
        osc.frequency.exponentialRampToValueAtTime(145, when + 0.028);
        const vol = 0.055 + ratio * 0.045;
        gain.gain.setValueAtTime(vol, when);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.03);
        osc.connect(gain);
        gain.connect(out);
        osc.start(when);
        osc.stop(when + 0.032);
      } catch {}
    };

    const scheduleLockChimeAt = (ctx: AudioContext, out: AudioNode, when: number) => {
      try {
        [587.33, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const start = when + idx * 0.06;
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.095, start);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
          osc.connect(gain);
          gain.connect(out);
          osc.start(start);
          osc.stop(start + 0.2);
        });
      } catch {}
    };

    // Immediate single brass tick (used when testing sound toggle button)
    const playBrassTick = (speedRatio: number) => {
      withAudio((ctx, out, t0) => {
        scheduleBrassTickAt(ctx, out, t0, speedRatio);
      });
    };

    // Pre-schedule entire Compass spin tick sequence + landing chime on hardware clock inside the click gesture
    // (100% immune to iOS Safari requestAnimationFrame gesture blocks & scroll interruptions)
    const scheduleCompassSpinAudio = (
      startDeg: number,
      totalDelta: number,
      endDeg: number,
      durationMs: number
    ) => {
      withAudio((ctx, out, t0, lateSec) => {
        // If the context needed time to wake up, skip the ticks the needle has already passed
        const baseNow = t0 - lateSec;
        if (lateSec < 0.05) scheduleBrassTickAt(ctx, out, t0, 0.92);

        let prevSlot = Math.floor((((startDeg % 360) + 360 + 15) % 360) / 30) % 12;
        let lastScheduledSec = 0;
        const steps = 180;
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          let deg: number;
          if (t < 0.82) {
            const p = t / 0.82;
            deg = startDeg + (totalDelta + 11) * (1 - Math.pow(1 - p, 3.3));
          } else {
            const w = (t - 0.82) / 0.18;
            deg = endDeg + 11 * Math.cos(w * Math.PI * 2.2) * Math.pow(1 - w, 1.85);
          }
          const norm = ((deg % 360) + 360) % 360;
          const slot = Math.floor(((norm + 15) % 360) / 30) % 12;
          if (slot !== prevSlot) {
            prevSlot = slot;
            const sec = (t * durationMs) / 1000;
            if (sec - lastScheduledSec >= 0.026) {
              lastScheduledSec = sec;
              if (baseNow + sec >= t0) scheduleBrassTickAt(ctx, out, baseNow + sec, 1 - t);
            }
          }
        }
        scheduleLockChimeAt(ctx, out, Math.max(t0, baseNow + durationMs / 1000));
      });
    };

    // Realistic physical metal coin double-clink (Bessel disc modes + micro contact transient + natural shimmer)
    const playCoinChime = () => {
      withAudio((ctx, out, t0) => {
        try {
          const t = t0;

          const triggerMetalClick = (when: number, centerHz: number, amp: number) => {
            const len = Math.max(32, Math.floor(ctx.sampleRate * 0.009));
            const buf = ctx.createBuffer(1, len, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) {
              const env = Math.exp(-i / (len * 0.22));
              data[i] = (Math.random() * 2 - 1) * env;
            }
            const src = ctx.createBufferSource();
            src.buffer = buf;
            const bp = ctx.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(centerHz, when);
            bp.Q.setValueAtTime(4.2, when);
            const g = ctx.createGain();
            g.gain.setValueAtTime(amp, when);
            src.connect(bp);
            bp.connect(g);
            g.connect(out);
            src.start(when);
          };

          const triggerCoinModes = (
            when: number,
            partials: Array<{ f: number; a: number; d: number }>
          ) => {
            partials.forEach((p) => {
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = "sine";
              osc.frequency.setValueAtTime(p.f, when);
              g.gain.setValueAtTime(0.0001, when);
              g.gain.linearRampToValueAtTime(p.a, when + 0.0018);
              g.gain.exponentialRampToValueAtTime(0.0001, when + p.d);
              osc.connect(g);
              g.connect(out);
              osc.start(when);
              osc.stop(when + p.d + 0.01);
            });
          };

          triggerMetalClick(t, 4500, 0.12);
          triggerCoinModes(t, [
            { f: 2380, a: 0.06, d: 0.075 },
            { f: 3710, a: 0.048, d: 0.06 },
            { f: 5320, a: 0.03, d: 0.045 },
            { f: 6890, a: 0.016, d: 0.032 },
          ]);

          const t2 = t + 0.056;
          triggerMetalClick(t2, 5100, 0.085);
          triggerCoinModes(t2, [
            { f: 2540, a: 0.082, d: 0.32 },
            { f: 2546.5, a: 0.044, d: 0.3 },
            { f: 3960, a: 0.062, d: 0.22 },
            { f: 5640, a: 0.036, d: 0.14 },
            { f: 7260, a: 0.018, d: 0.085 },
            { f: 1270, a: 0.032, d: 0.18 },
          ]);
        } catch {}
      });
    };

    // Warm, natural acoustic rosewood marimba two-note interval (G4 -> E4, zero synthetic pitch glide)
    const playSoftMiss = () => {
      withAudio((ctx, out, t0) => {
        try {
          const t = t0;
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(1150, t);
          lp.Q.setValueAtTime(0.75, t);
          lp.connect(out);

          const notes = [
            { freq: 392.0, delay: 0, dur: 0.2, vol: 0.105 },
            { freq: 329.63, delay: 0.095, dur: 0.26, vol: 0.11 },
          ];

          notes.forEach((n) => {
            const start = t + n.delay;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(n.freq, start);
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(n.vol, start + 0.007);
            g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
            osc.connect(g);
            g.connect(lp);
            osc.start(start);
            osc.stop(start + n.dur + 0.015);

            const mallet = ctx.createOscillator();
            const gm = ctx.createGain();
            mallet.type = "sine";
            mallet.frequency.setValueAtTime(n.freq * 4, start);
            gm.gain.setValueAtTime(0.0001, start);
            gm.gain.linearRampToValueAtTime(n.vol * 0.24, start + 0.003);
            gm.gain.exponentialRampToValueAtTime(0.0001, start + 0.038);
            mallet.connect(gm);
            gm.connect(lp);
            mallet.start(start);
            mallet.stop(start + 0.045);
          });
        } catch {}
      });
    };

    // Vintage heavy-cardstock 3D flip whoosh + wooden desk settle + subtle postmark bell on reveal
    const playPostcardFlip = (toBack: boolean) => {
      withAudio((ctx, out, t0) => {
        try {
          const dur = 0.135;
          const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            const p = i / len;
            const env = Math.sin(Math.PI * p) * Math.pow(1 - p, 0.35);
            data[i] = (Math.random() * 2 - 1) * env;
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;

          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.Q.setValueAtTime(1.65, t0);
          if (toBack) {
            bp.frequency.setValueAtTime(620, t0);
            bp.frequency.exponentialRampToValueAtTime(1650, t0 + dur * 0.52);
            bp.frequency.exponentialRampToValueAtTime(680, t0 + dur);
          } else {
            bp.frequency.setValueAtTime(1480, t0);
            bp.frequency.exponentialRampToValueAtTime(560, t0 + dur);
          }

          const gNoise = ctx.createGain();
          gNoise.gain.setValueAtTime(0.115, t0);
          src.connect(bp);
          bp.connect(gNoise);
          gNoise.connect(out);
          src.start(t0);

          // Gentle cardstock landing thud on wooden table
          const thudT = t0 + 0.082;
          const thud = ctx.createOscillator();
          const gThud = ctx.createGain();
          thud.type = "sine";
          thud.frequency.setValueAtTime(158, thudT);
          thud.frequency.exponentialRampToValueAtTime(72, thudT + 0.048);
          gThud.gain.setValueAtTime(0.068, thudT);
          gThud.gain.exponentialRampToValueAtTime(0.0001, thudT + 0.05);
          thud.connect(gThud);
          gThud.connect(out);
          thud.start(thudT);
          thud.stop(thudT + 0.055);

          // Soft archival postmark bell harmonic when flipping to uncover the story
          if (toBack) {
            const chimeT = t0 + 0.092;
            [
              { f: 783.99, a: 0.052, d: 0.17 },
              { f: 1567.98, a: 0.022, d: 0.12 },
            ].forEach((p) => {
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = "sine";
              osc.frequency.setValueAtTime(p.f, chimeT);
              g.gain.setValueAtTime(0.0001, chimeT);
              g.gain.linearRampToValueAtTime(p.a, chimeT + 0.004);
              g.gain.exponentialRampToValueAtTime(0.0001, chimeT + p.d);
              osc.connect(g);
              g.connect(out);
              osc.start(chimeT);
              osc.stop(chimeT + p.d + 0.015);
            });
          }
        } catch {}
      });
    };

    // Crisp card-shuffle paper slide across a desk (Next postcard / Skip photo)
    const playPostcardSlide = () => {
      withAudio((ctx, out, t0) => {
        try {
          const dur = 0.082;
          const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            const p = i / len;
            data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * p);
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.Q.setValueAtTime(2.05, t0);
          bp.frequency.setValueAtTime(940, t0);
          bp.frequency.exponentialRampToValueAtTime(2150, t0 + dur);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.095, t0);
          src.connect(bp);
          bp.connect(g);
          g.connect(out);
          src.start(t0);

          const snap = ctx.createOscillator();
          const gs = ctx.createGain();
          snap.type = "triangle";
          snap.frequency.setValueAtTime(460, t0);
          snap.frequency.exponentialRampToValueAtTime(210, t0 + 0.024);
          gs.gain.setValueAtTime(0.045, t0);
          gs.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.026);
          snap.connect(gs);
          gs.connect(out);
          snap.start(t0);
          snap.stop(t0 + 0.03);
        } catch {}
      });
    };

    // Guess the Picture: joyful 4-note acoustic vibraphone/marimba discovery arpeggio on exact win
    const playPicWin = () => {
      withAudio((ctx, out, t0) => {
        try {
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(2800, t0);
          lp.Q.setValueAtTime(0.7, t0);
          lp.connect(out);

          const notes = [
            { f: 523.25, delay: 0, dur: 0.24, vol: 0.088 },
            { f: 659.25, delay: 0.052, dur: 0.26, vol: 0.094 },
            { f: 783.99, delay: 0.104, dur: 0.28, vol: 0.1 },
            { f: 1046.5, delay: 0.158, dur: 0.42, vol: 0.112 },
          ];
          notes.forEach((n) => {
            const start = t0 + n.delay;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(n.f, start);
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(n.vol, start + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
            osc.connect(g);
            g.connect(lp);
            osc.start(start);
            osc.stop(start + n.dur + 0.015);

            const overtone = ctx.createOscillator();
            const go = ctx.createGain();
            overtone.type = "sine";
            overtone.frequency.setValueAtTime(n.f * 2.756, start);
            go.gain.setValueAtTime(0.0001, start);
            go.gain.linearRampToValueAtTime(n.vol * 0.22, start + 0.003);
            go.gain.exponentialRampToValueAtTime(0.0001, start + n.dur * 0.45);
            overtone.connect(go);
            go.connect(lp);
            overtone.start(start);
            overtone.stop(start + n.dur * 0.48);
          });
        } catch {}
      });
    };

    // Guess the Picture: rising rosewood marimba ping for warm guesses, right country/continent, or clue unlock
    const playPicWarm = (veryClose = false) => {
      withAudio((ctx, out, t0) => {
        try {
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(1950, t0);
          lp.Q.setValueAtTime(0.75, t0);
          lp.connect(out);

          const pair = veryClose
            ? [
                { f: 659.25, delay: 0, dur: 0.17, vol: 0.088 },
                { f: 880.0, delay: 0.058, dur: 0.24, vol: 0.098 },
              ]
            : [
                { f: 587.33, delay: 0, dur: 0.16, vol: 0.082 },
                { f: 739.99, delay: 0.058, dur: 0.22, vol: 0.092 },
              ];

          pair.forEach((n) => {
            const start = t0 + n.delay;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(n.f, start);
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(n.vol, start + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
            osc.connect(g);
            g.connect(lp);
            osc.start(start);
            osc.stop(start + n.dur + 0.015);
          });
        } catch {}
      });
    };

    // Guess the Picture: short muted wooden double-tap for cold attempts 1..4
    const playPicMiss = () => {
      withAudio((ctx, out, t0) => {
        try {
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(980, t0);
          lp.Q.setValueAtTime(0.8, t0);
          lp.connect(out);

          [
            { f: 329.63, delay: 0, dur: 0.13, vol: 0.088 },
            { f: 261.63, delay: 0.068, dur: 0.16, vol: 0.092 },
          ].forEach((n) => {
            const start = t0 + n.delay;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(n.f, start);
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(n.vol, start + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
            osc.connect(g);
            g.connect(lp);
            osc.start(start);
            osc.stop(start + n.dur + 0.015);
          });
        } catch {}
      });
    };

    const compBudgetBtns = box.querySelectorAll("[data-comp-budget]");
    const compVibeBtns = box.querySelectorAll("[data-comp-vibe]");
    const soundBtns = Array.from(box.querySelectorAll("[data-pb-sound]"));
    const compWheelBtn = document.getElementById("wc-comp-wheel-btn");
    const compNeedleEl = document.getElementById("wc-comp-needle");
    const compRingEl = document.getElementById("wc-comp-ring");
    const compPingEl = document.getElementById("wc-comp-ping");
    const compBearingEl = document.getElementById("wc-comp-bearing");
    const compCardEl = document.getElementById("wc-comp-card");
    const compStatusEl = document.getElementById("wc-comp-status");
    const compPhotoEl = document.getElementById("wc-comp-photo") as HTMLImageElement | null;
    const compCityEl = document.getElementById("wc-comp-city");
    const compCodePillEl = document.getElementById("wc-comp-code-pill");
    const compCountryEl = document.getElementById("wc-comp-country");
    const compCostEl = document.getElementById("wc-comp-cost");
    const compFactEl = document.getElementById("wc-comp-fact");
    const compCalcLink = document.getElementById("wc-comp-calc-link");
    const compGuideLink = document.getElementById("wc-comp-guide-link");
    const rimSlotEls = Array.from(box.querySelectorAll("[data-rim-slot]")) as HTMLElement[];

    const syncSoundIcon = () => {
      soundBtns.forEach((btn) => {
        btn.querySelector('[data-sound-icon="on"]')?.classList.toggle("hidden", soundMuted);
        btn.querySelector('[data-sound-icon="off"]')?.classList.toggle("hidden", !soundMuted);
        btn.setAttribute("aria-pressed", String(!soundMuted));
      });
    };
    syncSoundIcon();

    soundBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        soundMuted = !soundMuted;
        try {
          localStorage.setItem(MUTE_KEY, soundMuted ? "1" : "0");
        } catch {}
        if (audioCtx && masterGain) {
          try {
            masterGain.gain.setValueAtTime(soundMuted ? 0 : 1, audioCtx.currentTime);
          } catch {}
        }
        syncSoundIcon();
        if (!soundMuted) {
          if (btn.id === "wc-quiz-sound") playCoinChime();
          else if (btn.hasAttribute("data-curio-sound")) playPostcardFlip(true);
          else if (btn.id === "wc-pic-sound") playPicWarm(true);
          else playBrassTick(0.8);
        }
      });
    });

    const getMatchingCities = () => {
      const byVibe = compVibe === "all" ? compassData : compassData.filter((c) => c.vibe === compVibe);
      const within = byVibe.filter((c) => c.cozyDailyEur * COMP_DAYS + c.flightEur <= compBudget + 40);
      if (within.length > 0) return within;
      return [...byVibe]
        .sort((a, b) => a.cozyDailyEur * COMP_DAYS + a.flightEur - (b.cozyDailyEur * COMP_DAYS + b.flightEur))
        .slice(0, 4);
    };

    const rebuildRim = (pool: any[]) => {
      const poolIds = new Set(pool.map((c) => c.destId));
      const rest = compassData.filter((c) => !poolIds.has(c.destId));
      rimCities = [...pool, ...rest].slice(0, 12);
      rimSlotEls.forEach((el, i) => {
        const city = rimCities[i];
        if (!city) return;
        el.textContent = city.code || city.name.slice(0, 3).toUpperCase();
        if (poolIds.has(city.destId)) {
          el.removeAttribute("data-rim-dim");
        } else {
          el.setAttribute("data-rim-dim", "true");
        }
        el.removeAttribute("data-rim-active");
        el.removeAttribute("data-rim-winner");
      });
    };

    const highlightRimSlot = (slotIdx: number, isWinner: boolean) => {
      rimSlotEls.forEach((el, idx) => {
        if (idx === slotIdx) {
          if (isWinner) {
            el.removeAttribute("data-rim-active");
            el.setAttribute("data-rim-winner", "true");
          } else {
            el.removeAttribute("data-rim-winner");
            el.setAttribute("data-rim-active", "true");
          }
        } else {
          el.removeAttribute("data-rim-active");
          el.removeAttribute("data-rim-winner");
        }
      });
    };

    const renderCompassCity = (city: any, previewOnly = false) => {
      if (!city) return;
      const total = city.cozyDailyEur * COMP_DAYS + city.flightEur;
      if (compCityEl) compCityEl.textContent = city.name;
      if (compCodePillEl) compCodePillEl.textContent = city.code || "";
      if (compCountryEl) {
        compCountryEl.textContent = `${city.country} · ${fmtEur(city.cozyDailyEur)}${isSr ? "/dan" : "/day"} + ${isSr ? "let ~" : "flight ~"}${fmtEur(city.flightEur)}`;
      }
      if (compCostEl) {
        compCostEl.textContent = `${COMP_DAYS}d ≈ ${fmtEur(total)}`;
      }
      if (!previewOnly) {
        if (compBearingEl) compBearingEl.textContent = city.bearing || "126° SE";
        if (compPhotoEl && city.image) {
          compPhotoEl.src = city.image;
          compPhotoEl.alt = city.name;
        }
        if (compFactEl) compFactEl.textContent = city.fact;
        if (compCalcLink) {
          compCalcLink.setAttribute("href", `${calcHref}?dest=${encodeURIComponent(city.destId)}&days=${COMP_DAYS}`);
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
      }
    };

    const setNeedleTransform = (deg: number) => {
      if (compNeedleEl) {
        compNeedleEl.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      }
      if (compRingEl) {
        compRingEl.style.transform = `rotate(${(-deg * 0.28).toFixed(2)}deg)`;
      }
    };

    const spinCompass = (animate: boolean) => {
      if (spinning) return;
      const pool = getMatchingCities();
      if (!pool.length) return;
      rebuildRim(pool);

      const candidates = pool.filter((c) => rimCities.some((r) => r.destId === c.destId));
      const usable = candidates.length ? candidates : [rimCities[0]];
      const nonRepeat = usable.length > 1 ? usable.filter((c) => c.destId !== lastCompId) : usable;
      const chosen = nonRepeat[Math.floor(Math.random() * nonRepeat.length)];
      lastCompId = chosen.destId;

      const targetSlot = Math.max(0, rimCities.findIndex((r) => r.destId === chosen.destId));
      const targetSlotDeg = targetSlot * 30;

      const reducedMotion =
        typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (!animate || reducedMotion) {
        currentNeedleDeg = targetSlotDeg;
        setNeedleTransform(currentNeedleDeg);
        highlightRimSlot(targetSlot, true);
        renderCompassCity(chosen, false);
        return;
      }

      spinning = true;

      if (compStatusEl) {
        compStatusEl.textContent = isSr ? "✦ Igla traži azimut..." : "✦ Locking onto bearing...";
      }
      if (compFactEl) {
        compFactEl.textContent = isSr
          ? "Preračunavam letove, mirne kvartove i dnevni budžet..."
          : "Scanning low-cost routes, quiet quarters, and daily costs...";
      }

      const startDeg = currentNeedleDeg;
      const baseMod = ((startDeg % 360) + 360) % 360;
      const extraSpins = (3 + Math.floor(Math.random() * 2)) * 360; // 1080° or 1440°
      const forwardDelta = ((targetSlotDeg - baseMod + 360) % 360) || 360;
      const totalDelta = extraSpins + forwardDelta;
      const endDeg = startDeg + totalDelta;
      const durationMs = 1780;
      const startTime = performance.now();
      let lastTickSlot = Math.floor((((startDeg % 360) + 360 + 15) % 360) / 30) % 12;

      // Schedule all ticks + lock chime synchronously inside user click gesture (reliable on iOS Safari)
      scheduleCompassSpinAudio(startDeg, totalDelta, endDeg, durationMs);

      const step = (nowTs: number) => {
        const elapsed = nowTs - startTime;
        const t = Math.min(1, elapsed / durationMs);

        // Two-stage magnetic needle curve: smooth wheel deceleration + realistic magnetic overshoot wobble
        let deg: number;
        if (t < 0.82) {
          const p = t / 0.82;
          const easeOut = 1 - Math.pow(1 - p, 3.3);
          deg = startDeg + (totalDelta + 11) * easeOut;
        } else {
          const w = (t - 0.82) / 0.18;
          const damped = 11 * Math.cos(w * Math.PI * 2.2) * Math.pow(1 - w, 1.85);
          deg = endDeg + damped;
        }

        currentNeedleDeg = deg;
        setNeedleTransform(deg);

        const normDeg = (((deg % 360) + 360) % 360);
        if (compBearingEl) {
          compBearingEl.textContent = `${String(Math.round(normDeg)).padStart(3, "0")}°`;
        }

        const activeSlot = Math.floor(((normDeg + 15) % 360) / 30) % 12;
        if (activeSlot !== lastTickSlot) {
          lastTickSlot = activeSlot;
          highlightRimSlot(activeSlot, false);
          const slotCity = rimCities[activeSlot];
          if (slotCity && t < 0.84) {
            renderCompassCity(slotCity, true);
          }
        }

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          currentNeedleDeg = endDeg;
          setNeedleTransform(endDeg);
          highlightRimSlot(targetSlot, true);
          renderCompassCity(chosen, false);
          if (compStatusEl) {
            compStatusEl.textContent = isSr ? "✦ Izvučena ruta" : "✦ Drawn Route";
          }
          if (compPingEl) {
            compPingEl.classList.remove("wc-ping-active");
            void compPingEl.offsetWidth;
            compPingEl.classList.add("wc-ping-active");
          }
          if (compCardEl) {
            compCardEl.classList.remove("wc-ticket-pop");
            void compCardEl.offsetWidth;
            compCardEl.classList.add("wc-ticket-pop");
          }
          try {
            navigator.vibrate?.(14);
          } catch {}
          spinning = false;
          revealOnPhone(compCalcLink);
        }
      };

      requestAnimationFrame(step);
    };

    const markFilterReady = () => {
      const pool = getMatchingCities();
      if (pool.length) rebuildRim(pool);
      if (compStatusEl) {
        compStatusEl.textContent = isSr
          ? "✦ Tapni ZAVRTI"
          : "✦ Tap SPIN";
      }
    };

    compBudgetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (spinning) return;
        compBudget = Number(btn.getAttribute("data-comp-budget") || "400");
        compBudgetBtns.forEach((b) => {
          b.className =
            b === btn
              ? "cursor-pointer rounded-full bg-terra px-2 py-1.5 sm:px-2.5 sm:py-1 font-mono text-[10.5px] sm:text-[11px] font-bold text-white shadow-2xs transition"
              : "cursor-pointer rounded-full px-2 py-1.5 sm:px-2.5 sm:py-1 font-mono text-[10.5px] sm:text-[11px] font-bold text-muted hover:text-ink transition";
        });
        markFilterReady();
      });
    });

    compVibeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (spinning) return;
        compVibe = btn.getAttribute("data-comp-vibe") || "all";
        compVibeBtns.forEach((b) => {
          b.className =
            b === btn
              ? "cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-teal bg-teal px-1.5 py-1.5 sm:px-3 sm:py-1.5 text-[10.5px] sm:text-xs font-semibold text-white shadow-2xs transition"
              : "cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-sand-200 bg-paper px-1.5 py-1.5 sm:px-3 sm:py-1.5 text-[10.5px] sm:text-xs font-semibold text-ink hover:border-teal/50 transition";
        });
        markFilterReady();
      });
    });

    compWheelBtn?.addEventListener("click", () => spinCompass(true));
    spinCompass(false);

    // --- Mode 3: Bistro Receipt & Tactile Price Tags (100-Question Non-Repeating Deck) ---
    const QUIZ_SKETCHES: Record<string, string> = {
      coffee:
        '<path d="M11 19h20v8.5a8.5 8.5 0 0 1-8.5 8.5h-3A8.5 8.5 0 0 1 11 27.5V19Zm20 2h3.5a3.5 3.5 0 0 1 0 7H31"/><path d="M16.5 13c0-2 2-3.2 2-5.2M23.5 13c0-2 2-3.2 2-5.2" stroke="#945D18"/><path d="M8.5 39h25"/>',
      streetfood:
        '<path d="M10 31c0-8 6.5-14 14-14s14 6 14 14H10Z"/><path d="M7 31h34l-3 6H10l-3-6Z"/><path d="M17 24c2-1.5 4-1.5 6 0M25 24c2-1.5 4-1.5 6 0M19 12c0-2 1.8-3 1.8-4.8M27 12c0-2 1.8-3 1.8-4.8" stroke="#945D18"/>',
      tavern:
        '<path d="M10 24h28l-2.5 11.5a4 4 0 0 1-3.9 3.1H16.4a4 4 0 0 1-3.9-3.1L10 24Z"/><path d="M7 24h34M15 24a9 9 0 0 1 18 0"/><path d="M24 15v-2.5M18 11c0-1.8 1.5-2.8 1.5-4.5M30 11c0-1.8 1.5-2.8 1.5-4.5" stroke="#945D18"/>',
      transit:
        '<rect x="11" y="13" width="26" height="21" rx="4"/><path d="M11 25h26M18 13l6-5 6 5M14 8h20"/><circle cx="17" cy="29.5" r="1.6" fill="currentColor"/><circle cx="31" cy="29.5" r="1.6" fill="currentColor"/><path d="M15 34l-3 5M33 34l3 5M9 39h30" stroke="#945D18"/>',
      ferry:
        '<path d="M6 34c4 2.2 8-2.2 12 0s8-2.2 12 0 8-2.2 12 0" stroke="#945D18"/><path d="M10 29l3.5-7h21l3.5 7M16 22v-6.5h16V22M22 15.5V10h4v5.5"/><path d="M34 11c1.8-1.5 3.6-1 4.5 0 1-1 2.7-1.5 4.5 0"/>',
      culture:
        '<path d="M7 38h34M10 38v-3h28v3M13 35V18M21 35V18M27 35V18M35 35V18M9 18h30L24 9 9 18Z"/><circle cx="24" cy="14.2" r="1.4" fill="#945D18" stroke="none"/>',
    };

    const getQuizCategory = (id: string) => {
      if (/-(boat|ferry|vaporetto)$/.test(id)) {
        return { key: "ferry", label: isSr ? "Luka & Trajekt" : "Harbor & Ferry" };
      }
      if (/-(theatre|walls|monastery|pantheon|mezquita|opera|museums|sunrise)$/.test(id)) {
        return { key: "culture", label: isSr ? "Kultura & Vidikovci" : "Culture & Sights" };
      }
      if (
        /-(metro|bus|train|tram|tram2|transit|bled|airport|tallinja|sintra|tcasual|guagua|brasov|vienna|kazbegi|scooter)$/.test(
          id
        )
      ) {
        return { key: "transit", label: isSr ? "Lokalni prevoz" : "Local Transit" };
      }
      if (/-(espresso|coffee|poncha|horchata|pilsner|water|juice|tea)$/.test(id)) {
        return { key: "coffee", label: isSr ? "Kafe & Piće" : "Café & Drink" };
      }
      if (
        /-(dinner|dakos|ragu|tapas|dia|milkbar|market|lokanta|tagine|koshary|khaosoi|pho|nasicampur|ramen|menu)$/.test(
          id
        )
      ) {
        return { key: "tavern", label: isSr ? "Lokalna trpeza" : "Local Table" };
      }
      return { key: "streetfood", label: isSr ? "Ulična hrana" : "Street Food" };
    };

    const getQuizGuide = (id: string): { slug: string; label: string } => {
      const s = id.toLowerCase();
      if (s.includes("plovdiv")) return { slug: "plovdiv-bulgaria-budget-guide", label: isSr ? "Vodič: Plovdiv →" : "Plovdiv guide →" };
      if (s.includes("berat")) return { slug: "albania-budget-guide", label: isSr ? "Vodič: Albanija →" : "Albania guide →" };
      if (/(kotor|sarajevo|belgrade|mostar|ohrid|sofia|dubrovnik|split|ljubljana)/.test(s))
        return { slug: "balkans-budget-guide", label: isSr ? "Vodič: Balkan →" : "Balkans guide →" };
      if (/(skg|bougatsa|sithonia|meteora)/.test(s))
        return { slug: "thessaloniki-greece-budget-guide", label: isSr ? "Vodič: Solun →" : "Thessaloniki guide →" };
      if (/(athens|freddo|crete|santorini|corfu)/.test(s))
        return { slug: "athens-greek-islands-budget-guide", label: isSr ? "Vodič: Grčka →" : "Greece guide →" };
      if (/(gozo|pastizz|valletta|malta)/.test(s))
        return { slug: "malta-valletta-gozo-guide", label: isSr ? "Vodič: Malta →" : "Malta guide →" };
      if (/(palermo|cefalu)/.test(s))
        return { slug: "palermo-sicily-budget-guide", label: isSr ? "Vodič: Sicilija →" : "Sicily guide →" };
      if (/(granada|seville|cordoba)/.test(s))
        return { slug: "andalusia-spring-budget-guide", label: isSr ? "Vodič: Andaluzija →" : "Andalusia guide →" };
      if (s.includes("madeira")) return { slug: "madeira-budget-guide", label: isSr ? "Vodič: Madeira →" : "Madeira guide →" };
      if (/(porto|lisbon|azores)/.test(s))
        return { slug: "shoulder-season-portugal", label: isSr ? "Vodič: Portugal →" : "Portugal guide →" };
      if (s.includes("budapest")) return { slug: "budapest-budget-guide", label: isSr ? "Vodič: Budimpešta →" : "Budapest guide →" };
      if (s.includes("tbilisi")) return { slug: "tbilisi-georgia-budget-guide", label: isSr ? "Vodič: Tbilisi →" : "Tbilisi guide →" };
      if (/(istanbul|cappadocia)/.test(s))
        return { slug: "istanbul-budget-guide", label: isSr ? "Vodič: Istanbul →" : "Istanbul guide →" };
      if (/(chiangmai|bangkok)/.test(s))
        return { slug: "northern-thailand-budget-guide", label: isSr ? "Vodič: Tajland →" : "Thailand guide →" };
      if (/(paris|london|amsterdam|vienna-opera|vienna-wurstel|zurich|reykjavik|edinburgh|brussels|rome|venice|florence|bologna|barcelona|spain-menu)/.test(s))
        return { slug: "eat-cheap-expensive-europe-cities", label: isSr ? "Vodič: Pametan obrok →" : "Eat cheap guide →" };
      if (/(prague|krakow|warsaw|bucharest|bratislava|tallinn|riga|naples|bari|cyprus|tenerife|valencia|berlin)/.test(s))
        return { slug: "cheapest-places-to-travel-europe", label: isSr ? "Najjeftiniji gradovi →" : "Cheapest cities →" };
      return { slug: "street-food-budget-rule", label: isSr ? "Vodič: Ulična hrana →" : "Street food guide →" };
    };

    const parsePriceNum = (raw: string): number => {
      const cleaned = String(raw || "")
        .replace(/[^0-9.,]/g, "")
        .replace(",", ".");
      const n = parseFloat(cleaned);
      return Number.isFinite(n) ? n : 0;
    };

    const fmtQuizEur = (n: number): string => {
      const rounded = Math.round(n * 100) / 100;
      const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.005;
      if (isSr) {
        return isWhole
          ? `${Math.round(rounded)} €`
          : `${rounded.toFixed(2).replace(".", ",")} €`;
      }
      return isWhole ? `€${Math.round(rounded)}` : `€${rounded.toFixed(2)}`;
    };

    const quizActive = document.getElementById("wc-quiz-active");
    const quizDone = document.getElementById("wc-quiz-done");
    const quizStepsWrap = document.getElementById("wc-quiz-steps");
    const quizWalletEl = document.getElementById("wc-quiz-wallet");
    const quizWalletPill = document.getElementById("wc-quiz-wallet-pill");
    const quizIconEl = document.getElementById("wc-quiz-icon");
    const quizPlace = document.getElementById("wc-quiz-place");
    const quizCatEl = document.getElementById("wc-quiz-cat");
    const quizQuestion = document.getElementById("wc-quiz-question");
    const quizOptions = document.getElementById("wc-quiz-options");
    const quizFeedback = document.getElementById("wc-quiz-feedback");
    const quizFeedbackCard = document.getElementById("wc-quiz-feedback-card");
    const quizVerdict = document.getElementById("wc-quiz-verdict");
    const quizDeltaEl = document.getElementById("wc-quiz-delta");
    const quizNote = document.getElementById("wc-quiz-note");
    const quizGuideLink = document.getElementById("wc-quiz-guide-link");
    const quizNextBtn = document.getElementById("wc-quiz-next");
    const quizRank = document.getElementById("wc-quiz-rank");
    const quizRankIcon = document.getElementById("wc-quiz-rank-icon");
    const quizSealScore = document.getElementById("wc-quiz-seal-score");
    const quizStatHits = document.getElementById("wc-quiz-stat-hits");
    const quizStatSaved = document.getElementById("wc-quiz-stat-saved");
    const quizReceiptList = document.getElementById("wc-quiz-receipt-list");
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
    let savedTotal = 0;
    let stepStates: Array<"win" | "miss" | null> = [];
    let roundLog: Array<{ place: string; price: string; won: boolean; slug: string }> = [];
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

    const updateQuizHud = (popWallet = false) => {
      if (quizWalletEl) {
        const prefix = savedTotal > 0 ? "+" : "";
        quizWalletEl.textContent = isSr
          ? `Sačuvano: ${prefix}${fmtQuizEur(savedTotal)}`
          : `Saved: ${prefix}${fmtQuizEur(savedTotal)}`;
      }
      if (popWallet && quizWalletPill) {
        quizWalletPill.classList.remove("wc-ticket-pop");
        void quizWalletPill.offsetWidth;
        quizWalletPill.classList.add("wc-ticket-pop");
      }
      if (!quizStepsWrap) return;
      Array.from(quizStepsWrap.children).forEach((el, idx) => {
        const st = stepStates[idx];
        if (st === "win") {
          el.className =
            "inline-flex h-5.5 w-5.5 sm:h-6 sm:w-6 items-center justify-center rounded-md sm:rounded-lg border border-teal bg-teal-soft font-mono text-[10.5px] sm:text-[11px] font-extrabold text-teal-deep";
          el.textContent = "✓";
        } else if (st === "miss") {
          el.className =
            "inline-flex h-5.5 w-5.5 sm:h-6 sm:w-6 items-center justify-center rounded-md sm:rounded-lg border border-terra/45 bg-terra/15 font-mono text-[10px] sm:text-[10.5px] font-extrabold text-terra-deep";
          el.textContent = "✕";
        } else if (idx === qIdx) {
          el.className =
            "inline-flex h-5.5 w-5.5 sm:h-6 sm:w-6 items-center justify-center rounded-md sm:rounded-lg border border-teal bg-teal font-mono text-[10px] sm:text-[10.5px] font-bold text-white shadow-2xs ring-2 ring-teal/20";
          el.textContent = String(idx + 1);
        } else {
          el.className =
            "inline-flex h-5.5 w-5.5 sm:h-6 sm:w-6 items-center justify-center rounded-md sm:rounded-lg border border-[#D6C7AF] bg-white/80 font-mono text-[10px] sm:text-[10.5px] font-bold text-[#85755E]";
          el.textContent = String(idx + 1);
        }
      });
    };

    const startQuiz = async () => {
      await ensureFullQuizBank();
      quizDeck = drawUniqueRound();
      qIdx = 0;
      score = 0;
      savedTotal = 0;
      stepStates = Array(ROUND_SIZE).fill(null);
      roundLog = [];
      quizDone?.classList.add("hidden");
      quizActive?.classList.remove("hidden");
      renderQuestion();
    };

    const renderQuestion = () => {
      const q = quizDeck[qIdx];
      if (!q || !quizOptions) return;
      answered = false;
      quizFeedback?.classList.add("hidden");
      updateQuizHud(false);

      const cat = getQuizCategory(q.id);
      const guide = getQuizGuide(q.id);

      if (quizIconEl) {
        quizIconEl.innerHTML = QUIZ_SKETCHES[cat.key] || QUIZ_SKETCHES.streetfood;
      }
      if (quizPlace) quizPlace.textContent = q.place;
      if (quizCatEl) quizCatEl.textContent = cat.label;
      if (quizQuestion) quizQuestion.textContent = q.question;
      if (quizGuideLink) {
        quizGuideLink.setAttribute("href", `${guidePrefix}${guide.slug}`);
        quizGuideLink.textContent = guide.label;
      }
      if (quizNextBtn) {
        quizNextBtn.textContent =
          qIdx + 1 === quizDeck.length
            ? isSr
              ? "Pečatiraj račun →"
              : "Stamp receipt →"
            : isSr
              ? "Sledeća stavka →"
              : "Next item →";
      }

      const optOrder = shuffle([0, 1, 2]);
      const shuffledCorrectPos = optOrder.indexOf(q.correctIdx);
      const correctText = q.options[q.correctIdx];
      const parsedAll = q.options.map((o: string) => parsePriceNum(o));
      const correctVal = parsedAll[q.correctIdx];
      const maxVal = Math.max(...parsedAll);
      const tagLetters = ["A", "B", "C"];

      const setBadgeLabels = (el: HTMLElement, mobileText: string, desktopText: string) => {
        el.textContent = "";
        const mSpan = document.createElement("span");
        mSpan.className = "sm:hidden";
        mSpan.textContent = mobileText;
        const dSpan = document.createElement("span");
        dSpan.className = "hidden sm:inline";
        dSpan.textContent = desktopText;
        el.appendChild(mSpan);
        el.appendChild(dSpan);
      };

      quizOptions.innerHTML = "";
      optOrder.forEach((origIdx, displayPos) => {
        const opt = q.options[origIdx];
        const thisVal = parsedAll[origIdx];

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wc-price-tag cursor-pointer";

        const hole = document.createElement("span");
        hole.className = "wc-tag-hole";
        hole.setAttribute("aria-hidden", "true");

        const body = document.createElement("span");
        body.className = "wc-tag-body";

        const metaBadge = document.createElement("span");
        metaBadge.setAttribute("data-tag-meta", "true");
        metaBadge.className =
          "rounded-md border border-[#DFD2BC] bg-[#F6EFE2] px-1.5 sm:px-2 py-0.5 font-mono text-[8.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#7A6A55] whitespace-nowrap";
        setBadgeLabels(
          metaBadge,
          isSr ? `CENA ${tagLetters[displayPos]}` : `TAG ${tagLetters[displayPos]}`,
          isSr ? `CENA ${tagLetters[displayPos]}` : `TAG ${tagLetters[displayPos]}`
        );

        const priceSpan = document.createElement("span");
        priceSpan.setAttribute("data-tag-price", "true");
        priceSpan.className =
          "font-mono text-[0.96rem] sm:text-[1.35rem] font-extrabold tracking-tight text-ink whitespace-nowrap";
        priceSpan.textContent = opt;

        body.appendChild(metaBadge);
        body.appendChild(priceSpan);
        btn.appendChild(hole);
        btn.appendChild(body);

        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const isRight = displayPos === shuffledCorrectPos;
          const trapDiff = Math.max(0, Math.round((maxVal - correctVal) * 100) / 100);
          const earnedSave = isRight ? trapDiff : 0;

          if (isRight) {
            score++;
            savedTotal = Math.round((savedTotal + earnedSave) * 100) / 100;
            stepStates[qIdx] = "win";
            playCoinChime();
          } else {
            stepStates[qIdx] = "miss";
            playSoftMiss();
          }

          roundLog.push({
            place: q.place,
            price: correctText,
            won: isRight,
            slug: guide.slug,
          });

          updateQuizHud(earnedSave > 0);

          Array.from(quizOptions.children).forEach((child, ci) => {
            const el = child as HTMLButtonElement;
            el.disabled = true;
            el.classList.remove("cursor-pointer");
            const badge = el.querySelector("[data-tag-meta]") as HTMLElement | null;
            const pEl = el.querySelector("[data-tag-price]") as HTMLElement | null;
            const cVal = parsedAll[optOrder[ci]];

            if (ci === shuffledCorrectPos) {
              el.classList.add("is-correct", "wc-ticket-pop");
              if (pEl)
                pEl.className =
                  "font-mono text-[0.96rem] sm:text-[1.35rem] font-extrabold tracking-tight text-teal-deep whitespace-nowrap";
              if (badge) {
                badge.className =
                  "rounded-md bg-teal px-1.5 sm:px-2 py-0.5 font-mono text-[8.5px] sm:text-[10px] font-bold uppercase tracking-wider text-white whitespace-nowrap";
                setBadgeLabels(
                  badge,
                  correctVal === 0 ? (isSr ? "✓ 0 €" : "✓ FREE") : isSr ? "✓ LOKAL" : "✓ LOCAL",
                  correctVal === 0
                    ? isSr
                      ? "✓ BESPLATNO!"
                      : "✓ FREE GEM!"
                    : isSr
                      ? "✓ LOKALNA CENA"
                      : "✓ LOCAL PRICE"
                );
              }
            } else if (ci === displayPos) {
              el.classList.add("is-wrong-picked");
              if (pEl)
                pEl.className =
                  "font-mono text-[0.96rem] sm:text-[1.35rem] font-extrabold tracking-tight text-terra-deep line-through decoration-terra/60 whitespace-nowrap";
              if (badge) {
                badge.className =
                  "rounded-md bg-terra px-1.5 sm:px-2 py-0.5 font-mono text-[8.5px] sm:text-[10px] font-bold uppercase tracking-wider text-white whitespace-nowrap";
                setBadgeLabels(
                  badge,
                  cVal > correctVal ? (isSr ? "✕ ZAMKA" : "✕ TRAP") : isSr ? "✕ NISKO" : "✕ LOW",
                  cVal > correctVal
                    ? isSr
                      ? "✕ TURISTIČKA ZAMKA"
                      : "✕ TOURIST TRAP"
                    : isSr
                      ? "✕ PRENISKO"
                      : "✕ TOO LOW"
                );
              }
            } else {
              el.classList.add("is-muted-tag");
              if (badge) {
                badge.className =
                  "rounded-md border border-[#DFD2BC] bg-white/70 px-1.5 sm:px-2 py-0.5 font-mono text-[8px] sm:text-[9.5px] font-semibold uppercase tracking-wider text-[#85755E] whitespace-nowrap";
                setBadgeLabels(
                  badge,
                  cVal > correctVal ? (isSr ? "Zamka" : "Trap") : isSr ? "Prenisko" : "Too low",
                  cVal > correctVal
                    ? isSr
                      ? "Turistička zamka"
                      : "Tourist trap"
                    : isSr
                      ? "Ispod cene"
                      : "Below cost"
                );
              }
            }
          });

          if (quizFeedbackCard) {
            quizFeedbackCard.className = isRight
              ? "rounded-2xl border border-teal/35 bg-[#EBF4F0]/90 p-2.5 sm:p-4"
              : "rounded-2xl border border-terra/35 bg-[#FDF4E7]/95 p-2.5 sm:p-4";
          }

          if (quizVerdict) {
            quizVerdict.textContent = isRight
              ? isSr
                ? "✓ Pogodak · Lokalna mera!"
                : "✓ Spot on · Real local fare!"
              : thisVal > correctVal
                ? isSr
                  ? `✕ Zamka · Lokalna cena je ${correctText}`
                  : `✕ Trap · Locals pay ${correctText}`
                : isSr
                  ? `✕ Prenisko · Prava cena je ${correctText}`
                  : `✕ Too low · Real price is ${correctText}`;
            quizVerdict.className = isRight
              ? "font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider text-teal-deep"
              : "font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider text-terra-deep";
          }

          if (quizDeltaEl) {
            if (isRight && earnedSave > 0) {
              quizDeltaEl.textContent = isSr
                ? `+${fmtQuizEur(earnedSave)} sačuvano`
                : `+${fmtQuizEur(earnedSave)} saved`;
              quizDeltaEl.classList.remove("hidden");
            } else {
              quizDeltaEl.classList.add("hidden");
            }
          }

          if (quizNote) quizNote.textContent = q.note;
          quizFeedback?.classList.remove("hidden");
          revealOnPhone(quizNextBtn);
        });

        quizOptions.appendChild(btn);
      });
    };

    const RANK_SKETCHES: Record<string, string> = {
      trophy:
        '<path d="M15 11h18v9a9 9 0 0 1-18 0v-9Z"/><path d="M15 14h-4a3.5 3.5 0 0 0 0 7h4M33 14h4a3.5 3.5 0 0 1 0 7h-4" stroke="#945D18"/><path d="M24 29v7M17 38h14"/><path d="M24 15.5l1.3 2.6 2.8.4-2 2 .5 2.8-2.6-1.4-2.6 1.4.5-2.8-2-2 2.8-.4 1.3-2.6Z" fill="#945D18" stroke="none"/>',
      compass:
        '<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="10.5" stroke-dasharray="2 3.5" stroke="#945D18"/><polygon points="24,14 27,24 24,27 21,24" fill="#945D18" stroke="#945D18"/><polygon points="24,34 27,24 24,21 21,24" fill="currentColor" stroke="currentColor"/>',
      coffee:
        '<path d="M11 19h20v8.5a8.5 8.5 0 0 1-8.5 8.5h-3A8.5 8.5 0 0 1 11 27.5V19Zm20 2h3.5a3.5 3.5 0 0 1 0 7H31"/><path d="M16.5 13c0-2 2-3.2 2-5.2M23.5 13c0-2 2-3.2 2-5.2" stroke="#945D18"/><path d="M8.5 39h25"/>',
      suitcase:
        '<rect x="9" y="16" width="30" height="21" rx="3.5"/><path d="M19 16v-3.5A2.5 2.5 0 0 1 21.5 10h5A2.5 2.5 0 0 1 29 12.5V16"/><path d="M16 16v21M32 16v21M22 24l4 2-2 4-4-2 2-4Z" stroke="#945D18"/>',
    };

    const getRankInfo = (s: number) => {
      if (s >= 5) {
        return {
          icon: "trophy",
          emoji: "🏆",
          title: isSr ? "Majstor lokalnih cena" : "Local Price Grandmaster",
        };
      }
      if (s >= 3) {
        return {
          icon: "compass",
          emoji: "🧭",
          title: isSr ? "Iskusni lokalni putnik" : "Savvy Local Explorer",
        };
      }
      if (s >= 1) {
        return {
          icon: "coffee",
          emoji: "☕",
          title: isSr ? "Turista u potrazi za kafom" : "Traveler Hunting Morning Coffee",
        };
      }
      return {
        icon: "suitcase",
        emoji: "🧳",
        title: isSr ? "Putnik tek sleteo u grad" : "Traveler Fresh Off the Plane",
      };
    };

    const renderReceiptSummary = () => {
      const rank = getRankInfo(score);
      if (quizRank) quizRank.textContent = rank.title;
      if (quizRankIcon) quizRankIcon.innerHTML = RANK_SKETCHES[rank.icon] || RANK_SKETCHES.coffee;
      if (quizSealScore) quizSealScore.textContent = `${score}/${quizDeck.length}`;
      if (quizStatHits) quizStatHits.textContent = `${score} / ${quizDeck.length}`;
      if (quizStatSaved) {
        const prefix = savedTotal > 0 ? "+" : "";
        quizStatSaved.textContent = `${prefix}${fmtQuizEur(savedTotal)}`;
      }
      if (quizReceiptList) {
        quizReceiptList.innerHTML = "";
        roundLog.forEach((entry) => {
          const row = document.createElement("div");
          row.className = "flex items-center justify-between gap-2 py-2";

          const left = document.createElement("div");
          left.className = "flex min-w-0 items-center gap-2";

          const mark = document.createElement("span");
          mark.className = entry.won
            ? "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-soft font-mono text-[10px] font-extrabold text-teal-deep"
            : "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-terra/15 font-mono text-[10px] font-extrabold text-terra-deep";
          mark.textContent = entry.won ? "✓" : "✕";

          const placeSpan = document.createElement("span");
          placeSpan.className = "truncate font-medium text-ink";
          placeSpan.textContent = entry.place;

          left.appendChild(mark);
          left.appendChild(placeSpan);

          const right = document.createElement("div");
          right.className = "flex shrink-0 items-center gap-2";

          const pricePill = document.createElement("span");
          pricePill.className = "font-mono text-xs font-extrabold text-teal-deep";
          pricePill.textContent = entry.price;

          const link = document.createElement("a");
          link.href = `${guidePrefix}${entry.slug}`;
          link.className =
            "rounded-full border border-[#D8C8AE] bg-[#FAF6EE] px-2 py-0.5 font-mono text-[10px] font-bold text-terra-deep transition hover:border-teal hover:text-teal-deep";
          link.textContent = isSr ? "Vodič →" : "Guide →";

          right.appendChild(pricePill);
          right.appendChild(link);
          row.appendChild(left);
          row.appendChild(right);
          quizReceiptList.appendChild(row);
        });
      }
      if (quizScoreLine) {
        const remaining = Math.max(0, allQuiz.length - seenIds.size);
        quizScoreLine.textContent = isSr
          ? `U svesci te čeka još ${remaining} novih lokalnih cena bez ponavljanja.`
          : `${remaining} fresh unseen local prices remain in your journal.`;
      }
    };

    quizNextBtn?.addEventListener("click", () => {
      if (qIdx + 1 < quizDeck.length) {
        qIdx++;
        renderQuestion();
      } else {
        quizActive?.classList.add("hidden");
        quizDone?.classList.remove("hidden");
        renderReceiptSummary();
      }
    });

    document.getElementById("wc-quiz-restart")?.addEventListener("click", () => {
      startQuiz();
    });

    quizCopyBtn?.addEventListener("click", async () => {
      const rank = getRankInfo(score);
      const savedStr = `${savedTotal > 0 ? "+" : ""}${fmtQuizEur(savedTotal)}`;
      const summary = isSr
        ? `WanderCheap Putni račun: ${score}/${quizDeck.length} pogođenih cena · Sačuvano od zamki: ${savedStr} (${rank.emoji} ${rank.title}) · https://wandercheap.com/sr`
        : `WanderCheap Local Price Receipt: ${score}/${quizDeck.length} · Saved vs. tourist traps: ${savedStr} (${rank.emoji} ${rank.title}) · https://wandercheap.com`;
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
    const picMobileAttemptsEls = box.querySelectorAll("[data-pic-attempts-text]");
    const picDotGroups = box.querySelectorAll("[data-pic-dots-group]");
    const picControlsActive = document.getElementById("wc-pic-controls-active");
    const picStarters = document.getElementById("wc-pic-starters");
    const picForm = document.getElementById("wc-pic-form") as HTMLFormElement | null;
    const picInput = document.getElementById("wc-pic-input") as HTMLInputElement | null;
    const picSubmit = document.getElementById("wc-pic-submit") as HTMLButtonElement | null;
    const picHistory = document.getElementById("wc-pic-history");
    const picFooter = document.getElementById("wc-pic-footer");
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
    let picEntries: Array<{
      guessLabel: string;
      badgeText: string;
      badgeTone: string;
      clueText: string;
      clueTag: string;
    }> = [];
    let activePicEntryIdx = 0;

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
      picMobileAttemptsEls.forEach((el) => {
        el.textContent = `${picAttempts}/${MAX_PIC_ATTEMPTS}`;
      });
      if (picAttempts > 0) {
        picStarters?.setAttribute("data-mobile-collapse", "true");
      } else {
        picStarters?.removeAttribute("data-mobile-collapse");
      }
      picDotGroups.forEach((group, gi) => {
        const sizeCls = gi === 0 ? "h-2 w-2" : "h-2.5 w-2.5";
        Array.from(group.children).forEach((dot, i) => {
          const st = picDotStates[i];
          if (st === "win") dot.className = `${sizeCls} rounded-full bg-teal`;
          else if (st === "warm") dot.className = `${sizeCls} rounded-full bg-honey`;
          else if (st === "miss") dot.className = `${sizeCls} rounded-full bg-terra`;
          else dot.className = `${sizeCls} rounded-full bg-sand-300`;
        });
      });
    };

    const renderPicClueDeck = () => {
      if (!picHistory) return;
      picHistory.innerHTML = "";
      if (!picEntries.length) return;

      const safeIdx = Math.min(Math.max(0, activePicEntryIdx), picEntries.length - 1);
      const entry = picEntries[safeIdx];
      const toneClass =
        entry.badgeTone === "win"
          ? "border-teal/40 bg-teal-soft/60 text-teal-deep"
          : entry.badgeTone === "warm"
            ? "border-honey/40 bg-terra-soft/75 text-terra-deep"
            : "border-sand-200 bg-paper text-ink";
      const pillClass =
        entry.badgeTone === "win"
          ? "bg-teal text-white"
          : entry.badgeTone === "warm"
            ? "bg-honey text-white"
            : "bg-terra/15 text-terra-deep";

      const card = document.createElement("div");
      card.className = `rounded-xl sm:rounded-2xl border p-2.5 sm:p-3.5 transition-colors ${toneClass}`;

      // Top bar: In-place #1..#5 clue switcher pills (when 2+ clues exist) + current guess label + result badge
      const top = document.createElement("div");
      top.className = "flex flex-wrap items-center justify-between gap-1.5 sm:gap-2";

      const leftWrap = document.createElement("div");
      leftWrap.className = "flex min-w-0 items-center gap-1.5";

      if (picEntries.length > 1) {
        const tabs = document.createElement("div");
        tabs.className = "flex shrink-0 items-center gap-1";
        picEntries.forEach((item, idx) => {
          const tab = document.createElement("button");
          tab.type = "button";
          const isCurrent = idx === safeIdx;
          const dotTone =
            item.badgeTone === "win"
              ? isCurrent
                ? "bg-teal text-white border-teal"
                : "bg-teal-soft text-teal-deep border-teal/35"
              : item.badgeTone === "warm"
                ? isCurrent
                  ? "bg-terra text-white border-terra"
                  : "bg-white/90 text-terra-deep border-honey/45"
                : isCurrent
                  ? "bg-ink text-white border-ink"
                  : "bg-white/80 text-muted border-sand-300";
          tab.className = `cursor-pointer rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none transition ${dotTone}`;
          tab.textContent = `#${idx + 1}`;
          tab.setAttribute(
            "aria-label",
            isSr ? `Prikaži trag ${idx + 1}` : `Show clue ${idx + 1}`
          );
          tab.addEventListener("click", () => {
            activePicEntryIdx = idx;
            renderPicClueDeck();
          });
          tabs.appendChild(tab);
        });
        leftWrap.appendChild(tabs);
      }

      const leftLabel = document.createElement("span");
      leftLabel.className = "truncate font-mono text-[11px] sm:text-xs font-bold";
      leftLabel.textContent = entry.guessLabel;
      leftWrap.appendChild(leftLabel);

      const rightBadge = document.createElement("span");
      rightBadge.className = `shrink-0 rounded-full px-2 py-0.5 sm:px-2.5 font-mono text-[10px] sm:text-[11px] font-bold ${pillClass}`;
      rightBadge.textContent = entry.badgeText;

      top.appendChild(leftWrap);
      top.appendChild(rightBadge);
      card.appendChild(top);

      if (entry.clueText) {
        const clue = document.createElement("p");
        clue.className =
          "mt-1.5 sm:mt-2 text-xs sm:text-[13px] leading-snug sm:leading-relaxed font-medium text-ink";
        if (entry.clueTag) {
          const tag = document.createElement("span");
          tag.className =
            "mr-1.5 inline-block rounded-md border border-teal/30 bg-teal-soft px-1.5 py-0.5 font-mono text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-wider text-teal-deep";
          tag.textContent = entry.clueTag;
          clue.appendChild(tag);
        }
        clue.appendChild(document.createTextNode(entry.clueText));
        card.appendChild(clue);
      }

      picHistory.appendChild(card);
    };

    const appendPicEntry = (
      guessLabel: string,
      badgeText: string,
      badgeTone: string,
      clueText: string,
      clueTag = ""
    ) => {
      picEntries.push({ guessLabel, badgeText, badgeTone, clueText, clueTag });
      activePicEntryIdx = picEntries.length - 1;
      renderPicClueDeck();
    };

    const finishPictureRound = (won: boolean) => {
      const item = pictureItems[picIdx];
      if (!item) return;
      picFinished = true;
      if (picInput) picInput.disabled = true;
      if (picSubmit) picSubmit.disabled = true;
      if (picHintBtn) picHintBtn.disabled = true;
      picControlsActive?.setAttribute("data-mobile-collapse", "true");
      picHistory?.setAttribute("data-mobile-collapse", "true");
      picFooter?.setAttribute("data-mobile-collapse", "true");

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
      revealOnPhone(picNextRevealBtn);
    };

    const loadPictureRound = (idx: number, isInitial = false) => {
      const item = pictureItems[idx];
      if (!item) return;
      picIdx = idx;
      picAttempts = 0;
      picFinished = false;
      picDotStates = [];
      picEntries = [];
      activePicEntryIdx = 0;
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
      picControlsActive?.removeAttribute("data-mobile-collapse");
      picStarters?.removeAttribute("data-mobile-collapse");
      picHistory?.removeAttribute("data-mobile-collapse");
      picFooter?.removeAttribute("data-mobile-collapse");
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
      const clueTag = `💡 ${isSr ? "Trag" : "Clue"} #${picAttempts + 1}`;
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
        if (picAttempts >= MAX_PIC_ATTEMPTS) {
          playSoftMiss();
          finishPictureRound(false);
        } else {
          playPicWarm(false);
        }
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
          `${item.title} · ${item.city}, ${item.country}`
        );
        playPicWin();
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
        if (picAttempts >= MAX_PIC_ATTEMPTS) {
          playSoftMiss();
          finishPictureRound(false);
        } else {
          playPicWarm(true);
        }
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
        if (picAttempts >= MAX_PIC_ATTEMPTS) {
          playSoftMiss();
          finishPictureRound(false);
        } else {
          playPicWarm(false);
        }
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
        if (picAttempts >= MAX_PIC_ATTEMPTS) {
          playSoftMiss();
          finishPictureRound(false);
        } else if (isWarm) {
          playPicWarm(km < 350);
        } else {
          playPicMiss();
        }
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
        if (picAttempts >= MAX_PIC_ATTEMPTS) {
          playSoftMiss();
          finishPictureRound(false);
        } else {
          playPicWarm(false);
        }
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
      if (picAttempts >= MAX_PIC_ATTEMPTS) {
        playSoftMiss();
        finishPictureRound(false);
      } else {
        playPicMiss();
      }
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
      playPostcardSlide();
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

    // --- Click-to-Zoom (0ms instant GPU FLIP transform + background hi-res swap, zero box-shadow paint jank) ---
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
        clone.style.transition = "transform 250ms cubic-bezier(0.22, 1, 0.36, 1)";
        clone.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        clone.addEventListener("transitionend", cleanup, { once: true });
        setTimeout(cleanup, 290);
      } else {
        cleanup();
      }
    };

    const openPicZoom = () => {
      if (!picImg || activeZoom || zoomBusy) return;
      const rect = picImg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      zoomBusy = true;

      try {
        const currentSrc = picImg.currentSrc || picImg.src;
        const fullSrc = picImg.getAttribute("data-full-src") || currentSrc;

        const clone = document.createElement("img");
        // Start immediately with already-decoded thumbnail for 0ms tap response
        clone.src = currentSrc;
        clone.alt = picImg.alt || "";
        clone.decoding = "async";
        clone.className = "wc-cursor-zoom-out";

        const isMobileViewport = window.innerWidth < 640;
        const pad = isMobileViewport ? 12 : 20;
        const maxW = Math.max(240, window.innerWidth - pad * 2);
        const maxH = Math.max(180, window.innerHeight - pad * 2);
        const aspect = rect.width / rect.height;

        let targetW: number;
        let targetH: number;
        if (isMobileViewport) {
          targetW = maxW;
          targetH = Math.round(targetW / aspect);
          if (targetH > maxH) {
            targetH = maxH;
            targetW = Math.round(targetH * aspect);
          }
        } else {
          const scale = Math.min(1.9, maxW / rect.width, maxH / rect.height);
          targetW = Math.round(rect.width * scale);
          targetH = Math.round(rect.height * scale);
        }

        const targetLeft = isMobileViewport
          ? Math.round((window.innerWidth - targetW) / 2)
          : Math.round(
              Math.max(
                pad,
                Math.min(window.innerWidth - pad - targetW, rect.left + rect.width / 2 - targetW / 2)
              )
            );
        const targetTop = isMobileViewport
          ? Math.round((window.innerHeight - targetH) / 2)
          : Math.round(
              Math.max(
                pad,
                Math.min(window.innerHeight - pad - targetH, rect.top + rect.height / 2 - targetH / 2)
              )
            );

        const dx = rect.left - targetLeft;
        const dy = rect.top - targetTop;
        const sx = rect.width / targetW;
        const sy = rect.height / targetH;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const backdrop = document.createElement("div");
        backdrop.className = "wc-cursor-zoom-out";
        backdrop.style.cssText =
          "position:fixed;inset:0;z-index:9998;background:rgba(18,28,25,0.58);opacity:0;will-change:opacity;transition:opacity 240ms ease;";

        // Static shadow (never animate box-shadow!) so 100% of frames run on GPU compositor
        clone.style.cssText = `position:fixed;z-index:9999;object-fit:cover;left:${targetLeft}px;top:${targetTop}px;width:${targetW}px;height:${targetH}px;border-radius:1.15rem;transform-origin:0 0;will-change:transform;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:translate3d(${dx}px,${dy}px,0) scale(${sx},${sy});box-shadow:0 24px 54px -16px rgba(0,0,0,0.48);`;

        const onKey = (e: KeyboardEvent) => {
          if (e.key === "Escape") closePicZoom();
        };

        backdrop.addEventListener("click", closePicZoom);
        clone.addEventListener("click", closePicZoom);
        window.addEventListener("keydown", onKey);

        document.body.appendChild(backdrop);
        document.body.appendChild(clone);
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

        const upgradeToFullRes = () => {
          if (!fullSrc || fullSrc === currentSrc || !activeZoom || activeZoom.closing) return;
          const hi = new Image();
          hi.decoding = "async";
          hi.src = fullSrc;
          const swap = () => {
            if (activeZoom && !activeZoom.closing && activeZoom.clone === clone) {
              clone.src = fullSrc;
            }
          };
          if (hi.decode) {
            hi.decode().then(swap).catch(() => {});
          } else {
            hi.onload = swap;
          }
        };

        if (reduceMotion) {
          backdrop.style.opacity = "1";
          clone.style.transform = "translate3d(0,0,0) scale(1,1)";
          upgradeToFullRes();
        } else {
          requestAnimationFrame(() => {
            backdrop.style.opacity = "1";
            clone.style.transition = "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)";
            clone.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
            clone.addEventListener("transitionend", upgradeToFullRes, { once: true });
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
