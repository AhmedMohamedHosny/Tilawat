// js/core/khushoo-focus-cinema-v191.js — خلوة الخشوع والإنجاز السينمائية (v191)
// وضع ملء الشاشة للخشوع والعمل العميق: 5 مشاهد سماوية حية + تلاوة آية بآية بخط مصحف المدينة + مؤقت إنجاز Pomodoro + صوت طبيعة أوفلاين + عدّاد الصلاة الحي
(function () {
  "use strict";
  if (window.__TILAWAT_KHUSHOO_CINEMA_V191__) return;
  window.__TILAWAT_KHUSHOO_CINEMA_V191__ = true;

  const STATS_KEY = "tilawat_khushoo_stats_v1";
  const PREFS_KEY = "tilawat_khushoo_prefs_v1";

  const KHUSHOO_RECITERS = [
    { id: "Minshawy_Murattal_128kbps", name: "الشيخ محمد صديق المنشاوي" },
    { id: "Husary_128kbps", name: "الشيخ محمود خليل الحصري" },
    { id: "Alafasy_128kbps", name: "الشيخ مشاري راشد العفاسي" },
    { id: "Abdul_Basit_Murattal_192kbps", name: "الشيخ عبد الباسط عبد الصمد" },
    { id: "MaherAlMuaiqly128kbps", name: "الشيخ ماهر المعيقلي" },
    { id: "Yasser_Ad-Dussary_128kbps", name: "الشيخ ياسر الدوسري" }
  ];

  const SCENES = [
    { id: "night", label: "ليلة السكينة" },
    { id: "rain", label: "مطر هادئ" },
    { id: "dawn", label: "فجر الحرم" },
    { id: "dusk", label: "غسق دافئ" },
    { id: "amoled", label: "أسود AMOLED" }
  ];

  const OFFLINE_TRANQUIL_AYAT = [
    { surah: 13, ayah: 28, surahName: "الرعد", text: "الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", tafsir: "طمأنينة القلب وسكينته الحقيقية إنما تُنال بذكر الله وتلاوة كتابه والإقبال عليه." },
    { surah: 94, ayah: 5, surahName: "الشرح", text: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا", tafsir: "بشارة ربانية عظيمة أن كل ضيق وشدة يصحبها فرج قريب ويسر متضاعف." },
    { surah: 65, ayah: 3, surahName: "الطلاق", text: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ", tafsir: "من فوّض أمره إلى الله مع الأخذ بالأسباب كفاه الله ما أهمّه وهيّأ له أسباب التوفيق." },
    { surah: 2, ayah: 186, surahName: "البقرة", text: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ", tafsir: "قرب الله من عبده الداعي بلا واسطة؛ يجيب دعاءه ويلبّي رجاءه متى أخلص وأقبل." },
    { surah: 20, ayah: 114, surahName: "طه", text: "وَقُل رَّبِّ زِدْنِي عِلْمًا", tafsir: "أعظم دعاء لطالب العلم والمنجز؛ فالعلم النافع يزيد القرب من الله ويبارك في العمل." },
    { surah: 93, ayah: 5, surahName: "الضحى", text: "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ", tafsir: "وعد كريم من الله بالعطاء الجزيل والرضا التام في الدنيا والآخرة." },
    { surah: 39, ayah: 53, surahName: "الزمر", text: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا", tafsir: "أرجى آية في كتاب الله؛ باب التوبة والرحمة مفتوح دائماً لمن تاب وأناب." },
    { surah: 29, ayah: 69, surahName: "العنكبوت", text: "وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّهَ لَمَعَ الْمُحْسِنِينَ", tafsir: "من بذل جهده بإخلاص في طلب الخير والعلم والإتقان وفّقه الله وفتح له أبواب الهداية." },
    { surah: 2, ayah: 286, surahName: "البقرة", text: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا", tafsir: "رحمة الله بعباده أن شريعته وأقداره على قدر طاقتهم، مع عونه ولطفه بهم." },
    { surah: 14, ayah: 7, surahName: "إبراهيم", text: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ", tafsir: "شكر النعم بالقلب واللسان والعمل الصالح سبب أكيد لدوامها والبركة والزيادة فيها." },
    { surah: 48, ayah: 4, surahName: "الفتح", text: "هُوَ الَّذِي أَنزَلَ السَّكِينَةَ فِي قُلُوبِ الْمُؤْمِنِينَ لِيَزْدَادُوا إِيمَانًا مَّعَ إِيمَانِهِمْ", tafsir: "السكينة جند من جنود الله ينزله على قلب المؤمن فيثبته ويذهب عنه القلق والتشتت." },
    { surah: 3, ayah: 173, surahName: "آل عمران", text: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ", tafsir: "كلمة التفويض والثبات التي يطمئن بها القلب وتنقلب بها المحن إلى منح وفضل." }
  ];

  const SURAHS_FALLBACK = [
    [1,"الفاتحة",7],[2,"البقرة",286],[3,"آل عمران",200],[12,"يوسف",111],[13,"الرعد",43],
    [14,"إبراهيم",52],[18,"الكهف",110],[19,"مريم",98],[20,"طه",135],[25,"الفرقان",77],
    [31,"لقمان",34],[36,"يس",83],[39,"الزمر",75],[48,"الفتح",29],[50,"ق",45],
    [55,"الرحمن",78],[56,"الواقعة",96],[67,"الملك",30],[73,"المزمل",20],[78,"النبأ",40],
    [87,"الأعلى",19],[93,"الضحى",11],[94,"الشرح",8],[112,"الإخلاص",4]
  ];

  function getSurahsList() {
    if (Array.isArray(window.TILAWAT_SURAHS) && window.TILAWAT_SURAHS.length >= 114) {
      return window.TILAWAT_SURAHS.map((s) => ({
        id: Number(s.id || s[0]),
        name: String(s.name || s[1]),
        ayahs: Number(s.ayahs || s[2] || 7)
      }));
    }
    return SURAHS_FALLBACK.map(([id, name, ayahs]) => ({ id, name, ayahs }));
  }

  function pad3(n) { return String(n).padStart(3, "0"); }
  function esc(s) { return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])); }
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }

  function loadPrefs() {
    try {
      return Object.assign({
        scene: "night",
        reciterId: KHUSHOO_RECITERS[0].id,
        surahId: 18,
        showTafsir: true,
        focusMins: 25,
        ambientType: "off",
        ambientVol: 0.16,
        intention: ""
      }, JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"));
    } catch {
      return { scene: "night", reciterId: KHUSHOO_RECITERS[0].id, surahId: 18, showTafsir: true, focusMins: 25, ambientType: "off", ambientVol: 0.16, intention: "" };
    }
  }

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
  }

  function loadStats() {
    const tk = todayKey();
    try {
      const s = JSON.parse(localStorage.getItem(STATS_KEY) || "null");
      if (s && s.date === tk) return s;
      return { date: tk, sessions: 0, minutes: 0, totalSessions: Number(s?.totalSessions || 0) };
    } catch {
      return { date: tk, sessions: 0, minutes: 0, totalSessions: 0 };
    }
  }

  function saveStats() {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch {}
  }

  let prefs = loadPrefs();
  let stats = loadStats();
  let isOpen = false;
  let wakeLockRef = null;

  // حالة التلاوة آية بآية
  const surahTextCache = new Map();
  let khAudio = null;
  let isReciting = false;
  let curSurahAyat = [];
  let curAyahIdx = 0;
  let offlineAyahIdx = 0;
  let offlineRotateTimer = null;

  // حالة مؤقت الإنجاز (Pomodoro / Focus)
  let timerTotalSec = (prefs.focusMins || 25) * 60;
  let timerLeftSec = timerTotalSec;
  let timerRunning = false;
  let timerInterval = null;
  let isBreakPhase = false;
  let breakIstighfarCount = 0;

  // حالة صوت الطبيعة أوفلاين (Web Audio)
  let ambCtx = null;
  let ambSrc = null;
  let ambGain = null;

  // حالة الخلفية الحية (Canvas) والإخفاء التلقائي (Zen Auto-Dim)
  let canvasRaf = null;
  let particles = [];
  let idleTimer = null;
  let hudClockTimer = null;

  // ================= 1. تحميل خط مصحف المدينة الأصلي أوفلاين =================
  async function ensureMadinahFont() {
    if (window.__KH91_FONT_READY__) return;
    const urls = [
      "https://verses.quran.foundation/fonts/quran/hafs/uthmanic_hafs/UthmanicHafs1Ver18.woff2",
      "https://cdn.jsdelivr.net/gh/thetruetruth/quran-data-kfgqpc@main/hafs/font/hafs.18.woff2"
    ];
    for (const u of urls) {
      try {
        let buf = null;
        if ("caches" in window) {
          const c = await caches.open("tilawat-mushaf-fonts-v1");
          let hit = await c.match(u);
          if (!hit) {
            const fr = await fetch(u, { mode: "cors" });
            if (fr.ok) { c.put(u, fr.clone()); hit = fr; }
          }
          if (hit) buf = await hit.arrayBuffer();
        } else {
          const r = await fetch(u, { mode: "cors" });
          if (r.ok) buf = await r.arrayBuffer();
        }
        if (buf && buf.byteLength > 20000) {
          const face = new FontFace("KFGQPC Uthmanic Hafs", buf, { weight: "400", style: "normal" });
          await face.load();
          document.fonts.add(face);
          window.__KH91_FONT_READY__ = true;
          return;
        }
      } catch {}
    }
  }

  // ================= 2. محرك صوت الطبيعة الهادئ ونغمة نهاية الجلسة أوفلاين =================
  function stopAmbientSound() {
    if (ambSrc) { try { ambSrc.stop(); ambSrc.disconnect(); } catch {} ambSrc = null; }
  }

  function startAmbientSound(type) {
    stopAmbientSound();
    if (!type || type === "off") return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ambCtx) ambCtx = new AC();
      if (ambCtx.state === "suspended") ambCtx.resume();
      const sr = ambCtx.sampleRate;
      const len = sr * 4;
      const buf = ambCtx.createBuffer(2, len, sr);
      for (let c = 0; c < 2; c++) {
        const out = buf.getChannelData(c);
        let b0 = 0, b1 = 0, b2 = 0, last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (type === "rain") {
            b0 = 0.996 * b0 + w * 0.029;
            b1 = 0.982 * b1 + w * 0.031;
            b2 = 0.946 * b2 + w * 0.042;
            out[i] = (b0 + b1 + b2 + w * 0.022) * 0.34;
          } else if (type === "ocean") {
            last = (last + 0.017 * w) / 1.017;
            const env = 0.38 + 0.62 * Math.pow(0.5 + 0.5 * Math.sin((i / sr) * Math.PI * 0.5 + c * 0.45), 1.5);
            out[i] = last * 2.35 * env;
          } else {
            last = (last + 0.011 * w) / 1.011;
            out[i] = last * 1.85 * (0.55 + 0.45 * Math.sin((i / sr) * Math.PI * 0.5 + c * 0.6));
          }
        }
      }
      const src = ambCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = ambCtx.createGain();
      g.gain.value = prefs.ambientVol || 0.16;
      src.connect(g);
      g.connect(ambCtx.destination);
      src.start();
      ambSrc = src;
      ambGain = g;
    } catch {}
  }

  function playGentleCompletionChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = ambCtx || new AC();
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      [528, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.22);
        g.gain.setValueAtTime(0.0001, now + idx * 0.22);
        g.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.22 + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.22 + 1.4);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + idx * 0.22);
        osc.stop(now + idx * 0.22 + 1.5);
      });
    } catch {}
  }

  // ================= 3. محرك جلب وعرض السورة والآيات + التلاوة آية بآية =================
  async function loadSurahWithTafsir(surahId) {
    const sid = Number(surahId) || 18;
    if (surahTextCache.has(sid)) return surahTextCache.get(sid);

    const sMeta = getSurahsList().find((x) => x.id === sid) || { id: sid, name: "السورة " + sid, ayahs: 7 };
    if (!navigator.onLine) return null;

    try {
      const [r1, r2] = await Promise.all([
        fetch("https://api.alquran.cloud/v1/surah/" + sid + "/quran-uthmani"),
        fetch("https://api.alquran.cloud/v1/surah/" + sid + "/ar.muyassar").catch(() => null)
      ]);
      if (!r1.ok) return null;
      const j1 = await r1.json();
      const j2 = (r2 && r2.ok) ? await r2.json().catch(() => null) : null;
      const tMap = new Map();
      (j2?.data?.ayahs || []).forEach((a) => tMap.set(a.numberInSurah, String(a.text || "").replace(/<[^>]+>/g, "").trim()));

      const ayahs = (j1?.data?.ayahs || []).map((a) => ({
        surah: sid,
        surahName: sMeta.name,
        ayah: a.numberInSurah,
        text: String(a.text || "").replace(/[\uFD3E\uFD3F]/g, "").trim(),
        tafsir: tMap.get(a.numberInSurah) || ""
      }));
      if (ayahs.length) {
        surahTextCache.set(sid, ayahs);
        return ayahs;
      }
    } catch {}
    return null;
  }

  function displayAyahOnStage(ayahObj) {
    const card = document.getElementById("kh91AyahCard");
    const txtEl = document.getElementById("kh91AyahText");
    const metaEl = document.getElementById("kh91AyahMeta");
    const tafEl = document.getElementById("kh91TafsirLine");
    if (!ayahObj || !txtEl) return;

    card?.classList.add("fading");
    setTimeout(() => {
      txtEl.textContent = "﴿ " + ayahObj.text + " ﴾";
      if (metaEl) metaEl.textContent = "سورة " + ayahObj.surahName + " • الآية " + ayahObj.ayah;
      if (tafEl) {
        if (prefs.showTafsir && ayahObj.tafsir) {
          tafEl.textContent = ayahObj.tafsir;
          tafEl.classList.remove("hidden");
        } else {
          tafEl.classList.add("hidden");
        }
      }
      card?.classList.remove("fading");
    }, 160);
  }

  function ensureKhAudio() {
    if (khAudio) return khAudio;
    khAudio = document.createElement("audio");
    khAudio.preload = "auto";
    khAudio.addEventListener("ended", () => {
      if (!isReciting) return;
      if (curSurahAyat.length) {
        curAyahIdx = (curAyahIdx + 1) % curSurahAyat.length;
        playCurrentAyah(true);
      }
    });
    khAudio.addEventListener("error", () => {
      if (!isReciting) return;
      isReciting = false;
      syncPlayBtnUI();
      notify("تعذر تشغيل صوت الآية — تأكد من الاتصال بالإنترنت أو اختر قارئاً آخر.");
    });
    return khAudio;
  }

  function syncPlayBtnUI() {
    const btn = document.getElementById("kh91PlayBtn");
    if (!btn) return;
    btn.innerHTML = isReciting
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
    btn.title = isReciting ? "إيقاف التلاوة" : "تشغيل التلاوة آية بآية";
  }

  async function selectSurahForKhushoo(surahId, autoPlay = false) {
    prefs.surahId = Number(surahId) || 18;
    savePrefs();
    const ayahs = await loadSurahWithTafsir(prefs.surahId);
    if (ayahs && ayahs.length) {
      curSurahAyat = ayahs;
      curAyahIdx = 0;
      displayAyahOnStage(curSurahAyat[0]);
      if (autoPlay) playCurrentAyah(true);
    } else {
      curSurahAyat = [];
      displayAyahOnStage(OFFLINE_TRANQUIL_AYAT[offlineAyahIdx % OFFLINE_TRANQUIL_AYAT.length]);
    }
  }

  async function playCurrentAyah(forceStart = false) {
    // إيقاف المشغّل الرئيسي للمنصة حتى لا يتداخل صوتان
    const mainAud = document.getElementById("audioElement");
    if (mainAud && !mainAud.paused) {
      try { mainAud.pause(); } catch {}
    }

    if (!curSurahAyat.length) {
      await selectSurahForKhushoo(prefs.surahId, false);
    }
    if (!curSurahAyat.length) {
      notify("أنت في وضع الأوفلاين — يتم عرض آيات السكينة تلقائياً مع صوت الطبيعة ✓");
      return;
    }

    const ay = curSurahAyat[curAyahIdx];
    displayAyahOnStage(ay);
    const aud = ensureKhAudio();
    const url = "https://everyayah.com/data/" + prefs.reciterId + "/" + pad3(ay.surah) + pad3(ay.ayah) + ".mp3";
    if (aud.src !== url || forceStart) {
      aud.src = url;
    }
    try {
      await aud.play();
      isReciting = true;
    } catch {
      isReciting = false;
    }
    syncPlayBtnUI();
  }

  function pauseKhushooRecitation() {
    isReciting = false;
    if (khAudio) { try { khAudio.pause(); } catch {} }
    syncPlayBtnUI();
  }

  function stepAyah(delta) {
    if (curSurahAyat.length) {
      curAyahIdx = (curAyahIdx + delta + curSurahAyat.length) % curSurahAyat.length;
      if (isReciting) playCurrentAyah(true);
      else displayAyahOnStage(curSurahAyat[curAyahIdx]);
    } else {
      offlineAyahIdx = (offlineAyahIdx + delta + OFFLINE_TRANQUIL_AYAT.length) % OFFLINE_TRANQUIL_AYAT.length;
      displayAyahOnStage(OFFLINE_TRANQUIL_AYAT[offlineAyahIdx]);
    }
  }

  // ================= 4. مؤقت الإنجاز والتركيز (Pomodoro + استراحة الاستغفار) =================
  function renderTimerUI() {
    const digEl = document.getElementById("kh91TimerDigits");
    const phaseEl = document.getElementById("kh91TimerPhase");
    const ringEl = document.getElementById("kh91FocusRingCircle");
    const startBtn = document.getElementById("kh91TimerStartBtn");
    const statsEl = document.getElementById("kh91StatsHud");

    if (statsEl) {
      statsEl.innerHTML = '<span>إنجاز اليوم:</span> <strong>' + stats.sessions + ' جلسة • ' + stats.minutes + ' د</strong>';
    }

    if (prefs.focusMins === 0 && !isBreakPhase) {
      const now = new Date();
      if (digEl) digEl.textContent = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      if (phaseEl) phaseEl.textContent = "وضع حر";
      if (ringEl) ringEl.setAttribute("stroke-dashoffset", "0");
      if (startBtn) startBtn.textContent = "وضع حر";
      return;
    }

    const mins = Math.floor(Math.max(0, timerLeftSec) / 60);
    const secs = Math.max(0, timerLeftSec) % 60;
    if (digEl) digEl.textContent = String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
    if (phaseEl) phaseEl.textContent = isBreakPhase ? "استراحة ذكر" : (timerRunning ? "قيد الإنجاز" : "جاهز للبدء");

    const r = 42;
    const circ = 2 * Math.PI * r;
    const pct = timerTotalSec > 0 ? Math.max(0, Math.min(1, timerLeftSec / timerTotalSec)) : 1;
    if (ringEl) {
      ringEl.setAttribute("stroke-dasharray", circ.toFixed(1));
      ringEl.setAttribute("stroke-dashoffset", (circ * (1 - pct)).toFixed(1));
      ringEl.setAttribute("stroke", isBreakPhase ? "#34d399" : "#e6c67c");
    }
    if (startBtn) {
      startBtn.textContent = timerRunning ? "⏸ إيقاف مؤقت" : (timerLeftSec < timerTotalSec ? "▶ متابعة الجلسة" : "▶ ابدأ الجلسة");
    }
  }

  function setFocusPreset(mins) {
    stopFocusTimer();
    isBreakPhase = false;
    document.getElementById("kh91BreakBanner")?.classList.add("hidden");
    prefs.focusMins = Number(mins) || 0;
    savePrefs();
    timerTotalSec = Math.max(60, prefs.focusMins * 60);
    timerLeftSec = timerTotalSec;
    document.querySelectorAll("[data-kh91-mins]").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.kh91Mins) === prefs.focusMins);
    });
    renderTimerUI();
  }

  function stopFocusTimer() {
    timerRunning = false;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  }

  function startOrToggleFocusTimer() {
    if (prefs.focusMins === 0 && !isBreakPhase) {
      setFocusPreset(25);
    }
    if (timerRunning) {
      stopFocusTimer();
      renderTimerUI();
      return;
    }
    timerRunning = true;
    renderTimerUI();
    timerInterval = setInterval(() => {
      if (!timerRunning) return;
      timerLeftSec--;
      if (timerLeftSec <= 0) {
        stopFocusTimer();
        playGentleCompletionChime();
        if (!isBreakPhase) {
          stats = loadStats();
          stats.sessions += 1;
          stats.totalSessions += 1;
          stats.minutes += (prefs.focusMins || 25);
          saveStats();
          isBreakPhase = true;
          breakIstighfarCount = 0;
          timerTotalSec = 5 * 60;
          timerLeftSec = 5 * 60;
          showBreakBanner();
          notify("ما شاء الله! أتممت جلسة إنجاز بنجاح — خذ استراحة 5 دقائق للاستغفار وشرب الماء ✓");
        } else {
          isBreakPhase = false;
          document.getElementById("kh91BreakBanner")?.classList.add("hidden");
          timerTotalSec = (prefs.focusMins || 25) * 60;
          timerLeftSec = timerTotalSec;
          notify("انتهت الاستراحة — جاهز لجلسة إنجاز جديدة بسم الله ✓");
        }
      }
      renderTimerUI();
    }, 1000);
  }

  function showBreakBanner() {
    const b = document.getElementById("kh91BreakBanner");
    if (!b) return;
    b.classList.remove("hidden");
    const cnt = document.getElementById("kh91BreakIstighfarBtn");
    if (cnt) cnt.textContent = "أستغفر الله العظيم (" + breakIstighfarCount + " / 33)";
  }

  // ================= 5. الخلفية الحية على Canvas (نجوم • مطر • غبار ذهبي • سكون) =================
  function initCanvasParticles(W, H) {
    const sc = prefs.scene || "night";
    const count = sc === "rain" ? 85 : (sc === "amoled" ? 18 : 56);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: sc === "rain" ? (1 + Math.random() * 1.2) : (0.7 + Math.random() * 1.9),
      vx: sc === "rain" ? -1.4 : (Math.random() - 0.5) * 0.18,
      vy: sc === "rain" ? (7.5 + Math.random() * 5.5) : (sc === "dawn" ? -(0.12 + Math.random() * 0.25) : (Math.random() - 0.5) * 0.14),
      len: 12 + Math.random() * 16,
      alpha: 0.15 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function startCanvasAnimation() {
    stopCanvasAnimation();
    const cv = document.getElementById("kh91Canvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const resize = () => {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      initCanvasParticles(cv.width, cv.height);
    };
    resize();
    cv._onResize = resize;
    window.addEventListener("resize", resize);

    let lastT = 0;
    const loop = (now) => {
      if (!isOpen) return;
      canvasRaf = requestAnimationFrame(loop);
      if (now - lastT < 30) return; // ~33fps ناعمة وخفيفة على البطارية
      lastT = now;

      const W = cv.width, H = cv.height;
      const sc = prefs.scene || "night";
      ctx.clearRect(0, 0, W, H);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.035;

        if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
        if (p.x < -20) p.x = W + 20;
        if (p.x > W + 20) p.x = -20;

        if (sc === "rain") {
          ctx.strokeStyle = "rgba(186, 230, 253, " + (p.alpha * 0.34).toFixed(2) + ")";
          ctx.lineWidth = p.r * 0.75;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 2.2, p.y + p.len);
          ctx.stroke();
        } else {
          const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase));
          const color = sc === "dawn" || sc === "dusk"
            ? "rgba(243, 213, 141, " + (p.alpha * tw * 0.55).toFixed(2) + ")"
            : "rgba(235, 245, 240, " + (p.alpha * tw * 0.62).toFixed(2) + ")";
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    canvasRaf = requestAnimationFrame(loop);
  }

  function stopCanvasAnimation() {
    if (canvasRaf) { cancelAnimationFrame(canvasRaf); canvasRaf = null; }
    const cv = document.getElementById("kh91Canvas");
    if (cv && cv._onResize) {
      window.removeEventListener("resize", cv._onResize);
      cv._onResize = null;
    }
  }

  // ================= 6. مزامنة الساعة والعدّاد الحي للصلاة القادمة =================
  function syncHudClockAndPrayer() {
    const clk = document.getElementById("kh91LiveClockHud");
    const pr = document.getElementById("kh91PrayerHud");
    const now = new Date();
    if (clk) {
      clk.textContent = now.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
    }
    if (pr) {
      const pName = document.getElementById("tpNextPrayerName")?.textContent?.trim() || "";
      const pLeft = document.getElementById("tpCountdownClock")?.textContent?.trim() || "";
      if (pName && pLeft && pLeft !== "--:--:--") {
        pr.innerHTML = '<span class="kh91-hud-dot"></span><span>' + esc(pName) + ' بعد</span> <strong>' + esc(pLeft) + '</strong>';
        pr.style.display = "inline-flex";
      } else {
        pr.style.display = "none";
      }
    }
    if (prefs.focusMins === 0 && !isBreakPhase) renderTimerUI();
  }

  // ================= 7. Wake Lock + Fullscreen + Zen Auto-Dim =================
  async function requestScreenWakeLock() {
    try {
      if ("wakeLock" in navigator && !wakeLockRef) {
        wakeLockRef = await navigator.wakeLock.request("screen");
      }
    } catch {}
  }

  function releaseScreenWakeLock() {
    if (wakeLockRef) { try { wakeLockRef.release(); } catch {} wakeLockRef = null; }
  }

  function bumpUserActivity() {
    const ov = document.getElementById("kh91Overlay");
    if (!ov) return;
    ov.classList.remove("kh91-zen-idle");
    clearTimeout(idleTimer);
    if (isOpen) {
      idleTimer = setTimeout(() => {
        if (isOpen && (timerRunning || isReciting)) {
          ov.classList.add("kh91-zen-idle");
        }
      }, 6500);
    }
  }

  // ================= 8. بناء الواجهة وفتح/إغلاق الخلوة =================
  function ensureOverlayModal() {
    let ov = document.getElementById("kh91Overlay");
    if (ov) return ov;

    const surahs = getSurahsList();
    ov = document.createElement("div");
    ov.id = "kh91Overlay";
    ov.className = "kh91-overlay hidden";
    ov.setAttribute("data-scene", prefs.scene || "night");
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "خلوة الخشوع والإنجاز");

    ov.innerHTML =
      '<div class="kh91-scene-bg"></div>' +
      '<canvas class="kh91-canvas" id="kh91Canvas"></canvas>' +
      '<div class="kh91-vignette"></div>' +

      '<!-- الشريط العلوي -->' +
      '<div class="kh91-topbar">' +
        '<div class="kh91-hud-group">' +
          '<span class="kh91-hud-pill"><strong id="kh91LiveClockHud">--:--</strong></span>' +
          '<span class="kh91-hud-pill" id="kh91PrayerHud" style="display:none;"></span>' +
          '<span class="kh91-hud-pill" id="kh91StatsHud"></span>' +
        '</div>' +
        '<div class="kh91-hud-group">' +
          '<button type="button" class="kh91-icon-btn" id="kh91ToggleTafsirBtn" title="إظهار أو إخفاء التفسير الميسر">' + (prefs.showTafsir ? "إخفاء التفسير" : "إظهار التفسير") + '</button>' +
          '<button type="button" class="kh91-icon-btn" id="kh91FullscreenBtn" title="ملء الشاشة الكامل">⛶ ملء الشاشة</button>' +
          '<button type="button" class="kh91-icon-btn danger" id="kh91CloseBtn" title="خروج (Esc)">✕ خروج</button>' +
        '</div>' +
      '</div>' +

      '<!-- قلب الخلوة: النية + الآية + حلقة مؤقت الإنجاز -->' +
      '<div class="kh91-stage">' +
        '<div class="kh91-intention-bar">' +
          '<span style="color:#e6c67c;font-size:0.78rem;font-weight:700;">نية الجلسة:</span>' +
          '<input type="text" id="kh91IntentionInput" class="kh91-intention-input" maxlength="55" placeholder="مذاكرة، عمل عميق، أو ورد تدبر..." value="' + esc(prefs.intention || "") + '" />' +
        '</div>' +

        '<div class="kh91-ayah-card" id="kh91AyahCard">' +
          '<p class="kh91-ayah-text" id="kh91AyahText">﴿ الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾</p>' +
          '<div class="kh91-ayah-meta" id="kh91AyahMeta">سورة الرعد • الآية 28</div>' +
          '<div class="kh91-tafsir-line ' + (prefs.showTafsir ? "" : "hidden") + '" id="kh91TafsirLine">طمأنينة القلب وسكينته الحقيقية إنما تُنال بذكر الله وتلاوة كتابه والإقبال عليه.</div>' +
        '</div>' +

        '<div class="kh91-break-banner hidden" id="kh91BreakBanner">' +
          '<strong style="color:#6ee7b7;font-size:0.92rem;">أحسنت! أتممت جلسة إنجاز مباركة — خذ استراحة 5 دقائق</strong>' +
          '<span style="font-size:0.78rem;color:rgba(246,242,232,0.8);">اشرب كوب ماء، أرح عينيك، واستغفر الله قبل الجلسة التالية:</span>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">' +
            '<button type="button" class="kh91-btn-gold" id="kh91BreakIstighfarBtn">أستغفر الله العظيم (0 / 33)</button>' +
            '<button type="button" class="kh91-icon-btn" id="kh91SkipBreakBtn">تخطي الاستراحة ←</button>' +
          '</div>' +
        '</div>' +

        '<div class="kh91-focus-cluster">' +
          '<div class="kh91-ring-box">' +
            '<svg viewBox="0 0 96 96" aria-hidden="true">' +
              '<circle cx="48" cy="48" r="42" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="4.5"/>' +
              '<circle id="kh91FocusRingCircle" cx="48" cy="48" r="42" fill="none" stroke="#e6c67c" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="263.9" stroke-dashoffset="0"/>' +
            '</svg>' +
            '<div class="kh91-ring-center">' +
              '<span class="kh91-timer-digits" id="kh91TimerDigits">25:00</span>' +
              '<span class="kh91-timer-phase" id="kh91TimerPhase">جاهز للبدء</span>' +
            '</div>' +
          '</div>' +
          '<div class="kh91-focus-controls">' +
            '<div class="kh91-presets-row">' +
              '<button type="button" class="kh91-preset-pill ' + (prefs.focusMins === 15 ? "active" : "") + '" data-kh91-mins="15">15 د</button>' +
              '<button type="button" class="kh91-preset-pill ' + (prefs.focusMins === 25 ? "active" : "") + '" data-kh91-mins="25">25 د</button>' +
              '<button type="button" class="kh91-preset-pill ' + (prefs.focusMins === 50 ? "active" : "") + '" data-kh91-mins="50">50 د</button>' +
              '<button type="button" class="kh91-preset-pill ' + (prefs.focusMins === 0 ? "active" : "") + '" data-kh91-mins="0">ساعة حرة</button>' +
            '</div>' +
            '<div class="kh91-timer-actions">' +
              '<button type="button" class="kh91-btn-gold" id="kh91TimerStartBtn">▶ ابدأ الجلسة</button>' +
              '<button type="button" class="kh91-mini-btn" id="kh91TimerResetBtn" title="إعادة ضبط المؤقت">↺</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<!-- شريط التحكم السفلي الموحّد -->' +
      '<div class="kh91-dock">' +
        '<div class="kh91-dock-seg">' +
          '<button type="button" class="kh91-mini-btn" id="kh91PrevAyahBtn" title="الآية السابقة">→</button>' +
          '<button type="button" class="kh91-play-orb" id="kh91PlayBtn" title="تشغيل التلاوة آية بآية"></button>' +
          '<button type="button" class="kh91-mini-btn" id="kh91NextAyahBtn" title="الآية التالية">←</button>' +
          '<select id="kh91SurahSel" class="kh91-sel" title="اختر السورة">' +
            surahs.map((s) => '<option value="' + s.id + '" ' + (s.id === prefs.surahId ? "selected" : "") + '>' + s.id + '. سورة ' + esc(s.name) + '</option>').join("") +
          '</select>' +
          '<select id="kh91ReciterSel" class="kh91-sel" title="اختر القارئ">' +
            KHUSHOO_RECITERS.map((r) => '<option value="' + r.id + '" ' + (r.id === prefs.reciterId ? "selected" : "") + '>' + esc(r.name) + '</option>').join("") +
          '</select>' +
        '</div>' +

        '<div class="kh91-dock-seg">' +
          '<select id="kh91SceneSel" class="kh91-sel" title="المشهد السماوي" style="max-width:128px;">' +
            SCENES.map((sc) => '<option value="' + sc.id + '" ' + (sc.id === prefs.scene ? "selected" : "") + '>' + esc(sc.label) + '</option>').join("") +
          '</select>' +
          '<button type="button" class="kh91-mini-btn ' + (prefs.ambientType === "off" ? "active" : "") + '" data-kh91-amb="off">صامت</button>' +
          '<button type="button" class="kh91-mini-btn ' + (prefs.ambientType === "rain" ? "active" : "") + '" data-kh91-amb="rain">مطر</button>' +
          '<button type="button" class="kh91-mini-btn ' + (prefs.ambientType === "breeze" ? "active" : "") + '" data-kh91-amb="breeze">نسيم</button>' +
          '<button type="button" class="kh91-mini-btn ' + (prefs.ambientType === "ocean" ? "active" : "") + '" data-kh91-amb="ocean">بحر</button>' +
          '<input type="range" id="kh91AmbVol" min="0.04" max="0.40" step="0.02" value="' + (prefs.ambientVol || 0.16) + '" style="width:68px;accent-color:#e6c67c;" title="مستوى صوت الطبيعة" />' +
        '</div>' +
      '</div>';

    document.body.appendChild(ov);

    // ربط الأحداث
    ov.addEventListener("mousemove", bumpUserActivity, { passive: true });
    ov.addEventListener("touchstart", bumpUserActivity, { passive: true });

    ov.querySelector("#kh91CloseBtn")?.addEventListener("click", closeKhushooMode);
    ov.querySelector("#kh91FullscreenBtn")?.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        ov.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
    ov.querySelector("#kh91ToggleTafsirBtn")?.addEventListener("click", (e) => {
      prefs.showTafsir = !prefs.showTafsir;
      savePrefs();
      e.currentTarget.textContent = prefs.showTafsir ? "إخفاء التفسير" : "إظهار التفسير";
      const ay = curSurahAyat[curAyahIdx] || OFFLINE_TRANQUIL_AYAT[offlineAyahIdx % OFFLINE_TRANQUIL_AYAT.length];
      displayAyahOnStage(ay);
    });

    ov.querySelector("#kh91IntentionInput")?.addEventListener("input", (e) => {
      prefs.intention = e.target.value;
      savePrefs();
    });

    ov.querySelectorAll("[data-kh91-mins]").forEach((b) => {
      b.addEventListener("click", () => setFocusPreset(Number(b.dataset.kh91Mins)));
    });
    ov.querySelector("#kh91TimerStartBtn")?.addEventListener("click", startOrToggleFocusTimer);
    ov.querySelector("#kh91TimerResetBtn")?.addEventListener("click", () => setFocusPreset(prefs.focusMins));

    ov.querySelector("#kh91BreakIstighfarBtn")?.addEventListener("click", (e) => {
      breakIstighfarCount++;
      e.currentTarget.textContent = "أستغفر الله العظيم (" + breakIstighfarCount + " / 33)";
      if (breakIstighfarCount === 33) notify("تقبل الله استغفارك — بارك الله في وقتك ✓");
    });
    ov.querySelector("#kh91SkipBreakBtn")?.addEventListener("click", () => {
      isBreakPhase = false;
      ov.querySelector("#kh91BreakBanner")?.classList.add("hidden");
      setFocusPreset(prefs.focusMins || 25);
    });

    ov.querySelector("#kh91PlayBtn")?.addEventListener("click", () => {
      if (isReciting) pauseKhushooRecitation();
      else playCurrentAyah(true);
    });
    ov.querySelector("#kh91PrevAyahBtn")?.addEventListener("click", () => stepAyah(-1));
    ov.querySelector("#kh91NextAyahBtn")?.addEventListener("click", () => stepAyah(1));

    ov.querySelector("#kh91SurahSel")?.addEventListener("change", (e) => {
      selectSurahForKhushoo(Number(e.target.value), isReciting);
    });
    ov.querySelector("#kh91ReciterSel")?.addEventListener("change", (e) => {
      prefs.reciterId = e.target.value;
      savePrefs();
      if (isReciting) playCurrentAyah(true);
    });
    ov.querySelector("#kh91SceneSel")?.addEventListener("change", (e) => {
      prefs.scene = e.target.value;
      savePrefs();
      ov.setAttribute("data-scene", prefs.scene);
      const cv = document.getElementById("kh91Canvas");
      if (cv) initCanvasParticles(cv.width, cv.height);
    });

    ov.querySelectorAll("[data-kh91-amb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        prefs.ambientType = btn.dataset.kh91Amb || "off";
        savePrefs();
        ov.querySelectorAll("[data-kh91-amb]").forEach((x) => x.classList.toggle("active", x === btn));
        if (prefs.ambientType === "off") stopAmbientSound();
        else startAmbientSound(prefs.ambientType);
      });
    });

    ov.querySelector("#kh91AmbVol")?.addEventListener("input", (e) => {
      prefs.ambientVol = Number(e.target.value) || 0.16;
      savePrefs();
      if (ambGain) ambGain.gain.value = prefs.ambientVol;
    });

    syncPlayBtnUI();
    renderTimerUI();
    return ov;
  }

  function openKhushooMode() {
    ensureMadinahFont();
    const ov = ensureOverlayModal();
    isOpen = true;
    ov.classList.remove("hidden");
    document.body.classList.add("kh91-open");
    stats = loadStats();
    renderTimerUI();
    syncHudClockAndPrayer();
    startCanvasAnimation();
    requestScreenWakeLock();
    bumpUserActivity();

    if (prefs.ambientType && prefs.ambientType !== "off") {
      startAmbientSound(prefs.ambientType);
    }

    if (!curSurahAyat.length) {
      selectSurahForKhushoo(prefs.surahId, false);
    }

    if (hudClockTimer) clearInterval(hudClockTimer);
    hudClockTimer = setInterval(syncHudClockAndPrayer, 1000);

    if (offlineRotateTimer) clearInterval(offlineRotateTimer);
    offlineRotateTimer = setInterval(() => {
      if (isOpen && !isReciting) {
        stepAyah(1);
      }
    }, 22000);
  }

  function closeKhushooMode() {
    isOpen = false;
    const ov = document.getElementById("kh91Overlay");
    ov?.classList.add("hidden");
    ov?.classList.remove("kh91-zen-idle");
    document.body.classList.remove("kh91-open");
    pauseKhushooRecitation();
    stopAmbientSound();
    stopCanvasAnimation();
    stopFocusTimer();
    releaseScreenWakeLock();
    if (document.fullscreenElement) { try { document.exitFullscreen(); } catch {} }
    if (hudClockTimer) { clearInterval(hudClockTimer); hudClockTimer = null; }
    if (offlineRotateTimer) { clearInterval(offlineRotateTimer); offlineRotateTimer = null; }
    clearTimeout(idleTimer);
  }

  // ================= 9. ربط نقاط الدخول السلسة (الهيدر + بوابة الأقسام + خيارات المشغّل + Alt+X) =================
  function mountEntryPoints() {
    // 1) زر هادئ وأنيق في الهيدر العلوي
    const actions = document.querySelector(".header-actions");
    if (actions && !document.getElementById("kh91HeaderLaunchBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "kh91HeaderLaunchBtn";
      btn.className = "kh91-hdr-trigger";
      btn.title = "خلوة الخشوع والإنجاز — وضع ملء الشاشة للتركيز والتدبر (Alt + X)";
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>' +
          '<circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" opacity="0.65"/>' +
        '</svg>' +
        '<span>خلوة الخشوع</span>';
      btn.addEventListener("click", openKhushooMode);
      const searchBtn = document.getElementById("ui85GlobalSearchBtn") || document.getElementById("openSettingsBtn");
      if (searchBtn && searchBtn.parentNode === actions) actions.insertBefore(btn, searchBtn);
      else actions.prepend(btn);
    }

    // 2) خيار داخل قائمة ثلاث نقاط المشغّل الكامل (#playerOptionsModal)
    const plList = document.querySelector("#playerOptionsModal .action-sheet-list");
    if (plList && !document.getElementById("kh91FromPlayerBtn")) {
      const item = document.createElement("button");
      item.type = "button";
      item.id = "kh91FromPlayerBtn";
      item.className = "sheet-item";
      item.innerHTML =
        '<span class="sheet-item-right">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
          '<span>خلوة الخشوع والإنجاز (ملء الشاشة)</span>' +
        '</span>' +
        '<span class="sheet-item-meta">Alt+X</span>';
      item.addEventListener("click", () => {
        document.getElementById("closePlayerOptionsBtn")?.click();
        document.getElementById("closeFullPlayerBtn")?.click();
        setTimeout(openKhushooMode, 80);
      });
      plList.appendChild(item);
    }

    // 3) بطاقة دخول في بوابة الأقسام المنبثقة (عند فتح App Launcher)
    const launcherGrid = document.querySelector("#ui85LauncherBody .ui85-grid");
    if (launcherGrid && !document.getElementById("kh91LauncherTile")) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.id = "kh91LauncherTile";
      tile.className = "ui85-tile";
      tile.innerHTML =
        '<span class="ui85-tile-ico"><svg class="ec-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></span>' +
        '<span class="ui85-tile-meta"><strong>خلوة الخشوع والإنجاز</strong><small>شاشة تركيز وتلاوة بملء الشاشة</small></span>';
      tile.addEventListener("click", () => {
        document.getElementById("ui85LauncherBackdrop")?.classList.add("hidden");
        openKhushooMode();
      });
      launcherGrid.prepend(tile);
    }
  }

  function wireGlobalHotkeys() {
    document.addEventListener("keydown", (e) => {
      if (e.altKey && (e.key.toLowerCase() === "x" || e.code === "KeyX")) {
        e.preventDefault();
        if (isOpen) closeKhushooMode();
        else openKhushooMode();
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        closeKhushooMode();
      }
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest("#ui85OpenLauncherNavBtn, #ui85OpenLauncherBottomBtn")) {
        setTimeout(mountEntryPoints, 45);
      }
    });
  }

  function boot() {
    mountEntryPoints();
    wireGlobalHotkeys();
    setTimeout(mountEntryPoints, 650);
    setTimeout(mountEntryPoints, 1900);
  }

  window.openTilawatKhushooMode = openKhushooMode;
  window.closeTilawatKhushooMode = closeKhushooMode;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
