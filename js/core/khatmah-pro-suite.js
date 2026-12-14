// js/core/khatmah-pro-suite.js — v178: مركز الختمات الشامل الاحترافي (ختمة السماع + ختمة القراءة بالصلوات الخمس + موسوعة ختمة الحفظ والمراجعة الذكية بالتكرار المتباعد وجدول الأيام وخريطة الأجزاء والـ 114 سورة ومعمل الحصون الخمسة)
(function () {
  "use strict";
  if (window.__TILAWAT_KHATMAH_PRO_V178__) return;
  window.__TILAWAT_KHATMAH_PRO_V178__ = true;
  window.__TILAWAT_KHATMAH_PRO_V92__ = true;

  const LISTEN_KEY = "tilawat_khatmah_listen_v1";
  const READ_KEY = "tilawat_khatmah_read_v1";
  const HIFZ_KEY = "tilawat_khatmah_hifz_v1";
  const TOTAL_PAGES = 604;
  const DAY_MS = 86400000;

  // بيانات السور الـ 114: [رقم، الاسم، عدد الآيات، صفحة البداية في مصحف المدينة]
  const SURAH_META = [
    [1,"الفاتحة",7,1],[2,"البقرة",286,2],[3,"آل عمران",200,50],[4,"النساء",176,77],[5,"المائدة",120,106],[6,"الأنعام",165,128],
    [7,"الأعراف",206,151],[8,"الأنفال",75,177],[9,"التوبة",129,187],[10,"يونس",109,208],[11,"هود",123,221],[12,"يوسف",111,235],
    [13,"الرعد",43,249],[14,"إبراهيم",52,255],[15,"الحجر",99,262],[16,"النحل",128,267],[17,"الإسراء",111,282],[18,"الكهف",110,293],
    [19,"مريم",98,305],[20,"طه",135,312],[21,"الأنبياء",112,322],[22,"الحج",78,332],[23,"المؤمنون",118,342],[24,"النور",64,350],
    [25,"الفرقان",77,359],[26,"الشعراء",227,367],[27,"النمل",93,377],[28,"القصص",88,385],[29,"العنكبوت",69,396],[30,"الروم",60,404],
    [31,"لقمان",34,411],[32,"السجدة",30,415],[33,"الأحزاب",73,418],[34,"سبأ",54,428],[35,"فاطر",45,434],[36,"يس",83,440],
    [37,"الصافات",182,446],[38,"ص",88,453],[39,"الزمر",75,458],[40,"غافر",85,467],[41,"فصلت",54,477],[42,"الشورى",53,483],
    [43,"الزخرف",89,489],[44,"الدخان",59,496],[45,"الجاثية",37,499],[46,"الأحقاف",35,502],[47,"محمد",38,507],[48,"الفتح",29,511],
    [49,"الحجرات",18,515],[50,"ق",45,518],[51,"الذاريات",60,520],[52,"الطور",49,523],[53,"النجم",62,526],[54,"القمر",55,528],
    [55,"الرحمن",78,531],[56,"الواقعة",96,534],[57,"الحديد",29,537],[58,"المجادلة",22,542],[59,"الحشر",24,545],[60,"الممتحنة",13,549],
    [61,"الصف",14,551],[62,"الجمعة",11,553],[63,"المنافقون",11,554],[64,"التغابن",18,556],[65,"الطلاق",12,558],[66,"التحريم",12,560],
    [67,"الملك",30,562],[68,"القلم",52,564],[69,"الحاقة",52,566],[70,"المعارج",44,568],[71,"نوح",28,570],[72,"الجن",28,572],
    [73,"المزمل",20,574],[74,"المدثر",56,575],[75,"القيامة",40,577],[76,"الإنسان",31,578],[77,"المرسلات",50,580],[78,"النبأ",40,582],
    [79,"النازعات",46,583],[80,"عبس",42,585],[81,"التكوير",29,586],[82,"الانفطار",19,587],[83,"المطففين",36,587],[84,"الانشقاق",25,589],
    [85,"البروج",22,590],[86,"الطارق",17,591],[87,"الأعلى",19,591],[88,"الغاشية",26,592],[89,"الفجر",30,593],[90,"البلد",20,594],
    [91,"الشمس",15,595],[92,"الليل",21,595],[93,"الضحى",11,596],[94,"الشرح",8,596],[95,"التين",8,597],[96,"العلق",19,597],
    [97,"القدر",5,598],[98,"البينة",8,598],[99,"الزلزلة",8,599],[100,"العاديات",11,599],[101,"القارعة",11,600],[102,"التكاثر",8,600],
    [103,"العصر",3,601],[104,"الهمزة",9,601],[105,"الفيل",5,601],[106,"قريش",4,602],[107,"الماعون",7,602],[108,"الكوثر",3,602],
    [109,"الكافرون",6,603],[110,"النصر",3,603],[111,"المسد",5,603],[112,"الإخلاص",4,604],[113,"الفلق",5,604],[114,"الناس",6,604]
  ];

  const JUZ_START_PAGES = [
    1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,
    302,322,342,362,382,402,422,442,462,482,502,522,542,562,582
  ];

  const WEEKDAYS_AR = [
    [6, "السبت"], [0, "الأحد"], [1, "الإثنين"], [2, "الثلاثاء"], [3, "الأربعاء"], [4, "الخميس"], [5, "الجمعة"]
  ];

  const PRAYERS_AR = [
    { key: "fajr", label: "الفجر", ico: "🌅" },
    { key: "dhuhr", label: "الظهر", ico: "☀️" },
    { key: "asr", label: "العصر", ico: "🌤️" },
    { key: "maghrib", label: "المغرب", ico: "🌇" },
    { key: "isha", label: "العشاء", ico: "🌙" }
  ];

  const HIFZ_METHODS = {
    five_forts: { name: "منهج الحصون الخمسة (الأقوى تثبيتاً)", listenTarget: 3, readTarget: 5, repeatTarget: 10 },
    triple_smart: { name: "الورد الثلاثي الذكي (جديد + ربط + قديم)", listenTarget: 2, readTarget: 3, repeatTarget: 7 },
    calm_busy: { name: "المسار الهادئ للمشغولين والطلاب", listenTarget: 2, readTarget: 3, repeatTarget: 5 },
    intensive: { name: "المسار المكثّف لأهل الهمم العالية", listenTarget: 3, readTarget: 5, repeatTarget: 15 }
  };

  const KHATMAH_DUA_TEXT = [
    "اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَاماً وَنُوراً وَهُدًى وَرَحْمَةً.",
    "اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ، وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ، وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ، وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ.",
    "اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ.",
    "اللَّهُمَّ اجْعَلْ خَيْرَ عُمْرِي آخِرَهُ، وَخَيْرَ عَمَلِي خَوَاتِمَهُ، وَخَيْرَ أَيَّامِي يَوْمَ أَلْقَاكَ فِيهِ.",
    "اللَّهُمَّ اجْعَلِ الْقُرْآنَ الْعَظِيمَ رَبِيعَ قُلُوبِنَا، وَنُورَ صُدُورِنَا، وَجَلَاءَ أَحْزَانِنَا، وَذَهَابَ هُمُومِنَا، وَشَفِيعاً لَنَا وَلِوَالِدِينَا يَوْمَ الْقِيَامَةِ."
  ].join("\n\n");

  const SVG = {
    headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><path d="M12 18v4M8 22h8"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    starSeal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 5 19 5 19 9 22 12 19 15 19 19 15 19 12 22 9 19 5 19 5 15 2 12 5 9 5 5 9 5 12 2"/><circle cx="12" cy="12" r="3.2"/></svg>'
  };

  let activeTab = "hifz"; // "listen" | "read" | "hifz"
  let listenEditMode = false;
  let readEditMode = false;
  let hifzEditMode = false;
  let hifzWizardStep = "gate"; // "gate" | "revision_setup" | "memorize_setup"
  let hifzSubTab = "today"; // "today" | "schedule" | "map" | "weak" | "stats"
  let hifzMapJuzInspect = 0; // 1..30 or 0
  let hifzSurahFilter = "all"; // all | done | active | todo
  let listenSearchQ = "";
  let listenFilter = "all"; // all | todo | done
  let showReadSchedule = false;

  // Draft setup variables
  let draftReadDays = 30;
  let draftReadDir = "forward";
  let draftReadRest = [];
  let draftRevPerDay = 20;
  let draftRevDir = "forward";
  let draftRevRest = [];
  let draftMemPerDay = 1;
  let draftMemDir = "reverse";
  let draftMemPreDone = 0;
  let draftMemRest = [5];
  let draftMemSmartReview = true;
  let draftMemNearPages = 5;
  let draftMemFarPages = 10;
  let draftMemMethod = "five_forts";
  let draftMemReciterId = "husr";

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function getTodayKey(offsetDays = 0) {
    const d = new Date(Date.now() + offsetDays * DAY_MS);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const mm = String(m).padStart(2, "0");
    const rr = String(r).padStart(2, "0");
    return h > 0 ? (h + ":" + mm + ":" + rr) : (mm + ":" + rr);
  }
  function getSurahMeta(id) {
    return SURAH_META.find((s) => s[0] === Number(id)) || SURAH_META[0];
  }
  function getSurahEndPage(idx) {
    if (idx >= SURAH_META.length - 1) return TOTAL_PAGES;
    const startP = SURAH_META[idx][3];
    const nextStart = SURAH_META[idx + 1][3];
    return Math.max(startP, nextStart > startP ? (nextStart - 1) : startP);
  }
  function getSurahNameForPage(pageNum) {
    const p = Math.max(1, Math.min(TOTAL_PAGES, Math.round(Number(pageNum) || 1)));
    let best = SURAH_META[0][1];
    for (let i = 0; i < SURAH_META.length; i++) {
      if (SURAH_META[i][3] <= p) best = SURAH_META[i][1];
      else break;
    }
    return best;
  }
  function getSurahIdForPage(pageNum) {
    const p = Math.max(1, Math.min(TOTAL_PAGES, Math.round(Number(pageNum) || 1)));
    let best = 1;
    for (let i = 0; i < SURAH_META.length; i++) {
      if (SURAH_META[i][3] <= p) best = SURAH_META[i][0];
      else break;
    }
    return best;
  }
  function getJuzForPage(pageNum) {
    const p = Math.max(1, Math.min(TOTAL_PAGES, Math.round(Number(pageNum) || 1)));
    for (let j = JUZ_START_PAGES.length - 1; j >= 0; j--) {
      if (p >= JUZ_START_PAGES[j]) return j + 1;
    }
    return 1;
  }
  function getJuzBounds(jNum) {
    const idx = Math.max(0, Math.min(29, Number(jNum) - 1));
    const startP = JUZ_START_PAGES[idx];
    const endP = idx < 29 ? (JUZ_START_PAGES[idx + 1] - 1) : TOTAL_PAGES;
    return { startP, endP, count: endP - startP + 1 };
  }
  function isPageDoneByPlan(pageNum, progPages, direction) {
    const done = Math.floor(Math.max(0, Math.min(TOTAL_PAGES, Number(progPages) || 0)));
    if (done <= 0) return false;
    if (direction === "reverse") return pageNum > (TOTAL_PAGES - done);
    return pageNum <= done;
  }
  function estimateCompletionDate(remainingPages, pagesPerDay, restDaysArr) {
    const rem = Math.max(0, Number(remainingPages) || 0);
    const ppd = Math.max(0.25, Number(pagesPerDay) || 1);
    const neededActiveDays = Math.ceil(rem / ppd);
    if (neededActiveDays <= 0) return { activeDays: 0, calendarDays: 0, dateText: "مكتملة بحمد الله" };
    const restSet = new Set(Array.isArray(restDaysArr) ? restDaysArr.map(Number) : []);
    const activePerWeek = Math.max(1, 7 - Math.min(6, restSet.size));
    const approxCalDays = Math.ceil((neededActiveDays / activePerWeek) * 7);
    const targetDate = new Date(Date.now() + approxCalDays * DAY_MS);
    const dateText = targetDate.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    return { activeDays: neededActiveDays, calendarDays: approxCalDays, dateText };
  }
  function progressIndexToPage(zeroBasedOffset, direction) {
    const idx = Math.max(0, Math.min(TOTAL_PAGES - 1, Math.floor(zeroBasedOffset)));
    return direction === "reverse" ? (TOTAL_PAGES - idx) : (idx + 1);
  }
  function getPagesRangeSlice(startOffset, countPages, direction) {
    const pages = [];
    const total = Math.max(1, Math.ceil(countPages));
    for (let k = 0; k < total; k++) {
      const off = startOffset + k;
      if (off >= 0 && off < TOTAL_PAGES) pages.push(progressIndexToPage(off, direction));
    }
    return pages;
  }
  function formatPagesRangeLabel(pages) {
    if (!pages || !pages.length) return "—";
    const first = pages[0];
    const last = pages[pages.length - 1];
    if (first === last) return "صفحة " + first + " (سورة " + getSurahNameForPage(first) + ")";
    return "من ص " + first + " إلى ص " + last + " (" + getSurahNameForPage(first) + ")";
  }
  function getBridge() { return window.__TILAWAT_KHATMAH_BRIDGE__ || null; }
  function getRecitersList() {
    const b = getBridge();
    if (b && typeof b.getReciters === "function") return b.getReciters();
    if (Array.isArray(window.TILAWAT_RECITERS)) return window.TILAWAT_RECITERS;
    return [];
  }

  // ==================== 1. التخزين والبيانات الموحدة ====================
  function loadJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function loadListenPlan() { return loadJson(LISTEN_KEY); }
  function saveListenPlan(p) { saveJson(LISTEN_KEY, p); renderHomeKhatmahStrip(); }

  function loadReadPlan() { return loadJson(READ_KEY); }
  function saveReadPlan(p) { saveJson(READ_KEY, p); renderHomeKhatmahStrip(); }

  function loadHifzPlan() {
    const p = loadJson(HIFZ_KEY);
    if (!p) return null;
    // ترقية بيانات بنك المتفلتات القديمة [pageNum] إلى كائنات غنية بالتكرار المتباعد والملاحظات تلقائياً
    if (!Array.isArray(p.weakBank)) {
      const oldArr = Array.isArray(p.weakPages) ? p.weakPages : [];
      p.weakBank = oldArr.map((wp) => ({
        page: Number(wp),
        level: 1,
        reviews: 0,
        note: "",
        addedAt: getTodayKey(),
        nextReview: getTodayKey()
      }));
    }
    if (!Array.isArray(p.historyLog)) p.historyLog = [];
    if (!p.method) p.method = "five_forts";
    if (!p.nearCount) p.nearCount = 5;
    if (!p.farBatch) p.farBatch = 10;
    if (!p.reciterId) p.reciterId = "husr";
    return p;
  }
  function saveHifzPlan(p) {
    if (p && Array.isArray(p.weakBank)) {
      p.weakPages = p.weakBank.map((x) => x.page);
    }
    saveJson(HIFZ_KEY, p);
    renderHomeKhatmahStrip();
  }

  function addWeakPageEntry(plan, pageNum, noteStr) {
    const p = Math.max(1, Math.min(TOTAL_PAGES, Number(pageNum) || 1));
    if (!Array.isArray(plan.weakBank)) plan.weakBank = [];
    const ex = plan.weakBank.find((x) => x.page === p);
    if (ex) {
      if (noteStr !== undefined && noteStr !== null) ex.note = String(noteStr).trim();
      ex.level = Math.max(1, (ex.level || 1) - 1);
      ex.nextReview = getTodayKey();
    } else {
      plan.weakBank.unshift({
        page: p,
        level: 1,
        reviews: 0,
        note: String(noteStr || "").trim(),
        addedAt: getTodayKey(),
        nextReview: getTodayKey()
      });
    }
    plan.weakBank = plan.weakBank.slice(0, 80);
  }

  function recordHifzActivity(plan, typeLabel, detailLabel, qualityLabel) {
    if (!Array.isArray(plan.historyLog)) plan.historyLog = [];
    plan.historyLog.unshift({
      date: getTodayKey(),
      ts: Date.now(),
      type: typeLabel,
      detail: detailLabel,
      quality: qualityLabel || "ممتاز"
    });
    plan.historyLog = plan.historyLog.slice(0, 90);
  }

  function syncReadingPlanFromMushaf() {
    const plan = loadReadPlan();
    if (!plan) return null;
    const mushPage = Number(localStorage.getItem("tilawat_mushaf_page") || 0);
    const mushTs = Number(localStorage.getItem("tilawat_mushaf_page_ts") || 0);
    if (mushPage >= 1 && mushPage <= TOTAL_PAGES && mushTs > (plan.lastSyncedMushafTs || 0)) {
      plan.currentPage = mushPage;
      plan.lastSyncedMushafTs = mushTs;
      plan.pagesCompleted = plan.direction === "reverse" ? (TOTAL_PAGES - mushPage + 1) : mushPage;
      plan.updatedAt = Date.now();
      saveReadPlan(plan);
    }
    return plan;
  }

  window.__tilawatOnAudioProgress = function (evt) {
    if (!evt) return;
    const plan = loadListenPlan();
    if (!plan) return;
    const surahId = Number(evt.surahId || 0);
    if (surahId < 1 || surahId > 114) return;
    const sameReciter = evt.reciterId && String(evt.reciterId) === String(plan.reciterId);
    if (!sameReciter && !evt.fromKhatmah) return;

    const sec = Math.max(0, Math.floor(Number(evt.currentSec) || 0));
    const dur = Math.max(0, Math.floor(Number(evt.durationSec) || 0));
    const sm = getSurahMeta(surahId);
    const estAyah = dur > 5 ? Math.max(1, Math.min(sm[2], Math.round((sec / dur) * sm[2]))) : 1;

    plan.currentSurahId = surahId;
    plan.currentSec = sec;
    plan.durationSec = dur;
    plan.estAyah = estAyah;
    plan.updatedAt = Date.now();
    if (evt.ended) {
      if (!Array.isArray(plan.completedSurahs)) plan.completedSurahs = [];
      if (!plan.completedSurahs.includes(surahId)) plan.completedSurahs.push(surahId);
      const todayK = getTodayKey();
      if (plan.lastDoneDate !== todayK) {
        plan.streak = (plan.streak || 0) + 1;
        plan.lastDoneDate = todayK;
      }
      const nextS = plan.direction === "reverse" ? (surahId - 1) : (surahId + 1);
      if (nextS >= 1 && nextS <= 114) {
        plan.currentSurahId = nextS;
        plan.currentSec = 0;
        plan.estAyah = 1;
      } else {
        plan.completedKhatmahs = (plan.completedKhatmahs || 0) + 1;
        plan.completedSurahs = [];
        plan.currentSurahId = plan.direction === "reverse" ? 114 : 1;
        plan.currentSec = 0;
        notify("تقبل الله! أتممت ختمة السماع الكاملة بنجاح 🎉");
      }
    }
    saveListenPlan(plan);
    const livePosEl = document.getElementById("kpListenLivePos");
    if (livePosEl) {
      const curMeta = getSurahMeta(plan.currentSurahId);
      livePosEl.textContent = "سورة " + curMeta[1] + " • عند " + fmtSec(plan.currentSec) + " (قرابة الآية " + (plan.estAyah || 1) + " من " + curMeta[2] + ")";
    }
  };

  function openKhatmahDuaModal() {
    let bg = document.getElementById("kpDuaModalBg");
    if (!bg) {
      document.body.insertAdjacentHTML("beforeend",
        '<div id="kpDuaModalBg" class="kp-modal-bg hidden">' +
          '<div class="kp-modal">' +
            '<div class="kp-head">' +
              '<strong style="color:var(--gold);font-size:1.05rem;">🤲 دعاء ختم القرآن الكريم</strong>' +
              '<button type="button" class="kp-btn danger" id="kpDuaCloseBtn">✕</button>' +
            '</div>' +
            '<div style="font-family:\'Amiri\',serif;font-size:1.18rem;line-height:2.05;white-space:pre-line;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--bg) 52%,var(--surface));border:1px solid var(--border);">' +
              esc(KHATMAH_DUA_TEXT) +
            '</div>' +
            '<div class="kp-row">' +
              '<button type="button" class="kp-btn primary" id="kpCopyDuaBtn" style="flex:1;">📋 نسخ الدعاء</button>' +
              '<button type="button" class="kp-btn" id="kpShareDuaBtn" style="flex:1;">📤 مشاركة</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
      bg = document.getElementById("kpDuaModalBg");
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
      document.getElementById("kpDuaCloseBtn").onclick = () => bg.classList.add("hidden");
      document.getElementById("kpCopyDuaBtn").onclick = async () => {
        try { await navigator.clipboard.writeText(KHATMAH_DUA_TEXT + "\n— منصة تلاوات"); notify("📋 تم نسخ دعاء ختم القرآن ✓"); } catch {}
      };
      document.getElementById("kpShareDuaBtn").onclick = async () => {
        const t = "🤲 دعاء ختم القرآن الكريم\n\n" + KHATMAH_DUA_TEXT + "\n— منصة تلاوات";
        if (navigator.share) { try { await navigator.share({ title: "دعاء ختم القرآن", text: t }); return; } catch {} }
        try { await navigator.clipboard.writeText(t); notify("تم نسخ الدعاء للمشاركة ✓"); } catch {}
      };
    }
    bg.classList.remove("hidden");
  }

  // ==================== 2. التصميم الفاخر (v178) ====================
  function injectStyles() {
    const old = document.getElementById("tilawatKhatmahProCss");
    if (old) old.remove();
    const css = [
      "/* إخفاء نهائي لأي بقايا من الختمة القديمة المكررة */",
      "#khatmahSetupView, #khatmahActiveView { display: none !important; }",
      ".kp-shell { display: flex; flex-direction: column; gap: 14px; direction: rtl; }",
      ".kp-hero-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 8px; border-radius: 20px; background: var(--surface, #0d211b); border: 1px solid var(--border, rgba(224,190,116,0.22)); }",
      ".kp-tab-btn { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; padding: 13px 8px; border-radius: 15px; border: 1px solid transparent; background: transparent; color: var(--muted, #9fb4ab); font-family: inherit; cursor: pointer; transition: all 0.2s ease; text-align: center; }",
      ".kp-tab-btn svg { width: 22px; height: 22px; }",
      ".kp-tab-btn strong { font-size: 0.88rem; color: var(--text, #f5f1e6); font-weight: 800; }",
      ".kp-tab-btn small { font-size: 0.7rem; opacity: 0.85; }",
      ".kp-tab-btn.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; box-shadow: 0 8px 22px rgba(212,175,100,0.28); }",
      ".kp-tab-btn.active strong, .kp-tab-btn.active small { color: #061b14; }",
      ".kp-card { padding: 18px; border-radius: 20px; background: var(--surface, #0e241d); border: 1px solid var(--border, rgba(224,190,116,0.2)); display: flex; flex-direction: column; gap: 14px; }",
      ".kp-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".kp-title-row { display: flex; align-items: center; gap: 10px; }",
      ".kp-orb { width: 42px; height: 42px; border-radius: 14px; flex-shrink: 0; background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; display: grid; place-items: center; }",
      ".kp-orb svg { width: 22px; height: 22px; }",
      ".kp-title-row h3 { margin: 0; font-size: 1.04rem; font-weight: 800; color: var(--text); }",
      ".kp-title-row small { display: block; margin-top: 2px; font-size: 0.77rem; color: var(--muted); }",
      ".kp-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 9px; }",
      ".kp-kpi { padding: 11px 10px; border-radius: 14px; text-align: center; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); }",
      ".kp-kpi strong { display: block; font-size: 1.15rem; font-weight: 900; color: var(--gold, #e0be74); }",
      ".kp-kpi span { font-size: 0.72rem; color: var(--muted); }",
      ".kp-prog-wrap { display: flex; flex-direction: column; gap: 6px; }",
      ".kp-prog-track { height: 10px; border-radius: 999px; background: color-mix(in srgb, var(--bg) 75%, transparent); overflow: hidden; border: 1px solid var(--border); }",
      ".kp-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #e0be74); transition: width 0.35s ease; }",
      ".kp-prog-meta { display: flex; justify-content: space-between; font-size: 0.77rem; color: var(--muted); flex-wrap: wrap; gap: 6px; }",
      ".kp-stage { padding: 14px; border-radius: 16px; background: color-mix(in srgb, var(--bg) 48%, var(--surface)); border: 1px solid color-mix(in srgb, #10b981 36%, var(--border)); display: flex; flex-direction: column; gap: 10px; }",
      ".kp-stage.gold { border-color: color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border)); }",
      ".kp-stage.rest { border-color: color-mix(in srgb, #38bdf8 45%, var(--border)); background: color-mix(in srgb, #0ea5e9 8%, var(--surface)); }",
      ".kp-stage-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".kp-stage-hd strong { font-size: 0.92rem; color: var(--text); }",
      ".kp-badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px; font-size: 0.72rem; font-weight: 800; background: rgba(16,185,129,0.16); color: #10b981; }",
      ".kp-badge.gold { background: rgba(212,175,100,0.2); color: var(--gold, #c6922d); }",
      ".kp-badge.warn { background: rgba(245,158,11,0.18); color: #f59e0b; }",
      ".kp-badge.red { background: rgba(239,68,68,0.16); color: #ef4444; }",
      ".kp-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
      ".kp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 9px 14px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 45%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer; text-decoration: none; transition: transform 0.12s ease, border-color 0.16s ease; }",
      ".kp-btn svg { width: 16px; height: 16px; flex-shrink: 0; }",
      ".kp-btn:active { transform: scale(0.96); }",
      ".kp-btn.primary { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".kp-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #ffffff; border-color: transparent; }",
      ".kp-btn.danger { background: rgba(239,68,68,0.12); border-color: rgba(239,68,68,0.35); color: #ef4444; }",
      ".kp-subtabs { display: flex; gap: 6px; overflow-x: auto; padding: 4px; border-radius: 15px; background: color-mix(in srgb, var(--bg) 60%, var(--surface)); border: 1px solid var(--border); scrollbar-width: none; }",
      ".kp-subtabs::-webkit-scrollbar { display: none; }",
      ".kp-subtab { flex: 1; min-width: max-content; padding: 8px 12px; border-radius: 11px; border: none; background: transparent; color: var(--muted); font-family: inherit; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease; }",
      ".kp-subtab.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; }",
      ".kp-field { display: flex; flex-direction: column; gap: 6px; }",
      ".kp-field-lbl { font-size: 0.81rem; font-weight: 800; color: var(--gold, #c6922d); }",
      ".kp-sel, .kp-inp { width: 100%; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 55%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.86rem; outline: none; box-sizing: border-box; }",
      ".kp-chips { display: flex; flex-wrap: wrap; gap: 7px; }",
      ".kp-chip { padding: 7px 12px; border-radius: 999px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 45%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer; }",
      ".kp-chip.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".kp-chip.rest-on { background: rgba(245,158,11,0.18); border-color: rgba(245,158,11,0.55); color: #f59e0b; }",
      ".kp-calc-preview { padding: 12px 14px; border-radius: 14px; background: rgba(16,185,129,0.1); border: 1px dashed rgba(16,185,129,0.45); font-size: 0.83rem; line-height: 1.75; color: var(--text); }",
      ".kp-choice-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }",
      ".kp-choice-card { padding: 16px; border-radius: 18px; border: 1.5px solid var(--border); background: color-mix(in srgb, var(--bg) 45%, var(--surface)); text-align: right; cursor: pointer; display: flex; flex-direction: column; gap: 8px; font-family: inherit; color: var(--text); transition: border-color 0.2s ease, transform 0.15s ease; }",
      ".kp-choice-card:hover { border-color: var(--gold, #d4af64); transform: translateY(-2px); }",
      ".kp-choice-card strong { font-size: 0.95rem; color: var(--gold, #c6922d); }",
      ".kp-choice-card span { font-size: 0.79rem; color: var(--muted); line-height: 1.6; }",
      ".kp-surah-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 7px; max-height: 300px; overflow-y: auto; padding: 2px; }",
      ".kp-surah-pill { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 8px 10px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 50%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer; text-align: right; }",
      ".kp-surah-pill.done { background: rgba(16,185,129,0.14); border-color: rgba(16,185,129,0.45); color: #10b981; }",
      ".kp-surah-pill.cur { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".kp-juz-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 6px; }",
      ".kp-juz-cell { padding: 7px 4px; border-radius: 11px; text-align: center; font-size: 0.74rem; font-weight: 800; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 50%, var(--surface)); color: var(--muted); cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; font-family: inherit; }",
      ".kp-juz-cell small { font-size: 0.64rem; opacity: 0.85; font-weight: 700; }",
      ".kp-juz-cell.done { background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.45); color: #10b981; }",
      ".kp-juz-cell.cur { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".kp-juz-cell.has-weak { box-shadow: inset 0 0 0 1.5px rgba(245,158,11,0.65); }",
      ".kp-wird-stack { display: flex; flex-direction: column; gap: 10px; }",
      ".kp-wird-item { padding: 13px; border-radius: 15px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 42%, var(--surface)); display: flex; flex-direction: column; gap: 9px; }",
      ".kp-wird-item.new-hifz { border-right: 4px solid #10b981; }",
      ".kp-wird-item.link-near { border-right: 4px solid #f59e0b; }",
      ".kp-wird-item.rev-far { border-right: 4px solid #38bdf8; }",
      ".kp-wird-item.weak-due { border-right: 4px solid #ef4444; }",
      ".kp-wird-item.done { opacity: 0.76; background: rgba(16,185,129,0.06); }",
      ".kp-routine-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }",
      ".kp-routine-step { padding: 10px; border-radius: 13px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); display: flex; flex-direction: column; gap: 6px; cursor: pointer; text-align: right; font-family: inherit; color: var(--text); }",
      ".kp-routine-step.done { border-color: #10b981; background: rgba(16,185,129,0.13); }",
      ".kp-prayers-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }",
      ".kp-prayer-box { padding: 8px 4px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 48%, var(--surface)); text-align: center; cursor: pointer; font-family: inherit; color: var(--text); display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 0.74rem; font-weight: 700; }",
      ".kp-prayer-box.done { border-color: #10b981; background: rgba(16,185,129,0.16); color: #10b981; }",
      ".kp-sched-table-wrap { overflow-x: auto; border-radius: 14px; border: 1px solid var(--border); }",
      ".kp-sched-table { width: 100%; border-collapse: collapse; font-size: 0.78rem; min-width: 540px; }",
      ".kp-sched-table th, .kp-sched-table td { padding: 9px 10px; border-bottom: 1px solid var(--border); text-align: right; }",
      ".kp-sched-table th { background: color-mix(in srgb, var(--bg) 60%, var(--surface)); color: var(--gold); font-weight: 800; }",
      ".kp-sched-table tr.rest-row { background: rgba(56,189,248,0.07); color: var(--muted); }",
      ".kp-sched-table tr.today-row { background: rgba(212,175,100,0.12); font-weight: 700; }",
      ".kp-weak-card { padding: 12px; border-radius: 14px; border: 1px solid rgba(245,158,11,0.35); background: color-mix(in srgb, var(--bg) 46%, var(--surface)); display: flex; flex-direction: column; gap: 8px; }",
      ".kp-heat-grid { display: grid; grid-template-columns: repeat(14, minmax(0, 1fr)); gap: 5px; }",
      ".kp-heat-cell { aspect-ratio: 1; border-radius: 6px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 60%, var(--surface)); display: grid; place-items: center; font-size: 0.62rem; color: var(--muted); }",
      ".kp-heat-cell.lvl1 { background: rgba(16,185,129,0.28); border-color: rgba(16,185,129,0.5); color: #fff; }",
      ".kp-heat-cell.lvl2 { background: rgba(16,185,129,0.72); border-color: #10b981; color: #052e16; font-weight: 900; }",
      ".kp-modal-bg { position: fixed; inset: 0; z-index: 99990; background: rgba(2,10,8,0.82); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 14px; direction: rtl; }",
      ".kp-modal-bg.hidden { display: none !important; }",
      ".kp-modal { width: min(560px, 100%); max-height: 90vh; overflow-y: auto; padding: 16px; border-radius: 20px; background: var(--surface, #0c1f19); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 55%, var(--border)); display: flex; flex-direction: column; gap: 12px; color: var(--text); }",
      ".kp-home-strip { margin: 10px 0 14px; padding: 12px 14px; border-radius: 18px; background: linear-gradient(135deg, color-mix(in srgb, var(--surface) 92%, #0b2b20), var(--surface)); border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border)); display: flex; flex-direction: column; gap: 9px; }",
      ".kp-home-strip-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".kp-home-strip-hd strong { font-size: 0.88rem; color: var(--gold, #c6922d); }",
      ".kp-home-pills { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 8px; }",
      ".kp-home-pill { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 11px; border-radius: 13px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--text); font-family: inherit; text-align: right; cursor: pointer; }",
      ".kp-home-pill b { display: block; font-size: 0.8rem; color: var(--text); }",
      ".kp-home-pill span { display: block; font-size: 0.72rem; color: var(--muted); margin-top: 2px; }",
      "@media (max-width: 680px) { .kp-choice-grid { grid-template-columns: 1fr; } .kp-prayers-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .kp-tab-btn small { display: none; } .kp-card { padding: 14px; } }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatKhatmahProCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ==================== 3. تبويب 1: ختمة السماع المطوّرة ====================
  function renderListenTab(container) {
    const plan = loadListenPlan();
    const reciters = getRecitersList();

    if (!plan || listenEditMode) {
      const recOpts = reciters.length
        ? reciters.map((r) => '<option value="' + esc(r.id) + '" ' + (plan && plan.reciterId === r.id ? "selected" : "") + '>' + esc(r.name) + ' — ' + esc(r.style || "مرتل") + '</option>').join("")
        : '<option value="yasser">الشيخ ياسر الدوسري</option><option value="husr">الشيخ محمود خليل الحصري</option><option value="minsh">الشيخ محمد صديق المنشاوي</option>';
      const startSurahOpts = SURAH_META.map((s) =>
        '<option value="' + s[0] + '" ' + (plan && plan.currentSurahId === s[0] ? "selected" : "") + '>' + s[0] + '. سورة ' + esc(s[1]) + ' (' + s[2] + ' آية)</option>'
      ).join("");
      const targetDays = Number(plan?.targetDays || 30);

      container.innerHTML = [
        '<div class="kp-card">',
        '  <div class="kp-head">',
        '    <div class="kp-title-row">',
        '      <span class="kp-orb">' + SVG.headphones + '</span>',
        '      <div><h3>إعداد ختمة السماع الذكية</h3><small>اختر الشيخ والمدة المستهدفة — ويحفظ التطبيق الثانية والسورة تلقائياً</small></div>',
        '    </div>',
        (plan ? '<button type="button" class="kp-btn" id="kpCancelListenEditBtn">رجوع لختمتي</button>' : ''),
        '  </div>',
        '  <div class="kp-field"><span class="kp-field-lbl">1) اختر الشيخ القارئ للختمة</span><select id="kpListenReciterSel" class="kp-sel">' + recOpts + '</select></div>',
        '  <div class="kp-field"><span class="kp-field-lbl">2) المدة المستهدفة لختم السماع</span>',
        '    <select id="kpListenTargetDaysSel" class="kp-sel">',
        '      <option value="7" ' + (targetDays === 7 ? "selected" : "") + '>7 أيام (مكثف — ~16 سورة/يوم)</option>',
        '      <option value="15" ' + (targetDays === 15 ? "selected" : "") + '>15 يوماً (~8 سور/يوم)</option>',
        '      <option value="30" ' + (targetDays === 30 ? "selected" : "") + '>30 يوماً (الأكثر اعتدالاً — ~4 سور/يوم)</option>',
        '      <option value="60" ' + (targetDays === 60 ? "selected" : "") + '>60 يوماً (هادئ — سورتان/يوم)</option>',
        '    </select>',
        '  </div>',
        '  <div class="kp-field"><span class="kp-field-lbl">3) اتجاه الختمة</span>',
        '    <select id="kpListenDirSel" class="kp-sel">',
        '      <option value="forward" ' + (!plan || plan.direction !== "reverse" ? "selected" : "") + '>من الفاتحة إلى الناس (الترتيب المعتاد)</option>',
        '      <option value="reverse" ' + (plan && plan.direction === "reverse" ? "selected" : "") + '>من الناس إلى الفاتحة (السور القصار أولاً)</option>',
        '    </select>',
        '  </div>',
        '  <div class="kp-field"><span class="kp-field-lbl">4) سورة البداية</span><select id="kpListenStartSurahSel" class="kp-sel">' + startSurahOpts + '</select></div>',
        '  <button type="button" class="kp-btn primary" id="kpStartListenPlanBtn" style="padding:12px;font-size:0.93rem;">' + SVG.play + '<span>' + (plan ? "حفظ التعديلات ومتابعة الختمة" : "ابدأ ختمة السماع الآن") + '</span></button>',
        '</div>'
      ].join("\n");

      document.getElementById("kpCancelListenEditBtn")?.addEventListener("click", () => { listenEditMode = false; renderActiveTab(); });
      document.getElementById("kpListenDirSel").onchange = (e) => {
        const sSel = document.getElementById("kpListenStartSurahSel");
        if (sSel) sSel.value = e.target.value === "reverse" ? "114" : "1";
      };
      document.getElementById("kpStartListenPlanBtn").onclick = () => {
        const rId = document.getElementById("kpListenReciterSel").value;
        const rec = reciters.find((x) => x.id === rId) || { id: rId, name: "قارئ تلاوات" };
        const dir = document.getElementById("kpListenDirSel").value;
        const tDays = Number(document.getElementById("kpListenTargetDaysSel").value || 30);
        const startS = Number(document.getElementById("kpListenStartSurahSel").value || (dir === "reverse" ? 114 : 1));
        const nextPlan = {
          reciterId: rId,
          reciterName: rec.name || rec.short || "قارئ تلاوات",
          direction: dir,
          targetDays: tDays,
          currentSurahId: startS,
          currentSec: (plan && plan.reciterId === rId && plan.currentSurahId === startS) ? (plan.currentSec || 0) : 0,
          estAyah: (plan && plan.currentSurahId === startS) ? (plan.estAyah || 1) : 1,
          completedSurahs: (plan && plan.reciterId === rId) ? (plan.completedSurahs || []) : [],
          completedKhatmahs: Number(plan?.completedKhatmahs || 0),
          streak: Number(plan?.streak || 0),
          lastDoneDate: plan?.lastDoneDate || "",
          startedAt: plan?.startedAt || Date.now(),
          updatedAt: Date.now()
        };
        saveListenPlan(nextPlan);
        listenEditMode = false;
        renderActiveTab();
        notify("تم اعتماد ختمة السماع بصوت " + nextPlan.reciterName + " ✓");
      };
      return;
    }

    const doneSet = new Set(Array.isArray(plan.completedSurahs) ? plan.completedSurahs : []);
    const doneCount = doneSet.size;
    const remSurahs = Math.max(0, 114 - doneCount);
    const pct = Math.min(100, Math.round((doneCount / 114) * 100));
    const curMeta = getSurahMeta(plan.currentSurahId || 1);
    const perDayTarget = Math.max(1, Math.ceil(114 / Math.max(1, Number(plan.targetDays || 30))));
    const remDaysEst = Math.ceil(remSurahs / perDayTarget);

    const orderedSurahs = (plan.direction === "reverse" ? [...SURAH_META].reverse() : SURAH_META).filter((s) => {
      const isD = doneSet.has(s[0]);
      if (listenFilter === "done" && !isD) return false;
      if (listenFilter === "todo" && isD) return false;
      if (listenSearchQ.trim()) {
        const q = listenSearchQ.trim();
        if (!s[1].includes(q) && String(s[0]) !== q) return false;
      }
      return true;
    });

    container.innerHTML = [
      '<div class="kp-card">',
      '  <div class="kp-head">',
      '    <div class="kp-title-row">',
      '      <span class="kp-orb">' + SVG.headphones + '</span>',
      '      <div><h3>ختمة السماع • ' + esc(plan.reciterName) + '</h3><small>هدف ' + (plan.targetDays || 30) + ' يوماً (~' + perDayTarget + ' سور/يوم) • حفظ لحظي لموضع التوقف</small></div>',
      '    </div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn" id="kpEditListenBtn">' + SVG.settings + '<span>تعديل</span></button>',
      '      <button type="button" class="kp-btn danger" id="kpResetListenBtn">تصفير</button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-kpis">',
      '    <div class="kp-kpi"><strong>' + doneCount + ' / 114</strong><span>سورة مسموعة</span></div>',
      '    <div class="kp-kpi"><strong>' + pct + '%</strong><span>إنجاز الختمة</span></div>',
      '    <div class="kp-kpi"><strong>' + (plan.streak || 0) + ' يوم</strong><span>التزام متواصل</span></div>',
      '    <div class="kp-kpi"><strong>' + remDaysEst + ' يوم</strong><span>متبقي للختم</span></div>',
      '  </div>',
      '  <div class="kp-prog-wrap">',
      '    <div class="kp-prog-track"><div class="kp-prog-fill" style="width:' + pct + '%;"></div></div>',
      '    <div class="kp-prog-meta"><span>الجزء الحالي: ' + getJuzForPage(curMeta[3]) + '</span><span>ختمات مكتملة: ' + (plan.completedKhatmahs || 0) + '</span></div>',
      '  </div>',
      '  <div class="kp-stage">',
      '    <div class="kp-stage-hd"><strong>الموضع المحفوظ تلقائياً</strong><span class="kp-badge">حفظ لحظي ✓</span></div>',
      '    <div id="kpListenLivePos" style="font-size:0.95rem;font-weight:800;color:var(--gold);">سورة ' + esc(curMeta[1]) + ' • عند ' + fmtSec(plan.currentSec || 0) + ' (قرابة الآية ' + (plan.estAyah || 1) + ' من ' + curMeta[2] + ')</div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn emerald" id="kpResumeListenBtn" style="flex:1;padding:11px;">' + SVG.play + '<span>متابعة السماع من حيث توقفت</span></button>',
      '      <a class="kp-btn" href="mushaf.html?page=' + curMeta[3] + '">' + SVG.bookOpen + '<span>المصحف</span></a>',
      '      <button type="button" class="kp-btn primary" id="kpMarkListenSurahDoneBtn">' + SVG.check + '<span>تم سماعها</span></button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-field">',
      '    <span class="kp-field-lbl">فهرس سور الختمة (اضغط أي سورة للتشغيل والانتقال الفوري)</span>',
      '    <div class="kp-row">',
      '      <input type="search" id="kpListenSearchInp" class="kp-inp" style="flex:1;min-width:160px;padding:8px 11px;" value="' + esc(listenSearchQ) + '" placeholder="🔎 ابحث باسم السورة أو رقمها..." />',
      '      <button type="button" class="kp-chip ' + (listenFilter === "all" ? "active" : "") + '" data-lf="all">الكل (114)</button>',
      '      <button type="button" class="kp-chip ' + (listenFilter === "todo" ? "active" : "") + '" data-lf="todo">المتبقية (' + remSurahs + ')</button>',
      '      <button type="button" class="kp-chip ' + (listenFilter === "done" ? "active" : "") + '" data-lf="done">المسموعة (' + doneCount + ')</button>',
      '    </div>',
      '    <div class="kp-surah-list" id="kpListenSurahList">' +
             orderedSurahs.map((s) => {
               const isDone = doneSet.has(s[0]);
               const isCur = s[0] === plan.currentSurahId;
               return '<button type="button" class="kp-surah-pill ' + (isCur ? "cur" : (isDone ? "done" : "")) + '" data-lk-play="' + s[0] + '">' +
                 '<span>' + s[0] + '. ' + esc(s[1]) + '</span><span>' + (isDone ? "✓" : (isCur ? "▶" : "")) + '</span>' +
               '</button>';
             }).join("") +
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    document.getElementById("kpEditListenBtn").onclick = () => { listenEditMode = true; renderActiveTab(); };
    document.getElementById("kpResetListenBtn").onclick = () => {
      if (!confirm("بدء ختمة سماع جديدة من الصفر؟")) return;
      localStorage.removeItem(LISTEN_KEY);
      renderHomeKhatmahStrip();
      renderActiveTab();
    };
    document.getElementById("kpListenSearchInp").oninput = (e) => { listenSearchQ = e.target.value; renderActiveTab(); };
    container.querySelectorAll("[data-lf]").forEach((b) => { b.onclick = () => { listenFilter = b.dataset.lf; renderActiveTab(); }; });
    document.getElementById("kpResumeListenBtn").onclick = () => {
      const b = getBridge();
      if (b && typeof b.playListeningKhatmah === "function") {
        b.playListeningKhatmah(plan.reciterId, plan.currentSurahId || 1, plan.currentSec || 0, plan.direction || "forward");
        notify("جاري متابعة سورة " + curMeta[1] + " من الدقيقة " + fmtSec(plan.currentSec || 0) + " 🎧");
      }
    };
    document.getElementById("kpMarkListenSurahDoneBtn").onclick = () => {
      const curId = plan.currentSurahId || 1;
      if (!Array.isArray(plan.completedSurahs)) plan.completedSurahs = [];
      if (!plan.completedSurahs.includes(curId)) plan.completedSurahs.push(curId);
      const todayK = getTodayKey();
      if (plan.lastDoneDate !== todayK) { plan.streak = (plan.streak || 0) + 1; plan.lastDoneDate = todayK; }
      const nextId = plan.direction === "reverse" ? (curId - 1) : (curId + 1);
      if (nextId >= 1 && nextId <= 114) {
        plan.currentSurahId = nextId; plan.currentSec = 0; plan.estAyah = 1;
      } else {
        plan.completedKhatmahs = (plan.completedKhatmahs || 0) + 1;
        plan.completedSurahs = [];
        plan.currentSurahId = plan.direction === "reverse" ? 114 : 1;
        plan.currentSec = 0;
        notify("تقبل الله! أتممت ختمة السماع الكاملة 🎉");
      }
      saveListenPlan(plan);
      renderActiveTab();
    };
    container.querySelectorAll("[data-lk-play]").forEach((btn) => {
      btn.onclick = () => {
        const sId = Number(btn.dataset.lkPlay);
        const startSec = sId === plan.currentSurahId ? (plan.currentSec || 0) : 0;
        plan.currentSurahId = sId; plan.currentSec = startSec;
        saveListenPlan(plan);
        const b = getBridge();
        if (b && typeof b.playListeningKhatmah === "function") {
          b.playListeningKhatmah(plan.reciterId, sId, startSec, plan.direction || "forward");
        }
        renderActiveTab();
      };
    });
  }

  // ==================== 4. تبويب 2: ختمة القراءة المطوّرة (بالصلوات الخمس + دعاء الختم) ====================
  function renderReadTab(container) {
    const plan = syncReadingPlanFromMushaf();

    if (!plan || readEditMode) {
      if (plan) {
        draftReadDays = plan.targetDays || 30;
        draftReadDir = plan.direction || "forward";
        draftReadRest = Array.isArray(plan.restDays) ? [...plan.restDays] : [];
      }
      const ppd = Math.max(1, Math.ceil(TOTAL_PAGES / Math.max(1, draftReadDays)));
      const est = estimateCompletionDate(TOTAL_PAGES, ppd, draftReadRest);

      container.innerHTML = [
        '<div class="kp-card">',
        '  <div class="kp-head">',
        '    <div class="kp-title-row">',
        '      <span class="kp-orb">' + SVG.bookOpen + '</span>',
        '      <div><h3>تصميم ختمة القراءة (توزيع تلقائي على الصلوات الخمس)</h3><small>حدّد عدد الأيام واتجاهك — والمصحف يحفظ صفحتك تلقائياً</small></div>',
        '    </div>',
        (plan ? '<button type="button" class="kp-btn" id="kpCancelReadEditBtn">رجوع لختمتي</button>' : ''),
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">1) خلال كم يوماً تريد إتمام الختمة؟</span>',
        '    <div class="kp-chips" id="kpReadDaysChips">',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 7 ? "active" : "") + '" data-rdays="7">7 أيام (تحزيب)</button>',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 15 ? "active" : "") + '" data-rdays="15">15 يوماً (جزآن/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 30 ? "active" : "") + '" data-rdays="30">30 يوماً (جزء/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 60 ? "active" : "") + '" data-rdays="60">60 يوماً (نصف جزء)</button>',
        '    </div>',
        '    <input type="number" id="kpReadCustomDaysInp" class="kp-inp" min="3" max="365" value="' + draftReadDays + '" placeholder="أو اكتب عدد الأيام المخصص..." />',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">2) اتجاه القراءة</span>',
        '    <select id="kpReadDirSel" class="kp-sel">',
        '      <option value="forward" ' + (draftReadDir === "forward" ? "selected" : "") + '>من الفاتحة إلى الناس (ص 1 ← ص 604)</option>',
        '      <option value="reverse" ' + (draftReadDir === "reverse" ? "selected" : "") + '>من الناس إلى الفاتحة (ص 604 ← ص 1)</option>',
        '    </select>',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">3) أيام الراحة في الأسبوع (اختياري)</span>',
        '    <div class="kp-chips" id="kpReadRestChips">' +
               WEEKDAYS_AR.map(([dNum, lbl]) => '<button type="button" class="kp-chip ' + (draftReadRest.includes(dNum) ? "rest-on" : "") + '" data-rrest="' + dNum + '">' + lbl + '</button>').join("") +
        '    </div>',
        '  </div>',
        '  <div class="kp-calc-preview" id="kpReadCalcPreview">وردك اليومي: <strong>' + ppd + ' صفحة يومياً</strong> (~' + Math.max(1, Math.round(ppd / 5)) + ' صفحات بعد كل صلاة) • الختم المتوقع بإذن الله: <strong>' + est.dateText + '</strong></div>',
        '  <button type="button" class="kp-btn primary" id="kpSaveReadPlanBtn" style="padding:12px;font-size:0.93rem;">' + SVG.check + '<span>' + (plan ? "حفظ تعديل خطة القراءة" : "ابدأ ختمة القراءة الآن") + '</span></button>',
        '</div>'
      ].join("\n");

      const updateReadPreview = () => {
        const d = Math.max(3, Math.min(365, Number(document.getElementById("kpReadCustomDaysInp").value) || 30));
        draftReadDays = d;
        const p = Math.max(1, Math.ceil(TOTAL_PAGES / d));
        const e = estimateCompletionDate(TOTAL_PAGES, p, draftReadRest);
        document.getElementById("kpReadCalcPreview").innerHTML =
          'وردك اليومي: <strong>' + p + ' صفحة يومياً</strong> (~' + Math.max(1, Math.round(p / 5)) + ' صفحات بعد كل صلاة) • الختم المتوقع بإذن الله: <strong>' + e.dateText + '</strong>';
      };

      document.getElementById("kpCancelReadEditBtn")?.addEventListener("click", () => { readEditMode = false; renderActiveTab(); });
      document.querySelectorAll("#kpReadDaysChips [data-rdays]").forEach((b) => {
        b.onclick = () => {
          draftReadDays = Number(b.dataset.rdays);
          document.getElementById("kpReadCustomDaysInp").value = String(draftReadDays);
          document.querySelectorAll("#kpReadDaysChips [data-rdays]").forEach((x) => x.classList.toggle("active", x === b));
          updateReadPreview();
        };
      });
      document.getElementById("kpReadCustomDaysInp").oninput = updateReadPreview;
      document.getElementById("kpReadDirSel").onchange = (e) => { draftReadDir = e.target.value; };
      document.querySelectorAll("#kpReadRestChips [data-rrest]").forEach((b) => {
        b.onclick = () => {
          const dn = Number(b.dataset.rrest);
          if (draftReadRest.includes(dn)) draftReadRest = draftReadRest.filter((x) => x !== dn);
          else if (draftReadRest.length < 6) draftReadRest.push(dn);
          b.classList.toggle("rest-on", draftReadRest.includes(dn));
          updateReadPreview();
        };
      });
      document.getElementById("kpSaveReadPlanBtn").onclick = () => {
        const days = Math.max(3, Math.min(365, Number(document.getElementById("kpReadCustomDaysInp").value) || 30));
        const ppd = Math.max(1, Math.ceil(TOTAL_PAGES / days));
        const startP = (plan && plan.direction === draftReadDir) ? (plan.currentPage || (draftReadDir === "reverse" ? 604 : 1)) : (draftReadDir === "reverse" ? 604 : 1);
        const donePages = draftReadDir === "reverse" ? (TOTAL_PAGES - startP) : (startP - 1);
        const nextPlan = {
          targetDays: days,
          pagesPerDay: ppd,
          direction: draftReadDir,
          restDays: [...draftReadRest],
          currentPage: startP,
          pagesCompleted: Math.max(0, donePages),
          completedKhatmahs: Number(plan?.completedKhatmahs || 0),
          streak: Number(plan?.streak || 0),
          prayerDone: { date: getTodayKey(), keys: [] },
          lastPrevPage: null,
          lastSyncedMushafTs: Date.now(),
          startedAt: plan?.startedAt || Date.now(),
          updatedAt: Date.now()
        };
        saveReadPlan(nextPlan);
        readEditMode = false;
        renderActiveTab();
        notify("تم اعتماد ختمة القراءة (" + ppd + " صفحة يومياً) ✓");
      };
      return;
    }

    const todayKey = getTodayKey();
    if (!plan.prayerDone || plan.prayerDone.date !== todayKey) {
      plan.prayerDone = { date: todayKey, keys: [] };
    }
    const curPage = Math.max(1, Math.min(TOTAL_PAGES, Number(plan.currentPage) || 1));
    const ppd = Math.max(1, Number(plan.pagesPerDay || 20));
    const donePages = Math.max(0, Math.min(TOTAL_PAGES, plan.direction === "reverse" ? (TOTAL_PAGES - curPage + 1) : curPage));
    const pct = Math.min(100, Math.round((donePages / TOTAL_PAGES) * 100));
    const curJuz = getJuzForPage(curPage);
    const curSurah = getSurahNameForPage(curPage);
    const isRestToday = Array.isArray(plan.restDays) && plan.restDays.includes(new Date().getDay());
    const todayEndPage = plan.direction === "reverse" ? Math.max(1, curPage - ppd + 1) : Math.min(TOTAL_PAGES, curPage + ppd - 1);
    const est = estimateCompletionDate(Math.max(0, TOTAL_PAGES - donePages), ppd, plan.restDays || []);
    const perPrayer = Math.max(1, Math.ceil(ppd / 5));

    // جدول الـ 10 أيام القادمة
    let readSchedHtml = "";
    if (showReadSchedule) {
      let simP = curPage;
      const rows = [];
      for (let dOff = 0; dOff < 10 && ((plan.direction === "reverse" && simP >= 1) || (plan.direction !== "reverse" && simP <= TOTAL_PAGES)); dOff++) {
        const dt = new Date(Date.now() + dOff * DAY_MS);
        const rest = Array.isArray(plan.restDays) && plan.restDays.includes(dt.getDay());
        const dtLbl = dt.toLocaleDateString("ar-EG", { weekday: "short", day: "numeric", month: "short" });
        if (rest) {
          rows.push('<tr class="rest-row"><td>' + dtLbl + '</td><td colspan="2">🌿 يوم راحة وتعويض</td></tr>');
        } else {
          const endP = plan.direction === "reverse" ? Math.max(1, simP - ppd + 1) : Math.min(TOTAL_PAGES, simP + ppd - 1);
          rows.push('<tr class="' + (dOff === 0 ? "today-row" : "") + '"><td>' + dtLbl + (dOff === 0 ? " (اليوم)" : "") + '</td><td>ص ' + simP + ' ← ص ' + endP + ' (' + esc(getSurahNameForPage(simP)) + ')</td><td><a class="kp-btn" style="padding:3px 9px;font-size:0.72rem;" href="mushaf.html?page=' + simP + '">فتح</a></td></tr>');
          simP = plan.direction === "reverse" ? (endP - 1) : (endP + 1);
        }
      }
      readSchedHtml = '<div class="kp-sched-table-wrap"><table class="kp-sched-table"><thead><tr><th>اليوم</th><th>الورد المطلوب</th><th>المصحف</th></tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
    }

    container.innerHTML = [
      '<div class="kp-card">',
      '  <div class="kp-head">',
      '    <div class="kp-title-row">',
      '      <span class="kp-orb">' + SVG.bookOpen + '</span>',
      '      <div><h3>ختمة القراءة (' + ppd + ' صفحة يومياً)</h3><small>متزامن تلقائياً مع المصحف • مقسّم على الصلوات الخمس</small></div>',
      '    </div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn" id="kpOpenDuaBtn">🤲 دعاء الختم</button>',
      '      <button type="button" class="kp-btn" id="kpEditReadBtn">' + SVG.settings + '<span>تعديل</span></button>',
      '      <button type="button" class="kp-btn danger" id="kpResetReadBtn">تصفير</button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-kpis">',
      '    <div class="kp-kpi"><strong>صفحة ' + curPage + '</strong><span>سورة ' + esc(curSurah) + '</span></div>',
      '    <div class="kp-kpi"><strong>' + pct + '%</strong><span>نسبة الختمة</span></div>',
      '    <div class="kp-kpi"><strong>' + (plan.streak || 0) + ' يوم</strong><span>التزام متواصل</span></div>',
      '    <div class="kp-kpi"><strong>' + (plan.completedKhatmahs || 0) + '</strong><span>ختمات مكتملة</span></div>',
      '  </div>',
      '  <div class="kp-prog-wrap">',
      '    <div class="kp-prog-track"><div class="kp-prog-fill" style="width:' + pct + '%;"></div></div>',
      '    <div class="kp-prog-meta"><span>الختم المتوقع: ' + est.dateText + '</span><span>الجزء ' + curJuz + ' • المتبقي: ' + Math.max(0, TOTAL_PAGES - donePages) + ' صفحة</span></div>',
      '  </div>',
      '  <div class="kp-stage ' + (isRestToday ? "rest" : "gold") + '">',
      '    <div class="kp-stage-hd">',
      '      <strong>' + (isRestToday ? "اليوم يوم راحة اختياري 🌿" : ("ورد اليوم: من ص " + curPage + " إلى ص " + todayEndPage + " (" + ppd + " صفحة)")) + '</strong>',
      '      <span class="kp-badge gold">تزامن تلقائي مع المصحف ✓</span>',
      '    </div>',
      '    <div class="kp-field">',
      '      <span class="kp-field-lbl" style="font-size:0.75rem;">🕌 توزيع ورد اليوم على الصلوات الخمس (~' + perPrayer + ' صفحات مع كل صلاة — اضغط بعد كل صلاة):</span>',
      '      <div class="kp-prayers-grid">' +
               PRAYERS_AR.map((pr, pi) => {
                 const pDone = (plan.prayerDone.keys || []).includes(pr.key);
                 const pStart = plan.direction === "reverse" ? Math.max(1, curPage - pi * perPrayer) : Math.min(TOTAL_PAGES, curPage + pi * perPrayer);
                 return '<button type="button" class="kp-prayer-box ' + (pDone ? "done" : "") + '" data-rprayer="' + pr.key + '">' +
                   '<span>' + pr.ico + ' ' + pr.label + '</span>' +
                   '<small style="font-size:0.68rem;">' + (pDone ? "تم ✓" : ("ص " + pStart)) + '</small>' +
                 '</button>';
               }).join("") +
      '      </div>',
      '    </div>',
      '    <div class="kp-row">',
      '      <a class="kp-btn primary" href="mushaf.html?page=' + curPage + '" style="flex:1;padding:11px;">' + SVG.bookOpen + '<span>متابعة القراءة في المصحف (ص ' + curPage + ')</span></a>',
      '      <button type="button" class="kp-btn emerald" id="kpMarkReadWirdDoneBtn">' + SVG.check + '<span>أتممت ورد اليوم</span></button>',
      (plan.lastPrevPage ? '<button type="button" class="kp-btn" id="kpReadUndoBtn" title="تراجع عن آخر ورد">↩️ تراجع</button>' : ''),
      '    </div>',
      '    <div class="kp-row" style="padding-top:4px;">',
      '      <span style="font-size:0.77rem;color:var(--muted);">ضبط الصفحة يدوياً:</span>',
      '      <button type="button" class="kp-btn" id="kpReadMinusBtn" style="padding:5px 11px;">−1</button>',
      '      <input type="number" id="kpReadManualPageInp" class="kp-inp" style="width:86px;text-align:center;padding:6px;" min="1" max="604" value="' + curPage + '" />',
      '      <button type="button" class="kp-btn" id="kpReadPlusBtn" style="padding:5px 11px;">+1</button>',
      '      <button type="button" class="kp-btn" id="kpReadSavePageBtn">حفظ</button>',
      '      <button type="button" class="kp-btn" id="kpToggleReadSchedBtn" style="margin-right:auto;">' + (showReadSchedule ? "إخفاء الجدول" : "🗓️ جدول الأيام") + '</button>',
      '    </div>',
      readSchedHtml,
      '  </div>',
      '  <div class="kp-field">',
      '    <span class="kp-field-lbl">خريطة الأجزاء الثلاثين (اضغط أي جزء للانتقال لبدايته)</span>',
      '    <div class="kp-juz-grid">' +
             JUZ_START_PAGES.map((jp, idx) => {
               const jNum = idx + 1;
               const isCur = jNum === curJuz;
               const isDone = plan.direction === "reverse" ? (jNum > curJuz) : (jNum < curJuz);
               return '<button type="button" class="kp-juz-cell ' + (isCur ? "cur" : (isDone ? "done" : "")) + '" data-rjuz-page="' + jp + '"><span>ج ' + jNum + '</span><small>ص ' + jp + '</small></button>';
             }).join("") +
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    const setSavedReadPage = (p, showMsg = true) => {
      const safe = Math.max(1, Math.min(TOTAL_PAGES, Number(p) || 1));
      plan.lastPrevPage = curPage;
      plan.currentPage = safe;
      plan.pagesCompleted = plan.direction === "reverse" ? (TOTAL_PAGES - safe + 1) : safe;
      plan.lastSyncedMushafTs = Date.now();
      plan.updatedAt = Date.now();
      localStorage.setItem("tilawat_mushaf_page", String(safe));
      localStorage.setItem("tilawat_mushaf_page_ts", String(Date.now()));
      saveReadPlan(plan);
      renderActiveTab();
      if (showMsg) notify("تم حفظ توقفك عند صفحة " + safe + " (سورة " + getSurahNameForPage(safe) + ") ✓");
    };

    document.getElementById("kpOpenDuaBtn").onclick = openKhatmahDuaModal;
    document.getElementById("kpEditReadBtn").onclick = () => { readEditMode = true; renderActiveTab(); };
    document.getElementById("kpToggleReadSchedBtn").onclick = () => { showReadSchedule = !showReadSchedule; renderActiveTab(); };
    document.getElementById("kpResetReadBtn").onclick = () => {
      if (!confirm("إعادة ضبط ختمة القراءة؟")) return;
      localStorage.removeItem(READ_KEY);
      renderHomeKhatmahStrip();
      renderActiveTab();
    };
    document.getElementById("kpReadUndoBtn")?.addEventListener("click", () => {
      if (!plan.lastPrevPage) return;
      const prev = plan.lastPrevPage;
      plan.lastPrevPage = null;
      plan.currentPage = prev;
      saveReadPlan(plan);
      renderActiveTab();
      notify("↩️ تم التراجع والعودة إلى صفحة " + prev + " ✓");
    });
    container.querySelectorAll("[data-rprayer]").forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.rprayer;
        const arr = Array.isArray(plan.prayerDone.keys) ? [...plan.prayerDone.keys] : [];
        const i = arr.indexOf(k);
        if (i >= 0) arr.splice(i, 1); else arr.push(k);
        plan.prayerDone = { date: todayKey, keys: arr };
        saveReadPlan(plan);
        renderActiveTab();
        if (arr.length === 5) notify("ما شاء الله! أتممت أوراد الصلوات الخمس اليوم — اضغط «أتممت ورد اليوم» للانتقال ✓");
      };
    });
    document.getElementById("kpReadMinusBtn").onclick = () => setSavedReadPage(curPage - 1, false);
    document.getElementById("kpReadPlusBtn").onclick = () => setSavedReadPage(curPage + 1, false);
    document.getElementById("kpReadSavePageBtn").onclick = () => setSavedReadPage(document.getElementById("kpReadManualPageInp").value, true);
    document.getElementById("kpMarkReadWirdDoneBtn").onclick = () => {
      plan.lastPrevPage = curPage;
      const nextP = plan.direction === "reverse" ? Math.max(1, todayEndPage - 1) : Math.min(TOTAL_PAGES, todayEndPage + 1);
      const finished = (plan.direction === "reverse" && todayEndPage <= 1) || (plan.direction !== "reverse" && todayEndPage >= TOTAL_PAGES);
      if (finished) {
        plan.completedKhatmahs = (plan.completedKhatmahs || 0) + 1;
        plan.currentPage = plan.direction === "reverse" ? 604 : 1;
        plan.pagesCompleted = 0;
        notify("اللهم لك الحمد! أتممت ختمة القراءة كاملة 🎉");
        openKhatmahDuaModal();
      } else {
        plan.currentPage = nextP;
        plan.pagesCompleted = plan.direction === "reverse" ? (TOTAL_PAGES - nextP) : (nextP - 1);
        if (plan.lastDoneDate !== todayKey) { plan.streak = (plan.streak || 0) + 1; plan.lastDoneDate = todayKey; }
        plan.prayerDone = { date: todayKey, keys: [] };
        notify("تقبل الله! تم تسجيل ورد اليوم والوقوف عند صفحة " + nextP + " ✓");
      }
      plan.lastSyncedMushafTs = Date.now();
      saveReadPlan(plan);
      renderActiveTab();
    };
    container.querySelectorAll("[data-rjuz-page]").forEach((btn) => {
      btn.onclick = () => setSavedReadPage(Number(btn.dataset.rjuzPage), true);
    });
  }

  // ==================== 5. تبويب 3: موسوعة الحفظ والمراجعة الذكية (النسخة الرهيبة v178!) ====================
  function renderHifzTab(container) {
    const plan = loadHifzPlan();
    const reciters = getRecitersList();

    // ==================== أ) معالج اختيار المسار والإعداد ====================
    if (!plan || hifzEditMode) {
      if (hifzWizardStep === "gate") {
        container.innerHTML = [
          '<div class="kp-card">',
          '  <div class="kp-head">',
          '    <div class="kp-title-row">',
          '      <span class="kp-orb">' + SVG.award + '</span>',
          '      <div><h3>أكاديمية الحفظ والمراجعة الذكية</h3><small>نظام متكامل بالتكرار المتباعد ومنهج الحصون الخمسة وجدول الأيام التفصيلي</small></div>',
          '    </div>',
          (plan ? '<button type="button" class="kp-btn" id="kpCancelHifzEditBtn">رجوع لخطتي</button>' : ''),
          '  </div>',
          '  <div style="font-size:0.96rem;font-weight:800;text-align:center;padding:4px 0;">اختر مسارك الحالي في حفظ كتاب الله:</div>',
          '  <div class="kp-choice-grid">',
          '    <button type="button" class="kp-choice-card" id="kpChooseKhatimRevBtn">',
          '      <strong>🏆 أنا خاتم / حافظ للقرآن ← «ختمة المراجعة والتثبيت»</strong>',
          '      <span>خطة مراجعة متقنة (7 / 15 / 30 / 60 يوماً أو مخصص) مع توزيع على الصلوات الخمس، بنك الصفحات المتفلتة بالملاحظات والتكرار المتباعد، وجدول الأيام وخريطة الـ 30 جزءاً.</span>',
          '    </button>',
          '    <button type="button" class="kp-choice-card" id="kpChooseNewHifzBtn">',
          '      <strong>🌱 أريد الحفظ الجديد ← «ختمة الحفظ المتكاملة»</strong>',
          '      <span>نظام الحصون الخمسة التفاعلي + الورد الرباعي الذكي (حفظ جديد + ربط قريب + مراجعة بعيدة + متفلتات) + معمل تكرار + شيخك المفضل للتهيئة + جدول 30 يوماً + سجل الـ 114 سورة.</span>',
          '    </button>',
          '  </div>',
          '</div>'
        ].join("\n");

        document.getElementById("kpCancelHifzEditBtn")?.addEventListener("click", () => { hifzEditMode = false; renderActiveTab(); });
        document.getElementById("kpChooseKhatimRevBtn").onclick = () => { hifzWizardStep = "revision_setup"; renderActiveTab(); };
        document.getElementById("kpChooseNewHifzBtn").onclick = () => { hifzWizardStep = "memorize_setup"; renderActiveTab(); };
        return;
      }

      if (hifzWizardStep === "revision_setup") {
        if (plan && plan.mode === "revision") {
          draftRevPerDay = plan.pagesPerDay || 20;
          draftRevDir = plan.direction || "forward";
          draftRevRest = Array.isArray(plan.restDays) ? [...plan.restDays] : [];
        }
        const est = estimateCompletionDate(TOTAL_PAGES, draftRevPerDay, draftRevRest);

        container.innerHTML = [
          '<div class="kp-card">',
          '  <div class="kp-head">',
          '    <div class="kp-title-row">',
          '      <span class="kp-orb">' + SVG.award + '</span>',
          '      <div><h3>تصميم خطة «ختمة المراجعة والتثبيت للخاتمين»</h3><small>حدّد وردك اليومي واتجاهك وأيام التثبيت والراحة</small></div>',
          '    </div>',
          '    <button type="button" class="kp-btn" id="kpBackToGateBtn">← تغيير المسار</button>',
          '  </div>',
          '  <div class="kp-field">',
          '    <span class="kp-field-lbl">1) كم صفحة تريد مراجعتها يومياً؟</span>',
          '    <div class="kp-chips" id="kpRevPaceChips">',
          '      <button type="button" class="kp-chip ' + (draftRevPerDay === 86 ? "active" : "") + '" data-rppd="86">تحزيب أسبوعي (7 أيام)</button>',
          '      <button type="button" class="kp-chip ' + (draftRevPerDay === 40 ? "active" : "") + '" data-rppd="40">جزآن يومياً (15 يوماً)</button>',
          '      <button type="button" class="kp-chip ' + (draftRevPerDay === 20 ? "active" : "") + '" data-rppd="20">جزء يومياً (30 يوماً)</button>',
          '      <button type="button" class="kp-chip ' + (draftRevPerDay === 10 ? "active" : "") + '" data-rppd="10">نصف جزء (60 يوماً)</button>',
          '      <button type="button" class="kp-chip ' + (draftRevPerDay === 5 ? "active" : "") + '" data-rppd="5">ربع جزء (5 ص/يوم)</button>',
          '    </div>',
          '    <input type="number" id="kpRevCustomPpd" class="kp-inp" min="1" max="120" value="' + draftRevPerDay + '" />',
          '  </div>',
          '  <div class="kp-field">',
          '    <span class="kp-field-lbl">2) اتجاه المراجعة</span>',
          '    <select id="kpRevDirSel" class="kp-sel">',
          '      <option value="forward" ' + (draftRevDir === "forward" ? "selected" : "") + '>من الفاتحة إلى الناس (البقرة أولاً)</option>',
          '      <option value="reverse" ' + (draftRevDir === "reverse" ? "selected" : "") + '>من الناس إلى الفاتحة (الأجزاء الأخيرة أولاً)</option>',
          '    </select>',
          '  </div>',
          '  <div class="kp-field">',
          '    <span class="kp-field-lbl">3) أيام الراحة أو مراجعة المتفلتات أسبوعياً</span>',
          '    <div class="kp-chips" id="kpRevRestChips">' +
                 WEEKDAYS_AR.map(([dNum, lbl]) => '<button type="button" class="kp-chip ' + (draftRevRest.includes(dNum) ? "rest-on" : "") + '" data-revrest="' + dNum + '">' + lbl + '</button>').join("") +
          '    </div>',
          '  </div>',
          '  <div class="kp-calc-preview" id="kpRevPreview">بمعدل <strong>' + draftRevPerDay + ' صفحة/يوم</strong> (~' + Math.max(1, Math.round(draftRevPerDay / 5)) + ' ص بعد كل صلاة): تُتم ختمة المراجعة خلال <strong>' + est.calendarDays + ' يوماً</strong> (تنتهي بإذن الله: <strong>' + est.dateText + '</strong>)</div>',
          '  <button type="button" class="kp-btn primary" id="kpSaveRevPlanBtn" style="padding:12px;font-size:0.94rem;">' + SVG.check + '<span>اعتماد خطة المراجعة والبدء الآن</span></button>',
          '</div>'
        ].join("\n");

        const refreshRevPreview = () => {
          draftRevPerDay = Math.max(1, Math.min(120, Number(document.getElementById("kpRevCustomPpd").value) || 20));
          const e = estimateCompletionDate(TOTAL_PAGES, draftRevPerDay, draftRevRest);
          document.getElementById("kpRevPreview").innerHTML =
            'بمعدل <strong>' + draftRevPerDay + ' صفحة/يوم</strong> (~' + Math.max(1, Math.round(draftRevPerDay / 5)) + ' ص بعد كل صلاة): تُتم ختمة المراجعة خلال <strong>' + e.calendarDays + ' يوماً</strong> (تنتهي بإذن الله: <strong>' + e.dateText + '</strong>)';
        };
        document.getElementById("kpBackToGateBtn").onclick = () => { hifzWizardStep = "gate"; renderActiveTab(); };
        document.querySelectorAll("#kpRevPaceChips [data-rppd]").forEach((b) => {
          b.onclick = () => {
            draftRevPerDay = Number(b.dataset.rppd);
            document.getElementById("kpRevCustomPpd").value = String(draftRevPerDay);
            document.querySelectorAll("#kpRevPaceChips [data-rppd]").forEach((x) => x.classList.toggle("active", x === b));
            refreshRevPreview();
          };
        });
        document.getElementById("kpRevCustomPpd").oninput = refreshRevPreview;
        document.getElementById("kpRevDirSel").onchange = (e) => { draftRevDir = e.target.value; };
        document.querySelectorAll("#kpRevRestChips [data-revrest]").forEach((b) => {
          b.onclick = () => {
            const dn = Number(b.dataset.revrest);
            if (draftRevRest.includes(dn)) draftRevRest = draftRevRest.filter((x) => x !== dn);
            else if (draftRevRest.length < 6) draftRevRest.push(dn);
            b.classList.toggle("rest-on", draftRevRest.includes(dn));
            refreshRevPreview();
          };
        });
        document.getElementById("kpSaveRevPlanBtn").onclick = () => {
          const ppd = Math.max(1, Math.min(120, Number(document.getElementById("kpRevCustomPpd").value) || 20));
          const keepProgress = plan && plan.mode === "revision" && plan.direction === draftRevDir;
          const next = {
            mode: "revision",
            pagesPerDay: ppd,
            direction: draftRevDir,
            restDays: [...draftRevRest],
            progressPages: keepProgress ? (plan.progressPages || 0) : 0,
            weakBank: Array.isArray(plan?.weakBank) ? plan.weakBank : [],
            historyLog: Array.isArray(plan?.historyLog) ? plan.historyLog : [],
            prayerDone: { date: getTodayKey(), keys: [] },
            completedCycles: Number(plan?.completedCycles || 0),
            streak: Number(plan?.streak || 0),
            lastDoneDate: plan?.lastDoneDate || "",
            startedAt: plan?.startedAt || Date.now(),
            updatedAt: Date.now()
          };
          saveHifzPlan(next);
          hifzEditMode = false;
          hifzWizardStep = "gate";
          hifzSubTab = "today";
          renderActiveTab();
          notify("تم اعتماد خطة ختمة المراجعة والتثبيت ✓");
        };
        return;
      }

      // معالج إعداد «ختمة الحفظ المتكاملة» بكل التفاصيل
      if (plan && plan.mode === "memorize") {
        draftMemPerDay = plan.pagesPerDay || 1;
        draftMemDir = plan.direction || "reverse";
        draftMemPreDone = Math.floor(plan.progressPages || 0);
        draftMemRest = Array.isArray(plan.restDays) ? [...plan.restDays] : [5];
        draftMemSmartReview = plan.smartReview !== false;
        draftMemNearPages = plan.nearCount || 5;
        draftMemFarPages = plan.farBatch || 10;
        draftMemMethod = plan.method || "five_forts";
        draftMemReciterId = plan.reciterId || "husr";
      }
      const remPages = Math.max(1, TOTAL_PAGES - draftMemPreDone);
      const est = estimateCompletionDate(remPages, draftMemPerDay, draftMemRest);
      const recOpts = reciters.length
        ? reciters.map((r) => '<option value="' + esc(r.id) + '" ' + (draftMemReciterId === r.id ? "selected" : "") + '>' + esc(r.name) + ' — ' + esc(r.style || "مرتل") + '</option>').join("")
        : '<option value="husr">الشيخ محمود خليل الحصري</option><option value="minsh">الشيخ محمد صديق المنشاوي</option><option value="yasser">الشيخ ياسر الدوسري</option>';

      container.innerHTML = [
        '<div class="kp-card">',
        '  <div class="kp-head">',
        '    <div class="kp-title-row">',
        '      <span class="kp-orb">' + SVG.award + '</span>',
        '      <div><h3>تصميم خطة «ختمة الحفظ المتكاملة»</h3><small>خصص منهجك، شيخك للتهيئة، مقدار الجديد والربط والمراجعة البعيدة وأيام الراحة</small></div>',
        '    </div>',
        '    <button type="button" class="kp-btn" id="kpBackToGateBtn2">← تغيير المسار</button>',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">1) منهج التثبيت والحفظ المفضّل</span>',
        '    <select id="kpMemMethodSel" class="kp-sel">' +
               Object.entries(HIFZ_METHODS).map(([k, m]) => '<option value="' + k + '" ' + (draftMemMethod === k ? "selected" : "") + '>' + esc(m.name) + '</option>').join("") +
        '    </select>',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">2) هدف المدة أو مقدار الحفظ الجديد يومياً</span>',
        '    <div class="kp-chips" id="kpMemPresetChips">',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 2 ? "active" : "") + '" data-mppd="2">ختم في سنة (صفحتان/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 1 ? "active" : "") + '" data-mppd="1">ختم في سنتين (صفحة/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 0.5 ? "active" : "") + '" data-mppd="0.5">نصف صفحة/يوم (~7 أسطر)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 0.25 ? "active" : "") + '" data-mppd="0.25">ربع صفحة (~4 أسطر)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 3 ? "active" : "") + '" data-mppd="3">مكثف (3 صفحات/يوم)</button>',
        '    </div>',
        '    <select id="kpMemPpdSel" class="kp-sel">',
        '      <option value="0.25" ' + (draftMemPerDay === 0.25 ? "selected" : "") + '>ربع صفحة يومياً (نحو 4 أسطر)</option>',
        '      <option value="0.5" ' + (draftMemPerDay === 0.5 ? "selected" : "") + '>نصف صفحة يومياً (نحو 7-8 أسطر)</option>',
        '      <option value="0.75" ' + (draftMemPerDay === 0.75 ? "selected" : "") + '>ثلاثة أرباع صفحة يومياً</option>',
        '      <option value="1" ' + (draftMemPerDay === 1 ? "selected" : "") + '>صفحة واحدة كاملة يومياً (الأنسب لمعظم الحفاظ)</option>',
        '      <option value="1.5" ' + (draftMemPerDay === 1.5 ? "selected" : "") + '>صفحة ونصف يومياً</option>',
        '      <option value="2" ' + (draftMemPerDay === 2 ? "selected" : "") + '>صفحتان يومياً (ختم في نحو سنة)</option>',
        '      <option value="3" ' + (draftMemPerDay === 3 ? "selected" : "") + '>3 صفحات يومياً (حفظ مكثف)</option>',
        '      <option value="5" ' + (draftMemPerDay === 5 ? "selected" : "") + '>5 صفحات يومياً (ربع جزء يومياً)</option>',
        '    </select>',
        '  </div>',
        '  <div class="kp-choice-grid">',
        '    <div class="kp-field"><span class="kp-field-lbl">3) اتجاه الحفظ</span>',
        '      <select id="kpMemDirSel" class="kp-sel">',
        '        <option value="reverse" ' + (draftMemDir === "reverse" ? "selected" : "") + '>من الناس ← الفاتحة (عمّ ثم تبارك...)</option>',
        '        <option value="forward" ' + (draftMemDir === "forward" ? "selected" : "") + '>من الفاتحة ← الناس (البقرة أولاً)</option>',
        '      </select>',
        '    </div>',
        '    <div class="kp-field"><span class="kp-field-lbl">4) الشيخ المفضّل للتهيئة السمعية</span>',
        '      <select id="kpMemReciterSel" class="kp-sel">' + recOpts + '</select>',
        '    </div>',
        '  </div>',
        '  <div class="kp-choice-grid">',
        '    <div class="kp-field"><span class="kp-field-lbl">5) حجم ورد الربط القريب يومياً</span>',
        '      <select id="kpMemNearSel" class="kp-sel">',
        '        <option value="3" ' + (draftMemNearPages === 3 ? "selected" : "") + '>آخر 3 صفحات</option>',
        '        <option value="5" ' + (draftMemNearPages === 5 ? "selected" : "") + '>آخر 5 صفحات (الموصى به)</option>',
        '        <option value="7" ' + (draftMemNearPages === 7 ? "selected" : "") + '>آخر 7 صفحات</option>',
        '        <option value="10" ' + (draftMemNearPages === 10 ? "selected" : "") + '>آخر 10 صفحات (قوي جداً)</option>',
        '      </select>',
        '    </div>',
        '    <div class="kp-field"><span class="kp-field-lbl">6) حجم المراجعة البعيدة يومياً</span>',
        '      <select id="kpMemFarSel" class="kp-sel">',
        '        <option value="5" ' + (draftMemFarPages === 5 ? "selected" : "") + '>5 صفحات (ربع جزء)</option>',
        '        <option value="10" ' + (draftMemFarPages === 10 ? "selected" : "") + '>10 صفحات (نصف جزء — الموصى به)</option>',
        '        <option value="15" ' + (draftMemFarPages === 15 ? "selected" : "") + '>15 صفحة</option>',
        '        <option value="20" ' + (draftMemFarPages === 20 ? "selected" : "") + '>20 صفحة (جزء كامل يومياً)</option>',
        '      </select>',
        '    </div>',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">7) كم صفحة حفظتها سابقاً في نفس الاتجاه؟ (اختياري)</span>',
        '    <div class="kp-chips" id="kpMemPreChips">',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 0 ? "active" : "") + '" data-mpre="0">بداية جديدة (0)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 23 ? "active" : "") + '" data-mpre="23">جزء عمّ (23 ص)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 43 ? "active" : "") + '" data-mpre="43">عمّ وتبارك (43 ص)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 100 ? "active" : "") + '" data-mpre="100">5 أجزاء (100 ص)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 200 ? "active" : "") + '" data-mpre="200">10 أجزاء (200 ص)</button>',
        '    </div>',
        '    <input type="number" id="kpMemPreInp" class="kp-inp" min="0" max="600" value="' + draftMemPreDone + '" />',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">8) أيام الراحة أو المراجعة الحرة أسبوعياً</span>',
        '    <div class="kp-chips" id="kpMemRestChips">' +
               WEEKDAYS_AR.map(([dNum, lbl]) => '<button type="button" class="kp-chip ' + (draftMemRest.includes(dNum) ? "rest-on" : "") + '" data-mrest="' + dNum + '">' + lbl + '</button>').join("") +
        '    </div>',
        '  </div>',
        '  <label style="display:flex;align-items:center;gap:8px;font-size:0.84rem;font-weight:700;cursor:pointer;">',
        '    <input type="checkbox" id="kpMemSmartRevChk" ' + (draftMemSmartReview ? "checked" : "") + ' style="width:17px;height:17px;accent-color:var(--gold);" />',
        '    <span>تفعيل الورد الرباعي الذكي (جديد + ربط قريب + مراجعة بعيدة + تكرار متباعد للمتفلتات)</span>',
        '  </label>',
        '  <div class="kp-calc-preview" id="kpMemPreview">المتبقي: <strong>' + remPages + ' صفحة</strong> • أيام الحفظ أسبوعياً: <strong>' + Math.max(1, 7 - draftMemRest.length) + ' أيام</strong> • الختم المتوقع بإذن الله: <strong>' + est.dateText + '</strong> (~' + Math.max(1, Math.round(est.calendarDays / 30)) + ' شهراً)</div>',
        '  <button type="button" class="kp-btn primary" id="kpSaveMemPlanBtn" style="padding:12px;font-size:0.94rem;">' + SVG.award + '<span>اعتماد خطة الحفظ المتكاملة والبدء ببركة الله</span></button>',
        '</div>'
      ].join("\n");

      const refreshMemPreview = () => {
        draftMemPerDay = Math.max(0.25, Number(document.getElementById("kpMemPpdSel").value) || 1);
        draftMemPreDone = Math.max(0, Math.min(600, Number(document.getElementById("kpMemPreInp").value) || 0));
        const rem = Math.max(1, TOTAL_PAGES - draftMemPreDone);
        const e = estimateCompletionDate(rem, draftMemPerDay, draftMemRest);
        document.getElementById("kpMemPreview").innerHTML =
          'المتبقي: <strong>' + rem + ' صفحة</strong> • أيام الحفظ أسبوعياً: <strong>' + Math.max(1, 7 - draftMemRest.length) + ' أيام</strong> • الختم المتوقع بإذن الله: <strong>' + e.dateText + '</strong> (~' + Math.max(1, Math.round(e.calendarDays / 30)) + ' شهراً)';
      };

      document.getElementById("kpBackToGateBtn2").onclick = () => { hifzWizardStep = "gate"; renderActiveTab(); };
      document.querySelectorAll("#kpMemPresetChips [data-mppd]").forEach((b) => {
        b.onclick = () => {
          draftMemPerDay = Number(b.dataset.mppd);
          document.getElementById("kpMemPpdSel").value = String(draftMemPerDay);
          document.querySelectorAll("#kpMemPresetChips [data-mppd]").forEach((x) => x.classList.toggle("active", x === b));
          refreshMemPreview();
        };
      });
      document.getElementById("kpMemPpdSel").onchange = refreshMemPreview;
      document.getElementById("kpMemDirSel").onchange = (e) => { draftMemDir = e.target.value; };
      document.getElementById("kpMemMethodSel").onchange = (e) => { draftMemMethod = e.target.value; };
      document.getElementById("kpMemReciterSel").onchange = (e) => { draftMemReciterId = e.target.value; };
      document.getElementById("kpMemNearSel").onchange = (e) => { draftMemNearPages = Number(e.target.value) || 5; };
      document.getElementById("kpMemFarSel").onchange = (e) => { draftMemFarPages = Number(e.target.value) || 10; };
      document.querySelectorAll("#kpMemPreChips [data-mpre]").forEach((b) => {
        b.onclick = () => {
          draftMemPreDone = Number(b.dataset.mpre);
          document.getElementById("kpMemPreInp").value = String(draftMemPreDone);
          document.querySelectorAll("#kpMemPreChips [data-mpre]").forEach((x) => x.classList.toggle("active", x === b));
          refreshMemPreview();
        };
      });
      document.getElementById("kpMemPreInp").oninput = refreshMemPreview;
      document.querySelectorAll("#kpMemRestChips [data-mrest]").forEach((b) => {
        b.onclick = () => {
          const dn = Number(b.dataset.mrest);
          if (draftMemRest.includes(dn)) draftMemRest = draftMemRest.filter((x) => x !== dn);
          else if (draftMemRest.length < 6) draftMemRest.push(dn);
          b.classList.toggle("rest-on", draftMemRest.includes(dn));
          refreshMemPreview();
        };
      });
      document.getElementById("kpSaveMemPlanBtn").onclick = () => {
        const ppd = Math.max(0.25, Number(document.getElementById("kpMemPpdSel").value) || 1);
        const pre = Math.max(0, Math.min(600, Number(document.getElementById("kpMemPreInp").value) || 0));
        const smartRev = Boolean(document.getElementById("kpMemSmartRevChk").checked);
        const next = {
          mode: "memorize",
          method: draftMemMethod,
          reciterId: draftMemReciterId,
          nearCount: draftMemNearPages,
          farBatch: draftMemFarPages,
          pagesPerDay: ppd,
          direction: draftMemDir,
          restDays: [...draftMemRest],
          smartReview: smartRev,
          progressPages: pre,
          farReviewCursor: Number(plan?.farReviewCursor || 0),
          farCycles: Number(plan?.farCycles || 0),
          todayDone: { date: getTodayKey(), newDone: false, nearDone: false, farDone: false, listenCnt: 0, readCnt: 0, repeatCnt: 0, tested: false },
          weakBank: Array.isArray(plan?.weakBank) ? plan.weakBank : [],
          historyLog: Array.isArray(plan?.historyLog) ? plan.historyLog : [],
          streak: Number(plan?.streak || 0),
          lastDoneDate: plan?.lastDoneDate || "",
          lastUndoProg: null,
          startedAt: plan?.startedAt || Date.now(),
          updatedAt: Date.now()
        };
        saveHifzPlan(next);
        hifzEditMode = false;
        hifzWizardStep = "gate";
        hifzSubTab = "today";
        renderActiveTab();
        notify("اللهم بارك! تم اعتماد خطة الحفظ المتكاملة بكل تفاصيلها ✓");
      };
      return;
    }

    // ==================== ب) لوحة المتابعة الشاملة ذات الـ 5 تبويبات داخلية (للحفظ الجديد وللمراجعة!) ====================
    const isRevMode = plan.mode === "revision";
    const todayKey = getTodayKey();
    const isRestToday = Array.isArray(plan.restDays) && plan.restDays.includes(new Date().getDay());
    const prog = Math.max(0, Math.min(TOTAL_PAGES, Number(plan.progressPages || 0)));
    const doneFull = Math.floor(prog);
    const pct = Math.min(100, Number(((prog / TOTAL_PAGES) * 100).toFixed(1)));
    const ppd = Math.max(0.25, Number(plan.pagesPerDay || (isRevMode ? 20 : 1)));
    const dir = plan.direction || (isRevMode ? "forward" : "reverse");
    const est = estimateCompletionDate(Math.max(0, TOTAL_PAGES - prog), ppd, plan.restDays || []);
    const methodCfg = HIFZ_METHODS[plan.method] || HIFZ_METHODS.five_forts;

    if (!plan.todayDone || plan.todayDone.date !== todayKey) {
      plan.todayDone = { date: todayKey, newDone: false, nearDone: false, farDone: false, listenCnt: 0, readCnt: 0, repeatCnt: 0, tested: false };
    }
    if (!plan.prayerDone || plan.prayerDone.date !== todayKey) {
      plan.prayerDone = { date: todayKey, keys: [] };
    }

    const newPages = getPagesRangeSlice(doneFull, ppd, dir);
    const newFirstPage = newPages[0] || (dir === "reverse" ? 604 : 1);
    const newPortionLabel = ppd < 1
      ? (ppd === 0.25 ? "ربع " : (ppd === 0.5 ? "نصف " : "ثلاثة أرباع ")) + formatPagesRangeLabel([newFirstPage])
      : formatPagesRangeLabel(newPages);

    const nearN = Math.max(3, Number(plan.nearCount || 5));
    const nearStart = Math.max(0, doneFull - nearN);
    const nearCount = Math.min(nearN, doneFull);
    const nearPages = nearCount > 0 ? getPagesRangeSlice(nearStart, nearCount, dir) : [];

    const farBatchMax = Math.max(5, Number(plan.farBatch || 10));
    const farPoolLen = Math.max(0, doneFull - nearN);
    const farBatchSize = Math.min(farBatchMax, farPoolLen);
    const farCursor = farPoolLen > 0 ? ((Number(plan.farReviewCursor || 0)) % farPoolLen) : 0;
    const farPages = farBatchSize > 0 ? getPagesRangeSlice(farCursor, farBatchSize, dir) : [];

    const weakBank = Array.isArray(plan.weakBank) ? plan.weakBank : [];
    const dueWeakItems = weakBank.filter((w) => !w.nextReview || w.nextReview <= todayKey);
    const weakPageSet = new Set(weakBank.map((w) => w.page));

    // حساب عدد السور المحفوظة كاملةً
    let fullSurahsDone = 0;
    const surahStates = SURAH_META.map((s, idx) => {
      const sp = s[3], ep = getSurahEndPage(idx);
      let doneCnt = 0, totalP = ep - sp + 1;
      for (let p = sp; p <= ep; p++) { if (isPageDoneByPlan(p, prog, dir)) doneCnt++; }
      const st = doneCnt >= totalP ? "done" : (doneCnt > 0 ? "active" : "todo");
      if (st === "done") fullSurahsDone++;
      return { id: s[0], name: s[1], ayahs: s[2], sp, ep, doneCnt, totalP, st };
    });

    // محتوى التبويب الفرعي النشط
    let subHtml = "";

    // --- TAB 1: ورد اليوم والروتين التفاعلي ---
    if (hifzSubTab === "today") {
      if (isRevMode) {
        const perPrayer = Math.max(1, Math.ceil(ppd / 5));
        const doneTodayAlready = plan.lastDoneDate === todayKey;
        subHtml = [
          '<div class="kp-stage ' + (isRestToday ? "rest" : "gold") + '">',
          '  <div class="kp-stage-hd">',
          '    <strong>' + (isRestToday ? "اليوم يوم راحة وتثبيت المتفلتات 🌿" : ("ورد المراجعة اليوم: " + formatPagesRangeLabel(newPages) + " (" + ppd + " صفحة)")) + '</strong>',
          '    <span class="kp-badge ' + (doneTodayAlready ? "" : "gold") + '">' + (doneTodayAlready ? "أتممت ورد اليوم ✓" : (isRestToday ? "يوم راحة" : "مستحق اليوم")) + '</span>',
          '  </div>',
          '  <div class="kp-field">',
          '    <span class="kp-field-lbl" style="font-size:0.75rem;">🕌 توزيع ورد المراجعة على الصلوات الخمس (~' + perPrayer + ' ص بعد كل صلاة):</span>',
          '    <div class="kp-prayers-grid">' +
                 PRAYERS_AR.map((pr, pi) => {
                   const pDone = (plan.prayerDone.keys || []).includes(pr.key);
                   const pIdx = Math.min(newPages.length - 1, pi * perPrayer);
                   const pNum = newPages[pIdx] || newFirstPage;
                   return '<button type="button" class="kp-prayer-box ' + (pDone ? "done" : "") + '" data-hprayer="' + pr.key + '"><span>' + pr.ico + ' ' + pr.label + '</span><small>' + (pDone ? "تم ✓" : ("ص " + pNum)) + '</small></button>';
                 }).join("") +
          '    </div>',
          '  </div>',
          '  <div class="kp-row">',
          '    <a class="kp-btn primary" href="mushaf.html?page=' + newFirstPage + '" style="flex:1;">' + SVG.mic + '<span>افتح للتسميع الصوتي (ص ' + newFirstPage + ')</span></a>',
          '    <a class="kp-btn" href="hifz-test.html">🧠 اختبار ذكي</a>',
          '    <button type="button" class="kp-btn emerald" id="kpRevDoneMasteredBtn">' + SVG.check + '<span>تم بإتقان ⭐</span></button>',
          '    <button type="button" class="kp-btn" id="kpRevDoneWeakBtn">' + SVG.alert + '<span>يحتاج تثبيت</span></button>',
          (plan.lastUndoProg !== null && plan.lastUndoProg !== undefined ? '<button type="button" class="kp-btn" id="kpHifzUndoBtn">↩️ تراجع</button>' : ''),
          '  </div>',
          '</div>'
        ].join("\n");
      } else {
        const lCnt = Number(plan.todayDone.listenCnt || 0);
        const rCnt = Number(plan.todayDone.readCnt || 0);
        const repCnt = Number(plan.todayDone.repeatCnt || 0);
        const tested = Boolean(plan.todayDone.tested);
        const routinePct = Math.min(100, Math.round(
          ((Math.min(lCnt, methodCfg.listenTarget) / methodCfg.listenTarget) +
           (Math.min(rCnt, methodCfg.readTarget) / methodCfg.readTarget) +
           (Math.min(repCnt, methodCfg.repeatTarget) / methodCfg.repeatTarget) +
           (tested ? 1 : 0)) / 4 * 100
        ));

        subHtml = [
          (isRestToday ? (
            '<div class="kp-stage rest">' +
              '<div class="kp-stage-hd"><strong>اليوم يوم راحة من الحفظ الجديد 🌿</strong><span class="kp-badge">يوم راحة ومراجعة حرة</span></div>' +
              '<p class="muted" style="font-size:0.8rem;margin:0;">اغتنم اليوم في مراجعة المتفلتات والربط — ويمكنك حفظ ورد إضافي اختيارياً بالأسفل.</p>' +
            '</div>'
          ) : ''),

          // معمل التثبيت اليومي التفاعلي (الحصون الخمسة)
          '<div class="kp-stage gold">',
          '  <div class="kp-stage-hd">',
          '    <strong>🏛️ معمل التثبيت اليومي — ' + esc(methodCfg.name) + '</strong>',
          '    <span class="kp-badge gold">جاهزية التثبيت: ' + routinePct + '%</span>',
          '  </div>',
          '  <div class="kp-prog-track" style="height:7px;"><div class="kp-prog-fill" style="width:' + routinePct + '%;"></div></div>',
          '  <div class="kp-routine-grid">',
          '    <button type="button" class="kp-routine-step ' + (lCnt >= methodCfg.listenTarget ? "done" : "") + '" id="kpStepListenBtn">',
          '      <strong style="font-size:0.8rem;color:var(--gold);">1. التهيئة السمعية 👂</strong>',
          '      <small style="font-size:0.72rem;color:var(--muted);">استمع لصفحة اليوم بتركيز</small>',
          '      <span class="kp-badge">' + (lCnt >= methodCfg.listenTarget ? "✓ مكتمل" : (lCnt + " / " + methodCfg.listenTarget + " مرات")) + '</span>',
          '    </button>',
          '    <button type="button" class="kp-routine-step ' + (rCnt >= methodCfg.readTarget ? "done" : "") + '" id="kpStepReadBtn">',
          '      <strong style="font-size:0.8rem;color:var(--gold);">2. القراءة نظراً 📖</strong>',
          '      <small style="font-size:0.72rem;color:var(--muted);">اقرأ الصفحة بتجويد وتدبر</small>',
          '      <span class="kp-badge">' + (rCnt >= methodCfg.readTarget ? "✓ مكتمل" : (rCnt + " / " + methodCfg.readTarget + " مرات")) + '</span>',
          '    </button>',
          '    <button type="button" class="kp-routine-step ' + (repCnt >= methodCfg.repeatTarget ? "done" : "") + '" id="kpStepRepeatBtn">',
          '      <strong style="font-size:0.8rem;color:var(--gold);">3. التكرار والربط غيباً 🔁</strong>',
          '      <small style="font-size:0.72rem;color:var(--muted);">كرّر الآيات واربط أواخرها</small>',
          '      <span class="kp-badge">' + (repCnt >= methodCfg.repeatTarget ? "✓ مكتمل" : (repCnt + " / " + methodCfg.repeatTarget + " مرات")) + '</span>',
          '    </button>',
          '    <button type="button" class="kp-routine-step ' + (tested ? "done" : "") + '" id="kpStepTestBtn">',
          '      <strong style="font-size:0.8rem;color:var(--gold);">4. التسميع المتقن 🎤</strong>',
          '      <small style="font-size:0.72rem;color:var(--muted);">سمّع غيباً بصوتك أو بالاختبار</small>',
          '      <span class="kp-badge">' + (tested ? "✓ تم التسميع" : "اضغط عند الإتمام") + '</span>',
          '    </button>',
          '  </div>',
          '</div>',

          // الورد الرباعي الذكي
          '<div class="kp-wird-stack">',
          '  <div class="kp-wird-item new-hifz ' + (plan.todayDone.newDone ? "done" : "") + '">',
          '    <div class="kp-stage-hd">',
          '      <strong>1) ورد الحفظ الجديد: ' + esc(newPortionLabel) + ' (الجزء ' + getJuzForPage(newFirstPage) + ')</strong>',
          '      <span class="kp-badge">' + (plan.todayDone.newDone ? "أُنجز اليوم ✓" : "الحفظ الجديد") + '</span>',
          '    </div>',
          '    <div class="kp-row">',
          '      <a class="kp-btn primary" href="mushaf.html?page=' + newFirstPage + '" style="flex:1.2;">' + SVG.mic + '<span>افتح للتسميع الصوتي (ص ' + newFirstPage + ')</span></a>',
          '      <a class="kp-btn" href="hifz-test.html">🧠 اختبار الحفظ</a>',
          '      <button type="button" class="kp-btn" id="kpMemListenNewBtn">' + SVG.headphones + '<span>استماع</span></button>',
          '    </div>',
          '    <div class="kp-row" style="padding-top:4px;border-top:1px dashed var(--border);">',
          '      <span style="font-size:0.76rem;color:var(--muted);font-weight:700;">سجّل الإتمام حسب إتقانك:</span>',
          '      <button type="button" class="kp-btn emerald" data-mem-done="excellent">⭐ ممتاز 100%</button>',
          '      <button type="button" class="kp-btn" data-mem-done="good">👍 جيد 80%</button>',
          '      <button type="button" class="kp-btn danger" data-mem-done="weak">⚠️ ضعيف (أضفه للمتفلتات)</button>',
          (plan.lastUndoProg !== null && plan.lastUndoProg !== undefined ? '<button type="button" class="kp-btn" id="kpHifzUndoBtn" style="margin-right:auto;">↩️ تراجع</button>' : ''),
          '    </div>',
          '  </div>',

          (plan.smartReview && nearPages.length ? (
            '  <div class="kp-wird-item link-near ' + (plan.todayDone.nearDone ? "done" : "") + '">' +
            '    <div class="kp-stage-hd">' +
            '      <strong>2) ورد الربط القريب (آخر ' + nearPages.length + ' صفحات): ' + esc(formatPagesRangeLabel(nearPages)) + '</strong>' +
            '      <span class="kp-badge warn">' + (plan.todayDone.nearDone ? "تم الربط ✓" : "ربط يومي مهم") + '</span>' +
            '    </div>' +
            '    <div class="kp-row">' +
            '      <a class="kp-btn" href="mushaf.html?page=' + nearPages[0] + '" style="flex:1;">' + SVG.bookOpen + '<span>مراجعة الربط في المصحف (ص ' + nearPages[0] + ')</span></a>' +
            '      <button type="button" class="kp-btn emerald" id="kpMemCompleteNearBtn">' + SVG.check + '<span>تم الربط</span></button>' +
            '    </div>' +
            '  </div>'
          ) : ''),

          (plan.smartReview && farPages.length ? (
            '  <div class="kp-wird-item rev-far ' + (plan.todayDone.farDone ? "done" : "") + '">' +
            '    <div class="kp-stage-hd">' +
            '      <strong>3) المراجعة البعيدة (دورة #' + ((plan.farCycles || 0) + 1) + ' • ' + farPages.length + ' صفحات): ' + esc(formatPagesRangeLabel(farPages)) + '</strong>' +
            '      <span class="kp-badge">' + (plan.todayDone.farDone ? "تمت المراجعة ✓" : "تثبيت الماضي البعيد") + '</span>' +
            '    </div>' +
            '    <div class="kp-row">' +
            '      <a class="kp-btn" href="mushaf.html?page=' + farPages[0] + '" style="flex:1;">' + SVG.bookOpen + '<span>فتح المصحف (ص ' + farPages[0] + ')</span></a>' +
            '      <button type="button" class="kp-btn emerald" id="kpMemCompleteFarBtn">' + SVG.check + '<span>تمت المراجعة</span></button>' +
            '    </div>' +
            '  </div>'
          ) : ''),

          (dueWeakItems.length ? (
            '  <div class="kp-wird-item weak-due">' +
            '    <div class="kp-stage-hd">' +
            '      <strong>4) مستحق اليوم من «التكرار المتباعد» (' + dueWeakItems.length + ' صفحة متفلتة حان وقت مراجعتها!)</strong>' +
            '      <span class="kp-badge red">مراجعة متباعدة 🧠</span>' +
            '    </div>' +
            '    <div class="kp-chips">' +
                   dueWeakItems.slice(0, 6).map((w) =>
                     '<button type="button" class="kp-chip rest-on" data-jump-weak="1">ص ' + w.page + ' (' + esc(getSurahNameForPage(w.page)) + ') ' + "★".repeat(w.level || 1) + '</button>'
                   ).join("") +
            '    </div>' +
            '  </div>'
          ) : ''),
          '</div>',

          // ضبط يدوي سريع للصفحات المحفوظة
          '<div class="kp-row" style="padding:10px 12px;border-radius:13px;background:color-mix(in srgb,var(--bg) 50%,var(--surface));border:1px solid var(--border);">',
          '  <span style="font-size:0.78rem;color:var(--muted);font-weight:700;">تعديل عدد الصفحات المحفوظة يدوياً:</span>',
          '  <button type="button" class="kp-btn" id="kpHifzProgMinusBtn" style="padding:5px 11px;">−1</button>',
          '  <input type="number" id="kpHifzProgInp" class="kp-inp" style="width:86px;text-align:center;padding:6px;" min="0" max="604" step="0.25" value="' + Number(prog.toFixed(2)) + '" />',
          '  <button type="button" class="kp-btn" id="kpHifzProgPlusBtn" style="padding:5px 11px;">+1</button>',
          '  <button type="button" class="kp-btn" id="kpHifzProgSaveBtn">تحديث</button>',
          '</div>'
        ].join("\n");
      }

    // --- TAB 2: الجدول التفصيلي للأيام (30 يوماً قادماً!) ---
    } else if (hifzSubTab === "schedule") {
      const rows = [];
      let simProg = prog;
      let simFarCur = farCursor;
      for (let dOff = 0; dOff < 30 && simProg < TOTAL_PAGES; dOff++) {
        const dt = new Date(Date.now() + dOff * DAY_MS);
        const rest = Array.isArray(plan.restDays) && plan.restDays.includes(dt.getDay());
        const dtLbl = dt.toLocaleDateString("ar-EG", { weekday: "short", day: "numeric", month: "short" });
        if (rest) {
          rows.push('<tr class="rest-row"><td>' + (dOff + 1) + '</td><td>' + dtLbl + '</td><td colspan="4">🌿 يوم راحة وتثبيت الصفحات المتفلتة</td></tr>');
        } else {
          const df = Math.floor(simProg);
          const dNew = getPagesRangeSlice(df, ppd, dir);
          const dNear = (!isRevMode && df > 0) ? getPagesRangeSlice(Math.max(0, df - nearN), Math.min(nearN, df), dir) : [];
          const dFarPool = Math.max(0, df - nearN);
          const dFar = (!isRevMode && dFarPool > 0) ? getPagesRangeSlice(simFarCur % dFarPool, Math.min(farBatchMax, dFarPool), dir) : [];
          if (dFarPool > 0) simFarCur = (simFarCur + Math.min(farBatchMax, dFarPool)) % dFarPool;
          rows.push(
            '<tr class="' + (dOff === 0 ? "today-row" : "") + '">' +
              '<td>' + (dOff + 1) + '</td>' +
              '<td>' + dtLbl + (dOff === 0 ? " ⭐" : "") + '</td>' +
              '<td><strong>' + esc(formatPagesRangeLabel(dNew)) + '</strong></td>' +
              '<td>' + (dNear.length ? ("ص " + dNear[0] + " ← " + dNear[dNear.length - 1]) : "—") + '</td>' +
              '<td>' + (dFar.length ? ("ص " + dFar[0] + " ← " + dFar[dFar.length - 1]) : "—") + '</td>' +
              '<td><a class="kp-btn" style="padding:3px 9px;font-size:0.72rem;" href="mushaf.html?page=' + (dNew[0] || 1) + '">المصحف</a></td>' +
            '</tr>'
          );
          simProg = Math.min(TOTAL_PAGES, simProg + ppd);
        }
      }
      subHtml = [
        '<div class="kp-head">',
        '  <span class="kp-field-lbl">🗓️ جدولك التفصيلي للـ 30 يوماً القادمة (محسوب تلقائياً مع أيام الراحة والربط والمراجعة):</span>',
        '  <button type="button" class="kp-btn" id="kpCopyWeekSchedBtn">📋 نسخ جدول الأسبوع</button>',
        '</div>',
        '<div class="kp-sched-table-wrap"><table class="kp-sched-table"><thead><tr><th>#</th><th>التاريخ</th><th>' + (isRevMode ? "ورد المراجعة" : "الحفظ الجديد") + '</th><th>الربط القريب</th><th>المراجعة البعيدة</th><th>فتح</th></tr></thead><tbody>' +
          (rows.length ? rows.join("") : '<tr><td colspan="6" style="text-align:center;">🎉 أتممت كامل المصحف بحمد الله!</td></tr>') +
        '</tbody></table></div>'
      ].join("\n");

    // --- TAB 3: خريطة المصحف التفاعلية (30 جزءاً + تفاصيل صفحات الجزء + سجل 114 سورة!) ---
    } else if (hifzSubTab === "map") {
      let juzDetailHtml = "";
      if (hifzMapJuzInspect >= 1 && hifzMapJuzInspect <= 30) {
        const jb = getJuzBounds(hifzMapJuzInspect);
        const cells = [];
        for (let p = jb.startP; p <= jb.endP; p++) {
          const isD = isPageDoneByPlan(p, prog, dir);
          const isW = weakPageSet.has(p);
          const isCurP = p === newFirstPage;
          cells.push(
            '<div style="padding:7px;border-radius:11px;border:1px solid ' + (isW ? '#f59e0b' : (isCurP ? 'var(--gold)' : (isD ? 'rgba(16,185,129,0.45)' : 'var(--border)'))) + ';background:' + (isD ? 'rgba(16,185,129,0.12)' : 'color-mix(in srgb,var(--bg) 52%,var(--surface))') + ';display:flex;flex-direction:column;gap:4px;text-align:center;">' +
              '<strong style="font-size:0.8rem;color:' + (isCurP ? 'var(--gold)' : 'var(--text)') + ';">ص ' + p + (isW ? ' ⚠️' : (isD ? ' ✓' : '')) + '</strong>' +
              '<small style="font-size:0.67rem;color:var(--muted);">' + esc(getSurahNameForPage(p)) + '</small>' +
              '<div style="display:flex;gap:3px;justify-content:center;">' +
                '<a class="kp-btn" style="padding:2px 6px;font-size:0.66rem;" href="mushaf.html?page=' + p + '">فتح</a>' +
                '<button type="button" class="kp-btn" data-map-flag-p="' + p + '" style="padding:2px 6px;font-size:0.66rem;" title="إضافة لبنك المتفلتات">⚠️</button>' +
              '</div>' +
            '</div>'
          );
        }
        juzDetailHtml = [
          '<div class="kp-stage gold">',
          '  <div class="kp-stage-hd">',
          '    <strong>📖 صفحات الجزء ' + hifzMapJuzInspect + ' (من ص ' + jb.startP + ' إلى ص ' + jb.endP + ' — ' + jb.count + ' صفحة)</strong>',
          '    <button type="button" class="kp-btn" id="kpCloseJuzInspectBtn" style="padding:4px 9px;font-size:0.74rem;">إغلاق ✕</button>',
          '  </div>',
          '  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;">' + cells.join("") + '</div>',
          '</div>'
        ].join("\n");
      }

      const filteredSurahs = surahStates.filter((s) => hifzSurahFilter === "all" || s.st === hifzSurahFilter);

      subHtml = [
        '<div class="kp-field">',
        '  <span class="kp-field-lbl">🗺️ خريطة الأجزاء الثلاثين (اضغط أي جزء لاستعراض صفحاته الـ 20 والتفاعل معها):</span>',
        '  <div class="kp-juz-grid">' +
             JUZ_START_PAGES.map((jp, idx) => {
               const jNum = idx + 1;
               const jb = getJuzBounds(jNum);
               let dCnt = 0, hasW = false;
               for (let p = jb.startP; p <= jb.endP; p++) {
                 if (isPageDoneByPlan(p, prog, dir)) dCnt++;
                 if (weakPageSet.has(p)) hasW = true;
               }
               const jPct = Math.round((dCnt / jb.count) * 100);
               const isCur = jNum === getJuzForPage(newFirstPage);
               return '<button type="button" class="kp-juz-cell ' + (isCur ? "cur" : (jPct === 100 ? "done" : "")) + (hasW ? " has-weak" : "") + '" data-inspect-juz="' + jNum + '">' +
                 '<span>ج ' + jNum + '</span><small>' + jPct + '%</small>' +
               '</button>';
             }).join("") +
        '  </div>',
        '</div>',
        juzDetailHtml,
        '<div class="kp-field">',
        '  <span class="kp-field-lbl">📚 سجل السور الـ 114 (أتممت ' + fullSurahsDone + ' سورة كاملة):</span>',
        '  <div class="kp-chips">',
        '    <button type="button" class="kp-chip ' + (hifzSurahFilter === "all" ? "active" : "") + '" data-hsf="all">الكل (114)</button>',
        '    <button type="button" class="kp-chip ' + (hifzSurahFilter === "done" ? "active" : "") + '" data-hsf="done">محفوظة كاملة (' + fullSurahsDone + ')</button>',
        '    <button type="button" class="kp-chip ' + (hifzSurahFilter === "active" ? "active" : "") + '" data-hsf="active">قيد الحفظ</button>',
        '    <button type="button" class="kp-chip ' + (hifzSurahFilter === "todo" ? "active" : "") + '" data-hsf="todo">لم تبدأ</button>',
        '  </div>',
        '  <div class="kp-surah-list">' +
             filteredSurahs.map((s) =>
               '<a class="kp-surah-pill ' + (s.st === "done" ? "done" : (s.st === "active" ? "cur" : "")) + '" href="mushaf.html?page=' + s.sp + '" style="text-decoration:none;">' +
                 '<span>' + s.id + '. ' + esc(s.name) + '</span><span>' + (s.st === "done" ? "✓" : (s.doneCnt + "/" + s.totalP)) + '</span>' +
               '</a>'
             ).join("") +
        '  </div>',
        '</div>'
      ].join("\n");

    // --- TAB 4: بنك المتفلتات والتكرار المتباعد (Spaced Repetition) ---
    } else if (hifzSubTab === "weak") {
      subHtml = [
        '<div class="kp-stage gold">',
        '  <span class="kp-field-lbl">➕ أضف صفحة متفلتة أو بها متشابهات إلى بنك التثبيت الذكي:</span>',
        '  <div class="kp-row">',
        '    <input type="number" id="kpAddWeakPageInp" class="kp-inp" min="1" max="604" placeholder="رقم الصفحة (1–604)" style="width:140px;" />',
        '    <input type="text" id="kpAddWeakNoteInp" class="kp-inp" placeholder="ملاحظة (مثلاً: متشابهة مع آل عمران / أخطأت في رأس الآية...)" style="flex:1;min-width:180px;" />',
        '    <button type="button" class="kp-btn primary" id="kpAddWeakSubmitBtn">➕ إضافة للبنك</button>',
        '  </div>',
        '</div>',
        (!weakBank.length
          ? '<div class="kp-stage" style="text-align:center;padding:24px;"><strong>🎉 ممتاز! بنك الصفحات المتفلتة فارغ حالياً</strong><p class="muted" style="font-size:0.8rem;margin:6px 0 0;">أي صفحة تشعر أنها تحتاج تثبيتاً إضافياً أضفها هنا وسيتابعها التطبيق بنظام التكرار المتباعد (اليوم ← بعد 3 أيام ← 7 أيام ← 14 يوماً) حتى تتقنها تماماً!</p></div>'
          : '<div class="kp-wird-stack">' + weakBank.map((w) => {
              const isDue = !w.nextReview || w.nextReview <= todayKey;
              const lvl = Math.max(1, Math.min(5, Number(w.level || 1)));
              return '<div class="kp-weak-card">' +
                '<div class="kp-stage-hd">' +
                  '<strong>صفحة ' + w.page + ' — سورة ' + esc(getSurahNameForPage(w.page)) + ' (الجزء ' + getJuzForPage(w.page) + ')</strong>' +
                  '<span class="kp-badge ' + (isDue ? "red" : "gold") + '">' + (isDue ? "مستحقة للمراجعة اليوم!" : ("المراجعة القادمة: " + esc(w.nextReview))) + '</span>' +
                '</div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;font-size:0.76rem;color:var(--muted);flex-wrap:wrap;gap:6px;">' +
                  '<span>مستوى التثبيت: <strong style="color:var(--gold);">' + "★".repeat(lvl) + "☆".repeat(5 - lvl) + '</strong> (' + (w.reviews || 0) + ' مراجعات)</span>' +
                  (w.note ? '<span style="color:var(--text);">📝 ' + esc(w.note) + '</span>' : '<span>لا توجد ملاحظة بعد</span>') +
                '</div>' +
                '<div class="kp-row">' +
                  '<a class="kp-btn" href="mushaf.html?page=' + w.page + '">📖 المصحف</a>' +
                  '<button type="button" class="kp-btn emerald" data-weak-review="' + w.page + '">✓ راجعتها الآن (+ترقية)</button>' +
                  '<button type="button" class="kp-btn" data-weak-note="' + w.page + '">📝 ملاحظة</button>' +
                  '<button type="button" class="kp-btn danger" data-weak-master="' + w.page + '" style="margin-right:auto;">🏆 أتقنتها (حذف)</button>' +
                '</div>' +
              '</div>';
            }).join("") + '</div>')
      ].join("\n");

    // --- TAB 5: الإحصائيات + منهج الحصون الخمسة + السجل + النسخ الاحتياطي ---
    } else {
      const log = Array.isArray(plan.historyLog) ? plan.historyLog : [];
      const dayCounts = {};
      log.forEach((e) => { dayCounts[e.date] = (dayCounts[e.date] || 0) + 1; });
      const heatCells = [];
      for (let d = 13; d >= 0; d--) {
        const dk = getTodayKey(-d);
        const cnt = dayCounts[dk] || 0;
        const cls = cnt >= 2 ? "lvl2" : (cnt === 1 ? "lvl1" : "");
        heatCells.push('<div class="kp-heat-cell ' + cls + '" title="' + dk + ': ' + cnt + ' ورد">' + dk.slice(8) + '</div>');
      }

      subHtml = [
        '<div class="kp-stage">',
        '  <div class="kp-stage-hd"><strong>📊 نشاطك في الحفظ والمراجعة (آخر 14 يوماً)</strong><span class="kp-badge">' + log.length + ' ورد مسجّل</span></div>',
        '  <div class="kp-heat-grid">' + heatCells.join("") + '</div>',
        '  <div class="kp-row">',
        '    <button type="button" class="kp-btn primary" id="kpShareProgressCardBtn" style="flex:1;">📜 نسخ / مشاركة تقرير إنجازي</button>',
        '    <button type="button" class="kp-btn" id="kpExportHifzBackupBtn">💾 تصدير نسخة احتياطية</button>',
        '    <button type="button" class="kp-btn" id="kpImportHifzBackupBtn">📥 استيراد</button>',
        '    <input type="file" id="kpImportHifzFile" accept="application/json" style="display:none;" />',
        '  </div>',
        '</div>',

        '<div class="kp-stage gold">',
        '  <strong style="color:var(--gold);font-size:0.94rem;">🏛️ دليل منهج «الحصون الخمسة» لإتقان حفظ القرآن الكريم</strong>',
        '  <div style="display:grid;gap:7px;font-size:0.8rem;line-height:1.75;">',
        '    <div><strong>1. الحصن الأول (القراءة المستمرة والاستماع):</strong> تلاوة جزءين نظراً يومياً + سماع ورد الغد بصوت شيخ متقن كالحصري أو المنشاوي لضبط المخارج والتشكيل قبل الحفظ.</div>',
        '    <div><strong>2. الحصن الثاني (التحضير الأسبوعي والليلي والقبلي):</strong> قراءة الصفحة الجديدة 5 مرات قبل النوم، ثم 10 دقائق قبل البدء في الحفظ؛ فيصبح الحفظ سهلاً كأنك تراجع محفوظاً!</div>',
        '    <div><strong>3. الحصن الثالث (الحفظ الجديد):</strong> لا تزيد عن صفحة واحدة في الجلسة، واربط آخر كل آية بأول الآية التي تليها، ثم كرر الصفحة كاملة 10 مرات غيباً.</div>',
        '    <div><strong>4. الحصن الرابع (الماضي القريب — ورد الربط):</strong> مراجعة آخر 5 صفحات حفظتها يومياً بلا انقطاع لمدة أسبوع حتى تنتقل من الذاكرة قصيرة المدى إلى طويلة المدى.</div>',
        '    <div><strong>5. الحصن الخامس (الماضي البعيد + المتفلتات):</strong> ورد مراجعة يومي ثابت للقديم، مع تسجيل أي صفحة متشابهة في «بنك المتفلتات» ليعيدها لك التطبيق بالتكرار المتباعد!</div>',
        '  </div>',
        '</div>',

        '<div class="kp-field">',
        '  <span class="kp-field-lbl">📜 أحدث سجل إنجازك اليومي (' + Math.min(20, log.length) + ')</span>',
        (!log.length
          ? '<div class="muted" style="font-size:0.8rem;">سيتم تسجيل كل ورد تنجزه هنا تلقائياً بالتاريخ ومستوى الإتقان.</div>'
          : '<div style="display:flex;flex-direction:column;gap:6px;max-height:220px;overflow-y:auto;">' +
              log.slice(0, 20).map((it) =>
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:11px;background:color-mix(in srgb,var(--bg) 50%,var(--surface));border:1px solid var(--border);font-size:0.78rem;flex-wrap:wrap;">' +
                  '<span><strong>' + esc(it.type) + ':</strong> ' + esc(it.detail) + '</span>' +
                  '<span class="kp-badge">' + esc(it.quality) + ' • ' + esc(it.date) + '</span>' +
                '</div>'
              ).join("") +
            '</div>'),
        '</div>'
      ].join("\n");
    }

    container.innerHTML = [
      '<div class="kp-card">',
      '  <div class="kp-head">',
      '    <div class="kp-title-row">',
      '      <span class="kp-orb">' + SVG.award + '</span>',
      '      <div><h3>' + (isRevMode ? ("ختمة المراجعة والتثبيت للخاتمين (" + ppd + " ص/يوم)") : ("ختمة الحفظ المتكاملة (" + ppd + " صفحة/يوم)")) + '</h3><small>' + (dir === "reverse" ? "من الناس ← الفاتحة" : "من الفاتحة ← الناس") + ' • ' + Math.max(1, 7 - (plan.restDays || []).length) + ' أيام أسبوعياً' + (!isRevMode ? (" • " + esc(methodCfg.name)) : "") + '</small></div>',
      '    </div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn" id="kpEditHifzPlanBtn">' + SVG.settings + '<span>تعديل الخطة</span></button>',
      '      <button type="button" class="kp-btn danger" id="kpResetHifzPlanBtn">تغيير المسار</button>',
      '    </div>',
      '  </div>',

      '  <div class="kp-kpis">',
      '    <div class="kp-kpi"><strong>' + Number(prog.toFixed(2)) + ' / 604</strong><span>' + (isRevMode ? "صفحة مُراجعة" : "صفحة محفوظة") + '</span></div>',
      '    <div class="kp-kpi"><strong>' + pct + '%</strong><span>نسبة الإنجاز</span></div>',
      '    <div class="kp-kpi"><strong>' + fullSurahsDone + ' / 114</strong><span>سورة كاملة</span></div>',
      '    <div class="kp-kpi"><strong>' + (plan.streak || 0) + ' يوم</strong><span>التزام متواصل</span></div>',
      '  </div>',

      '  <div class="kp-prog-wrap">',
      '    <div class="kp-prog-track"><div class="kp-prog-fill" style="width:' + pct + '%;"></div></div>',
      '    <div class="kp-prog-meta"><span>تاريخ الختم المتوقع: ' + est.dateText + '</span><span>المتبقي: ' + Math.max(0, Math.ceil(TOTAL_PAGES - prog)) + ' صفحة' + (weakBank.length ? (" • متفلتات: " + weakBank.length) : "") + '</span></div>',
      '  </div>',

      '  <div class="kp-subtabs" id="kpHifzSubTabs">',
      '    <button type="button" class="kp-subtab ' + (hifzSubTab === "today" ? "active" : "") + '" data-hsub="today">📋 ورد اليوم والروتين</button>',
      '    <button type="button" class="kp-subtab ' + (hifzSubTab === "schedule" ? "active" : "") + '" data-hsub="schedule">🗓️ جدول الأيام (30)</button>',
      '    <button type="button" class="kp-subtab ' + (hifzSubTab === "map" ? "active" : "") + '" data-hsub="map">🗺️ الخريطة والـ 114 سورة</button>',
      '    <button type="button" class="kp-subtab ' + (hifzSubTab === "weak" ? "active" : "") + '" data-hsub="weak">🧠 المتفلتات (' + weakBank.length + ')</button>',
      '    <button type="button" class="kp-subtab ' + (hifzSubTab === "stats" ? "active" : "") + '" data-hsub="stats">📊 الإحصائيات والمنهج</button>',
      '  </div>',

      subHtml,
      '</div>'
    ].join("\n");

    // ==================== ج) ربط أحداث لوحة الحفظ والمراجعة ====================
    document.getElementById("kpEditHifzPlanBtn").onclick = () => {
      hifzEditMode = true;
      hifzWizardStep = isRevMode ? "revision_setup" : "memorize_setup";
      renderActiveTab();
    };
    document.getElementById("kpResetHifzPlanBtn").onclick = () => {
      if (!confirm("هل تريد العودة لاختيار المسار (ختمة حفظ جديدة أو مراجعة للخاتمين)؟")) return;
      localStorage.removeItem(HIFZ_KEY);
      hifzWizardStep = "gate";
      hifzSubTab = "today";
      renderHomeKhatmahStrip();
      renderActiveTab();
    };
    container.querySelectorAll("#kpHifzSubTabs [data-hsub]").forEach((b) => {
      b.onclick = () => { hifzSubTab = b.dataset.hsub; renderActiveTab(); };
    });

    // أحداث معمل التثبيت التفاعلي
    document.getElementById("kpStepListenBtn")?.addEventListener("click", () => {
      plan.todayDone.listenCnt = Math.min(methodCfg.listenTarget, (plan.todayDone.listenCnt || 0) + 1);
      saveHifzPlan(plan); renderActiveTab();
    });
    document.getElementById("kpStepReadBtn")?.addEventListener("click", () => {
      plan.todayDone.readCnt = Math.min(methodCfg.readTarget, (plan.todayDone.readCnt || 0) + 1);
      saveHifzPlan(plan); renderActiveTab();
    });
    document.getElementById("kpStepRepeatBtn")?.addEventListener("click", () => {
      plan.todayDone.repeatCnt = Math.min(methodCfg.repeatTarget, (plan.todayDone.repeatCnt || 0) + 1);
      saveHifzPlan(plan); renderActiveTab();
    });
    document.getElementById("kpStepTestBtn")?.addEventListener("click", () => {
      plan.todayDone.tested = !plan.todayDone.tested;
      saveHifzPlan(plan); renderActiveTab();
    });

    // الاستماع التمهيدي بصوت الشيخ المفضّل
    document.getElementById("kpMemListenNewBtn")?.addEventListener("click", () => {
      const sId = getSurahIdForPage(newFirstPage);
      const b = getBridge();
      const recId = plan.reciterId || (reciters[0]?.id || "husr");
      if (b && typeof b.playListeningKhatmah === "function") {
        b.playListeningKhatmah(recId, sId, 0, "forward");
        notify("تشغيل سورة " + getSurahNameForPage(newFirstPage) + " للتهيئة السمعية قبل الحفظ 🎧");
      }
    });

    // إتمام ورد الحفظ الجديد حسب مستوى الإتقان
    container.querySelectorAll("[data-mem-done]").forEach((btn) => {
      btn.onclick = () => {
        const q = btn.dataset.memDone;
        plan.lastUndoProg = prog;
        plan.progressPages = Math.min(TOTAL_PAGES, Number((prog + ppd).toFixed(2)));
        plan.todayDone = { date: todayKey, newDone: true, nearDone: plan.todayDone.nearDone, farDone: plan.todayDone.farDone, listenCnt: 0, readCnt: 0, repeatCnt: 0, tested: false };
        if (plan.lastDoneDate !== todayKey) { plan.streak = (plan.streak || 0) + 1; plan.lastDoneDate = todayKey; }
        const qLbl = q === "excellent" ? "ممتاز ⭐" : (q === "good" ? "جيد 👍" : "يحتاج تثبيت ⚠️");
        if (q === "weak") addWeakPageEntry(plan, newFirstPage, "أُضيفت تلقائياً عند الحفظ الجديد للتثبيت");
        recordHifzActivity(plan, "حفظ جديد", newPortionLabel, qLbl);
        saveHifzPlan(plan);
        renderActiveTab();
        if (plan.progressPages >= TOTAL_PAGES) {
          notify("الله أكبر! أتممت حفظ كتاب الله الكريم — هنيئاً لك ولأهلك 🎉");
          openKhatmahDuaModal();
        } else {
          notify(q === "weak" ? "تم تسجيل الورد وإضافة الصفحة لبنك التكرار المتباعد ✓" : ("بارك الله فيك! تم تسجيل ورد الحفظ (" + qLbl + ") ✓"));
        }
      };
    });

    // التراجع عن آخر ورد حفظ أو مراجعة
    document.getElementById("kpHifzUndoBtn")?.addEventListener("click", () => {
      if (plan.lastUndoProg === null || plan.lastUndoProg === undefined) return;
      plan.progressPages = plan.lastUndoProg;
      plan.lastUndoProg = null;
      if (plan.todayDone) plan.todayDone.newDone = false;
      saveHifzPlan(plan);
      renderActiveTab();
      notify("↩️ تم التراجع عن آخر ورد بنجاح ✓");
    });

    // الربط والمراجعة البعيدة
    document.getElementById("kpMemCompleteNearBtn")?.addEventListener("click", () => {
      plan.todayDone.nearDone = true;
      recordHifzActivity(plan, "ربط قريب", formatPagesRangeLabel(nearPages), "ممتاز ✓");
      saveHifzPlan(plan); renderActiveTab();
      notify("ممتاز! تم إتمام ورد الربط القريب ✓");
    });
    document.getElementById("kpMemCompleteFarBtn")?.addEventListener("click", () => {
      plan.todayDone.farDone = true;
      const nextCur = farPoolLen > 0 ? (farCursor + farBatchSize) : 0;
      if (farPoolLen > 0 && nextCur >= farPoolLen) {
        plan.farCycles = (plan.farCycles || 0) + 1;
        plan.farReviewCursor = 0;
        notify("ما شاء الله! أتممت دورة المراجعة البعيدة #" + plan.farCycles + " كاملة 🎉");
      } else {
        plan.farReviewCursor = nextCur;
        notify("أحسنت! تم تثبيت ورد المراجعة البعيدة ✓");
      }
      recordHifzActivity(plan, "مراجعة بعيدة", formatPagesRangeLabel(farPages), "متقن ✓");
      saveHifzPlan(plan); renderActiveTab();
    });

    container.querySelectorAll("[data-jump-weak]").forEach((b) => {
      b.onclick = () => { hifzSubTab = "weak"; renderActiveTab(); };
    });

    // ضبط التقدم يدوياً
    const updateManualProg = (val) => {
      const safe = Math.max(0, Math.min(TOTAL_PAGES, Number(val) || 0));
      plan.lastUndoProg = prog;
      plan.progressPages = Number(safe.toFixed(2));
      saveHifzPlan(plan); renderActiveTab();
      notify("تم تحديث رصيد الحفظ إلى " + plan.progressPages + " صفحة ✓");
    };
    document.getElementById("kpHifzProgMinusBtn")?.addEventListener("click", () => updateManualProg(prog - 1));
    document.getElementById("kpHifzProgPlusBtn")?.addEventListener("click", () => updateManualProg(prog + 1));
    document.getElementById("kpHifzProgSaveBtn")?.addEventListener("click", () => updateManualProg(document.getElementById("kpHifzProgInp").value));

    // أحداث المراجعة للخاتمين
    const completeRevWird = (markWeak) => {
      plan.lastUndoProg = prog;
      if (markWeak && newPages.length) {
        addWeakPageEntry(plan, newPages[0], "تحتاج تثبيت إضافي من ورد المراجعة");
      }
      plan.progressPages = prog + ppd;
      if (plan.lastDoneDate !== todayKey) { plan.streak = (plan.streak || 0) + 1; plan.lastDoneDate = todayKey; }
      plan.prayerDone = { date: todayKey, keys: [] };
      recordHifzActivity(plan, "ختمة مراجعة", formatPagesRangeLabel(newPages), markWeak ? "يحتاج تثبيت" : "متقن ⭐");
      if (plan.progressPages >= TOTAL_PAGES) {
        plan.completedCycles = (plan.completedCycles || 0) + 1;
        plan.progressPages = 0;
        notify("ما شاء الله! أتممت ختمة المراجعة كاملة وبدأت دورة جديدة 🎉");
        openKhatmahDuaModal();
      } else {
        notify(markWeak ? "تم تسجيل الورد وإضافة الصفحة لبنك التثبيت ✓" : "أحسنت! تم تسجيل إتمام ورد المراجعة اليومي ✓");
      }
      saveHifzPlan(plan); renderActiveTab();
    };
    document.getElementById("kpRevDoneMasteredBtn")?.addEventListener("click", () => completeRevWird(false));
    document.getElementById("kpRevDoneWeakBtn")?.addEventListener("click", () => completeRevWird(true));
    container.querySelectorAll("[data-hprayer]").forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.hprayer;
        const arr = Array.isArray(plan.prayerDone.keys) ? [...plan.prayerDone.keys] : [];
        const i = arr.indexOf(k);
        if (i >= 0) arr.splice(i, 1); else arr.push(k);
        plan.prayerDone = { date: todayKey, keys: arr };
        saveHifzPlan(plan); renderActiveTab();
      };
    });

    // أحداث جدول الأيام
    document.getElementById("kpCopyWeekSchedBtn")?.addEventListener("click", async () => {
      let simP = prog;
      const lines = ["📅 خطتي الأسبوعية في " + (isRevMode ? "مراجعة" : "حفظ") + " القرآن الكريم (منصة تلاوات):"];
      for (let dOff = 0; dOff < 7 && simP < TOTAL_PAGES; dOff++) {
        const dt = new Date(Date.now() + dOff * DAY_MS);
        const rest = Array.isArray(plan.restDays) && plan.restDays.includes(dt.getDay());
        const lbl = dt.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "short" });
        if (rest) lines.push("• " + lbl + ": 🌿 يوم راحة وتثبيت المتفلتات");
        else {
          const dn = getPagesRangeSlice(Math.floor(simP), ppd, dir);
          lines.push("• " + lbl + ": " + formatPagesRangeLabel(dn));
          simP = Math.min(TOTAL_PAGES, simP + ppd);
        }
      }
      try { await navigator.clipboard.writeText(lines.join("\n")); notify("📋 تم نسخ جدول الأسبوع بنجاح ✓"); } catch {}
    });

    // أحداث خريطة المصحف والـ 30 جزءاً
    container.querySelectorAll("[data-inspect-juz]").forEach((b) => {
      b.onclick = () => {
        const jn = Number(b.dataset.inspectJuz);
        hifzMapJuzInspect = hifzMapJuzInspect === jn ? 0 : jn;
        renderActiveTab();
      };
    });
    document.getElementById("kpCloseJuzInspectBtn")?.addEventListener("click", () => { hifzMapJuzInspect = 0; renderActiveTab(); });
    container.querySelectorAll("[data-map-flag-p]").forEach((b) => {
      b.onclick = () => {
        const p = Number(b.dataset.mapFlagP);
        addWeakPageEntry(plan, p, "");
        saveHifzPlan(plan); renderActiveTab();
        notify("⚠️ تمت إضافة صفحة " + p + " إلى بنك المتفلتات والتكرار المتباعد ✓");
      };
    });
    container.querySelectorAll("[data-hsf]").forEach((b) => {
      b.onclick = () => { hifzSurahFilter = b.dataset.hsf; renderActiveTab(); };
    });

    // أحداث بنك المتفلتات والتكرار المتباعد
    document.getElementById("kpAddWeakSubmitBtn")?.addEventListener("click", () => {
      const pVal = Number(document.getElementById("kpAddWeakPageInp").value);
      const nVal = document.getElementById("kpAddWeakNoteInp").value;
      if (!pVal || pVal < 1 || pVal > TOTAL_PAGES) return notify("اكتب رقم صفحة صحيحاً بين 1 و 604.");
      addWeakPageEntry(plan, pVal, nVal);
      saveHifzPlan(plan); renderActiveTab();
      notify("🧠 تمت إضافة صفحة " + pVal + " (سورة " + getSurahNameForPage(pVal) + ") إلى بنك المتفلتات ✓");
    });
    container.querySelectorAll("[data-weak-review]").forEach((b) => {
      b.onclick = () => {
        const wp = Number(b.dataset.weakReview);
        const item = (plan.weakBank || []).find((x) => x.page === wp);
        if (!item) return;
        item.reviews = (item.reviews || 0) + 1;
        item.level = Math.min(5, (item.level || 1) + 1);
        const gaps = [1, 3, 7, 14, 30];
        const nextDays = gaps[Math.min(gaps.length - 1, item.level - 1)];
        item.nextReview = getTodayKey(nextDays);
        recordHifzActivity(plan, "تثبيت متفلتة", "صفحة " + wp + " (" + getSurahNameForPage(wp) + ")", "مستوى " + item.level + "/5");
        saveHifzPlan(plan); renderActiveTab();
        notify("✓ ممتاز! ارتفع مستوى تثبيت ص " + wp + " — المراجعة القادمة بعد " + nextDays + " أيام");
      };
    });
    container.querySelectorAll("[data-weak-note]").forEach((b) => {
      b.onclick = () => {
        const wp = Number(b.dataset.weakNote);
        const item = (plan.weakBank || []).find((x) => x.page === wp);
        if (!item) return;
        const txt = prompt("اكتب ملاحظتك على صفحة " + wp + " (متشابهات أو تنبيهات):", item.note || "");
        if (txt === null) return;
        item.note = txt.trim();
        saveHifzPlan(plan); renderActiveTab();
      };
    });
    container.querySelectorAll("[data-weak-master]").forEach((b) => {
      b.onclick = () => {
        const wp = Number(b.dataset.weakMaster);
        plan.weakBank = (plan.weakBank || []).filter((x) => x.page !== wp);
        saveHifzPlan(plan); renderActiveTab();
        notify("🏆 ما شاء الله! تمت إزالة ص " + wp + " بعد إتقانها ✓");
      };
    });

    // أحداث الإحصائيات والنسخ الاحتياطي وتقرير الإنجاز
    document.getElementById("kpShareProgressCardBtn")?.addEventListener("click", async () => {
      const report = [
        "🏆 تقرير إنجازي في " + (isRevMode ? "مراجعة" : "حفظ") + " القرآن الكريم",
        "📖 المحفوظ/المراجع: " + Number(prog.toFixed(2)) + " / 604 صفحة (" + pct + "%)",
        "📚 السور المكتملة: " + fullSurahsDone + " / 114 سورة",
        "🔥 سلسلة الالتزام: " + (plan.streak || 0) + " يوم متواصل",
        "📅 الختم المتوقع بإذن الله: " + est.dateText,
        "— منصة تلاوات للقرآن الكريم 🌿"
      ].join("\n");
      if (navigator.share) { try { await navigator.share({ title: "تقرير إنجازي في القرآن", text: report }); return; } catch {} }
      try { await navigator.clipboard.writeText(report); notify("📜 تم نسخ تقرير إنجازك للمشاركة ✓"); } catch {}
    });
    document.getElementById("kpExportHifzBackupBtn")?.addEventListener("click", () => {
      const payload = { version: "v178", exportedAt: new Date().toISOString(), hifz: plan, read: loadReadPlan(), listen: loadListenPlan() };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "tilawat_khatmah_backup_" + todayKey + ".json";
      document.body.appendChild(a); a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 2000);
      notify("💾 تم تنزيل ملف النسخة الاحتياطية لختماتك ✓");
    });
    document.getElementById("kpImportHifzBackupBtn")?.addEventListener("click", () => document.getElementById("kpImportHifzFile")?.click());
    document.getElementById("kpImportHifzFile")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const data = JSON.parse(String(rd.result || "{}"));
          if (data.hifz) saveHifzPlan(data.hifz);
          if (data.read) saveReadPlan(data.read);
          if (data.listen) saveListenPlan(data.listen);
          renderActiveTab();
          notify("📥 تم استعادة بيانات ختماتك بنجاح ✓");
        } catch { notify("❌ ملف النسخة الاحتياطية غير صالح."); }
      };
      rd.readAsText(f);
    });
  }

  // ==================== 6. التبديل والشريط المختصر على الرئيسية والتركيب ====================
  function renderActiveTab() {
    const body = document.getElementById("kpSuiteBody");
    if (!body) return;
    document.querySelectorAll("#kpHeroTabs [data-kptab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.kptab === activeTab);
    });
    if (activeTab === "listen") renderListenTab(body);
    else if (activeTab === "read") renderReadTab(body);
    else renderHifzTab(body);
  }

  function openKhatmahCenter(tabKey = "hifz") {
    activeTab = ["listen", "read", "hifz"].includes(tabKey) ? tabKey : "hifz";
    const b = getBridge();
    if (b && typeof b.switchTab === "function") b.switchTab("khatmah");
    else document.querySelector('.nav-btn[data-tab="library"]')?.click();
    renderActiveTab();
  }

  function renderHomeKhatmahStrip() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome) return;
    const lp = loadListenPlan();
    const rp = syncReadingPlanFromMushaf();
    const hp = loadHifzPlan();
    const existing = document.getElementById("kpHomeStrip");
    if (!lp && !rp && !hp) { if (existing) existing.remove(); return; }

    let strip = existing;
    if (!strip) {
      strip = document.createElement("section");
      strip.id = "kpHomeStrip";
      strip.className = "kp-home-strip";
      const anchor = document.getElementById("twsDailyKhashiaWrap") || tabHome.querySelector(".home-hero");
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(strip, anchor.nextSibling);
      else tabHome.insertBefore(strip, tabHome.firstChild);
    }

    const items = [];
    if (hp) {
      const done = Math.floor(hp.progressPages || 0);
      items.push('<button type="button" class="kp-home-pill" data-kp-open="hifz"><div><b>' + (hp.mode === "revision" ? "ختمة المراجعة" : "ختمة الحفظ المتكاملة") + '</b><span>' + done + ' / 604 ص • التزام ' + (hp.streak || 0) + ' يوم</span></div><span class="kp-badge">' + Math.round((done / TOTAL_PAGES) * 100) + '%</span></button>');
    }
    if (rp) {
      const p = rp.currentPage || 1;
      items.push('<button type="button" class="kp-home-pill" data-kp-open="read"><div><b>ختمة القراءة</b><span>ص ' + p + ' (' + esc(getSurahNameForPage(p)) + ') • ' + (rp.pagesPerDay || 20) + ' ص/يوم</span></div><span class="kp-badge gold">' + Math.round((p / TOTAL_PAGES) * 100) + '%</span></button>');
    }
    if (lp) {
      const sm = getSurahMeta(lp.currentSurahId || 1);
      items.push('<button type="button" class="kp-home-pill" data-kp-open="listen"><div><b>ختمة السماع • ' + esc(lp.reciterName) + '</b><span>سورة ' + esc(sm[1]) + ' • ' + fmtSec(lp.currentSec || 0) + '</span></div><span class="kp-badge">' + Math.round((((lp.completedSurahs || []).length) / 114) * 100) + '%</span></button>');
    }

    strip.innerHTML =
      '<div class="kp-home-strip-hd"><strong>ختماتك الجارية الآن</strong><button type="button" class="kp-btn" id="kpOpenAllFromHomeBtn" style="padding:4px 10px;font-size:0.74rem;">فتح المركز ←</button></div>' +
      '<div class="kp-home-pills">' + items.join("") + '</div>';

    document.getElementById("kpOpenAllFromHomeBtn").onclick = () => openKhatmahCenter("hifz");
    strip.querySelectorAll("[data-kp-open]").forEach((btn) => {
      btn.onclick = () => openKhatmahCenter(btn.dataset.kpOpen);
    });
  }

  function mountKhatmahProSuite() {
    injectStyles();
    const pane = document.getElementById("pane-khatmah");
    if (pane && !document.getElementById("kpSuiteRoot")) {
      // حذف أي بقايا للختمة القديمة المكررة تماماً
      document.getElementById("khatmahSetupView")?.remove();
      document.getElementById("khatmahActiveView")?.remove();

      const root = document.createElement("div");
      root.id = "kpSuiteRoot";
      root.className = "kp-shell";
      root.innerHTML = [
        '<div class="kp-hero-tabs" id="kpHeroTabs">',
        '  <button type="button" class="kp-tab-btn" data-kptab="listen">' + SVG.headphones + '<strong>ختمة السماع</strong><small>الشيخ + المدة + حفظ تلقائي</small></button>',
        '  <button type="button" class="kp-tab-btn" data-kptab="read">' + SVG.bookOpen + '<strong>ختمة القراءة</strong><small>الصلوات الخمس + تزامن المصحف</small></button>',
        '  <button type="button" class="kp-tab-btn active" data-kptab="hifz">' + SVG.award + '<strong>الحفظ والمراجعة</strong><small>الحصون الخمسة + تكرار متباعد</small></button>',
        '</div>',
        '<div id="kpSuiteBody"></div>'
      ].join("\n");
      pane.insertBefore(root, pane.firstChild);

      document.querySelectorAll("#kpHeroTabs [data-kptab]").forEach((btn) => {
        btn.onclick = () => {
          activeTab = btn.dataset.kptab;
          listenEditMode = false;
          readEditMode = false;
          hifzEditMode = false;
          renderActiveTab();
        };
      });
    }

    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-khatmah-pro="1"]')) {
      hub.insertAdjacentHTML("afterbegin",
        '<button type="button" class="qh-tile" data-qh-khatmah-pro="1">' +
          '<span class="qh-ico" style="color:var(--gold);display:grid;place-items:center;"><span style="width:24px;height:24px;display:inline-flex;">' + SVG.award + '</span></span>' +
          '<strong>الختمات الشاملة</strong><small>سماع • قراءة • حفظ</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-khatmah-pro="1"]').onclick = () => openKhatmahCenter("hifz");
    }

    renderActiveTab();
    renderHomeKhatmahStrip();

    window.addEventListener("focus", () => {
      syncReadingPlanFromMushaf();
      renderHomeKhatmahStrip();
      if (activeTab === "read") renderActiveTab();
    });
    window.addEventListener("storage", (e) => {
      if (e.key === "tilawat_mushaf_page" || e.key === "tilawat_mushaf_page_ts") {
        syncReadingPlanFromMushaf();
        renderHomeKhatmahStrip();
      }
    });
    window.openTilawatKhatmahSuite = openKhatmahCenter;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountKhatmahProSuite, 170));
  } else {
    setTimeout(mountKhatmahProSuite, 170);
  }
})();
