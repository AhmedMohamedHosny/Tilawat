// js/core/khatmah-pro-suite.js — مركز الختمات الشامل v92 (ختمة السماع + ختمة القراءة + ختمة الحفظ والمراجعة الذكية)
(function () {
  "use strict";
  if (window.__TILAWAT_KHATMAH_PRO_V92__) return;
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

  // بدايات الأجزاء الثلاثين في مصحف المدينة (604 صفحة)
  const JUZ_START_PAGES = [
    1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,
    302,322,342,362,382,402,422,442,462,482,502,522,542,562,582
  ];

  const WEEKDAYS_AR = [
    [6, "السبت"], [0, "الأحد"], [1, "الإثنين"], [2, "الثلاثاء"], [3, "الأربعاء"], [4, "الخميس"], [5, "الجمعة"]
  ];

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

  let activeTab = "listen"; // "listen" | "read" | "hifz"
  let hifzWizardStep = "gate"; // "gate" | "revision_setup" | "memorize_setup"
  let hifzEditMode = false;
  let listenEditMode = false;
  let readEditMode = false;

  // حالة مسودة الإعدادات المؤقتة للـ Wizards
  let draftReadDays = 30;
  let draftReadDir = "forward";
  let draftReadRest = [];

  let draftRevPerDay = 20;
  let draftRevDir = "forward";
  let draftRevRest = [5]; // الجمعة افتراضياً

  let draftMemPerDay = 1;
  let draftMemDir = "reverse"; // الناس -> الفاتحة (الأشهر للحفظ الجديد)
  let draftMemPreDone = 0;
  let draftMemRest = [5]; // الجمعة راحة
  let draftMemSmartReview = true;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function getTodayKey() {
    const d = new Date();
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
    return SURAH_META[Math.max(0, Math.min(113, (Number(id) || 1) - 1))] || SURAH_META[0];
  }
  function getSurahNameForPage(pageNum) {
    const p = Math.max(1, Math.min(TOTAL_PAGES, Math.round(Number(pageNum) || 1)));
    let best = SURAH_META[0];
    for (let i = 0; i < SURAH_META.length; i++) {
      if (SURAH_META[i][3] <= p) best = SURAH_META[i];
      else break;
    }
    return best[1];
  }
  function getSurahIdForPage(pageNum) {
    const p = Math.max(1, Math.min(TOTAL_PAGES, Math.round(Number(pageNum) || 1)));
    let best = SURAH_META[0];
    for (let i = 0; i < SURAH_META.length; i++) {
      if (SURAH_META[i][3] <= p) best = SURAH_META[i];
      else break;
    }
    return best[0];
  }
  function getJuzForPage(pageNum) {
    const p = Math.max(1, Math.min(TOTAL_PAGES, Math.round(Number(pageNum) || 1)));
    let j = 1;
    for (let i = 0; i < JUZ_START_PAGES.length; i++) {
      if (JUZ_START_PAGES[i] <= p) j = i + 1;
      else break;
    }
    return j;
  }

  // حساب تاريخ الختم المتوقع مع استبعاد أيام الراحة الأسبوعية بدقة!
  function estimateCompletionDate(remainingPages, pagesPerDay, restDaysArr) {
    const rem = Math.max(0, Number(remainingPages) || 0);
    const ppd = Math.max(0.25, Number(pagesPerDay) || 1);
    const neededActiveDays = Math.ceil(rem / ppd);
    if (neededActiveDays <= 0) return { activeDays: 0, calendarDays: 0, dateText: "اليوم بإذن الله" };

    const restSet = new Set(Array.isArray(restDaysArr) ? restDaysArr.map(Number) : []);
    const activePerWeek = Math.max(1, 7 - Math.min(6, restSet.size));
    const approxCalDays = Math.ceil((neededActiveDays / activePerWeek) * 7);
    const targetDate = new Date(Date.now() + approxCalDays * DAY_MS);
    const dateText = targetDate.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    return { activeDays: neededActiveDays, calendarDays: approxCalDays, dateText };
  }

  // تحويل التقدم (0..604) إلى رقم صفحة حقيقي حسب الاتجاه (الفاتحة->الناس أو الناس->الفاتحة)
  function progressIndexToPage(zeroBasedOffset, direction) {
    const idx = Math.max(0, Math.min(TOTAL_PAGES - 1, Math.floor(zeroBasedOffset)));
    return direction === "reverse" ? (TOTAL_PAGES - idx) : (idx + 1);
  }
  function getPagesRangeSlice(startOffset, countPages, direction) {
    const pages = [];
    const total = Math.max(1, Math.ceil(countPages));
    for (let k = 0; k < total; k++) {
      const off = startOffset + k;
      if (off >= TOTAL_PAGES) break;
      pages.push(progressIndexToPage(off, direction));
    }
    return pages;
  }
  function formatPagesRangeLabel(pages) {
    if (!pages.length) return "مكتمل";
    const first = pages[0];
    const last = pages[pages.length - 1];
    if (first === last) return "صفحة " + first + " (سورة " + getSurahNameForPage(first) + ")";
    return "من ص " + first + " إلى ص " + last + " (" + getSurahNameForPage(first) + ")";
  }
  function getBridge() { return window.__TILAWAT_KHATMAH_BRIDGE__ || null; }
  function getRecitersList() {
    const b = getBridge();
    if (b && typeof b.getReciters === "function") return b.getReciters();
    return [];
  }

  // ================= 1. التخزين والحالة للختمات الثلاث =================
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

  function loadHifzPlan() { return loadJson(HIFZ_KEY); }
  function saveHifzPlan(p) { saveJson(HIFZ_KEY, p); renderHomeKhatmahStrip(); }

  // مزامنة ختمة القراءة تلقائياً مع آخر صفحة وقف عندها المستخدم داخل المصحف (mushaf.html)!
  function syncReadingPlanFromMushaf() {
    const plan = loadReadPlan();
    if (!plan || !plan.autoSyncMushaf) return plan;
    const mushPage = Number(localStorage.getItem("tilawat_mushaf_page") || 0);
    const mushTs = Number(localStorage.getItem("tilawat_mushaf_page_ts") || 0);
    if (mushPage >= 1 && mushPage <= TOTAL_PAGES && mushTs > (plan.lastSyncedMushafTs || 0)) {
      plan.currentPage = mushPage;
      plan.lastSyncedMushafTs = mushTs;
      plan.updatedAt = Date.now();
      plan.pagesCompleted = plan.direction === "reverse" ? (TOTAL_PAGES - mushPage + 1) : mushPage;
      saveReadPlan(plan);
    }
    return plan;
  }

  // استقبال التقدم التلقائي لصوت التلاوة (ويب + أندرويد نيتف) وحفظه لحظياً في ختمة السماع!
  window.__tilawatOnAudioProgress = function (evt) {
    if (!evt) return;
    const plan = loadListenPlan();
    if (!plan) return;
    const surahId = Number(evt.surahId || 0);
    if (surahId < 1 || surahId > 114) return;

    // نسجل تلقائياً إذا كان نفس شيخ الختمة أو تم التشغيل من ختمة السماع
    const sameReciter = evt.reciterId && String(evt.reciterId) === String(plan.reciterId);
    if (!evt.isListeningKhatmah && !sameReciter) return;

    const sec = Math.max(0, Math.floor(Number(evt.currentSec) || 0));
    const dur = Math.max(0, Math.floor(Number(evt.durationSec) || 0));
    const sm = getSurahMeta(surahId);
    const estAyah = dur > 5
      ? Math.max(1, Math.min(sm[2], Math.round((sec / dur) * sm[2])))
      : (plan.currentSurahId === surahId ? (plan.estAyah || 1) : 1);

    plan.currentSurahId = surahId;
    plan.currentSec = evt.isEnded ? 0 : sec;
    plan.durationSec = dur || plan.durationSec || 0;
    plan.estAyah = evt.isEnded ? sm[2] : estAyah;
    plan.updatedAt = Date.now();

    if (!Array.isArray(plan.completedSurahs)) plan.completedSurahs = [];
    if ((evt.isEnded || (dur > 15 && sec >= dur - 6)) && !plan.completedSurahs.includes(surahId)) {
      plan.completedSurahs.push(surahId);
      const nextS = plan.direction === "reverse" ? (surahId - 1) : (surahId + 1);
      if (nextS >= 1 && nextS <= 114) {
        plan.currentSurahId = nextS;
        plan.currentSec = 0;
        plan.estAyah = 1;
      } else {
        plan.completedKhatmahs = (plan.completedKhatmahs || 0) + 1;
        notify("ما شاء الله! أتممت ختمة السماع كاملة بصوت " + (plan.reciterName || "الشيخ") + " 🎉");
      }
    }
    saveListenPlan(plan);

    // تحديث رقم الدقيقة والآية لايف لو تبويب ختمة السماع مفتوح
    const livePosEl = document.getElementById("kpListenLivePos");
    if (livePosEl) {
      const curMeta = getSurahMeta(plan.currentSurahId);
      livePosEl.textContent = "سورة " + curMeta[1] + " • عند " + fmtSec(plan.currentSec) + " (قرابة الآية " + (plan.estAyah || 1) + " من " + curMeta[2] + ")";
    }
  };

  // ================= 2. التصميم الفاخر (SVG + كروت متجاوبة 100% للموبايل) =================
  function injectStyles() {
    if (document.getElementById("tilawatKhatmahProCss")) return;
    const css = [
      ".kp-shell { display: flex; flex-direction: column; gap: 15px; direction: rtl; }",
      ".kp-hero-tabs {",
      "  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px;",
      "  padding: 6px; border-radius: 18px;",
      "  background: color-mix(in srgb, var(--bg) 55%, var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 32%, var(--border));",
      "}",
      ".kp-tab-btn {",
      "  border: 1px solid transparent; background: transparent; color: var(--muted);",
      "  border-radius: 13px; padding: 10px 6px; font-family: inherit; cursor: pointer;",
      "  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;",
      "  transition: all 0.18s ease;",
      "}",
      ".kp-tab-btn svg { width: 20px; height: 20px; color: var(--gold, #d4af64); }",
      ".kp-tab-btn strong { font-size: 0.84rem; font-weight: 800; line-height: 1.2; }",
      ".kp-tab-btn small { font-size: 0.68rem; opacity: 0.82; }",
      ".kp-tab-btn.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; box-shadow: 0 8px 20px rgba(212,175,100,0.28); }",
      ".kp-tab-btn.active svg { color: #061b14; }",
      "",
      ".kp-card {",
      "  padding: 18px; border-radius: 20px;",
      "  background: linear-gradient(158deg, color-mix(in srgb, var(--surface) 90%, var(--gold-soft, rgba(212,175,100,0.12))), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 34%, var(--border));",
      "  box-shadow: var(--shadow, 0 12px 30px rgba(0,0,0,0.25));",
      "  display: flex; flex-direction: column; gap: 14px;",
      "}",
      "@media (max-width: 560px) { .kp-card { padding: 14px; } }",
      ".kp-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".kp-title-row { display: flex; align-items: center; gap: 10px; }",
      ".kp-orb {",
      "  width: 40px; height: 40px; border-radius: 13px; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  display: grid; place-items: center;",
      "}",
      ".kp-orb svg { width: 21px; height: 21px; }",
      ".kp-title-row h3 { margin: 0; font-size: 1.04rem; color: var(--gold, #e0be74); line-height: 1.25; }",
      ".kp-title-row small { display: block; font-size: 0.76rem; color: var(--muted); }",
      "",
      ".kp-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }",
      ".kp-kpi {",
      "  padding: 10px 6px; border-radius: 14px; text-align: center;",
      "  background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border);",
      "}",
      ".kp-kpi strong { display: block; font-size: 1.12rem; color: var(--gold, #e0be74); font-weight: 800; }",
      ".kp-kpi span { font-size: 0.72rem; color: var(--muted); }",
      "",
      ".kp-prog-wrap { display: flex; flex-direction: column; gap: 6px; }",
      ".kp-prog-track { width: 100%; height: 9px; border-radius: 999px; background: color-mix(in srgb, var(--border) 85%, transparent); overflow: hidden; }",
      ".kp-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #eccd82); transition: width 0.35s ease; }",
      ".kp-prog-meta { display: flex; justify-content: space-between; font-size: 0.76rem; color: var(--muted); flex-wrap: wrap; gap: 6px; }",
      "",
      ".kp-stage {",
      "  padding: 14px; border-radius: 16px;",
      "  background: radial-gradient(circle at top right, rgba(16,185,129,0.14), color-mix(in srgb, var(--bg) 58%, var(--surface)));",
      "  border: 1px solid rgba(16,185,129,0.34); display: flex; flex-direction: column; gap: 10px;",
      "}",
      ".kp-stage.gold { background: radial-gradient(circle at top right, rgba(224,190,116,0.14), color-mix(in srgb, var(--bg) 58%, var(--surface))); border-color: rgba(224,190,116,0.42); }",
      ".kp-stage.rest { background: rgba(56,189,248,0.09); border-color: rgba(56,189,248,0.35); }",
      ".kp-stage-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".kp-stage-hd strong { font-size: 0.94rem; color: var(--text); }",
      ".kp-badge { font-size: 0.71rem; font-weight: 800; padding: 3px 10px; border-radius: 999px; background: rgba(16,185,129,0.18); color: #34d399; }",
      ".kp-badge.gold { background: rgba(224,190,116,0.18); color: #e0be74; }",
      ".kp-badge.warn { background: rgba(245,158,11,0.18); color: #fbbf24; }",
      "[data-theme='light'] .kp-badge { color: #047857; }",
      "[data-theme='light'] .kp-badge.gold { color: #92400e; }",
      "",
      ".kp-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }",
      ".kp-btn {",
      "  min-height: 38px; padding: 8px 14px; border-radius: 12px; font-family: inherit; font-size: 0.82rem; font-weight: 800;",
      "  cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 45%, var(--surface)); color: var(--text); transition: transform 0.13s ease;",
      "}",
      ".kp-btn:active { transform: scale(0.95); }",
      ".kp-btn svg { width: 15px; height: 15px; }",
      ".kp-btn.primary { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".kp-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".kp-btn.danger { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.4); color: #f87171; }",
      ".kp-btn.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border-color: transparent; }",
      "",
      ".kp-inp, .kp-sel {",
      "  width: 100%; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg) 65%, var(--surface)); color: var(--text);",
      "  font-family: inherit; font-size: 0.88rem; outline: none;",
      "}",
      ".kp-inp:focus, .kp-sel:focus { border-color: var(--gold, #d4af64); }",
      ".kp-field { display: flex; flex-direction: column; gap: 6px; }",
      ".kp-field-lbl { font-size: 0.8rem; font-weight: 800; color: var(--gold, #d4af64); }",
      "",
      "/* خيارات البطاقات والـ Gate */",
      ".kp-choice-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      "@media (max-width: 560px) { .kp-choice-grid { grid-template-columns: 1fr; } }",
      ".kp-choice-card {",
      "  padding: 16px 14px; border-radius: 17px; text-align: right; font-family: inherit; cursor: pointer;",
      "  border: 1.5px solid var(--border); background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text);",
      "  display: flex; flex-direction: column; gap: 6px; transition: all 0.16s ease;",
      "}",
      ".kp-choice-card:hover, .kp-choice-card.active { border-color: var(--gold, #d4af64); background: color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.15)) 75%, var(--surface)); }",
      ".kp-choice-card strong { font-size: 0.96rem; color: var(--gold, #e0be74); }",
      ".kp-choice-card span { font-size: 0.78rem; color: var(--muted); line-height: 1.6; }",
      "",
      ".kp-chips { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".kp-chip {",
      "  padding: 7px 12px; border-radius: 999px; font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer;",
      "  border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--text);",
      "}",
      ".kp-chip.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border-color: transparent; }",
      ".kp-chip.rest-on { background: rgba(239,68,68,0.18); border-color: rgba(239,68,68,0.45); color: #fca5a5; }",
      "[data-theme='light'] .kp-chip.rest-on { color: #b91c1c; }",
      "",
      "/* بطاقات الورد الثلاثي للحفظ (جديد + ربط + مراجعة بعيدة) */",
      ".kp-wird-stack { display: flex; flex-direction: column; gap: 10px; }",
      ".kp-wird-item {",
      "  padding: 13px; border-radius: 15px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg) 46%, var(--surface));",
      "  display: flex; flex-direction: column; gap: 9px;",
      "}",
      ".kp-wird-item.new-hifz { border-right: 4px solid #10b981; }",
      ".kp-wird-item.link-near { border-right: 4px solid #f59e0b; }",
      ".kp-wird-item.rev-far { border-right: 4px solid #38bdf8; }",
      ".kp-wird-item.done { opacity: 0.72; }",
      "",
      "/* شبكة السور الـ 114 وشبكة الأجزاء الـ 30 */",
      ".kp-juz-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }",
      "@media (max-width: 520px) { .kp-juz-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }",
      ".kp-juz-cell {",
      "  padding: 7px 4px; border-radius: 10px; text-align: center; font-size: 0.74rem; font-weight: 800;",
      "  border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--muted);",
      "  cursor: pointer;",
      "}",
      ".kp-juz-cell.done { background: rgba(16,185,129,0.2); border-color: rgba(16,185,129,0.48); color: #34d399; }",
      ".kp-juz-cell.cur { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".kp-surah-list { max-height: 290px; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 7px; }",
      ".kp-surah-pill {",
      "  padding: 8px 10px; border-radius: 11px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text);",
      "  font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer;",
      "  display: flex; align-items: center; justify-content: space-between; gap: 6px; text-align: right;",
      "}",
      ".kp-surah-pill.done { border-color: rgba(16,185,129,0.45); background: rgba(16,185,129,0.12); color: #34d399; }",
      ".kp-surah-pill.cur { border-color: var(--gold, #d4af64); background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); }",
      "",
      "/* شريط المتابعة المختصر على الصفحة الرئيسية */",
      ".kp-home-strip {",
      "  margin: 0 0 18px; padding: 14px 15px; border-radius: 18px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 34%, var(--border));",
      "  background: linear-gradient(145deg, color-mix(in srgb, var(--surface) 88%, var(--gold-soft, rgba(212,175,100,0.12))), var(--surface));",
      "  display: flex; flex-direction: column; gap: 10px;",
      "}",
      ".kp-home-mini-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 9px; }",
      ".kp-home-mini-item {",
      "  padding: 10px 12px; border-radius: 13px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface));",
      "  display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer;",
      "}",
      ".kp-home-mini-item strong { display: block; font-size: 0.84rem; color: var(--gold, #e0be74); }",
      ".kp-home-mini-item small { font-size: 0.72rem; color: var(--muted); }",
      ".kp-calc-preview {",
      "  padding: 11px 13px; border-radius: 13px; font-size: 0.82rem; line-height: 1.7;",
      "  background: rgba(16,185,129,0.11); border: 1px solid rgba(16,185,129,0.34); color: var(--text);",
      "}"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatKhatmahProCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= 3. تبويب 1: ختمة السماع =================
  function renderListenTab(container) {
    const plan = loadListenPlan();
    const reciters = getRecitersList();

    if (!plan || listenEditMode) {
      const recOpts = reciters.length
        ? reciters.map((r) => '<option value="' + esc(r.id) + '" ' + (plan && plan.reciterId === r.id ? "selected" : "") + '>' + esc(r.name) + (r.style ? (" — " + esc(r.style)) : "") + '</option>').join("")
        : '<option value="yasser">الشيخ ياسر الدوسري</option>';

      const startSurahOpts = SURAH_META.map((s) =>
        '<option value="' + s[0] + '" ' + ((plan?.currentSurahId || 1) === s[0] ? "selected" : "") + '>' + s[0] + '. سورة ' + s[1] + ' (' + s[2] + ' آية)</option>'
      ).join("");

      container.innerHTML = [
        '<div class="kp-card">',
        '  <div class="kp-head">',
        '    <div class="kp-title-row">',
        '      <span class="kp-orb">' + SVG.headphones + '</span>',
        '      <div><h3>إعداد ختمة السماع للقرآن الكريم</h3><small>اختر القارئ وسيحفظ التطبيق تلقائياً السورة والآية والدقيقة التي تتوقف عندها</small></div>',
        '    </div>',
        (plan ? '<button type="button" class="kp-btn" id="kpCancelListenEditBtn">رجوع للختمة</button>' : ''),
        '  </div>',
        '  <form id="kpListenSetupForm" class="kp-shell" style="gap:12px;">',
        '    <label class="kp-field"><span class="kp-field-lbl">1) اختر الشيخ القارئ</span><select id="kpListenReciterSel" class="kp-sel">' + recOpts + '</select></label>',
        '    <label class="kp-field"><span class="kp-field-lbl">2) اتجاه الختمة</span>',
        '      <select id="kpListenDirSel" class="kp-sel">',
        '        <option value="forward" ' + (plan?.direction !== "reverse" ? "selected" : "") + '>من سورة الفاتحة إلى سورة الناس (الترتيب المعتاد)</option>',
        '        <option value="reverse" ' + (plan?.direction === "reverse" ? "selected" : "") + '>من سورة الناس إلى سورة الفاتحة (قصار السور أولاً)</option>',
        '      </select>',
        '    </label>',
        '    <label class="kp-field"><span class="kp-field-lbl">3) السورة التي تبدأ منها</span><select id="kpListenStartSurahSel" class="kp-sel">' + startSurahOpts + '</select></label>',
        '    <button type="submit" class="kp-btn primary" style="padding:12px;font-size:0.94rem;">' + SVG.play + '<span>بدء ختمة السماع وحفظ الخطة الآن</span></button>',
        '  </form>',
        '</div>'
      ].join("\n");

      document.getElementById("kpCancelListenEditBtn")?.addEventListener("click", () => { listenEditMode = false; renderActiveTab(); });
      document.getElementById("kpListenDirSel")?.addEventListener("change", (e) => {
        const sSel = document.getElementById("kpListenStartSurahSel");
        if (sSel && !plan) sSel.value = e.target.value === "reverse" ? "114" : "1";
      });
      document.getElementById("kpListenSetupForm").onsubmit = (e) => {
        e.preventDefault();
        const rId = document.getElementById("kpListenReciterSel").value;
        const rec = reciters.find((x) => x.id === rId) || { id: rId, name: "قارئ تلاوات" };
        const dir = document.getElementById("kpListenDirSel").value;
        const startS = Number(document.getElementById("kpListenStartSurahSel").value || (dir === "reverse" ? 114 : 1));
        const nextPlan = {
          reciterId: rec.id,
          reciterName: rec.name,
          direction: dir,
          currentSurahId: startS,
          currentSec: (plan && plan.reciterId === rec.id && plan.currentSurahId === startS) ? (plan.currentSec || 0) : 0,
          durationSec: 0,
          estAyah: 1,
          completedSurahs: Array.isArray(plan?.completedSurahs) ? plan.completedSurahs : [],
          completedKhatmahs: Number(plan?.completedKhatmahs || 0),
          startedAt: plan?.startedAt || Date.now(),
          updatedAt: Date.now()
        };
        saveListenPlan(nextPlan);
        listenEditMode = false;
        renderActiveTab();
        notify("تم حفظ خطة ختمة السماع بصوت " + rec.name + " ✓");
      };
      return;
    }

    const doneSet = new Set(Array.isArray(plan.completedSurahs) ? plan.completedSurahs : []);
    const doneCount = doneSet.size;
    const pct = Math.min(100, Math.round((doneCount / 114) * 100));
    const curMeta = getSurahMeta(plan.currentSurahId || 1);
    const orderedSurahs = plan.direction === "reverse" ? [...SURAH_META].reverse() : SURAH_META;

    container.innerHTML = [
      '<div class="kp-card">',
      '  <div class="kp-head">',
      '    <div class="kp-title-row">',
      '      <span class="kp-orb">' + SVG.headphones + '</span>',
      '      <div><h3>ختمة السماع • ' + esc(plan.reciterName) + '</h3><small>' + (plan.direction === "reverse" ? "من الناس ← الفاتحة" : "من الفاتحة ← الناس") + ' • حفظ تلقائي لموضع توقفك</small></div>',
      '    </div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn" id="kpEditListenBtn">' + SVG.settings + '<span>تغيير الشيخ</span></button>',
      '      <button type="button" class="kp-btn danger" id="kpResetListenBtn">تصفير</button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-kpis">',
      '    <div class="kp-kpi"><strong>' + doneCount + ' / 114</strong><span>سورة مسموعة</span></div>',
      '    <div class="kp-kpi"><strong>' + pct + '%</strong><span>نسبة الختمة</span></div>',
      '    <div class="kp-kpi"><strong>' + (plan.completedKhatmahs || 0) + '</strong><span>ختمات مكتملة</span></div>',
      '  </div>',
      '  <div class="kp-prog-wrap">',
      '    <div class="kp-prog-track"><div class="kp-prog-fill" style="width:' + pct + '%;"></div></div>',
      '    <div class="kp-prog-meta"><span>الجزء الحالي: ' + getJuzForPage(curMeta[3]) + '</span><span>المتبقي: ' + Math.max(0, 114 - doneCount) + ' سورة</span></div>',
      '  </div>',
      '  <div class="kp-stage">',
      '    <div class="kp-stage-hd">',
      '      <strong>الموضع المحفوظ تلقائياً</strong>',
      '      <span class="kp-badge">حفظ لحظي ✓</span>',
      '    </div>',
      '    <div id="kpListenLivePos" style="font-size:0.95rem;font-weight:800;color:var(--gold);">سورة ' + esc(curMeta[1]) + ' • عند ' + fmtSec(plan.currentSec || 0) + ' (قرابة الآية ' + (plan.estAyah || 1) + ' من ' + curMeta[2] + ')</div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn emerald" id="kpResumeListenBtn" style="flex:1;padding:11px;">' + SVG.play + '<span>متابعة السماع من حيث توقفت</span></button>',
      '      <button type="button" class="kp-btn" id="kpMarkListenSurahDoneBtn">' + SVG.check + '<span>تم سماعها</span></button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-field">',
      '    <span class="kp-field-lbl">فهرس سور الختمة (اضغط أي سورة للتشغيل والانتقال الفوري)</span>',
      '    <div class="kp-surah-list" id="kpListenSurahList">' +
             orderedSurahs.map((s) => {
               const isDone = doneSet.has(s[0]);
               const isCur = s[0] === plan.currentSurahId;
               return '<button type="button" class="kp-surah-pill ' + (isCur ? "cur" : (isDone ? "done" : "")) + '" data-lk-play="' + s[0] + '">' +
                 '<span>' + s[0] + '. ' + esc(s[1]) + '</span>' +
                 '<span>' + (isDone ? "✓" : (isCur ? "▶" : "")) + '</span>' +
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
    document.getElementById("kpResumeListenBtn").onclick = () => {
      const b = getBridge();
      if (b && typeof b.playListeningKhatmah === "function") {
        b.playListeningKhatmah(plan.reciterId, plan.currentSurahId || 1, plan.currentSec || 0, plan.direction || "forward");
        notify("جاري متابعة سورة " + curMeta[1] + " من الدقيقة " + fmtSec(plan.currentSec || 0) + " 🎧");
      } else {
        notify("جاري تجهيز المشغل الصوتي...");
      }
    };
    document.getElementById("kpMarkListenSurahDoneBtn").onclick = () => {
      const curId = plan.currentSurahId || 1;
      if (!Array.isArray(plan.completedSurahs)) plan.completedSurahs = [];
      if (!plan.completedSurahs.includes(curId)) plan.completedSurahs.push(curId);
      const nextId = plan.direction === "reverse" ? (curId - 1) : (curId + 1);
      if (nextId >= 1 && nextId <= 114) {
        plan.currentSurahId = nextId;
        plan.currentSec = 0;
        plan.estAyah = 1;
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
        plan.currentSurahId = sId;
        plan.currentSec = startSec;
        saveListenPlan(plan);
        const b = getBridge();
        if (b && typeof b.playListeningKhatmah === "function") {
          b.playListeningKhatmah(plan.reciterId, sId, startSec, plan.direction || "forward");
        }
        renderActiveTab();
      };
    });
  }

  // ================= 4. تبويب 2: ختمة القراءة =================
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
        '      <div><h3>إعداد ختمة القراءة في المصحف</h3><small>تحفظ تلقائياً رقم الصفحة التي تتوقف عندها (مثل صفحة 74) وتتزامن مع المصحف</small></div>',
        '    </div>',
        (plan ? '<button type="button" class="kp-btn" id="kpCancelReadEditBtn">رجوع للختمة</button>' : ''),
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">1) في كم يوماً تريد أن تختم القراءة؟</span>',
        '    <div class="kp-chips" id="kpReadDayChips">',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 7 ? "active" : "") + '" data-rdays="7">7 أيام (86 ص/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 15 ? "active" : "") + '" data-rdays="15">15 يوماً (40 ص/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 30 ? "active" : "") + '" data-rdays="30">30 يوماً (جزء يومياً)</button>',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 60 ? "active" : "") + '" data-rdays="60">60 يوماً (10 ص/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftReadDays === 90 ? "active" : "") + '" data-rdays="90">90 يوماً (7 ص/يوم)</button>',
        '    </div>',
        '    <input type="number" id="kpReadCustomDaysInp" class="kp-inp" min="3" max="365" value="' + draftReadDays + '" placeholder="أو اكتب عدد الأيام المخصص..." />',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">2) اتجاه القراءة وبداية الصفحة</span>',
        '    <div class="kp-row">',
        '      <select id="kpReadDirSel" class="kp-sel" style="flex:1;">',
        '        <option value="forward" ' + (draftReadDir === "forward" ? "selected" : "") + '>من الفاتحة إلى الناس (ص 1 ← ص 604)</option>',
        '        <option value="reverse" ' + (draftReadDir === "reverse" ? "selected" : "") + '>من الناس إلى الفاتحة (ص 604 ← ص 1)</option>',
        '      </select>',
        '      <input type="number" id="kpReadStartPageInp" class="kp-inp" style="max-width:165px;" min="1" max="604" value="' + (plan?.currentPage || (draftReadDir === "reverse" ? 604 : 1)) + '" placeholder="صفحة البداية" />',
        '    </div>',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">3) أيام راحة أسبوعية (اختياري)</span>',
        '    <div class="kp-chips" id="kpReadRestChips">' +
               WEEKDAYS_AR.map(([dNum, lbl]) => '<button type="button" class="kp-chip ' + (draftReadRest.includes(dNum) ? "rest-on" : "") + '" data-rrest="' + dNum + '">' + lbl + '</button>').join("") +
        '    </div>',
        '  </div>',
        '  <div class="kp-calc-preview" id="kpReadPreviewBox">وردك اليومي: <strong>' + ppd + ' صفحة يومياً</strong> (نحو ' + Math.max(1, Math.round(ppd / 5)) + ' صفحات بعد كل صلاة) • تاريخ الختم المتوقع: <strong>' + est.dateText + '</strong></div>',
        '  <button type="button" class="kp-btn primary" id="kpStartReadPlanBtn" style="padding:12px;font-size:0.94rem;">' + SVG.bookOpen + '<span>اعتماد خطة القراءة والبدء الآن</span></button>',
        '</div>'
      ].join("\n");

      const updateReadPreview = () => {
        const d = Math.max(3, Math.min(365, Number(document.getElementById("kpReadCustomDaysInp").value) || 30));
        draftReadDays = d;
        const p = Math.max(1, Math.ceil(TOTAL_PAGES / d));
        const e = estimateCompletionDate(TOTAL_PAGES, p, draftReadRest);
        document.getElementById("kpReadPreviewBox").innerHTML =
          'وردك اليومي: <strong>' + p + ' صفحة يومياً</strong> (نحو ' + Math.max(1, Math.round(p / 5)) + ' صفحات بعد كل صلاة) • تاريخ الختم المتوقع: <strong>' + e.dateText + '</strong>';
      };

      document.getElementById("kpCancelReadEditBtn")?.addEventListener("click", () => { readEditMode = false; renderActiveTab(); });
      document.querySelectorAll("#kpReadDayChips [data-rdays]").forEach((b) => {
        b.onclick = () => {
          draftReadDays = Number(b.dataset.rdays);
          document.getElementById("kpReadCustomDaysInp").value = String(draftReadDays);
          document.querySelectorAll("#kpReadDayChips [data-rdays]").forEach((x) => x.classList.toggle("active", x === b));
          updateReadPreview();
        };
      });
      document.getElementById("kpReadCustomDaysInp").oninput = updateReadPreview;
      document.getElementById("kpReadDirSel").onchange = (e) => {
        draftReadDir = e.target.value;
        if (!plan) document.getElementById("kpReadStartPageInp").value = draftReadDir === "reverse" ? "604" : "1";
      };
      document.querySelectorAll("#kpReadRestChips [data-rrest]").forEach((b) => {
        b.onclick = () => {
          const dn = Number(b.dataset.rrest);
          if (draftReadRest.includes(dn)) draftReadRest = draftReadRest.filter((x) => x !== dn);
          else if (draftReadRest.length < 6) draftReadRest.push(dn);
          b.classList.toggle("rest-on", draftReadRest.includes(dn));
          updateReadPreview();
        };
      });
      document.getElementById("kpStartReadPlanBtn").onclick = () => {
        const days = Math.max(3, Math.min(365, Number(document.getElementById("kpReadCustomDaysInp").value) || 30));
        const ppd = Math.max(1, Math.ceil(TOTAL_PAGES / days));
        const startP = Math.max(1, Math.min(TOTAL_PAGES, Number(document.getElementById("kpReadStartPageInp").value) || (draftReadDir === "reverse" ? 604 : 1)));
        const donePages = draftReadDir === "reverse" ? (TOTAL_PAGES - startP) : (startP - 1);
        const nextPlan = {
          targetDays: days,
          pagesPerDay: ppd,
          direction: draftReadDir,
          restDays: [...draftReadRest],
          currentPage: startP,
          pagesCompleted: Math.max(0, donePages),
          autoSyncMushaf: true,
          lastSyncedMushafTs: Date.now(),
          lastDoneDate: plan?.lastDoneDate || "",
          streak: Number(plan?.streak || 0),
          completedKhatmahs: Number(plan?.completedKhatmahs || 0),
          startedAt: plan?.startedAt || Date.now(),
          updatedAt: Date.now()
        };
        saveReadPlan(nextPlan);
        readEditMode = false;
        renderActiveTab();
        notify("تم اعتماد ختمة القراءة وحفظ صفحة البداية (" + startP + ") ✓");
      };
      return;
    }

    const curPage = Math.max(1, Math.min(TOTAL_PAGES, Number(plan.currentPage) || 1));
    const donePages = Math.max(0, Math.min(TOTAL_PAGES, plan.direction === "reverse" ? (TOTAL_PAGES - curPage + 1) : curPage));
    const pct = Math.min(100, Math.round((donePages / TOTAL_PAGES) * 100));
    const curJuz = getJuzForPage(curPage);
    const curSurah = getSurahNameForPage(curPage);
    const isRestToday = Array.isArray(plan.restDays) && plan.restDays.includes(new Date().getDay());
    const todayEndPage = plan.direction === "reverse"
      ? Math.max(1, curPage - (plan.pagesPerDay || 20) + 1)
      : Math.min(TOTAL_PAGES, curPage + (plan.pagesPerDay || 20) - 1);
    const est = estimateCompletionDate(Math.max(0, TOTAL_PAGES - donePages), plan.pagesPerDay || 20, plan.restDays || []);

    container.innerHTML = [
      '<div class="kp-card">',
      '  <div class="kp-head">',
      '    <div class="kp-title-row">',
      '      <span class="kp-orb">' + SVG.bookOpen + '</span>',
      '      <div><h3>ختمة القراءة (' + (plan.pagesPerDay || 20) + ' صفحة يومياً)</h3><small>المصحف متزامن تلقائياً — أي صفحة تقف عندها تُحفظ فوراً</small></div>',
      '    </div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn" id="kpEditReadBtn">' + SVG.settings + '<span>تعديل الخطة</span></button>',
      '      <button type="button" class="kp-btn danger" id="kpResetReadBtn">تصفير</button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-kpis">',
      '    <div class="kp-kpi"><strong>صفحة ' + curPage + '</strong><span>توقفت عندها</span></div>',
      '    <div class="kp-kpi"><strong>' + pct + '%</strong><span>نسبة الختمة</span></div>',
      '    <div class="kp-kpi"><strong>الجزء ' + curJuz + '</strong><span>سورة ' + esc(curSurah) + '</span></div>',
      '  </div>',
      '  <div class="kp-prog-wrap">',
      '    <div class="kp-prog-track"><div class="kp-prog-fill" style="width:' + pct + '%;"></div></div>',
      '    <div class="kp-prog-meta"><span>الختم المتوقع: ' + est.dateText + '</span><span>المتبقي: ' + Math.max(0, TOTAL_PAGES - donePages) + ' صفحة</span></div>',
      '  </div>',
      '  <div class="kp-stage ' + (isRestToday ? "rest" : "gold") + '">',
      '    <div class="kp-stage-hd">',
      '      <strong>' + (isRestToday ? "اليوم يوم راحة اختياري 🌿" : ("ورد القراءة اليوم: من ص " + curPage + " إلى ص " + todayEndPage)) + '</strong>',
      '      <span class="kp-badge gold">تزامن تلقائي مع المصحف ✓</span>',
      '    </div>',
      '    <div class="kp-row">',
      '      <a class="kp-btn primary" href="mushaf.html?page=' + curPage + '" style="flex:1;padding:11px;">' + SVG.bookOpen + '<span>متابعة القراءة في المصحف (ص ' + curPage + ')</span></a>',
      '      <button type="button" class="kp-btn emerald" id="kpMarkReadWirdDoneBtn">' + SVG.check + '<span>أتممت ورد اليوم</span></button>',
      '    </div>',
      '    <div class="kp-row" style="padding-top:4px;">',
      '      <span style="font-size:0.78rem;color:var(--muted);">تحديث الصفحة يدوياً:</span>',
      '      <button type="button" class="kp-btn" id="kpReadMinusBtn" style="padding:5px 11px;">−1</button>',
      '      <input type="number" id="kpReadManualPageInp" class="kp-inp" style="width:90px;text-align:center;padding:6px;" min="1" max="604" value="' + curPage + '" />',
      '      <button type="button" class="kp-btn" id="kpReadPlusBtn" style="padding:5px 11px;">+1</button>',
      '      <button type="button" class="kp-btn" id="kpReadSavePageBtn">حفظ الصفحة</button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-field">',
      '    <span class="kp-field-lbl">خريطة الأجزاء الثلاثين (اضغط أي جزء للانتقال لبدايته في المصحف)</span>',
      '    <div class="kp-juz-grid">' +
             JUZ_START_PAGES.map((jp, idx) => {
               const jNum = idx + 1;
               const isCur = jNum === curJuz;
               const isDone = plan.direction === "reverse" ? (jNum > curJuz) : (jNum < curJuz);
               return '<button type="button" class="kp-juz-cell ' + (isCur ? "cur" : (isDone ? "done" : "")) + '" data-rjuz-page="' + jp + '">ج ' + jNum + '</button>';
             }).join("") +
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    const setSavedReadPage = (p, showMsg = true) => {
      const safe = Math.max(1, Math.min(TOTAL_PAGES, Number(p) || 1));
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

    document.getElementById("kpEditReadBtn").onclick = () => { readEditMode = true; renderActiveTab(); };
    document.getElementById("kpResetReadBtn").onclick = () => {
      if (!confirm("إعادة ضبط ختمة القراءة؟")) return;
      localStorage.removeItem(READ_KEY);
      renderHomeKhatmahStrip();
      renderActiveTab();
    };
    document.getElementById("kpReadMinusBtn").onclick = () => setSavedReadPage(curPage - 1, false);
    document.getElementById("kpReadPlusBtn").onclick = () => setSavedReadPage(curPage + 1, false);
    document.getElementById("kpReadSavePageBtn").onclick = () => setSavedReadPage(document.getElementById("kpReadManualPageInp").value, true);
    document.getElementById("kpMarkReadWirdDoneBtn").onclick = () => {
      const nextP = plan.direction === "reverse"
        ? Math.max(1, todayEndPage - 1)
        : Math.min(TOTAL_PAGES, todayEndPage + 1);
      const finished = (plan.direction === "reverse" && todayEndPage <= 1) || (plan.direction !== "reverse" && todayEndPage >= TOTAL_PAGES);
      if (finished) {
        plan.completedKhatmahs = (plan.completedKhatmahs || 0) + 1;
        plan.currentPage = plan.direction === "reverse" ? 604 : 1;
        plan.pagesCompleted = 0;
        notify("اللهم لك الحمد! أتممت ختمة القراءة كاملة 🎉");
      } else {
        plan.currentPage = nextP;
        plan.pagesCompleted = plan.direction === "reverse" ? (TOTAL_PAGES - nextP) : (nextP - 1);
        plan.lastDoneDate = getTodayKey();
        plan.streak = (plan.streak || 0) + 1;
        notify("تقبل الله! تم تسجيل ورد اليوم والوقوف عند صفحة " + nextP + " ✓");
      }
      plan.lastSyncedMushafTs = Date.now();
      saveReadPlan(plan);
      renderActiveTab();
    };
    container.querySelectorAll("[data-rjuz-page]").forEach((btn) => {
      btn.onclick = () => {
        const p = Number(btn.dataset.rjuzPage);
        setSavedReadPage(p, true);
      };
    });
  }

  // ================= 5. تبويب 3: ختمة الحفظ والمراجعة الذكية (للخاتمين وللمبتدئين في الحفظ) =================
  function renderHifzTab(container) {
    const plan = loadHifzPlan();

    // أ) شاشة السؤال الأول: هل أنت خاتم للقرآن أم تريد الحفظ الجديد؟
    if (!plan || hifzEditMode) {
      if (hifzWizardStep === "gate") {
        container.innerHTML = [
          '<div class="kp-card">',
          '  <div class="kp-head">',
          '    <div class="kp-title-row">',
          '      <span class="kp-orb">' + SVG.award + '</span>',
          '      <div><h3>ختمة الحفظ والمراجعة الذكية</h3><small>اختر حالتك الحالية لنبني لك خطة دقيقة تناسب وقتك ومستواك</small></div>',
          '    </div>',
          (plan ? '<button type="button" class="kp-btn" id="kpCancelHifzEditBtn">رجوع لخطتي</button>' : ''),
          '  </div>',
          '  <div style="font-size:0.95rem;font-weight:800;text-align:center;padding:4px 0;">هل أنت خاتم / حافظ للقرآن الكريم بالفعل؟</div>',
          '  <div class="kp-choice-grid">',
          '    <button type="button" class="kp-choice-card" id="kpChooseKhatimRevBtn">',
          '      <strong>نعم، أنا خاتم للقرآن ← «ختمة المراجعة والتثبيت»</strong>',
          '      <span>خطة مراجعة منظمة (7 / 15 / 30 / 60 يوماً أو مخصص) مع اختيار الاتجاه وأيام الراحة وبنك الصفحات المتفلتة للتثبيت.</span>',
          '    </button>',
          '    <button type="button" class="kp-choice-card" id="kpChooseNewHifzBtn">',
          '      <strong>لا، أريد الحفظ الجديد ← «ختمة الحفظ المتكاملة»</strong>',
          '      <span>اختر المدة (سنة، سنتين، 3 سنوات أو مخصص)، الاتجاه (الفاتحة أو الناس)، أيام الراحة، ونظام الربط والمراجعة الثلاثي (جديد + قريب + بعيد).</span>',
          '    </button>',
          '  </div>',
          '</div>'
        ].join("\n");

        document.getElementById("kpCancelHifzEditBtn")?.addEventListener("click", () => { hifzEditMode = false; renderActiveTab(); });
        document.getElementById("kpChooseKhatimRevBtn").onclick = () => { hifzWizardStep = "revision_setup"; renderActiveTab(); };
        document.getElementById("kpChooseNewHifzBtn").onclick = () => { hifzWizardStep = "memorize_setup"; renderActiveTab(); };
        return;
      }

      // ب) معالج إعداد «ختمة المراجعة للخاتمين»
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
          '      <div><h3>تصميم خطة «ختمة المراجعة للخاتمين»</h3><small>حدّد ورد المراجعة اليومي واتجاهك وأيام راحتك</small></div>',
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
          '    <input type="number" id="kpRevCustomPpd" class="kp-inp" min="1" max="120" value="' + draftRevPerDay + '" placeholder="أو اكتب عدد الصفحات يومياً..." />',
          '  </div>',
          '  <div class="kp-field">',
          '    <span class="kp-field-lbl">2) اتجاه المراجعة</span>',
          '    <select id="kpRevDirSel" class="kp-sel">',
          '      <option value="forward" ' + (draftRevDir === "forward" ? "selected" : "") + '>من الفاتحة إلى الناس (البقرة أولاً)</option>',
          '      <option value="reverse" ' + (draftRevDir === "reverse" ? "selected" : "") + '>من الناس إلى الفاتحة (الأجزاء الأخيرة أولاً)</option>',
          '    </select>',
          '  </div>',
          '  <div class="kp-field">',
          '    <span class="kp-field-lbl">3) أيام الراحة أو تثبيت المتفلتات في الأسبوع</span>',
          '    <div class="kp-chips" id="kpRevRestChips">' +
                 WEEKDAYS_AR.map(([dNum, lbl]) => '<button type="button" class="kp-chip ' + (draftRevRest.includes(dNum) ? "rest-on" : "") + '" data-revrest="' + dNum + '">' + lbl + '</button>').join("") +
          '    </div>',
          '  </div>',
          '  <div class="kp-calc-preview" id="kpRevPreview">بمعدل <strong>' + draftRevPerDay + ' صفحة/يوم</strong> (' + (7 - draftRevRest.length) + ' أيام عمل أسبوعياً): تُتم ختمة المراجعة خلال <strong>' + est.calendarDays + ' يوماً</strong> (تنتهي بإذن الله: <strong>' + est.dateText + '</strong>)</div>',
          '  <button type="button" class="kp-btn primary" id="kpSaveRevPlanBtn" style="padding:12px;font-size:0.94rem;">' + SVG.check + '<span>اعتماد خطة المراجعة والبدء الآن</span></button>',
          '</div>'
        ].join("\n");

        const refreshRevPreview = () => {
          draftRevPerDay = Math.max(1, Math.min(120, Number(document.getElementById("kpRevCustomPpd").value) || 20));
          const e = estimateCompletionDate(TOTAL_PAGES, draftRevPerDay, draftRevRest);
          document.getElementById("kpRevPreview").innerHTML =
            'بمعدل <strong>' + draftRevPerDay + ' صفحة/يوم</strong> (' + Math.max(1, 7 - draftRevRest.length) + ' أيام عمل أسبوعياً): تُتم ختمة المراجعة خلال <strong>' + e.calendarDays + ' يوماً</strong> (تنتهي بإذن الله: <strong>' + e.dateText + '</strong>)';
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
            weakPages: Array.isArray(plan?.weakPages) ? plan.weakPages : [],
            completedCycles: Number(plan?.completedCycles || 0),
            streak: Number(plan?.streak || 0),
            lastDoneDate: plan?.lastDoneDate || "",
            startedAt: plan?.startedAt || Date.now(),
            updatedAt: Date.now()
          };
          saveHifzPlan(next);
          hifzEditMode = false;
          hifzWizardStep = "gate";
          renderActiveTab();
          notify("تم اعتماد خطة ختمة المراجعة والتثبيت ✓");
        };
        return;
      }

      // ج) معالج إعداد «ختمة الحفظ المتكاملة للمبتدئين والمستكملين»
      if (plan && plan.mode === "memorize") {
        draftMemPerDay = plan.pagesPerDay || 1;
        draftMemDir = plan.direction || "reverse";
        draftMemPreDone = Math.floor(plan.progressPages || 0);
        draftMemRest = Array.isArray(plan.restDays) ? [...plan.restDays] : [5];
        draftMemSmartReview = plan.smartReview !== false;
      }
      const remPages = Math.max(1, TOTAL_PAGES - draftMemPreDone);
      const est = estimateCompletionDate(remPages, draftMemPerDay, draftMemRest);

      container.innerHTML = [
        '<div class="kp-card">',
        '  <div class="kp-head">',
        '    <div class="kp-title-row">',
        '      <span class="kp-orb">' + SVG.award + '</span>',
        '      <div><h3>تصميم خطة «ختمة الحفظ المتكاملة»</h3><small>تحكم كامل بالمدة، المقدار اليومي، الاتجاه، أيام الراحة، ونظام الربط والمراجعة التلقائي</small></div>',
        '    </div>',
        '    <button type="button" class="kp-btn" id="kpBackToGateBtn2">← تغيير المسار</button>',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">1) اختر هدف المدة أو مقدار الحفظ اليومي</span>',
        '    <div class="kp-chips" id="kpMemPresetChips">',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 2 ? "active" : "") + '" data-mppd="2">ختم في سنة (~2 صفحة/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 1 ? "active" : "") + '" data-mppd="1">ختم في سنتين (صفحة/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 0.5 ? "active" : "") + '" data-mppd="0.5">3-4 سنوات (نصف صفحة/يوم)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPerDay === 0.25 ? "active" : "") + '" data-mppd="0.25">هادئ (ربع صفحة / 4 أسطر)</button>',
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
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">2) اتجاه الحفظ المفضل</span>',
        '    <select id="kpMemDirSel" class="kp-sel">',
        '      <option value="reverse" ' + (draftMemDir === "reverse" ? "selected" : "") + '>من الناس إلى الفاتحة (جزء عمّ ثم تبارك... الأسهل والأشهر)</option>',
        '      <option value="forward" ' + (draftMemDir === "forward" ? "selected" : "") + '>من الفاتحة إلى الناس (البقرة ثم آل عمران...)</option>',
        '    </select>',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">3) كم صفحة حفظتها من قبل في نفس الاتجاه؟ (اختياري)</span>',
        '    <div class="kp-chips" id="kpMemPreChips">',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 0 ? "active" : "") + '" data-mpre="0">بداية جديدة (0)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 23 ? "active" : "") + '" data-mpre="23">جزء عمّ (23 ص)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 43 ? "active" : "") + '" data-mpre="43">عمّ وتبارك (43 ص)</button>',
        '      <button type="button" class="kp-chip ' + (draftMemPreDone === 100 ? "active" : "") + '" data-mpre="100">5 أجزاء (100 ص)</button>',
        '    </div>',
        '    <input type="number" id="kpMemPreInp" class="kp-inp" min="0" max="600" value="' + draftMemPreDone + '" placeholder="عدد الصفحات المحفوظة سابقاً..." />',
        '  </div>',
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">4) اختر أيام الراحة أو التعويض في الأسبوع</span>',
        '    <div class="kp-chips" id="kpMemRestChips">' +
               WEEKDAYS_AR.map(([dNum, lbl]) => '<button type="button" class="kp-chip ' + (draftMemRest.includes(dNum) ? "rest-on" : "") + '" data-mrest="' + dNum + '">' + lbl + '</button>').join("") +
        '    </div>',
        '  </div>',
        '  <label style="display:flex;align-items:center;gap:8px;font-size:0.84rem;font-weight:700;cursor:pointer;">',
        '    <input type="checkbox" id="kpMemSmartRevChk" ' + (draftMemSmartReview ? "checked" : "") + ' style="width:17px;height:17px;accent-color:var(--gold);" />',
        '    <span>تفعيل «الورد الثلاثي الذكي» (الحفظ الجديد + ربط آخر 5 صفحات + مراجعة القديم تلقائياً)</span>',
        '  </label>',
        '  <div class="kp-calc-preview" id="kpMemPreview">المتبقي: <strong>' + remPages + ' صفحة</strong> • أيام الحفظ أسبوعياً: <strong>' + Math.max(1, 7 - draftMemRest.length) + ' أيام</strong> • الختم المتوقع بإذن الله: <strong>' + est.dateText + '</strong> (' + Math.max(1, Math.round(est.calendarDays / 30)) + ' شهراً)</div>',
        '  <button type="button" class="kp-btn primary" id="kpSaveMemPlanBtn" style="padding:12px;font-size:0.94rem;">' + SVG.award + '<span>اعتماد خطة الحفظ والبدء ببركة الله</span></button>',
        '</div>'
      ].join("\n");

      const refreshMemPreview = () => {
        draftMemPerDay = Math.max(0.25, Number(document.getElementById("kpMemPpdSel").value) || 1);
        draftMemPreDone = Math.max(0, Math.min(600, Number(document.getElementById("kpMemPreInp").value) || 0));
        const rem = Math.max(1, TOTAL_PAGES - draftMemPreDone);
        const e = estimateCompletionDate(rem, draftMemPerDay, draftMemRest);
        document.getElementById("kpMemPreview").innerHTML =
          'المتبقي: <strong>' + rem + ' صفحة</strong> • أيام الحفظ أسبوعياً: <strong>' + Math.max(1, 7 - draftMemRest.length) + ' أيام</strong> • الختم المتوقع بإذن الله: <strong>' + e.dateText + '</strong> (' + Math.max(1, Math.round(e.calendarDays / 30)) + ' شهراً)';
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
          pagesPerDay: ppd,
          direction: draftMemDir,
          restDays: [...draftMemRest],
          smartReview: smartRev,
          progressPages: pre,
          farReviewCursor: 0,
          todayDone: { date: "", newDone: false, nearDone: false, farDone: false },
          weakPages: Array.isArray(plan?.weakPages) ? plan.weakPages : [],
          streak: Number(plan?.streak || 0),
          lastDoneDate: plan?.lastDoneDate || "",
          startedAt: plan?.startedAt || Date.now(),
          updatedAt: Date.now()
        };
        saveHifzPlan(next);
        hifzEditMode = false;
        hifzWizardStep = "gate";
        renderActiveTab();
        notify("اللهم بارك! تم إنشاء خطة الحفظ المتكاملة بنجاح ✓");
      };
      return;
    }

    // ==================== د) لوحة المتابعة اليومية لـ «ختمة المراجعة للخاتمين» ====================
    const todayKey = getTodayKey();
    const isRestToday = Array.isArray(plan.restDays) && plan.restDays.includes(new Date().getDay());
    const weakPages = Array.isArray(plan.weakPages) ? plan.weakPages : [];

    if (plan.mode === "revision") {
      const donePages = Math.max(0, Math.min(TOTAL_PAGES, Math.floor(plan.progressPages || 0)));
      const pct = Math.min(100, Math.round((donePages / TOTAL_PAGES) * 100));
      const todayPages = getPagesRangeSlice(donePages, plan.pagesPerDay || 20, plan.direction || "forward");
      const firstPage = todayPages[0] || (plan.direction === "reverse" ? 604 : 1);
      const est = estimateCompletionDate(Math.max(0, TOTAL_PAGES - donePages), plan.pagesPerDay || 20, plan.restDays || []);
      const doneTodayAlready = plan.lastDoneDate === todayKey;

      container.innerHTML = [
        '<div class="kp-card">',
        '  <div class="kp-head">',
        '    <div class="kp-title-row">',
        '      <span class="kp-orb">' + SVG.award + '</span>',
        '      <div><h3>ختمة المراجعة والتثبيت للخاتمين</h3><small>' + (plan.pagesPerDay || 20) + ' صفحة/يوم • ' + (plan.direction === "reverse" ? "من الناس ← الفاتحة" : "من الفاتحة ← الناس") + '</small></div>',
        '    </div>',
        '    <div class="kp-row">',
        '      <button type="button" class="kp-btn" id="kpEditHifzPlanBtn">' + SVG.settings + '<span>تعديل الخطة</span></button>',
        '      <button type="button" class="kp-btn danger" id="kpResetHifzPlanBtn">تصفير</button>',
        '    </div>',
        '  </div>',
        '  <div class="kp-kpis">',
        '    <div class="kp-kpi"><strong>' + donePages + ' / 604</strong><span>صفحة مُراجعة</span></div>',
        '    <div class="kp-kpi"><strong>' + pct + '%</strong><span>إنجاز الختمة</span></div>',
        '    <div class="kp-kpi"><strong>' + (plan.streak || 0) + ' يوم</strong><span>سلسلة الالتزام</span></div>',
        '  </div>',
        '  <div class="kp-prog-wrap">',
        '    <div class="kp-prog-track"><div class="kp-prog-fill" style="width:' + pct + '%;"></div></div>',
        '    <div class="kp-prog-meta"><span>الختم المتوقع: ' + est.dateText + '</span><span>ختمات مراجعة سابقة: ' + (plan.completedCycles || 0) + '</span></div>',
        '  </div>',
        '  <div class="kp-stage ' + (isRestToday ? "rest" : "") + '">',
        '    <div class="kp-stage-hd">',
        '      <strong>' + (isRestToday ? "اليوم يوم راحة ومراجعة المتفلتات 🌿" : ("ورد المراجعة اليوم: " + formatPagesRangeLabel(todayPages))) + '</strong>',
        '      <span class="kp-badge ' + (doneTodayAlready ? "" : "gold") + '">' + (doneTodayAlready ? "أتممت ورد اليوم ✓" : (isRestToday ? "يوم راحة" : "مستحق اليوم")) + '</span>',
        '    </div>',
        '    <div class="kp-row">',
        '      <a class="kp-btn primary" href="mushaf.html?page=' + firstPage + '" style="flex:1;">' + SVG.mic + '<span>افتح المصحف للتسميع (ص ' + firstPage + ')</span></a>',
        '      <button type="button" class="kp-btn emerald" id="kpRevDoneMasteredBtn">' + SVG.check + '<span>تم بإتقان</span></button>',
        '      <button type="button" class="kp-btn" id="kpRevDoneWeakBtn">' + SVG.alert + '<span>يحتاج تثبيت</span></button>',
        '    </div>',
        '  </div>',
        (weakPages.length ? (
          '<div class="kp-field">' +
            '<span class="kp-field-lbl">بنك الصفحات المتفلتة التي تحتاج تثبيتاً إضافياً (' + weakPages.length + ')</span>' +
            '<div class="kp-chips">' +
              weakPages.map((wp) => '<button type="button" class="kp-chip rest-on" data-open-weak-p="' + wp + '">ص ' + wp + ' (' + esc(getSurahNameForPage(wp)) + ') ✕</button>').join("") +
            '</div>' +
          '</div>'
        ) : ''),
        '  <div class="kp-field">',
        '    <span class="kp-field-lbl">خريطة الأجزاء في ختمة المراجعة</span>',
        '    <div class="kp-juz-grid">' +
               JUZ_START_PAGES.map((jp, idx) => {
                 const jNum = idx + 1;
                 const curJ = getJuzForPage(firstPage);
                 const isDone = plan.direction === "reverse" ? (jNum > curJ) : (jNum < curJ);
                 return '<div class="kp-juz-cell ' + (jNum === curJ ? "cur" : (isDone ? "done" : "")) + '">ج ' + jNum + '</div>';
               }).join("") +
        '    </div>',
        '  </div>',
        '</div>'
      ].join("\n");

      const completeRevWird = (markWeak) => {
        if (markWeak && todayPages.length) {
          const setW = new Set(plan.weakPages || []);
          setW.add(todayPages[0]);
          if (todayPages.length > 1) setW.add(todayPages[todayPages.length - 1]);
          plan.weakPages = Array.from(setW).slice(0, 30);
        }
        plan.progressPages = (plan.progressPages || 0) + (plan.pagesPerDay || 20);
        if (plan.lastDoneDate !== todayKey) {
          plan.streak = (plan.streak || 0) + 1;
          plan.lastDoneDate = todayKey;
        }
        if (plan.progressPages >= TOTAL_PAGES) {
          plan.completedCycles = (plan.completedCycles || 0) + 1;
          plan.progressPages = 0;
          notify("ما شاء الله! أتممت ختمة المراجعة كاملة وبدأت دورة تثبيت جديدة 🎉");
        } else {
          notify(markWeak ? "تم تسجيل الورد وإضافة الصفحات لبنك التثبيت ✓" : "أحسنت! تم تسجيل إتمام ورد المراجعة اليومي ✓");
        }
        saveHifzPlan(plan);
        renderActiveTab();
      };

      document.getElementById("kpEditHifzPlanBtn").onclick = () => { hifzEditMode = true; hifzWizardStep = "revision_setup"; renderActiveTab(); };
      document.getElementById("kpResetHifzPlanBtn").onclick = () => {
        if (!confirm("تغيير نوع الخطة أو تصفير خطة المراجعة؟")) return;
        localStorage.removeItem(HIFZ_KEY);
        hifzWizardStep = "gate";
        renderHomeKhatmahStrip();
        renderActiveTab();
      };
      document.getElementById("kpRevDoneMasteredBtn").onclick = () => completeRevWird(false);
      document.getElementById("kpRevDoneWeakBtn").onclick = () => completeRevWird(true);
      container.querySelectorAll("[data-open-weak-p]").forEach((btn) => {
        btn.onclick = () => {
          const wp = Number(btn.dataset.openWeakP);
          if (confirm("هل أتقنت صفحة " + wp + " الآن وتريد إزالتها من قائمة المتفلتات؟ (إلغاء لفتحها في المصحف)")) {
            plan.weakPages = (plan.weakPages || []).filter((x) => x !== wp);
            saveHifzPlan(plan);
            renderActiveTab();
          } else {
            window.location.href = "mushaf.html?page=" + wp;
          }
        };
      });
      return;
    }

    // ==================== هـ) لوحة المتابعة اليومية لـ «ختمة الحفظ المتكاملة» (جديد + ربط + مراجعة بعيدة) ====================
    const prog = Math.max(0, Math.min(TOTAL_PAGES, Number(plan.progressPages || 0)));
    const doneFull = Math.floor(prog);
    const pct = Math.min(100, Number(((prog / TOTAL_PAGES) * 100).toFixed(1)));
    const ppd = Math.max(0.25, Number(plan.pagesPerDay || 1));
    const est = estimateCompletionDate(Math.max(0, TOTAL_PAGES - prog), ppd, plan.restDays || []);

    if (!plan.todayDone || plan.todayDone.date !== todayKey) {
      plan.todayDone = { date: todayKey, newDone: false, nearDone: false, farDone: false };
    }

    // حساب الورد الثلاثي بدقة:
    // 1) الحفظ الجديد اليوم
    const newPages = getPagesRangeSlice(doneFull, ppd, plan.direction || "reverse");
    const newFirstPage = newPages[0] || (plan.direction === "reverse" ? 604 : 1);
    const newPortionLabel = ppd < 1
      ? (ppd === 0.25 ? "ربع " : (ppd === 0.5 ? "نصف " : "ثلاثة أرباع ")) + formatPagesRangeLabel([newFirstPage])
      : formatPagesRangeLabel(newPages);

    // 2) ورد الربط القريب (آخر 5 صفحات تم حفظها قبل اليوم)
    const nearStart = Math.max(0, doneFull - 5);
    const nearCount = Math.min(5, doneFull);
    const nearPages = nearCount > 0 ? getPagesRangeSlice(nearStart, nearCount, plan.direction || "reverse") : [];

    // 3) ورد المراجعة البعيدة (يدور تلقائياً على ما قبل آخر 5 صفحات بمعدل 10 صفحات يومياً)
    const farPoolLen = Math.max(0, doneFull - 5);
    const farBatchSize = Math.min(10, farPoolLen);
    const farCursor = farPoolLen > 0 ? ((Number(plan.farReviewCursor || 0)) % farPoolLen) : 0;
    const farPages = farBatchSize > 0 ? getPagesRangeSlice(farCursor, farBatchSize, plan.direction || "reverse") : [];

    container.innerHTML = [
      '<div class="kp-card">',
      '  <div class="kp-head">',
      '    <div class="kp-title-row">',
      '      <span class="kp-orb">' + SVG.award + '</span>',
      '      <div><h3>ختمة الحفظ المتكاملة (' + ppd + ' صفحة/يوم)</h3><small>' + (plan.direction === "reverse" ? "من الناس ← الفاتحة" : "من الفاتحة ← الناس") + ' • ' + Math.max(1, 7 - (plan.restDays || []).length) + ' أيام حفظ أسبوعياً</small></div>',
      '    </div>',
      '    <div class="kp-row">',
      '      <button type="button" class="kp-btn" id="kpEditMemPlanBtn">' + SVG.settings + '<span>تعديل الخطة</span></button>',
      '      <button type="button" class="kp-btn danger" id="kpResetMemPlanBtn">تغيير المسار</button>',
      '    </div>',
      '  </div>',
      '  <div class="kp-kpis">',
      '    <div class="kp-kpi"><strong>' + Number(prog.toFixed(2)) + ' / 604</strong><span>صفحة محفوظة</span></div>',
      '    <div class="kp-kpi"><strong>' + pct + '%</strong><span>إنجاز الحفظ</span></div>',
      '    <div class="kp-kpi"><strong>' + (plan.streak || 0) + ' يوم</strong><span>التزام متواصل</span></div>',
      '  </div>',
      '  <div class="kp-prog-wrap">',
      '    <div class="kp-prog-track"><div class="kp-prog-fill" style="width:' + pct + '%;"></div></div>',
      '    <div class="kp-prog-meta"><span>تاريخ الختم المتوقع: ' + est.dateText + '</span><span>المتبقي: ' + Math.max(0, Math.ceil(TOTAL_PAGES - prog)) + ' صفحة</span></div>',
      '  </div>',

      (isRestToday ? (
        '<div class="kp-stage rest">' +
          '<div class="kp-stage-hd"><strong>اليوم يوم راحة من الحفظ الجديد 🌿</strong><span class="kp-badge">يوم راحة وتعويض</span></div>' +
          '<p class="muted" style="font-size:0.8rem;margin:0;">استرح اليوم أو راجع الصفحات المتفلتة — وإن أردت حفظ ورد إضافي اختيارياً يمكنك تسجيله بالأسفل.</p>' +
        '</div>'
      ) : ''),

      '  <div class="kp-wird-stack">',
      // 1) الحفظ الجديد
      '    <div class="kp-wird-item new-hifz ' + (plan.todayDone.newDone ? "done" : "") + '">',
      '      <div class="kp-stage-hd">',
      '        <strong>1) ورد الحفظ الجديد: ' + esc(newPortionLabel) + '</strong>',
      '        <span class="kp-badge">' + (plan.todayDone.newDone ? "أُنجز اليوم ✓" : "جديد") + '</span>',
      '      </div>',
      '      <div class="kp-row">',
      '        <a class="kp-btn primary" href="mushaf.html?page=' + newFirstPage + '" style="flex:1;">' + SVG.mic + '<span>افتح للتسميع الصوتي (ص ' + newFirstPage + ')</span></a>',
      '        <button type="button" class="kp-btn" id="kpMemListenNewBtn">' + SVG.headphones + '<span>استماع</span></button>',
      '        <button type="button" class="kp-btn emerald" id="kpMemCompleteNewBtn">' + SVG.check + '<span>تم الحفظ</span></button>',
      '        <button type="button" class="kp-btn" id="kpMemFlagWeakBtn" title="تحتاج تثبيت إضافي">' + SVG.alert + '</button>',
      '      </div>',
      '    </div>',

      // 2) ورد الربط القريب
      (plan.smartReview && nearPages.length ? (
        '    <div class="kp-wird-item link-near ' + (plan.todayDone.nearDone ? "done" : "") + '">' +
        '      <div class="kp-stage-hd">' +
        '        <strong>2) ورد الربط (آخر ' + nearPages.length + ' صفحات): ' + esc(formatPagesRangeLabel(nearPages)) + '</strong>' +
        '        <span class="kp-badge warn">' + (plan.todayDone.nearDone ? "تم الربط ✓" : "ربط يومي") + '</span>' +
        '      </div>' +
        '      <div class="kp-row">' +
        '        <a class="kp-btn" href="mushaf.html?page=' + nearPages[0] + '" style="flex:1;">' + SVG.bookOpen + '<span>مراجعة الربط في المصحف</span></a>' +
        '        <button type="button" class="kp-btn emerald" id="kpMemCompleteNearBtn">' + SVG.check + '<span>تم الربط</span></button>' +
        '      </div>' +
        '    </div>'
      ) : ''),

      // 3) ورد المراجعة البعيدة
      (plan.smartReview && farPages.length ? (
        '    <div class="kp-wird-item rev-far ' + (plan.todayDone.farDone ? "done" : "") + '">' +
        '      <div class="kp-stage-hd">' +
        '        <strong>3) المراجعة البعيدة (' + farPages.length + ' صفحات): ' + esc(formatPagesRangeLabel(farPages)) + '</strong>' +
        '        <span class="kp-badge">' + (plan.todayDone.farDone ? "تمت المراجعة ✓" : "تثبيت القديم") + '</span>' +
        '      </div>' +
        '      <div class="kp-row">' +
        '        <a class="kp-btn" href="mushaf.html?page=' + farPages[0] + '" style="flex:1;">' + SVG.bookOpen + '<span>فتح المصحف (ص ' + farPages[0] + ')</span></a>' +
        '        <button type="button" class="kp-btn emerald" id="kpMemCompleteFarBtn">' + SVG.check + '<span>تمت المراجعة</span></button>' +
        '      </div>' +
        '    </div>'
      ) : ''),
      '  </div>',

      (weakPages.length ? (
        '<div class="kp-field">' +
          '<span class="kp-field-lbl">صفحات تحتاج تثبيتاً إضافياً (' + weakPages.length + ') — اضغط بعد الإتقان لإزالتها</span>' +
          '<div class="kp-chips">' +
            weakPages.map((wp) => '<button type="button" class="kp-chip rest-on" data-mem-weak-p="' + wp + '">ص ' + wp + ' (' + esc(getSurahNameForPage(wp)) + ') ✕</button>').join("") +
          '</div>' +
        '</div>'
      ) : ''),

      '  <div class="kp-field">',
      '    <span class="kp-field-lbl">خريطة حفظك عبر الثلاثين جزءاً</span>',
      '    <div class="kp-juz-grid">' +
             JUZ_START_PAGES.map((jp, idx) => {
               const jNum = idx + 1;
               const curJ = getJuzForPage(newFirstPage);
               const isDone = plan.direction === "reverse" ? (jNum > curJ) : (jNum < curJ);
               return '<div class="kp-juz-cell ' + (jNum === curJ ? "cur" : (isDone ? "done" : "")) + '">ج ' + jNum + '</div>';
             }).join("") +
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    document.getElementById("kpEditMemPlanBtn").onclick = () => { hifzEditMode = true; hifzWizardStep = "memorize_setup"; renderActiveTab(); };
    document.getElementById("kpResetMemPlanBtn").onclick = () => {
      if (!confirm("هل تريد العودة لاختيار المسار (ختمة حفظ أو ختمة مراجعة للخاتمين)؟")) return;
      localStorage.removeItem(HIFZ_KEY);
      hifzWizardStep = "gate";
      renderHomeKhatmahStrip();
      renderActiveTab();
    };
    document.getElementById("kpMemListenNewBtn").onclick = () => {
      const sId = getSurahIdForPage(newFirstPage);
      const b = getBridge();
      const rec = getRecitersList()[0];
      if (b && typeof b.playListeningKhatmah === "function") {
        b.playListeningKhatmah(rec ? rec.id : "yasser", sId, 0, "forward");
        notify("تشغيل سورة " + getSurahNameForPage(newFirstPage) + " للتهيئة قبل الحفظ 🎧");
      }
    };
    document.getElementById("kpMemCompleteNewBtn").onclick = () => {
      plan.progressPages = Math.min(TOTAL_PAGES, Number(((plan.progressPages || 0) + ppd).toFixed(2)));
      plan.todayDone = { ...(plan.todayDone || {}), date: todayKey, newDone: true };
      if (plan.lastDoneDate !== todayKey) {
        plan.streak = (plan.streak || 0) + 1;
        plan.lastDoneDate = todayKey;
      }
      saveHifzPlan(plan);
      renderActiveTab();
      if (plan.progressPages >= TOTAL_PAGES) {
        notify("الله أكبر! أتممت حفظ كتاب الله الكريم — هنيئاً لك ولأهلك 🎉");
      } else {
        notify("بارك الله فيك! تم تسجيل ورد الحفظ الجديد اليوم (" + ppd + " صفحة) ✓");
      }
    };
    document.getElementById("kpMemFlagWeakBtn").onclick = () => {
      const setW = new Set(plan.weakPages || []);
      setW.add(newFirstPage);
      plan.weakPages = Array.from(setW).slice(0, 30);
      saveHifzPlan(plan);
      renderActiveTab();
      notify("تمت إضافة صفحة " + newFirstPage + " إلى قائمة التثبيت الإضافي ✓");
    };
    document.getElementById("kpMemCompleteNearBtn")?.addEventListener("click", () => {
      plan.todayDone = { ...(plan.todayDone || {}), date: todayKey, nearDone: true };
      saveHifzPlan(plan);
      renderActiveTab();
      notify("ممتاز! تم إتمام ورد الربط القريب اليوم ✓");
    });
    document.getElementById("kpMemCompleteFarBtn")?.addEventListener("click", () => {
      plan.todayDone = { ...(plan.todayDone || {}), date: todayKey, farDone: true };
      plan.farReviewCursor = farPoolLen > 0 ? ((farCursor + farBatchSize) % farPoolLen) : 0;
      saveHifzPlan(plan);
      renderActiveTab();
      notify("أحسنت! تم تثبيت ورد المراجعة البعيدة وتحديث الدورة ✓");
    });
    container.querySelectorAll("[data-mem-weak-p]").forEach((btn) => {
      btn.onclick = () => {
        const wp = Number(btn.dataset.memWeakP);
        if (confirm("هل أتقنت صفحة " + wp + " الآن وتريد إزالتها من التثبيت؟ (إلغاء لفتحها في المصحف)")) {
          plan.weakPages = (plan.weakPages || []).filter((x) => x !== wp);
          saveHifzPlan(plan);
          renderActiveTab();
        } else {
          window.location.href = "mushaf.html?page=" + wp;
        }
      };
    });
  }

  // ================= 6. عرض التبويب النشط + الشريط المختصر على الرئيسية =================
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

  function openKhatmahCenter(tabKey = "listen") {
    activeTab = ["listen", "read", "hifz"].includes(tabKey) ? tabKey : "listen";
    const b = getBridge();
    if (b && typeof b.openLibraryKhatmah === "function") {
      b.openLibraryKhatmah();
    } else {
      document.querySelector('[data-tab="library"]')?.click();
      setTimeout(() => document.querySelector('[data-subtab="khatmah"]')?.click(), 80);
    }
    setTimeout(renderActiveTab, 120);
  }

  function renderHomeKhatmahStrip() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome) return;
    const lp = loadListenPlan();
    const rp = syncReadingPlanFromMushaf();
    const hp = loadHifzPlan();
    const existing = document.getElementById("kpHomeStrip");

    if (!lp && !rp && !hp) {
      if (existing) existing.remove();
      return;
    }

    let wrap = existing;
    if (!wrap) {
      const anchor = document.getElementById("twsDailyKhashiaWrap") || tabHome.querySelector(".home-hero");
      if (!anchor) return;
      wrap = document.createElement("div");
      wrap.id = "kpHomeStrip";
      wrap.className = "kp-home-strip";
      anchor.insertAdjacentElement("afterend", wrap);
    }

    const items = [];
    if (lp) {
      const sm = getSurahMeta(lp.currentSurahId || 1);
      items.push(
        '<div class="kp-home-mini-item" data-kp-jump="listen">' +
          '<div><strong>🎧 ختمة السماع (' + Math.round(((lp.completedSurahs || []).length / 114) * 100) + '%)</strong>' +
          '<small>' + esc(lp.reciterName) + ' • سورة ' + esc(sm[1]) + ' (' + fmtSec(lp.currentSec || 0) + ')</small></div>' +
          '<span class="kp-badge">متابعة</span>' +
        '</div>'
      );
    }
    if (rp) {
      const p = rp.currentPage || 1;
      items.push(
        '<div class="kp-home-mini-item" data-kp-jump="read">' +
          '<div><strong>📖 ختمة القراءة (ص ' + p + ')</strong>' +
          '<small>سورة ' + esc(getSurahNameForPage(p)) + ' • الجزء ' + getJuzForPage(p) + '</small></div>' +
          '<span class="kp-badge gold">افتح</span>' +
        '</div>'
      );
    }
    if (hp) {
      const done = Math.floor(hp.progressPages || 0);
      items.push(
        '<div class="kp-home-mini-item" data-kp-jump="hifz">' +
          '<div><strong>' + (hp.mode === "revision" ? "⭐ ختمة المراجعة" : "🧠 ختمة الحفظ") + ' (' + Math.round((done / TOTAL_PAGES) * 100) + '%)</strong>' +
          '<small>' + done + ' / 604 صفحة • ورد ' + (hp.pagesPerDay || 1) + ' ص/يوم</small></div>' +
          '<span class="kp-badge">الورد</span>' +
        '</div>'
      );
    }

    wrap.innerHTML =
      '<div class="kp-stage-hd">' +
        '<strong style="color:var(--gold);font-size:0.9rem;">ختماتك الجارية الآن</strong>' +
        '<button type="button" class="kp-btn" id="kpHomeOpenCenterBtn" style="min-height:28px;padding:3px 10px;font-size:0.74rem;">مركز الختمات ←</button>' +
      '</div>' +
      '<div class="kp-home-mini-grid">' + items.join("") + '</div>';

    document.getElementById("kpHomeOpenCenterBtn").onclick = () => openKhatmahCenter("listen");
    wrap.querySelectorAll("[data-kp-jump]").forEach((el) => {
      el.onclick = () => openKhatmahCenter(el.dataset.kpJump);
    });
  }

  function mountKhatmahProSuite() {
    injectStyles();

    const pane = document.getElementById("pane-khatmah");
    if (pane && !document.getElementById("kpSuiteRoot")) {
      // إخفاء الواجهة القديمة البسيطة واستبدالها بمركز الختمات الشامل
      document.getElementById("khatmahSetupView")?.classList.add("hidden");
      document.getElementById("khatmahActiveView")?.classList.add("hidden");

      const root = document.createElement("div");
      root.id = "kpSuiteRoot";
      root.className = "kp-shell";
      root.innerHTML = [
        '<div class="kp-hero-tabs" id="kpHeroTabs">',
        '  <button type="button" class="kp-tab-btn active" data-kptab="listen">' + SVG.headphones + '<strong>ختمة السماع</strong><small>اختر الشيخ وحفظ تلقائي</small></button>',
        '  <button type="button" class="kp-tab-btn" data-kptab="read">' + SVG.bookOpen + '<strong>ختمة القراءة</strong><small>حفظ تلقائي للصفحة</small></button>',
        '  <button type="button" class="kp-tab-btn" data-kptab="hifz">' + SVG.award + '<strong>الحفظ والمراجعة</strong><small>خطة مخصصة وربط</small></button>',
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

    // زر سريع في الرئيسية (#homeQuickHub) للوصول لمركز الختمات الشامل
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

    // مزامنة تلقائية عند العودة من صفحة المصحف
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
