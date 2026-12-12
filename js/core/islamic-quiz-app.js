// js/core/islamic-quiz-app.js — v141: تبويب «الأسئلة 🎯» (مسابقات شاملة في القرآن والعلوم الشرعية • سهل/متوسط/صعب • دمج العلوم • عدد غير محدود)
(function () {
  "use strict";
  if (window.__TILAWAT_ISLAMIC_QUIZ_V141__) return;
  window.__TILAWAT_ISLAMIC_QUIZ_V141__ = true;

  const QUIZ_API_URL = (location.hostname === "tilawat-quran-eight.vercel.app" || location.hostname.endsWith(".vercel.app"))
    ? "/api/quiz-ai"
    : "https://tilawat-quran-eight.vercel.app/api/quiz-ai";

  const STATS_KEY = "tilawat_iqz_stats_v1";
  const SEEN_KEY = "tilawat_iqz_seen_v1";
  const QURAN_IDB_NAME = "TilawatQuizQuranDB";
  const QURAN_IDB_STORE = "quranText";
  const ARABIC_LETTERS = ["أ", "ب", "ج", "د"];

  const DIFF_INFO = {
    easy: { label: "سهل", icon: "🟢", color: "#34d399" },
    medium: { label: "متوسط", icon: "🟡", color: "#f59e0b" },
    hard: { label: "صعب", icon: "🔴", color: "#f87171" },
    mixed: { label: "متنوع", icon: "⚡", color: "#e0be74" }
  };

  let quranTextCache = null; // [{ num, name, ayahs: [{ n, t }] }]
  let quranLoadingProm = null;

  let stats = { exams: 0, answered: 0, correct: 0, bestPct: 0, bestStreak: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(STATS_KEY) || "null");
    if (s && typeof s === "object") stats = { ...stats, ...s };
  } catch {}

  let seenHashes = [];
  try {
    const sh = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]");
    if (Array.isArray(sh)) seenHashes = sh.slice(-180);
  } catch {}

  // إعدادات الاختبار المختارة
  let cfg = {
    selectedCats: ["quran_hifz"],
    difficulty: "medium", // easy | medium | hard | mixed
    count: 10,            // 1..100 or 0 for infinite
    infinite: false,
    useAiInfinite: true,
    useTimer: false
  };

  // حالة الجلسة النشطة
  let view = "setup"; // "setup" | "loading" | "playing" | "result"
  let loadingMsg = "جاري تجهيز الأسئلة...";
  let session = null; // { questions:[], idx:0, answered:false, chosen:-1, correctCnt:0, wrongList:[], catStats:{}, streak:0, maxStreak:0, timerId:null, timeLeft:25, fetchingMore:false, startTs:0 }

  function getData() { return window.TILAWAT_QUIZ_DATA || null; }
  function esc(s) { return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])); }
  function notify(msg) { if (typeof window.showToast === "function") window.showToast(msg); }
  function saveStats() { try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch {} }
  function saveSeen() { try { localStorage.setItem(SEEN_KEY, JSON.stringify(seenHashes.slice(-180))); } catch {} }
  function hashQ(qTxt) { return String(qTxt || "").replace(/\s+/g, " ").trim().slice(0, 52); }
  function markSeen(qTxt) {
    const h = hashQ(qTxt);
    if (h && !seenHashes.includes(h)) { seenHashes.push(h); saveSeen(); }
  }

  // ================= كاش القرآن الكريم الكامل (6,236 آية) في IndexedDB لأسئلة الحفظ اللانهائية أوفلاين =================
  function openQuranIDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(QURAN_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(QURAN_IDB_STORE)) {
          req.result.createObjectStore(QURAN_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function ensureFullQuranText() {
    if (quranTextCache) return quranTextCache;
    if (quranLoadingProm) return quranLoadingProm;
    quranLoadingProm = (async () => {
      try {
        const db = await openQuranIDB();
        const cached = await new Promise((res) => {
          const tx = db.transaction(QURAN_IDB_STORE, "readonly");
          const r = tx.objectStore(QURAN_IDB_STORE).get("full_simple");
          r.onsuccess = () => res(r.result || null);
          r.onerror = () => res(null);
        });
        if (Array.isArray(cached) && cached.length === 114) {
          quranTextCache = cached;
          return quranTextCache;
        }
      } catch {}

      if (!navigator.onLine) return null;
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 14000);
        const res = await fetch("https://api.alquran.cloud/v1/quran/quran-simple-clean", { signal: ctrl.signal });
        clearTimeout(t);
        if (!res.ok) return null;
        const j = await res.json();
        const surahs = (j?.data?.surahs || []).map((s) => ({
          num: s.number,
          name: String(s.name || "").replace(/^سُورَةُ\s+|^سورة\s+/, "").trim(),
          ayahs: (s.ayahs || []).map((a) => ({
            n: a.numberInSurah,
            t: String(a.text || "").replace(/^بسم الله الرحمن الرحيم\s*/, "").trim()
          }))
        })).filter((s) => s.ayahs.length >= 3);
        if (surahs.length >= 100) {
          quranTextCache = surahs;
          try {
            const db = await openQuranIDB();
            const tx = db.transaction(QURAN_IDB_STORE, "readwrite");
            tx.objectStore(QURAN_IDB_STORE).put(surahs, "full_simple");
          } catch {}
          return quranTextCache;
        }
      } catch {}
      return null;
    })();
    const out = await quranLoadingProm;
    quranLoadingProm = null;
    return out;
  }

  // مولّد أسئلة الحفظ اللانهائي من الـ 6,236 آية (أكمل الآية / حدد السورة / أكمل الكلمة الناقصة)
  async function generateDynamicHifzQuestions(diff, count) {
    const data = getData();
    const quran = await ensureFullQuranText();
    if (!quran || !quran.length || !data) return [];

    // تقسيم السور حسب الصعوبة: سهل (جزء عمّ والقصار المشهورة) / متوسط (أواسط السور والمشهورة) / صعب (السور الطوال)
    const filteredSurahs = quran.filter((s) => {
      if (diff === "easy") return s.num >= 78 || s.num === 1 || s.num === 36 || s.num === 67;
      if (diff === "medium") return s.num >= 18 && s.num <= 77;
      if (diff === "hard") return s.num >= 2 && s.num <= 28;
      return true;
    });
    const pool = filteredSurahs.length ? filteredSurahs : quran;
    const out = [];
    const usedKeys = new Set(seenHashes);
    let guard = 0;

    while (out.length < count && guard < count * 18) {
      guard++;
      const s = pool[Math.floor(Math.random() * pool.length)];
      if (!s || s.ayahs.length < 4) continue;
      const aIdx = Math.floor(Math.random() * (s.ayahs.length - 1));
      const a1 = s.ayahs[aIdx];
      const a2 = s.ayahs[aIdx + 1];
      if (!a1 || !a2 || a1.t.length < 14 || a2.t.length < 12) continue;
      const qMode = guard % 3;
      const actualDiff = diff === "mixed" ? (s.num >= 78 ? "easy" : (s.num >= 29 ? "medium" : "hard")) : diff;

      if (qMode === 0 && a1.t.length <= 150 && a2.t.length <= 130) {
        // نمط 1: ما الآية التي تلي هذه الآية؟
        const qTxt = "ما الآية التي تلي قوله تعالى في سورة " + s.name + ":\n﴿" + a1.t + "﴾؟";
        if (usedKeys.has(hashQ(qTxt))) continue;
        const dists = [];
        for (let k = 0; k < 20 && dists.length < 3; k++) {
          const candS = (k < 10) ? s : pool[Math.floor(Math.random() * pool.length)];
          const candA = candS.ayahs[Math.floor(Math.random() * candS.ayahs.length)];
          if (candA && candA.t !== a2.t && candA.t !== a1.t && candA.t.length >= 12 && candA.t.length <= 130 && !dists.includes(candA.t)) {
            dists.push(candA.t);
          }
        }
        if (dists.length === 3) {
          usedKeys.add(hashQ(qTxt));
          out.push(data.shuffleQuestionOptions({
            id: "hq_next_" + s.num + "_" + a1.n + "_" + guard,
            cat: "quran_hifz",
            diff: actualDiff,
            q: qTxt,
            options: ["﴿" + a2.t + "﴾", ...dists.map((x) => "﴿" + x + "﴾")],
            ans: 0,
            exp: "سورة " + s.name + " — الآية رقم " + a2.n + "."
          }));
        }
      } else if (qMode === 1 && a1.t.length >= 22 && a1.t.length <= 160) {
        // نمط 2: في أي سورة وردت هذه الآية؟
        const qTxt = "في أي سورة ورد قوله تعالى:\n﴿" + a1.t + "﴾؟";
        if (usedKeys.has(hashQ(qTxt))) continue;
        const distSurahs = data.shuffleArr(quran.filter((x) => x.num !== s.num)).slice(0, 3).map((x) => "سورة " + x.name);
        if (distSurahs.length === 3) {
          usedKeys.add(hashQ(qTxt));
          out.push(data.shuffleQuestionOptions({
            id: "hq_sur_" + s.num + "_" + a1.n + "_" + guard,
            cat: "quran_hifz",
            diff: actualDiff,
            q: qTxt,
            options: ["سورة " + s.name, ...distSurahs],
            ans: 0,
            exp: "وردت هذه الآية في سورة " + s.name + " (الآية " + a1.n + ")."
          }));
        }
      } else {
        // نمط 3: أكمل الكلمة الناقصة من الآية
        const words = a1.t.split(/\s+/).filter(Boolean);
        if (words.length < 5 || words.length > 22) continue;
        const targetIdx = Math.max(2, Math.min(words.length - 1, Math.floor(words.length * 0.65)));
        const missingW = words[targetIdx];
        if (!missingW || missingW.length < 3) continue;
        const masked = words.map((w, wi) => (wi === targetIdx ? " ( ...... ) " : w)).join(" ");
        const qTxt = "أكمل الكلمة الناقصة في قوله تعالى من سورة " + s.name + ":\n﴿" + masked + "﴾";
        if (usedKeys.has(hashQ(qTxt))) continue;
        const distWords = [];
        for (let k = 0; k < 35 && distWords.length < 3; k++) {
          const rs = pool[Math.floor(Math.random() * pool.length)];
          const ra = rs.ayahs[Math.floor(Math.random() * rs.ayahs.length)];
          const rws = (ra?.t || "").split(/\s+/).filter((w) => w.length >= 3 && w !== missingW && !words.includes(w));
          if (rws.length) {
            const pick = rws[Math.floor(Math.random() * rws.length)];
            if (!distWords.includes(pick)) distWords.push(pick);
          }
        }
        if (distWords.length === 3) {
          usedKeys.add(hashQ(qTxt));
          out.push(data.shuffleQuestionOptions({
            id: "hq_miss_" + s.num + "_" + a1.n + "_" + guard,
            cat: "quran_hifz",
            diff: actualDiff,
            q: qTxt,
            options: [missingW, ...distWords],
            ans: 0,
            exp: "الآية كاملة: ﴿" + a1.t + "﴾ — سورة " + s.name + " (آية " + a1.n + ")."
          }));
        }
      }
    }
    return out;
  }

  // ================= استدعاء خادم الذكاء الاصطناعي /api/quiz-ai لتوليد أسئلة جديدة لا نهائية =================
  async function fetchAiQuizBatch(categories, diff, count) {
    if (!navigator.onLine || !cfg.useAiInfinite) return [];
    const data = getData();
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 21000);
      const res = await fetch(QUIZ_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          categories,
          difficulty: diff,
          count: Math.min(15, Math.max(4, count)),
          avoid: seenHashes.slice(-16),
          seed: Math.floor(Math.random() * 999999)
        })
      });
      clearTimeout(t);
      if (!res.ok) return [];
      const j = await res.json().catch(() => null);
      if (j && j.ok && Array.isArray(j.questions) && j.questions.length) {
        return j.questions.map((q) => (data ? data.shuffleQuestionOptions(q) : q));
      }
    } catch {}
    return [];
  }

  // ================= تجميع حزمة أسئلة متجددة (هجين ذكي: AI + حفظ ديناميكي 6236 آية + مولد 114 سورة + البنك الموثق) =================
  async function buildQuizBatch(categories, diff, targetCount, excludeHashesSet) {
    const data = getData();
    if (!data) return [];
    const cats = categories.length ? categories : ["quran_hifz"];
    const chosen = [];
    const usedSet = new Set(excludeHashesSet || []);

    const pushUnique = (arr, limit) => {
      for (const item of arr) {
        if (chosen.length >= limit) break;
        const h = hashQ(item.q);
        if (!h || usedSet.has(h)) continue;
        usedSet.add(h);
        chosen.push(data.shuffleQuestionOptions(item));
      }
    };

    // 1) لو شمل الاختبار حفظ القرآن -> ولّد أسئلة حفظ حقيقية مباشرة من المصحف الكامل (6,236 آية)
    const wantsHifz = cats.includes("quran_hifz");
    const nonHifzCats = cats.filter((c) => c !== "quran_hifz");
    const hifzShare = wantsHifz ? (nonHifzCats.length ? Math.max(2, Math.round(targetCount / cats.length)) : targetCount) : 0;

    const tasks = [];
    if (wantsHifz && hifzShare > 0) {
      tasks.push(generateDynamicHifzQuestions(diff, hifzShare + 4));
    } else {
      tasks.push(Promise.resolve([]));
    }

    // 2) توليد أسئلة لا نهائية طازجة من خادم الذكاء الاصطناعي (Groq 70B) للأقسام غير الحفظ (أو عند الحاجة)
    const aiTargetCats = nonHifzCats.length ? nonHifzCats : cats;
    const aiNeed = Math.min(15, Math.max(4, targetCount - Math.floor(hifzShare * 0.7)));
    if (cfg.useAiInfinite && navigator.onLine && aiTargetCats.length) {
      tasks.push(fetchAiQuizBatch(aiTargetCats, diff, aiNeed));
    } else {
      tasks.push(Promise.resolve([]));
    }

    const [hifzDyn, aiFresh] = await Promise.all(tasks);

    // دمج النتائج الطازجة أولاً (AI + Hifz ديناميكي)
    const freshMixed = [];
    const maxF = Math.max(hifzDyn.length, aiFresh.length);
    for (let i = 0; i < maxF; i++) {
      if (aiFresh[i]) freshMixed.push(aiFresh[i]);
      if (hifzDyn[i]) freshMixed.push(hifzDyn[i]);
    }
    pushUnique(freshMixed, targetCount);

    // 3) استكمال من البنك الموثّق المدمج أوفلاين (بترتيب: غير المشاهد أولاً ثم المشاهد إن لزم)
    if (chosen.length < targetCount) {
      const allCur = data.getCuratedQuestions().filter((q) =>
        cats.includes(q.cat) && (diff === "mixed" || q.diff === diff)
      );
      const unseenCur = data.shuffleArr(allCur.filter((q) => !seenHashes.includes(hashQ(q.q))));
      const seenCur = data.shuffleArr(allCur.filter((q) => seenHashes.includes(hashQ(q.q))));
      pushUnique(unseenCur, targetCount);

      // مولد علوم السور الـ 114 التلقائي لأسباب النزول/علوم القرآن
      if (chosen.length < targetCount && (cats.includes("quran_asbab") || cats.includes("quran_hifz"))) {
        const surahQs = data.generateSurahFactsQuestions(diff, targetCount - chosen.length + 6);
        pushUnique(surahQs, targetCount);
      }

      // لو الصعوبة المحددة نفدت أوفلاين -> استعن بدرجات أخرى في نفس الأقسام
      if (chosen.length < targetCount && diff !== "mixed") {
        const anyDiffCur = data.shuffleArr(data.getCuratedQuestions().filter((q) => cats.includes(q.cat)));
        pushUnique(anyDiffCur, targetCount);
      }
      pushUnique(seenCur, targetCount);
    }

    // 4) لو المستخدم طلب عدداً كبيراً (مثلاً 25–50 سؤالاً) ومعاه نت -> دفعة AI ثانية سريعة!
    if (chosen.length < targetCount && cfg.useAiInfinite && navigator.onLine) {
      const extraAi = await fetchAiQuizBatch(aiTargetCats, diff, Math.min(15, targetCount - chosen.length + 2));
      pushUnique(extraAi, targetCount);
    }

    return data.shuffleArr(chosen).slice(0, targetCount);
  }

  // ================= بدء الاختبار وإدارة المؤقت =================
  function stopTimer() {
    if (session && session.timerId) {
      clearInterval(session.timerId);
      session.timerId = null;
    }
  }

  function startQuestionTimer() {
    stopTimer();
    if (!cfg.useTimer || !session || session.answered) return;
    session.timeLeft = 25;
    session.timerId = setInterval(() => {
      if (!session || session.answered || view !== "playing") { stopTimer(); return; }
      session.timeLeft--;
      const el = document.getElementById("iqzTimerPill");
      if (el) {
        el.textContent = "⏱️ " + session.timeLeft + " ث";
        el.style.color = session.timeLeft <= 6 ? "#fca5a5" : "#f4d88c";
      }
      if (session.timeLeft <= 0) {
        stopTimer();
        handleAnswerChoice(-1); // انتهى الوقت
      }
    }, 1000);
  }

  async function startNewQuiz(customQuestions = null, isRetryMistakes = false) {
    stopTimer();
    if (!cfg.selectedCats.length && !customQuestions) {
      return notify("اختر قسماً واحداً على الأقل لبدء الاختبار.");
    }

    if (Array.isArray(customQuestions) && customQuestions.length) {
      const data = getData();
      const qs = customQuestions.map((q) => (data ? data.shuffleQuestionOptions(q) : q));
      session = {
        questions: qs,
        idx: 0,
        answered: false,
        chosen: -1,
        correctCnt: 0,
        wrongList: [],
        catStats: {},
        streak: 0,
        maxStreak: 0,
        timerId: null,
        timeLeft: 25,
        fetchingMore: false,
        isInfinite: false,
        isRetryMistakes,
        startTs: Date.now()
      };
      view = "playing";
      renderQuizView();
      startQuestionTimer();
      return;
    }

    view = "loading";
    const batchTarget = cfg.infinite ? 12 : Math.max(1, Math.min(100, Number(cfg.count) || 10));
    loadingMsg = cfg.useAiInfinite && navigator.onLine
      ? "✨ جاري توليد أسئلة شرعية جديدة ومتنوعة لك الآن..."
      : "📖 جاري تجهيز الأسئلة الموثّقة من الموسوعة...";
    renderQuizView();

    const qs = await buildQuizBatch(cfg.selectedCats, cfg.difficulty, batchTarget, new Set());
    if (!qs.length) {
      view = "setup";
      renderQuizView();
      return notify("تعذر تجهيز الأسئلة حالياً — جرّب اختيار قسم آخر أو التحقق من الاتصال.");
    }

    session = {
      questions: qs,
      idx: 0,
      answered: false,
      chosen: -1,
      correctCnt: 0,
      wrongList: [],
      catStats: {},
      streak: 0,
      maxStreak: 0,
      timerId: null,
      timeLeft: 25,
      fetchingMore: false,
      isInfinite: Boolean(cfg.infinite),
      isRetryMistakes: false,
      startTs: Date.now()
    };
    view = "playing";
    renderQuizView();
    startQuestionTimer();
  }

  function maybePrefetchInfinite() {
    if (!session || !session.isInfinite || session.fetchingMore) return;
    if (session.questions.length - session.idx <= 4) {
      session.fetchingMore = true;
      const existing = new Set(session.questions.map((x) => hashQ(x.q)));
      buildQuizBatch(cfg.selectedCats, cfg.difficulty, 10, existing).then((more) => {
        if (session && Array.isArray(more) && more.length) {
          session.questions.push(...more);
        }
        if (session) session.fetchingMore = false;
      }).catch(() => { if (session) session.fetchingMore = false; });
    }
  }

  function handleAnswerChoice(optIdx) {
    if (!session || session.answered) return;
    stopTimer();
    const cur = session.questions[session.idx];
    if (!cur) return;

    session.answered = true;
    session.chosen = optIdx;
    markSeen(cur.q);

    const isRight = optIdx === cur.ans;
    if (!session.catStats[cur.cat]) session.catStats[cur.cat] = { total: 0, correct: 0 };
    session.catStats[cur.cat].total++;

    if (isRight) {
      session.correctCnt++;
      session.catStats[cur.cat].correct++;
      session.streak++;
      if (session.streak > session.maxStreak) session.maxStreak = session.streak;
      if (navigator.vibrate) try { navigator.vibrate(18); } catch {}
    } else {
      session.streak = 0;
      session.wrongList.push({
        qObj: cur,
        chosenIdx: optIdx,
        chosenText: optIdx >= 0 ? (cur.options[optIdx] || "—") : "انتهى الوقت ⏱️",
        correctText: cur.options[cur.ans] || "—"
      });
      if (navigator.vibrate) try { navigator.vibrate([35, 45, 35]); } catch {}
    }

    maybePrefetchInfinite();
    renderQuizView();
  }

  function finishQuizNow() {
    stopTimer();
    if (!session) { view = "setup"; renderQuizView(); return; }
    const totalAnswered = session.answered ? (session.idx + 1) : session.idx;
    if (totalAnswered === 0) {
      view = "setup";
      session = null;
      renderQuizView();
      return;
    }
    session.finalTotal = totalAnswered;
    const pct = Math.round((session.correctCnt / totalAnswered) * 100);
    stats.exams = (stats.exams || 0) + 1;
    stats.answered = (stats.answered || 0) + totalAnswered;
    stats.correct = (stats.correct || 0) + session.correctCnt;
    if (pct > (stats.bestPct || 0)) stats.bestPct = pct;
    if (session.maxStreak > (stats.bestStreak || 0)) stats.bestStreak = session.maxStreak;
    saveStats();

    view = "result";
    renderQuizView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function goNextQuestion() {
    if (!session) return;
    if (!session.isInfinite && session.idx + 1 >= session.questions.length) {
      finishQuizNow();
      return;
    }
    if (session.isInfinite && session.idx + 1 >= session.questions.length) {
      // جلب دفعة فورية إن انتهت الحزمة في الوضع اللانهائي
      const btn = document.getElementById("iqzNextBtn");
      if (btn) { btn.disabled = true; btn.textContent = "⏳ جاري جلب أسئلة جديدة..."; }
      const existing = new Set(session.questions.map((x) => hashQ(x.q)));
      const more = await buildQuizBatch(cfg.selectedCats, cfg.difficulty, 10, existing);
      if (more.length) session.questions.push(...more);
      else { finishQuizNow(); return; }
    }
    session.idx++;
    session.answered = false;
    session.chosen = -1;
    renderQuizView();
    startQuestionTimer();
  }

  // ================= التنسيقات =================
  function injectStyles() {
    if (document.getElementById("tilawatIslamicQuizCss")) return;
    const css = [
      ".iqz-shell { display: flex; flex-direction: column; gap: 14px; direction: rtl; padding-bottom: 56px; max-width: 920px; margin: 0 auto; }",
      ".iqz-hero {",
      "  padding: 20px 18px; border-radius: 22px;",
      "  background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 56%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface));",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border));",
      "  display: flex; flex-direction: column; gap: 10px;",
      "}",
      ".iqz-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.5rem, 4vw, 2rem); color: var(--gold, #e0be74); }",
      ".iqz-hero p { margin: 2px 0 0; font-size: 0.83rem; color: var(--muted); line-height: 1.65; }",
      ".iqz-stats-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(115px, 1fr)); gap: 8px; margin-top: 4px; }",
      ".iqz-stat-box { padding: 9px 11px; border-radius: 13px; background: color-mix(in srgb, var(--bg) 55%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 2px; }",
      ".iqz-stat-box small { font-size: 0.7rem; color: var(--muted); }",
      ".iqz-stat-box strong { font-size: 1.05rem; color: var(--gold, #e0be74); font-weight: 900; }",

      ".iqz-card { padding: 16px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 12px; }",
      ".iqz-sec-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".iqz-sec-title h3 { margin: 0; font-size: 0.98rem; color: var(--gold, #e0be74); font-weight: 800; }",

      /* صندوق علوم القرآن الفرعية */
      ".iqz-quran-box { padding: 12px; border-radius: 16px; background: linear-gradient(145deg, rgba(16,185,129,0.1), rgba(224,190,116,0.08)); border: 1.5px solid rgba(16,185,129,0.36); display: flex; flex-direction: column; gap: 9px; }",
      ".iqz-cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 8px; }",
      ".iqz-cat-tile {",
      "  padding: 11px 12px; border-radius: 14px; cursor: pointer; text-align: right; font-family: inherit;",
      "  background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1.5px solid var(--border); color: var(--text);",
      "  display: flex; flex-direction: column; gap: 4px; transition: all 0.16s ease; position: relative;",
      "}",
      ".iqz-cat-tile:hover { border-color: color-mix(in srgb, var(--gold, #d4af64) 60%, var(--border)); transform: translateY(-1px); }",
      ".iqz-cat-tile.selected { background: linear-gradient(145deg, rgba(224,190,116,0.22), rgba(16,185,129,0.14)); border-color: var(--gold, #e0be74); box-shadow: 0 6px 18px rgba(0,0,0,0.2); }",
      ".iqz-cat-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }",
      ".iqz-cat-ico { font-size: 1.25rem; line-height: 1; }",
      ".iqz-cat-chk { width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid var(--border); display: grid; place-items: center; font-size: 0.72rem; font-weight: 900; color: transparent; }",
      ".iqz-cat-tile.selected .iqz-cat-chk { background: linear-gradient(135deg, #eccd82, #b88b3a); border-color: transparent; color: #061b14; }",
      ".iqz-cat-name { font-size: 0.86rem; font-weight: 800; color: var(--text); }",
      ".iqz-cat-tile.selected .iqz-cat-name { color: var(--gold, #e0be74); }",
      ".iqz-cat-desc { font-size: 0.71rem; color: var(--muted); line-height: 1.45; }",

      ".iqz-pills-row { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }",
      ".iqz-pill {",
      "  padding: 8px 13px; border-radius: 12px; font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer;",
      "  border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 55%, var(--surface)); color: var(--text); transition: all 0.14s ease;",
      "}",
      ".iqz-pill.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".iqz-start-cta {",
      "  width: 100%; padding: 14px 18px; border-radius: 16px; border: none; cursor: pointer; font-family: inherit;",
      "  font-size: 1rem; font-weight: 900; color: #061b14; background: linear-gradient(135deg, #f3d78a, #be8f38);",
      "  box-shadow: 0 10px 28px rgba(212,175,100,0.34); transition: transform 0.14s ease;",
      "}",
      ".iqz-start-cta:active { transform: scale(0.98); }",

      /* شاشة الاختبار النشط */
      ".iqz-play-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".iqz-prog-track { width: 100%; height: 8px; border-radius: 999px; background: rgba(255,255,255,0.1); overflow: hidden; }",
      ".iqz-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #e0be74); transition: width 0.25s ease; }",
      ".iqz-q-card { padding: 20px 18px; border-radius: 20px; background: linear-gradient(160deg, color-mix(in srgb, var(--surface) 90%, #0a2a1e), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border)); }",
      ".iqz-q-text { margin: 10px 0 0; font-family: 'Amiri', serif; font-size: clamp(1.22rem, 3.6vw, 1.52rem); line-height: 1.85; color: var(--text); white-space: pre-line; font-weight: 700; }",
      ".iqz-opts-list { display: flex; flex-direction: column; gap: 9px; margin-top: 16px; }",
      ".iqz-opt-btn {",
      "  width: 100%; padding: 13px 14px; border-radius: 15px; border: 1.5px solid var(--border); cursor: pointer;",
      "  background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: inherit;",
      "  font-size: 0.92rem; font-weight: 700; text-align: right; display: flex; align-items: center; gap: 11px; line-height: 1.6;",
      "  transition: all 0.16s ease;",
      "}",
      ".iqz-opt-btn:hover:not(:disabled) { border-color: var(--gold, #e0be74); background: rgba(224,190,116,0.1); }",
      ".iqz-opt-btn:disabled { cursor: default; }",
      ".iqz-opt-lbl { width: 30px; height: 30px; border-radius: 10px; flex-shrink: 0; background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); font-size: 0.85rem; font-weight: 900; display: grid; place-items: center; }",
      ".iqz-opt-btn.is-correct { background: rgba(16,185,129,0.2) !important; border-color: #10b981 !important; color: #6ee7b7 !important; }",
      ".iqz-opt-btn.is-correct .iqz-opt-lbl { background: #10b981; color: #fff; }",
      ".iqz-opt-btn.is-wrong { background: rgba(239,68,68,0.18) !important; border-color: #ef4444 !important; color: #fca5a5 !important; }",
      ".iqz-opt-btn.is-wrong .iqz-opt-lbl { background: #ef4444; color: #fff; }",
      ".iqz-exp-box { margin-top: 13px; padding: 12px 14px; border-radius: 14px; background: rgba(224,190,116,0.1); border: 1px solid rgba(224,190,116,0.38); font-size: 0.84rem; line-height: 1.7; color: var(--text); }",

      /* شاشة النتيجة والأخطاء */
      ".iqz-res-hero { text-align: center; padding: 24px 16px; border-radius: 22px; background: radial-gradient(circle at top, rgba(224,190,116,0.22), transparent 60%), var(--surface); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border)); display: flex; flex-direction: column; align-items: center; gap: 10px; }",
      ".iqz-ring { width: 136px; height: 136px; border-radius: 50%; display: grid; place-items: center; background: conic-gradient(var(--iqz-ring-clr, #10b981) calc(var(--iqz-pct, 0) * 1%), rgba(255,255,255,0.1) 0); padding: 10px; }",
      ".iqz-ring-in { width: 100%; height: 100%; border-radius: 50%; background: var(--surface, #0b1b15); display: flex; flex-direction: column; align-items: center; justify-content: center; }",
      ".iqz-ring-in strong { font-size: 1.65rem; color: var(--gold, #e0be74); font-weight: 900; line-height: 1.1; }",
      ".iqz-ring-in span { font-size: 0.78rem; color: var(--muted); font-weight: 700; }",
      ".iqz-mistake-card { padding: 13px 14px; border-radius: 16px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid rgba(239,68,68,0.34); display: flex; flex-direction: column; gap: 7px; }",
      ".iqz-m-row { font-size: 0.82rem; padding: 6px 10px; border-radius: 10px; line-height: 1.55; }",
      ".iqz-m-row.bad { background: rgba(239,68,68,0.14); color: #fca5a5; }",
      ".iqz-m-row.ok { background: rgba(16,185,129,0.14); color: #6ee7b7; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatIslamicQuizCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= رسم واجهة تبويب الأسئلة =================
  function renderQuizView() {
    const root = document.getElementById("islamicQuizRoot");
    const data = getData();
    if (!root || !data) return;

    // 1) شاشة التحميل
    if (view === "loading") {
      root.innerHTML =
        '<div class="iqz-res-hero" style="padding:46px 18px;">' +
          '<div style="font-size:44px;">🎯</div>' +
          '<h3 style="margin:0;color:var(--gold);font-family:\'Amiri\',serif;font-size:1.45rem;">' + esc(loadingMsg) + '</h3>' +
          '<p style="margin:0;font-size:0.84rem;color:var(--muted);">يتم اختيار أسئلة دقيقة ومتجددة بدون تكرار على منهج أهل السنة والجماعة...</p>' +
        '</div>';
      return;
    }

    // 2) شاشة الاختبار النشط
    if (view === "playing" && session) {
      const cur = session.questions[session.idx];
      if (!cur) { finishQuizNow(); return; }
      const total = session.questions.length;
      const catInfo = data.getCategoryInfo(cur.cat);
      const diffInfo = DIFF_INFO[cur.diff] || DIFF_INFO.medium;
      const pct = session.isInfinite ? 100 : Math.round(((session.idx + (session.answered ? 1 : 0)) / total) * 100);

      root.innerHTML = [
        '<div class="iqz-card" style="gap:10px;">',
        '  <div class="iqz-play-top">',
        '    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">',
        '      <span class="iqz-pill active" style="padding:5px 10px;font-size:0.76rem;cursor:default;">' + (session.isInfinite ? ("سؤال #" + (session.idx + 1) + " ∞") : ("سؤال " + (session.idx + 1) + " / " + total)) + '</span>',
        '      <span class="iqz-pill" style="padding:5px 10px;font-size:0.75rem;color:#6ee7b7;border-color:rgba(16,185,129,0.4);cursor:default;">✓ ' + session.correctCnt + '</span>',
        '      <span class="iqz-pill" style="padding:5px 10px;font-size:0.75rem;color:#fca5a5;border-color:rgba(239,68,68,0.4);cursor:default;">✕ ' + session.wrongList.length + '</span>',
        (session.streak >= 2 ? '<span class="iqz-pill" style="padding:5px 10px;font-size:0.75rem;color:#fbbf24;cursor:default;">🔥 ' + session.streak + '</span>' : ''),
        (cfg.useTimer ? '<span class="iqz-pill" id="iqzTimerPill" style="padding:5px 10px;font-size:0.76rem;color:#f4d88c;cursor:default;">⏱️ ' + session.timeLeft + ' ث</span>' : ''),
        '    </div>',
        '    <button type="button" class="iqz-pill" id="iqzFinishEarlyBtn" style="padding:5px 11px;font-size:0.75rem;border-color:rgba(239,68,68,0.4);color:#fca5a5;">' + (session.isInfinite ? "إنهاء وعرض النتيجة" : "✕ خروج") + '</button>',
        '  </div>',
        '  <div class="iqz-prog-track"><div class="iqz-prog-fill" style="width:' + pct + '%;"></div></div>',
        '</div>',

        '<div class="iqz-q-card">',
        '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
        '    <span style="font-size:0.76rem;font-weight:800;color:var(--gold);background:rgba(224,190,116,0.14);padding:3px 10px;border-radius:999px;">' + esc(catInfo.icon + " " + catInfo.fullName) + '</span>',
        '    <span style="font-size:0.74rem;font-weight:800;color:' + diffInfo.color + ';">' + diffInfo.icon + ' ' + diffInfo.label + (cur.ai ? " • ✨ متجدد" : "") + '</span>',
        '  </div>',
        '  <div class="iqz-q-text">' + esc(cur.q) + '</div>',
        '  <div class="iqz-opts-list">' +
            cur.options.map((opt, oi) => {
              let cls = "";
              if (session.answered) {
                if (oi === cur.ans) cls = "is-correct";
                else if (oi === session.chosen) cls = "is-wrong";
              }
              return '<button type="button" class="iqz-opt-btn ' + cls + '" data-iqz-opt="' + oi + '" ' + (session.answered ? "disabled" : "") + '>' +
                '<span class="iqz-opt-lbl">' + (ARABIC_LETTERS[oi] || (oi + 1)) + '</span>' +
                '<span style="flex:1;">' + esc(opt) + '</span>' +
                (session.answered && oi === cur.ans ? '<span style="font-weight:900;">✓</span>' : (session.answered && oi === session.chosen ? '<span style="font-weight:900;">✕</span>' : '')) +
              '</button>';
            }).join("") +
        '  </div>',
        (session.answered
          ? '<div class="iqz-exp-box">' +
              '<div style="font-weight:900;margin-bottom:4px;color:' + (session.chosen === cur.ans ? "#6ee7b7" : "#fca5a5") + ';">' +
                (session.chosen === cur.ans ? "✅ إجابة صحيحة! أحسنت ما شاء الله" : (session.chosen === -1 ? "⏱️ انتهى الوقت — الإجابة الصحيحة موضحة بالأخضر" : "❌ إجابة غير صحيحة — الصواب موضّح بالأخضر")) +
              '</div>' +
              '<div><strong>💡 الفائدة والدليل:</strong> ' + esc(cur.exp || "") + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;margin-top:13px;flex-wrap:wrap;">' +
              '<button type="button" class="iqz-start-cta" id="iqzNextBtn" style="flex:1;padding:12px;">' +
                (!session.isInfinite && session.idx + 1 >= total ? "🏆 عرض النتيجة النهائية ومراجعة الأخطاء" : "السؤال التالي ←") +
              '</button>' +
              (session.isInfinite ? '<button type="button" class="iqz-pill" id="iqzEndInfBtn" style="padding:12px 15px;">إنهاء وعرض التقرير</button>' : '') +
            '</div>'
          : ''),
        '</div>'
      ].join("\n");

      root.querySelectorAll("[data-iqz-opt]").forEach((btn) => {
        btn.onclick = () => handleAnswerChoice(Number(btn.dataset.iqzOpt));
      });
      document.getElementById("iqzNextBtn")?.addEventListener("click", goNextQuestion);
      document.getElementById("iqzEndInfBtn")?.addEventListener("click", finishQuizNow);
      document.getElementById("iqzFinishEarlyBtn")?.addEventListener("click", () => {
        if (session.isInfinite || session.idx > 0 || session.answered) finishQuizNow();
        else { stopTimer(); view = "setup"; session = null; renderQuizView(); }
      });
      return;
    }

    // 3) شاشة النتيجة التفصيلية ومراجعة الأخطاء
    if (view === "result" && session) {
      const tot = Math.max(1, session.finalTotal || session.questions.length);
      const ok = session.correctCnt;
      const bad = session.wrongList.length;
      const pct = Math.round((ok / tot) * 100);
      const ringClr = pct >= 85 ? "#10b981" : (pct >= 60 ? "#e0be74" : "#ef4444");
      let rankTxt = "تحتاج لمراجعة بسيطة — والقادم أفضل بإذن الله 💪";
      if (pct === 100) rankTxt = "ما شاء الله! العلامة الكاملة بدون أي خطأ 🏆✨";
      else if (pct >= 85) rankTxt = "ممتاز جداً! حصيلة علمية مباركة 🌟";
      else if (pct >= 70) rankTxt = "جيد جداً! واصل التقدم والمراجعة 🌿";

      const catEntries = Object.entries(session.catStats || {});
      const catBreakdownHtml = catEntries.length > 1
        ? '<div class="iqz-card">' +
            '<div class="iqz-sec-title"><h3>📊 نتيجتك في كل علم</h3></div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;">' +
              catEntries.map(([cid, st]) => {
                const ci = data.getCategoryInfo(cid);
                const cp = st.total ? Math.round((st.correct / st.total) * 100) : 0;
                return '<div class="iqz-stat-box">' +
                  '<small>' + esc(ci.icon + " " + ci.name) + '</small>' +
                  '<strong>' + st.correct + ' / ' + st.total + ' (' + cp + '%)</strong>' +
                '</div>';
              }).join("") +
            '</div>' +
          '</div>'
        : '';

      const mistakesHtml = session.wrongList.length
        ? '<div class="iqz-card">' +
            '<div class="iqz-sec-title">' +
              '<h3>🔍 مراجعة الأخطاء (' + session.wrongList.length + ' ' + (session.wrongList.length === 1 ? "خطأ" : "أخطاء") + ')</h3>' +
              '<button type="button" class="iqz-pill active" id="iqzRetryMistakesBtn" style="padding:6px 12px;font-size:0.76rem;">🔁 أعد اختبار أخطائي فقط</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:10px;">' +
              session.wrongList.map((m, mi) => {
                const ci = data.getCategoryInfo(m.qObj.cat);
                return '<div class="iqz-mistake-card">' +
                  '<div style="font-size:0.72rem;color:var(--gold);font-weight:800;">' + (mi + 1) + ') ' + esc(ci.icon + " " + ci.name) + '</div>' +
                  '<div style="font-family:\'Amiri\',serif;font-size:1.08rem;font-weight:700;line-height:1.7;white-space:pre-line;">' + esc(m.qObj.q) + '</div>' +
                  '<div class="iqz-m-row bad">❌ <strong>إجابتك:</strong> ' + esc(m.chosenText) + '</div>' +
                  '<div class="iqz-m-row ok">✅ <strong>الإجابة الصحيحة:</strong> ' + esc(m.correctText) + '</div>' +
                  (m.qObj.exp ? '<div style="font-size:0.78rem;color:var(--muted);line-height:1.6;">💡 ' + esc(m.qObj.exp) + '</div>' : '') +
                '</div>';
              }).join("") +
            '</div>' +
          '</div>'
        : '<div class="iqz-card" style="text-align:center;border-color:rgba(16,185,129,0.45);background:rgba(16,185,129,0.08);">' +
            '<div style="font-size:32px;">🏆</div>' +
            '<strong style="color:#6ee7b7;font-size:1rem;">أحسنت! لم تخطئ في أي سؤال في هذا الاختبار 🎉</strong>' +
          '</div>';

      root.innerHTML = [
        '<div class="iqz-res-hero">',
        '  <div class="iqz-ring" style="--iqz-pct:' + pct + ';--iqz-ring-clr:' + ringClr + ';">',
        '    <div class="iqz-ring-in">',
        '      <strong>' + ok + ' / ' + tot + '</strong>',
        '      <span>' + pct + '%</span>',
        '    </div>',
        '  </div>',
        '  <h3 style="margin:4px 0 0;font-family:\'Amiri\',serif;font-size:1.45rem;color:var(--gold);">' + esc(rankTxt) + '</h3>',
        '  <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;font-size:0.82rem;color:var(--muted);">',
        '    <span style="color:#6ee7b7;font-weight:800;">✓ إجابات صحيحة: ' + ok + '</span>',
        '    <span style="color:#fca5a5;font-weight:800;">✕ أخطاء: ' + bad + '</span>',
        '    <span style="color:#fbbf24;font-weight:800;">🔥 أعلى سلسلة: ' + session.maxStreak + '</span>',
        '  </div>',
        '  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;margin-top:8px;">',
        '    <button type="button" class="iqz-start-cta" id="iqzNewSameBtn" style="flex:1;min-width:190px;padding:12px;">✨ اختبار جديد بأسئلة جديدة</button>',
        '    <button type="button" class="iqz-pill" id="iqzShareResBtn" style="padding:12px 15px;">📤 مشاركة النتيجة</button>',
        '    <button type="button" class="iqz-pill" id="iqzBackSetupBtn" style="padding:12px 15px;">⚙️ تغيير الأقسام</button>',
        '  </div>',
        '</div>',
        catBreakdownHtml,
        mistakesHtml
      ].join("\n");

      document.getElementById("iqzNewSameBtn")?.addEventListener("click", () => startNewQuiz(null, false));
      document.getElementById("iqzBackSetupBtn")?.addEventListener("click", () => { view = "setup"; session = null; renderQuizView(); });
      document.getElementById("iqzRetryMistakesBtn")?.addEventListener("click", () => {
        const wrongQs = session.wrongList.map((m) => m.qObj);
        if (wrongQs.length) startNewQuiz(wrongQs, true);
      });
      document.getElementById("iqzShareResBtn")?.addEventListener("click", () => {
        const txt = "🎯 نتيجتي في مسابقة العلوم الشرعية على «منصة تلاوات»:\n✅ " + ok + " من " + tot + " (" + pct + "%)\n🔥 أعلى سلسلة متتالية: " + session.maxStreak + "\n— اختبر علمك في القرآن والسيرة والفقه والعقيدة على منصة تلاوات 🌿";
        if (navigator.share) navigator.share({ title: "نتيجتي في منصة تلاوات", text: txt }).catch(() => {});
        else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => notify("تم نسخ النتيجة للمشاركة ✓")).catch(() => {});
      });
      return;
    }

    // 4) الشاشة الرئيسية لإعداد الاختبار (اختيار العلوم + فروع القرآن + الصعوبة + العدد)
    const quranCats = data.CATEGORIES.filter((c) => c.parent === "quran");
    const mainCats = data.CATEGORIES.filter((c) => c.parent !== "quran");
    const accPct = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;

    const renderTile = (c) => {
      const sel = cfg.selectedCats.includes(c.id);
      return '<button type="button" class="iqz-cat-tile ' + (sel ? "selected" : "") + '" data-iqz-cat="' + esc(c.id) + '">' +
        '<div class="iqz-cat-top"><span class="iqz-cat-ico">' + c.icon + '</span><span class="iqz-cat-chk">' + (sel ? "✓" : "") + '</span></div>' +
        '<div class="iqz-cat-name">' + esc(c.name) + '</div>' +
        '<div class="iqz-cat-desc">' + esc(c.desc) + '</div>' +
      '</button>';
    };

    root.innerHTML = [
      '<div class="iqz-hero">',
      '  <div>',
      '    <h2>ميدان الأسئلة والمسابقات الشرعية 🎯</h2>',
      '    <p>اختر علماً واحداً أو ادمج عدة علوم معاً، حدّد الصعوبة وعدد الأسئلة، واختبر علمك بعدد <strong>غير محدود</strong> من الأسئلة المتجددة في القرآن والسيرة والفقه والتوحيد والعقيدة.</p>',
      '  </div>',
      '  <div class="iqz-stats-strip">',
      '    <div class="iqz-stat-box"><small>الاختبارات المكتملة</small><strong>' + stats.exams + '</strong></div>',
      '    <div class="iqz-stat-box"><small>الأسئلة المُجابة</small><strong>' + stats.answered + '</strong></div>',
      '    <div class="iqz-stat-box"><small>نسبة الدقة</small><strong>' + accPct + '%</strong></div>',
      '    <div class="iqz-stat-box"><small>أطول سلسلة صحيحة</small><strong>🔥 ' + stats.bestStreak + '</strong></div>',
      '  </div>',
      '</div>',

      /* 1) اختيار العلوم الشرعية */
      '<div class="iqz-card">',
      '  <div class="iqz-sec-title">',
      '    <h3>1️⃣ اختر القسم أو ادمج عدة علوم معاً (' + cfg.selectedCats.length + ' محدّد)</h3>',
      '    <div style="display:flex;gap:5px;flex-wrap:wrap;">',
      '      <button type="button" class="iqz-pill" id="iqzSelAllBtn" style="padding:5px 10px;font-size:0.73rem;">✨ دمج الكل</button>',
      '      <button type="button" class="iqz-pill" id="iqzSelQuranBtn" style="padding:5px 10px;font-size:0.73rem;">📖 علوم القرآن</button>',
      '      <button type="button" class="iqz-pill" id="iqzClearSelBtn" style="padding:5px 10px;font-size:0.73rem;">مسح</button>',
      '    </div>',
      '  </div>',

      '  <div class="iqz-quran-box">',
      '    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
      '      <strong style="font-size:0.88rem;color:#6ee7b7;">📖 القرآن الكريم (اختر الفرع الذي تريده أو كلها معاً)</strong>',
      '    </div>',
      '    <div class="iqz-cat-grid">' + quranCats.map(renderTile).join("") + '</div>',
      '  </div>',

      '  <div class="iqz-cat-grid">' + mainCats.map(renderTile).join("") + '</div>',
      '</div>',

      /* 2) مستوى الصعوبة + عدد الأسئلة */
      '<div class="iqz-card">',
      '  <div class="iqz-sec-title"><h3>2️⃣ مستوى الصعوبة</h3></div>',
      '  <div class="iqz-pills-row">' +
          ["easy", "medium", "hard", "mixed"].map((d) =>
            '<button type="button" class="iqz-pill ' + (cfg.difficulty === d ? "active" : "") + '" data-iqz-diff="' + d + '">' + DIFF_INFO[d].icon + ' ' + DIFF_INFO[d].label + '</button>'
          ).join("") +
      '  </div>',

      '  <div class="iqz-sec-title" style="margin-top:6px;"><h3>3️⃣ عدد الأسئلة في الاختبار</h3></div>',
      '  <div class="iqz-pills-row">' +
          [5, 10, 15, 20, 30].map((n) =>
            '<button type="button" class="iqz-pill ' + (!cfg.infinite && cfg.count === n ? "active" : "") + '" data-iqz-cnt="' + n + '">' + n + ' أسئلة</button>'
          ).join("") +
          '<button type="button" class="iqz-pill ' + (cfg.infinite ? "active" : "") + '" id="iqzInfBtn">∞ لا نهائي</button>' +
          '<div style="display:inline-flex;align-items:center;gap:5px;">' +
            '<input type="number" id="iqzCustomCntInp" min="1" max="100" value="' + (cfg.infinite ? "" : cfg.count) + '" placeholder="عدد مخصص..." class="input-search" style="width:112px;padding:7px 9px;font-size:0.8rem;text-align:center;" />' +
          '</div>' +
      '  </div>',

      '  <div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:6px;border-top:1px dashed var(--border);">',
      '    <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.8rem;color:var(--text);cursor:pointer;">',
      '      <input type="checkbox" id="iqzAiChk" ' + (cfg.useAiInfinite ? "checked" : "") + ' style="width:16px;height:16px;accent-color:#10b981;" />',
      '      <span>✨ أسئلة متجددة لا نهائية (توليد ذكي فوري + بنك أوفلاين)</span>',
      '    </label>',
      '    <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.8rem;color:var(--text);cursor:pointer;">',
      '      <input type="checkbox" id="iqzTimerChk" ' + (cfg.useTimer ? "checked" : "") + ' style="width:16px;height:16px;accent-color:#e0be74;" />',
      '      <span>⏱️ مؤقت 25 ثانية لكل سؤال</span>',
      '    </label>',
      '  </div>',

      '  <button type="button" class="iqz-start-cta" id="iqzStartBtn">' +
          '🚀 ابدأ الاختبار الآن (' + (cfg.infinite ? "وضع لا نهائي ∞" : (cfg.count + " أسئلة")) + ' • ' + DIFF_INFO[cfg.difficulty].label + ')' +
      '  </button>',
      '</div>'
    ].join("\n");

    root.querySelectorAll("[data-iqz-cat]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.iqzCat;
        if (cfg.selectedCats.includes(id)) {
          cfg.selectedCats = cfg.selectedCats.filter((x) => x !== id);
        } else {
          cfg.selectedCats = [...cfg.selectedCats, id];
        }
        renderQuizView();
      };
    });
    document.getElementById("iqzSelAllBtn").onclick = () => {
      cfg.selectedCats = data.CATEGORIES.map((c) => c.id);
      renderQuizView();
    };
    document.getElementById("iqzSelQuranBtn").onclick = () => {
      cfg.selectedCats = ["quran_hifz", "quran_tafsir", "quran_asbab"];
      renderQuizView();
    };
    document.getElementById("iqzClearSelBtn").onclick = () => {
      cfg.selectedCats = [];
      renderQuizView();
    };
    root.querySelectorAll("[data-iqz-diff]").forEach((btn) => {
      btn.onclick = () => { cfg.difficulty = btn.dataset.iqzDiff; renderQuizView(); };
    });
    root.querySelectorAll("[data-iqz-cnt]").forEach((btn) => {
      btn.onclick = () => { cfg.infinite = false; cfg.count = Number(btn.dataset.iqzCnt) || 10; renderQuizView(); };
    });
    document.getElementById("iqzInfBtn").onclick = () => { cfg.infinite = true; renderQuizView(); };
    document.getElementById("iqzCustomCntInp").onchange = (e) => {
      const v = Math.max(1, Math.min(100, Number(e.target.value) || 10));
      cfg.infinite = false;
      cfg.count = v;
      renderQuizView();
    };
    document.getElementById("iqzAiChk").onchange = (e) => { cfg.useAiInfinite = e.target.checked; };
    document.getElementById("iqzTimerChk").onchange = (e) => { cfg.useTimer = e.target.checked; };
    document.getElementById("iqzStartBtn").onclick = () => startNewQuiz(null, false);
  }

  function mountIslamicQuiz() {
    injectStyles();

    // إضافة بطاقة اختصار سريعة في الشاشة الرئيسية (#homeQuickHub)
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-quiz="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-quiz="1">' +
          '<span class="qh-ico">🎯</span>' +
          '<strong>الأسئلة</strong><small>مسابقات شرعية ∞</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-quiz="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="quiz"]')?.click();
      };
    }

    renderQuizView();
    window.openTilawatQuizTab = () => {
      document.querySelector('.nav-btn[data-tab="quiz"]')?.click();
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountIslamicQuiz, 160));
  } else {
    setTimeout(mountIslamicQuiz, 160);
  }
})();
