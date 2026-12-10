// js/core/tilawat-world-suite.js — v87: مختارات الخشوع اليومية + المراجعة المتباعدة الذكية للحفاظ + نبض الأمة والصدقة الجارية
(function () {
  "use strict";
  if (window.__TILAWAT_WORLD_SUITE_V87__) return;
  window.__TILAWAT_WORLD_SUITE_V87__ = true;

  const SRS_STORAGE_KEY = "tilawat_srs_hifz_deck_v1";
  const SRS_STREAK_KEY = "tilawat_srs_streak_v1";
  const PULSE_LOCAL_KEY = "tilawat_ummah_pulse_local_v1";
  const KHASHIA_PICK_KEY = "tilawat_daily_khashia_pick_v1";
  const DAY_MS = 86400000;

  // ================= 1. أيقونات SVG مخصصة متناسقة مع هوية تلاوات =================
  const SVG = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    brain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5a2.5 2.5 0 0 0-4.96-.46 2.5 2.5 0 0 0-1.98 3 2.5 2.5 0 0 0-1.32 4.24 3 3 0 0 0 .34 5.58 2.5 2.5 0 0 0 2.96 3.08A2.5 2.5 0 0 0 12 19.5a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 12 4.5z"/><path d="M12 4.5v15"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v16M8 8v8M16 7v10M4 11v2M20 10v4"/></svg>'
  };

  // أرقام صفحات بدايات السور الـ 114 (مصحف المدينة 604 صفحة)
  const SURAH_LIST = [
    [1,"الفاتحة",1],[2,"البقرة",2],[3,"آل عمران",50],[4,"النساء",77],[5,"المائدة",106],[6,"الأنعام",128],
    [7,"الأعراف",151],[8,"الأنفال",177],[9,"التوبة",187],[10,"يونس",208],[11,"هود",221],[12,"يوسف",235],
    [13,"الرعد",249],[14,"إبراهيم",255],[15,"الحجر",262],[16,"النحل",267],[17,"الإسراء",282],[18,"الكهف",293],
    [19,"مريم",305],[20,"طه",312],[21,"الأنبياء",322],[22,"الحج",332],[23,"المؤمنون",342],[24,"النور",350],
    [25,"الفرقان",359],[26,"الشعراء",367],[27,"النمل",377],[28,"القصص",385],[29,"العنكبوت",396],[30,"الروم",404],
    [31,"لقمان",411],[32,"السجدة",415],[33,"الأحزاب",418],[34,"سبأ",428],[35,"فاطر",434],[36,"يس",440],
    [37,"الصافات",446],[38,"ص",453],[39,"الزمر",458],[40,"غافر",467],[41,"فصلت",477],[42,"الشورى",483],
    [43,"الزخرف",489],[44,"الدخان",496],[45,"الجاثية",499],[46,"الأحقاف",502],[47,"محمد",507],[48,"الفتح",511],
    [49,"الحجرات",515],[50,"ق",518],[51,"الذاريات",520],[52,"الطور",523],[53,"النجم",526],[54,"القمر",528],
    [55,"الرحمن",531],[56,"الواقعة",534],[57,"الحديد",537],[58,"المجادلة",542],[59,"الحشر",545],[60,"الممتحنة",549],
    [61,"الصف",551],[62,"الجمعة",553],[63,"المنافقون",554],[64,"التغابن",556],[65,"الطلاق",558],[66,"التحريم",560],
    [67,"الملك",562],[68,"القلم",564],[69,"الحاقة",566],[70,"المعارج",568],[71,"نوح",570],[72,"الجن",572],
    [73,"المزمل",574],[74,"المدثر",575],[75,"القيامة",577],[76,"الإنسان",578],[77,"المرسلات",580],[78,"النبأ",582],
    [79,"النازعات",583],[80,"عبس",585],[81,"التكوير",586],[82,"الانفطار",587],[83,"المطففين",587],[84,"الانشقاق",589],
    [85,"البروج",590],[86,"الطارق",591],[87,"الأعلى",591],[88,"الغاشية",592],[89,"الفجر",593],[90,"البلد",594],
    [91,"الشمس",595],[92,"الليل",595],[93,"الضحى",596],[94,"الشرح",596],[95,"التين",597],[96,"العلق",597],
    [97,"القدر",598],[98,"البينة",598],[99,"الزلزلة",599],[100,"العاديات",599],[101,"القارعة",600],[102,"التكاثر",600],
    [103,"العصر",601],[104,"الهمزة",601],[105,"الفيل",601],[106,"قريش",602],[107,"الماعون",602],[108,"الكوثر",602],
    [109,"الكافرون",603],[110,"النصر",603],[111,"المسد",603],[112,"الإخلاص",604],[113,"الفلق",604],[114,"الناس",604]
  ];

  // أهداف نبض الأمة اليومية المتجددة
  const UMMAH_GOALS = [
    { dhikr: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", title: "الصلاة على النبي ﷺ", target: 100000, virtue: "من صلى عليّ واحدة صلى الله عليه بها عشراً" },
    { dhikr: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", title: "الاستغفار الجامع", target: 100000, virtue: "فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا" },
    { dhikr: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", title: "كلمتان حبيبتان للرحمن", target: 100000, virtue: "خفيفتان على اللسان ثقيلتان في الميزان" },
    { dhikr: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", title: "كنز من كنوز الجنة", target: 100000, virtue: "كنز من كنوز الجنة ومفتاح للفرج والعون" },
    { dhikr: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ", title: "الباقيات الصالحات", target: 100000, virtue: "أحب الكلام إلى الله تعالى" }
  ];

  const MEMORIAL_DUAS = [
    "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ.",
    "اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا، وَأَبْدِلْهَا دَارًا خَيْرًا مِنْ دَارِهَا، وَاجْعَلِ الْقُرْآنَ الْعَظِيمَ شَفِيعًا لَهَا وَنُورًا فِي قَبْرِهَا.",
    "اللَّهُمَّ ارْحَمْ مَوْتَانَا وَمَوْتَى الْمُسْلِمِينَ، وَاجْعَلْ هَذِهِ الْخَتْمَةَ صَدَقَةً جَارِيَةً وَرِفْعَةً لِدَرَجَاتِهِمْ فِي الْفِرْدَوْسِ الْأَعْلَى."
  ];

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof showToast === "function") showToast(msg);
  }
  function getTodayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function getTodayStartMs() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function getDayIndex() {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
  }
  function findSurahForPage(pageNum) {
    const p = Math.max(1, Math.min(604, Number(pageNum) || 1));
    let found = SURAH_LIST[0];
    for (const s of SURAH_LIST) {
      if (s[2] <= p) found = s;
      else break;
    }
    return found[1];
  }

  // ================= 2. حقن التصميم العصري المتناسق =================
  function injectStyles() {
    if (document.getElementById("tilawatWorldSuiteCss")) return;
    const css = [
      "/* === 1) مختارات الخشوع اليومية أعلى الرئيسية === */",
      ".tws-khashia-wrap {",
      "  margin: 0 0 18px; padding: 15px 16px; border-radius: 20px;",
      "  background: linear-gradient(145deg, color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.15)) 60%, var(--surface)), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 40%, var(--border));",
      "  box-shadow: var(--shadow, 0 10px 30px rgba(0,0,0,0.22));",
      "  display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".tws-sec-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".tws-sec-title { display: flex; align-items: center; gap: 9px; }",
      ".tws-ico-orb {",
      "  width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #071912;",
      "  display: grid; place-items: center;",
      "}",
      ".tws-ico-orb svg { width: 18px; height: 18px; }",
      ".tws-sec-title h3 { margin: 0; font-size: 0.98rem; color: var(--gold, #d4af64); line-height: 1.25; }",
      ".tws-sec-title small { display: block; font-size: 0.74rem; color: var(--muted); }",
      ".tws-mini-btn {",
      "  height: 32px; padding: 0 11px; border-radius: 999px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 45%, var(--surface)); color: var(--text);",
      "  font-family: inherit; font-size: 0.76rem; font-weight: 700; cursor: pointer;",
      "  display: inline-flex; align-items: center; gap: 5px; transition: all 0.16s ease;",
      "}",
      ".tws-mini-btn svg { width: 14px; height: 14px; color: var(--gold, #d4af64); }",
      ".tws-mini-btn:hover { border-color: var(--gold, #d4af64); color: var(--gold, #d4af64); }",
      ".tws-khashia-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      "@media (max-width: 640px) { .tws-khashia-grid { grid-template-columns: 1fr; } }",
      ".tws-kh-card {",
      "  position: relative; overflow: hidden; border-radius: 16px; padding: 12px;",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface));",
      "  border: 1px solid var(--border); display: flex; align-items: center; gap: 12px;",
      "  cursor: pointer; transition: transform 0.16s ease, border-color 0.2s ease;",
      "}",
      ".tws-kh-card:hover { transform: translateY(-2px); border-color: var(--gold, #d4af64); }",
      ".tws-kh-cover {",
      "  width: 58px; height: 58px; border-radius: 14px; flex-shrink: 0; overflow: hidden;",
      "  background: linear-gradient(135deg, #0f3d2e, #071d16); border: 1px solid rgba(224,190,116,0.35);",
      "  display: grid; place-items: center; color: #e0be74; position: relative;",
      "}",
      ".tws-kh-cover img { width: 100%; height: 100%; object-fit: cover; }",
      ".tws-kh-cover svg { width: 24px; height: 24px; }",
      ".tws-kh-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }",
      ".tws-kh-badge { font-size: 0.68rem; font-weight: 800; color: #34d399; }",
      "[data-theme='light'] .tws-kh-badge { color: #047857; }",
      ".tws-kh-title { font-size: 0.9rem; font-weight: 800; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".tws-kh-sub { font-size: 0.76rem; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".tws-kh-play {",
      "  width: 40px; height: 40px; border-radius: 50%; border: none; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  display: grid; place-items: center; cursor: pointer;",
      "  box-shadow: 0 6px 16px rgba(212,175,100,0.34); transition: transform 0.14s ease;",
      "}",
      ".tws-kh-play:active { transform: scale(0.9); }",
      ".tws-kh-play svg { width: 18px; height: 18px; }",
      "",
      "/* === 2) شبكة جناح المراجعة المتباعدة + نبض الأمة والصدقة الجارية === */",
      ".tws-world-grid {",
      "  display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr));",
      "  gap: 14px; margin: 0 0 18px;",
      "}",
      ".tws-card {",
      "  padding: 16px; border-radius: 20px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 30%, var(--border));",
      "  background: linear-gradient(160deg, color-mix(in srgb, var(--surface) 90%, var(--gold-soft, rgba(212,175,100,0.12))), var(--surface));",
      "  display: flex; flex-direction: column; gap: 12px; box-shadow: var(--shadow);",
      "}",
      ".tws-pulse-stage {",
      "  padding: 14px; border-radius: 16px; text-align: center;",
      "  background: radial-gradient(circle at top, rgba(16,185,129,0.16), color-mix(in srgb, var(--bg) 62%, var(--surface)));",
      "  border: 1px solid rgba(16,185,129,0.32); display: flex; flex-direction: column; gap: 9px; align-items: center;",
      "}",
      ".tws-pulse-dhikr { font-family: 'Amiri Quran', 'Amiri', serif; font-size: 1.24rem; line-height: 1.9; color: var(--gold, #e0be74); font-weight: 700; }",
      ".tws-pulse-virtue { font-size: 0.75rem; color: var(--muted); }",
      ".tws-pulse-counter-row { display: flex; align-items: baseline; justify-content: center; gap: 6px; }",
      ".tws-pulse-big { font-size: 1.75rem; font-weight: 900; color: #34d399; font-variant-numeric: tabular-nums; }",
      "[data-theme='light'] .tws-pulse-big { color: #047857; }",
      ".tws-pulse-target { font-size: 0.8rem; color: var(--muted); font-weight: 700; }",
      ".tws-prog-track { width: 100%; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--border) 80%, transparent); overflow: hidden; }",
      ".tws-prog-fill { height: 100%; width: 0%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #eccd82); transition: width 0.35s ease; }",
      ".tws-pulse-tap-btn {",
      "  width: 100%; padding: 11px 16px; border-radius: 14px; border: none; cursor: pointer;",
      "  background: linear-gradient(135deg, #10b981, #047857); color: #fff;",
      "  font-family: inherit; font-size: 0.92rem; font-weight: 800;",
      "  display: inline-flex; align-items: center; justify-content: center; gap: 8px;",
      "  box-shadow: 0 8px 22px rgba(16,185,129,0.34); transition: transform 0.1s ease;",
      "}",
      ".tws-pulse-tap-btn:active { transform: scale(0.96); }",
      ".tws-pulse-foot { display: flex; justify-content: space-between; width: 100%; font-size: 0.74rem; color: var(--muted); flex-wrap: wrap; gap: 6px; }",
      "",
      "/* بطاقة الصدقة الجارية عن متوفى داخل بطاقة نبض الأمة */",
      ".tws-memorial-strip {",
      "  padding: 12px 13px; border-radius: 14px;",
      "  background: color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.14)) 72%, transparent);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 42%, var(--border));",
      "  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;",
      "}",
      ".tws-memorial-strip strong { display: block; font-size: 0.88rem; color: var(--gold, #d4af64); }",
      ".tws-memorial-strip span { font-size: 0.75rem; color: var(--muted); }",
      "",
      "/* بطاقة المراجعة المتباعدة على الرئيسية */",
      ".tws-srs-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }",
      ".tws-srs-kpi {",
      "  padding: 9px 6px; border-radius: 13px; text-align: center;",
      "  background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border);",
      "}",
      ".tws-srs-kpi strong { display: block; font-size: 1.15rem; color: var(--gold, #d4af64); }",
      ".tws-srs-kpi span { font-size: 0.71rem; color: var(--muted); }",
      ".tws-srs-preview-list { display: flex; flex-direction: column; gap: 7px; }",
      ".tws-srs-row {",
      "  padding: 10px 11px; border-radius: 13px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg) 42%, var(--surface));",
      "  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;",
      "}",
      ".tws-srs-row.urgent { border-right: 3px solid #f59e0b; }",
      ".tws-srs-row.mastered { border-right: 3px solid #10b981; }",
      ".tws-srs-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }",
      ".tws-srs-meta strong { font-size: 0.86rem; color: var(--text); }",
      ".tws-srs-meta span { font-size: 0.73rem; color: var(--muted); }",
      ".tws-rate-btns { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".tws-rate-btn {",
      "  padding: 5px 9px; border-radius: 9px; font-family: inherit; font-size: 0.73rem; font-weight: 800;",
      "  border: 1px solid transparent; cursor: pointer; transition: transform 0.12s ease;",
      "}",
      ".tws-rate-btn:active { transform: scale(0.94); }",
      ".tws-rate-btn.hard { background: rgba(239,68,68,0.16); border-color: rgba(239,68,68,0.4); color: #f87171; }",
      ".tws-rate-btn.good { background: rgba(245,158,11,0.16); border-color: rgba(245,158,11,0.4); color: #fbbf24; }",
      ".tws-rate-btn.easy { background: rgba(16,185,129,0.18); border-color: rgba(16,185,129,0.45); color: #34d399; }",
      "[data-theme='light'] .tws-rate-btn.hard { color: #dc2626; }",
      "[data-theme='light'] .tws-rate-btn.good { color: #b45309; }",
      "[data-theme='light'] .tws-rate-btn.easy { color: #047857; }",
      "",
      "/* النوافذ المنبثقة الأنيقة (المراجعة الكاملة + ختمة المتوفى) */",
      ".tws-modal-bg {",
      "  position: fixed; inset: 0; z-index: 162; background: rgba(2,10,8,0.78);",
      "  backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px);",
      "  display: grid; place-items: center; padding: 14px;",
      "}",
      ".tws-modal-bg.hidden { display: none !important; }",
      ".tws-modal {",
      "  width: min(560px, 100%); max-height: 88vh; overflow-y: auto;",
      "  background: var(--surface, #0d1d17); color: var(--text);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border));",
      "  border-radius: 22px; padding: 18px; display: flex; flex-direction: column; gap: 13px;",
      "  box-shadow: 0 20px 55px rgba(0,0,0,0.58); direction: rtl;",
      "}",
      ".tws-modal-hd { display: flex; align-items: center; justify-content: space-between; gap: 10px; }",
      ".tws-modal-hd h3 { margin: 0; font-size: 1.04rem; color: var(--gold, #d4af64); }",
      ".tws-form-grid { display: flex; flex-direction: column; gap: 9px; }",
      ".tws-form-row { display: flex; gap: 7px; flex-wrap: wrap; }",
      ".tws-inp {",
      "  flex: 1; min-width: 140px; padding: 9px 12px; border-radius: 12px;",
      "  border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 65%, var(--surface));",
      "  color: var(--text); font-family: inherit; font-size: 0.86rem; outline: none;",
      "}",
      ".tws-inp:focus { border-color: var(--gold, #d4af64); }",
      ".tws-preset-chips { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".tws-mem-result {",
      "  padding: 13px; border-radius: 15px; background: rgba(16,185,129,0.12);",
      "  border: 1px solid rgba(16,185,129,0.4); display: flex; flex-direction: column; gap: 9px;",
      "}"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatWorldSuiteCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= 3. وحدة «مختارات الخشوع اليومية» (تلاوتين تلقائياً من تلاوات المشرف) =================
  let currentKhashiaPair = [];

  function pickTwoDistinctKhashia(list, forceRandom = false) {
    if (!Array.isArray(list) || !list.length) return [];
    if (list.length === 1) return [list[0]];

    const today = getTodayKey();
    if (!forceRandom) {
      try {
        const cached = JSON.parse(localStorage.getItem(KHASHIA_PICK_KEY) || "null");
        if (cached && cached.date === today && Array.isArray(cached.ids) && cached.ids.length >= 2) {
          const restored = cached.ids.map((id) => list.find((k) => String(k.id) === String(id))).filter(Boolean);
          if (restored.length >= 2) return restored.slice(0, 2);
        }
      } catch {}
    }

    // اختيار عشوائي ذكي يضمن قارئين مختلفين قدر الإمكان
    const shuffled = [...list];
    const seedBase = forceRandom ? Math.floor(Math.random() * 999999) : (getDayIndex() * 2654435761);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const rand = forceRandom
        ? Math.floor(Math.random() * (i + 1))
        : Math.abs((seedBase + i * 1013904223) % (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[rand];
      shuffled[rand] = tmp;
    }

    const first = shuffled[0];
    const firstRec = String(first.reciter || first.reciterId || "").trim();
    const second = shuffled.find((x, idx) => idx > 0 && String(x.reciter || x.reciterId || "").trim() !== firstRec) || shuffled[1];
    const pair = [first, second].filter(Boolean);

    try {
      localStorage.setItem(KHASHIA_PICK_KEY, JSON.stringify({ date: today, ids: pair.map((x) => x.id) }));
    } catch {}
    return pair;
  }

  function renderDailyKhashiaSpotlight(forceRandom = false) {
    const box = document.getElementById("twsDailyKhashiaWrap");
    const grid = document.getElementById("twsDailyKhashiaGrid");
    if (!box || !grid) return;

    const list = Array.isArray(window.__TILAWAT_KHASHIA_LIST__) ? window.__TILAWAT_KHASHIA_LIST__ : [];
    if (!list.length) {
      box.classList.add("hidden");
      return;
    }

    currentKhashiaPair = pickTwoDistinctKhashia(list, forceRandom);
    if (!currentKhashiaPair.length) {
      box.classList.add("hidden");
      return;
    }

    box.classList.remove("hidden");
    grid.innerHTML = currentKhashiaPair.map((k, idx) =>
      '<article class="tws-kh-card" data-tws-kh-idx="' + idx + '">' +
        '<div class="tws-kh-cover">' +
          (k.coverUrl ? '<img src="' + esc(k.coverUrl) + '" alt="" loading="lazy" />' : SVG.wave) +
        '</div>' +
        '<div class="tws-kh-info">' +
          '<span class="tws-kh-badge">تلاوة خاشعة مختارة اليوم</span>' +
          '<strong class="tws-kh-title">' + esc(k.title || "تلاوة خاشعة") + '</strong>' +
          '<span class="tws-kh-sub">' + esc(k.reciter || k.subtitle || "منصة تلاوات") + (k.duration ? (" • " + esc(k.duration)) : "") + '</span>' +
        '</div>' +
        '<button type="button" class="tws-kh-play" aria-label="تشغيل التلاوة" data-tws-kh-play="' + idx + '">' + SVG.play + '</button>' +
      '</article>'
    ).join("");

    grid.querySelectorAll("[data-tws-kh-idx]").forEach((card) => {
      card.onclick = () => {
        const item = currentKhashiaPair[Number(card.dataset.twsKhIdx)];
        if (item && typeof window.__TILAWAT_PLAY_KHASHIA_ITEM__ === "function") {
          window.__TILAWAT_PLAY_KHASHIA_ITEM__(item);
        } else {
          notify("جاري تشغيل التلاوة...");
        }
      };
    });
  }

  // ================= 4. محرك المراجعة المتباعدة الذكية للحفاظ (Smart Spaced Repetition) =================
  const SRS_INTERVALS = [1, 3, 7, 14, 30, 60, 90];

  function loadSrsDeck() {
    try {
      const arr = JSON.parse(localStorage.getItem(SRS_STORAGE_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }
  function saveSrsDeck(deck) {
    try { localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(deck)); } catch {}
  }
  function getSrsStreak() {
    try {
      const st = JSON.parse(localStorage.getItem(SRS_STREAK_KEY) || "null");
      if (!st) return { count: 0, lastDate: "" };
      return st;
    } catch { return { count: 0, lastDate: "" }; }
  }
  function bumpSrsStreak() {
    const today = getTodayKey();
    const st = getSrsStreak();
    if (st.lastDate === today) return st.count;
    const yesterday = new Date(Date.now() - DAY_MS);
    const yKey = yesterday.getFullYear() + "-" + String(yesterday.getMonth() + 1).padStart(2, "0") + "-" + String(yesterday.getDate()).padStart(2, "0");
    const nextCount = st.lastDate === yKey ? (st.count + 1) : 1;
    try { localStorage.setItem(SRS_STREAK_KEY, JSON.stringify({ count: nextCount, lastDate: today })); } catch {}
    return nextCount;
  }

  // مزامنة تلقائية مع أخطاء وجلسات التسميع الصوتي في المصحف!
  function syncVoiceHifzMistakesIntoSrs() {
    const deck = loadSrsDeck();
    let changed = false;
    const todayMs = getTodayStartMs();

    // 1) سحب الصفحات التي حدثت فيها أخطاء في المصحف (tilawat_hifz_mistakes_v1)
    try {
      const mistakes = JSON.parse(localStorage.getItem("tilawat_hifz_mistakes_v1") || "[]");
      if (Array.isArray(mistakes)) {
        const pageMap = new Map();
        for (const m of mistakes) {
          const p = Number(m.page || 0);
          if (p >= 1 && p <= 604) {
            pageMap.set(p, (pageMap.get(p) || 0) + 1);
          }
        }
        for (const [p, cnt] of pageMap.entries()) {
          const id = "page_" + p;
          const existing = deck.find((x) => x.id === id);
          if (!existing) {
            deck.unshift({
              id,
              page: p,
              label: "صفحة " + p + " • سورة " + findSurahForPage(p),
              step: 0,
              intervalDays: 1,
              nextDueMs: todayMs,
              mistakesCount: cnt,
              reviews: 0,
              source: "voice_mistake"
            });
            changed = true;
          } else if (cnt > (existing.mistakesCount || 0)) {
            existing.mistakesCount = cnt;
            existing.step = 0;
            existing.intervalDays = 1;
            existing.nextDueMs = todayMs;
            changed = true;
          }
        }
      }
    } catch {}

    // 2) سحب جلسات التسميع الصوتي الحديثة (tilawat_vh_sessions_history_v1)
    try {
      const sessions = JSON.parse(localStorage.getItem("tilawat_vh_sessions_history_v1") || "[]");
      if (Array.isArray(sessions)) {
        for (const s of sessions.slice(0, 12)) {
          const p = Number(s.page || 0);
          if (p < 1 || p > 604) continue;
          const id = "page_" + p;
          if (!deck.some((x) => x.id === id)) {
            const hasErr = Number(s.mistakes || 0) > 0 || Number(s.pct || 100) < 90;
            const iv = hasErr ? 1 : 3;
            deck.push({
              id,
              page: p,
              label: "صفحة " + p + " • سورة " + findSurahForPage(p),
              step: hasErr ? 0 : 1,
              intervalDays: iv,
              nextDueMs: hasErr ? todayMs : (todayMs + iv * DAY_MS),
              mistakesCount: Number(s.mistakes || 0),
              reviews: 1,
              source: "voice_session"
            });
            changed = true;
          }
        }
      }
    } catch {}

    if (changed) saveSrsDeck(deck);
    return deck;
  }

  function addSrsItemsRange(fromPage, toPage, customPrefix = "") {
    const a = Math.max(1, Math.min(604, Number(fromPage) || 1));
    const b = Math.max(a, Math.min(604, Number(toPage) || a));
    const deck = loadSrsDeck();
    const todayMs = getTodayStartMs();
    let added = 0;

    for (let p = a; p <= b && added < 30; p++) {
      const id = "page_" + p;
      if (!deck.some((x) => x.id === id)) {
        deck.push({
          id,
          page: p,
          label: (customPrefix ? (customPrefix + " • ") : "") + "صفحة " + p + " (" + findSurahForPage(p) + ")",
          step: 0,
          intervalDays: 1,
          nextDueMs: todayMs,
          mistakesCount: 0,
          reviews: 0,
          source: "manual"
        });
        added++;
      }
    }
    saveSrsDeck(deck);
    renderSrsHomeCard();
    renderSrsModalList();
    notify(added > 0 ? ("تمت إضافة " + added + " صفحة إلى جدول المراجعة المتباعدة ✓") : "هذه الصفحات مضافة بالفعل في جدولك.");
  }

  function rateSrsItem(id, quality) {
    const deck = loadSrsDeck();
    const item = deck.find((x) => x.id === id);
    if (!item) return;

    const todayMs = getTodayStartMs();
    item.reviews = (item.reviews || 0) + 1;
    item.lastReviewedAt = Date.now();

    if (quality === "hard") {
      // تعثّر -> يُعاد غداً لتثبيته بقوة!
      item.step = 0;
      item.intervalDays = 1;
      item.nextDueMs = todayMs + 1 * DAY_MS;
      notify("تمت جدولة «" + item.label + "» لمراجعة الغد للتثبيت");
    } else if (quality === "good") {
      // جيد -> ينتقل للمرحلة التالية (1 -> 3 -> 7 -> 14 -> 30 -> 60)
      item.step = Math.min(SRS_INTERVALS.length - 1, (item.step || 0) + 1);
      item.intervalDays = SRS_INTERVALS[item.step];
      item.nextDueMs = todayMs + item.intervalDays * DAY_MS;
      notify("أحسنت! المراجعة القادمة بعد " + item.intervalDays + " أيام ✓");
    } else {
      // متقن تماماً -> يقفز مرحلتين (تباعد ذكي أسرع)
      item.step = Math.min(SRS_INTERVALS.length - 1, Math.max(1, (item.step || 0) + 2));
      item.intervalDays = SRS_INTERVALS[item.step];
      item.nextDueMs = todayMs + item.intervalDays * DAY_MS;
      notify("ما شاء الله إتقان! المراجعة القادمة بعد " + item.intervalDays + " يوماً ✓");
    }

    bumpSrsStreak();
    saveSrsDeck(deck);
    renderSrsHomeCard();
    renderSrsModalList();
  }

  function formatDueLabel(item) {
    const diffDays = Math.ceil((item.nextDueMs - getTodayStartMs()) / DAY_MS);
    if (diffDays <= 0) return item.mistakesCount > 0 ? ("مطلوب اليوم • " + item.mistakesCount + " خطأ للتثبيت") : "مستحق للمراجعة اليوم";
    if (diffDays === 1) return "المراجعة القادمة: غداً";
    return "متقن • القادم بعد " + diffDays + " يوم";
  }

  function renderSrsHomeCard() {
    const listEl = document.getElementById("twsSrsHomeList");
    if (!listEl) return;
    const deck = syncVoiceHifzMistakesIntoSrs();
    const todayMs = getTodayStartMs();
    const due = deck.filter((x) => x.nextDueMs <= todayMs).sort((a, b) => (b.mistakesCount || 0) - (a.mistakesCount || 0));
    const mastered = deck.filter((x) => (x.intervalDays || 0) >= 14);
    const streak = getSrsStreak();

    const dueEl = document.getElementById("twsSrsDueNum");
    const totEl = document.getElementById("twsSrsTotNum");
    const mstEl = document.getElementById("twsSrsMasteredNum");
    if (dueEl) dueEl.textContent = String(due.length);
    if (totEl) totEl.textContent = String(deck.length);
    if (mstEl) mstEl.textContent = String(mastered.length);

    if (!deck.length) {
      listEl.innerHTML =
        '<div class="tws-srs-row">' +
          '<div class="tws-srs-meta"><strong>ابدأ جدول تثبيت حفظك الذكي</strong><span>أضف سورة أو جزءاً (أو سمّع بالمايك في المصحف) وسنرتّب لك وردك تلقائياً: 1 ← 3 ← 7 ← 14 ← 30 يوماً.</span></div>' +
          '<button type="button" class="tws-mini-btn" id="twsQuickAddAmmaBtn">' + SVG.plus + '<span>إضافة جزء عمّ</span></button>' +
        '</div>';
      document.getElementById("twsQuickAddAmmaBtn")?.addEventListener("click", () => addSrsItemsRange(582, 604, "جزء عمّ"));
      return;
    }

    if (!due.length) {
      listEl.innerHTML =
        '<div class="tws-srs-row mastered">' +
          '<div class="tws-srs-meta"><strong>أتممت ورد التثبيت اليوم بالكامل ✓</strong><span>سلسلة التزامك: ' + Math.max(1, streak.count) + ' يوم • إجمالي الصفحات المحفوظة في النظام: ' + deck.length + ' صفحة.</span></div>' +
        '</div>';
      return;
    }

    listEl.innerHTML = due.slice(0, 3).map((item) =>
      '<div class="tws-srs-row ' + (item.mistakesCount > 0 ? "urgent" : "") + '">' +
        '<div class="tws-srs-meta">' +
          '<strong>' + esc(item.label) + '</strong>' +
          '<span>' + esc(formatDueLabel(item)) + '</span>' +
        '</div>' +
        '<div class="tws-rate-btns">' +
          '<a class="tws-mini-btn" href="mushaf.html?page=' + item.page + '" style="text-decoration:none;">المصحف</a>' +
          '<button type="button" class="tws-rate-btn hard" data-srs-rate="hard" data-srs-id="' + esc(item.id) + '">تعثرت</button>' +
          '<button type="button" class="tws-rate-btn good" data-srs-rate="good" data-srs-id="' + esc(item.id) + '">جيد</button>' +
          '<button type="button" class="tws-rate-btn easy" data-srs-rate="easy" data-srs-id="' + esc(item.id) + '">متقن</button>' +
        '</div>' +
      '</div>'
    ).join("");

    listEl.querySelectorAll("[data-srs-rate]").forEach((btn) => {
      btn.onclick = () => rateSrsItem(btn.dataset.srsId, btn.dataset.srsRate);
    });
  }

  function renderSrsModalList() {
    const box = document.getElementById("twsSrsModalList");
    if (!box) return;
    const deck = loadSrsDeck();
    const todayMs = getTodayStartMs();
    if (!deck.length) {
      box.innerHTML = '<div class="tws-srs-row"><div class="tws-srs-meta"><strong>لا توجد صفحات مضافة بعد</strong><span>اختر سورة أو نطاق صفحات بالأعلى لتفعيل المراجعة المتباعدة.</span></div></div>';
      return;
    }
    const sorted = [...deck].sort((a, b) => a.nextDueMs - b.nextDueMs);
    box.innerHTML = sorted.map((item) => {
      const isDue = item.nextDueMs <= todayMs;
      return '<div class="tws-srs-row ' + (isDue ? "urgent" : "mastered") + '">' +
        '<div class="tws-srs-meta">' +
          '<strong>' + esc(item.label) + '</strong>' +
          '<span>' + esc(formatDueLabel(item)) + ' • الفاصل الحالي: ' + (item.intervalDays || 1) + ' يوم</span>' +
        '</div>' +
        '<div class="tws-rate-btns">' +
          '<a class="tws-mini-btn" href="mushaf.html?page=' + item.page + '" style="text-decoration:none;">فتح</a>' +
          '<button type="button" class="tws-rate-btn hard" data-msrs-rate="hard" data-msrs-id="' + esc(item.id) + '">غداً</button>' +
          '<button type="button" class="tws-rate-btn good" data-msrs-rate="good" data-msrs-id="' + esc(item.id) + '">جيد</button>' +
          '<button type="button" class="tws-rate-btn easy" data-msrs-rate="easy" data-msrs-id="' + esc(item.id) + '">متقن</button>' +
          '<button type="button" class="tws-mini-btn" data-msrs-del="' + esc(item.id) + '" style="color:#fca5a5;">' + SVG.trash + '</button>' +
        '</div>' +
      '</div>';
    }).join("");

    box.querySelectorAll("[data-msrs-rate]").forEach((btn) => {
      btn.onclick = () => rateSrsItem(btn.dataset.msrsId, btn.dataset.msrsRate);
    });
    box.querySelectorAll("[data-msrs-del]").forEach((btn) => {
      btn.onclick = () => {
        const next = loadSrsDeck().filter((x) => x.id !== btn.dataset.msrsDel);
        saveSrsDeck(next);
        renderSrsHomeCard();
        renderSrsModalList();
        notify("تمت إزالة الصفحة من الجدول");
      };
    });
  }

  // ================= 5. وحدة «نبض الأمة العالمي» + «ختمة الصدقة الجارية عن متوفى» =================
  let ummahGlobalCount = 0;
  let ummahPendingDelta = 0;
  let ummahFlushTimer = null;
  let ummahLocalMine = 0;
  let ummahUnsub = null;

  function getTodayGoal() {
    return UMMAH_GOALS[getDayIndex() % UMMAH_GOALS.length];
  }

  function loadLocalPulseState() {
    const today = getTodayKey();
    try {
      const saved = JSON.parse(localStorage.getItem(PULSE_LOCAL_KEY) || "null");
      if (saved && saved.date === today) {
        ummahLocalMine = Number(saved.mine || 0);
        ummahGlobalCount = Math.max(ummahGlobalCount, Number(saved.lastGlobal || 0));
      } else {
        ummahLocalMine = 0;
      }
    } catch {}
  }

  function saveLocalPulseState() {
    try {
      localStorage.setItem(PULSE_LOCAL_KEY, JSON.stringify({
        date: getTodayKey(),
        mine: ummahLocalMine,
        lastGlobal: ummahGlobalCount
      }));
    } catch {}
  }

  function renderUmmahPulseUI() {
    const goal = getTodayGoal();
    const total = Math.max(ummahGlobalCount, ummahLocalMine);
    const pct = Math.min(100, (total / goal.target) * 100);
    const bigEl = document.getElementById("twsPulseGlobalNum");
    const fillEl = document.getElementById("twsPulseFill");
    const mineEl = document.getElementById("twsPulseMineTxt");
    const pctEl = document.getElementById("twsPulsePctTxt");

    if (bigEl) bigEl.textContent = total.toLocaleString("ar-EG");
    if (fillEl) fillEl.style.width = pct.toFixed(2) + "%";
    if (mineEl) mineEl.textContent = "مساهمتك الخفية اليوم: " + ummahLocalMine.toLocaleString("ar-EG");
    if (pctEl) pctEl.textContent = pct.toFixed(1) + "% من الهدف";
  }

  function bindUmmahPulseRealtime() {
    const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
    if (!bridge || typeof bridge.subscribeUmmahPulse !== "function") return;
    if (ummahUnsub) { try { ummahUnsub(); } catch {} }
    ummahUnsub = bridge.subscribeUmmahPulse(getTodayKey(), (data) => {
      if (data && typeof data.count === "number") {
        ummahGlobalCount = Math.max(data.count + ummahPendingDelta, ummahLocalMine);
        saveLocalPulseState();
        renderUmmahPulseUI();
      }
    });
  }

  function handleUmmahTap() {
    ummahLocalMine++;
    ummahGlobalCount++;
    ummahPendingDelta++;
    saveLocalPulseState();
    renderUmmahPulseUI();
    try { if (navigator.vibrate) navigator.vibrate(14); } catch {}

    clearTimeout(ummahFlushTimer);
    ummahFlushTimer = setTimeout(async () => {
      const toSend = ummahPendingDelta;
      if (toSend <= 0) return;
      ummahPendingDelta = 0;
      const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
      if (bridge && typeof bridge.incrementUmmahPulse === "function") {
        try {
          const g = getTodayGoal();
          await bridge.incrementUmmahPulse(getTodayKey(), toSend, { title: g.title, target: g.target });
        } catch {
          ummahPendingDelta += toSend;
        }
      }
    }, 1600);
  }

  // تصدير بطاقة دعوة ختمة الصدقة الجارية عن متوفى كصورة PNG فاخرة
  function exportMemorialKhatmahCard(deceasedName, duaText, shareLink) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, "#0b281f");
      grad.addColorStop(0.55, "#061812");
      grad.addColorStop(1, "#030c09");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      ctx.strokeStyle = "rgba(224,190,116,0.62)";
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 42, 996, 1266);
      ctx.strokeStyle = "rgba(224,190,116,0.22)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(58, 58, 964, 1234);

      ctx.direction = "rtl";
      ctx.textAlign = "center";

      ctx.fillStyle = "#e0be74";
      ctx.font = "800 36px Cairo, sans-serif";
      ctx.fillText("ختمة قرآن صدقةً جارية", 540, 175);

      ctx.fillStyle = "rgba(247,243,232,0.78)";
      ctx.font = "600 30px Cairo, sans-serif";
      ctx.fillText("عن روح الفقيد / الفقيدة الغالية", 540, 265);

      ctx.fillStyle = "rgba(224,190,116,0.14)";
      ctx.fillRect(110, 310, 860, 130);
      ctx.fillStyle = "#f7e6b5";
      ctx.font = "800 54px Cairo, sans-serif";
      ctx.fillText(deceasedName, 540, 395);

      // الدعاء
      const wrap = (txt, maxW, maxLines) => {
        const words = String(txt || "").trim().split(/\s+/);
        const lines = [];
        let cur = "";
        for (const w of words) {
          const test = cur ? (cur + " " + w) : w;
          if (ctx.measureText(test).width > maxW && cur) {
            lines.push(cur);
            cur = w;
            if (lines.length >= maxLines) break;
          } else cur = test;
        }
        if (cur && lines.length < maxLines) lines.push(cur);
        return lines;
      };

      ctx.fillStyle = "#f5f1e6";
      ctx.font = "700 38px Amiri, Cairo, serif";
      let y = 560;
      for (const ln of wrap(duaText, 840, 6)) {
        ctx.fillText(ln, 540, y);
        y += 66;
      }

      ctx.fillStyle = "#34d399";
      ctx.font = "800 32px Cairo, sans-serif";
      ctx.fillText("شاركنا الأجر واحجز جزءك من الرابط المرفق", 540, 1085);

      ctx.fillStyle = "rgba(224,190,116,0.78)";
      ctx.font = "600 24px Cairo, sans-serif";
      ctx.fillText("منصة تلاوات للقرآن الكريم والعبادات", 540, 1235);

      const a = document.createElement("a");
      a.download = "khatmah-" + deceasedName.replace(/\s+/g, "-") + ".png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      notify("تم حفظ بطاقة الصدقة الجارية كصورة ✓");
    } catch {
      notify("تعذر إنشاء الصورة.");
    }
  }

  // ================= 6. حقن الواجهات داخل الصفحة الرئيسية (#tab-home) =================
  function mountWorldSuite() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome) return;
    injectStyles();
    loadLocalPulseState();

    // أ) حقن «مختارات الخشوع اليومية» في أعلى الصفحة الرئيسية مباشرةً (بعد .home-hero أو فوقه)
    const homeHero = tabHome.querySelector(".home-hero");
    if (homeHero && !document.getElementById("twsDailyKhashiaWrap")) {
      const khSection = document.createElement("div");
      khSection.id = "twsDailyKhashiaWrap";
      khSection.className = "tws-khashia-wrap hidden";
      khSection.innerHTML =
        '<div class="tws-sec-head">' +
          '<div class="tws-sec-title">' +
            '<span class="tws-ico-orb">' + SVG.wave + '</span>' +
            '<div><h3>مختارات الخشوع اليومية</h3><small>تلاوتان مختارتان من التلاوات الخاشعة تتجددان تلقائياً كل يوم</small></div>' +
          '</div>' +
          '<button type="button" class="tws-mini-btn" id="twsShuffleKhashiaBtn">' + SVG.shuffle + '<span>تبديل التلاوتين</span></button>' +
        '</div>' +
        '<div class="tws-khashia-grid" id="twsDailyKhashiaGrid"></div>';
      homeHero.insertAdjacentElement("beforebegin", khSection);
      document.getElementById("twsShuffleKhashiaBtn")?.addEventListener("click", () => {
        renderDailyKhashiaSpotlight(true);
        notify("تم اختيار تلاوتين خاشعتين جديدتين ✓");
      });
    }

    // ب) حقن جناح «المراجعة المتباعدة الذكية للحفاظ» + «نبض الأمة والصدقة الجارية»
    const anchorAfter = document.getElementById("homeDailyAyahCard") || document.getElementById("homeQuickHub") || homeHero;
    if (anchorAfter && !document.getElementById("twsWorldGrid")) {
      const goal = getTodayGoal();
      const gridWrap = document.createElement("div");
      gridWrap.id = "twsWorldGrid";
      gridWrap.className = "tws-world-grid";
      gridWrap.innerHTML = [
        // 1) بطاقة المراجعة المتباعدة الذكية للحفاظ
        '<div class="tws-card">',
        '  <div class="tws-sec-head">',
        '    <div class="tws-sec-title">',
        '      <span class="tws-ico-orb">' + SVG.brain + '</span>',
        '      <div><h3>المراجعة المتباعدة الذكية للحفاظ</h3><small>جدول تثبيت تلقائي: 1 ← 3 ← 7 ← 14 ← 30 يوماً</small></div>',
        '    </div>',
        '    <button type="button" class="tws-mini-btn" id="twsOpenSrsModalBtn">' + SVG.plus + '<span>إدارة الورد</span></button>',
        '  </div>',
        '  <div class="tws-srs-kpis">',
        '    <div class="tws-srs-kpi"><strong id="twsSrsDueNum">0</strong><span>مطلوب اليوم</span></div>',
        '    <div class="tws-srs-kpi"><strong id="twsSrsTotNum">0</strong><span>إجمالي جدولك</span></div>',
        '    <div class="tws-srs-kpi"><strong id="twsSrsMasteredNum">0</strong><span>متقن تماماً</span></div>',
        '  </div>',
        '  <div class="tws-srs-preview-list" id="twsSrsHomeList"></div>',
        '</div>',

        // 2) بطاقة نبض الأمة والصدقة الجارية
        '<div class="tws-card">',
        '  <div class="tws-sec-head">',
        '    <div class="tws-sec-title">',
        '      <span class="tws-ico-orb">' + SVG.globe + '</span>',
        '      <div><h3>نبض الأمة اليومي</h3><small>هدف ذِكر عالمي مشترك بين المسلمين بلا أسماء ولا رياء</small></div>',
        '    </div>',
        '    <span class="badge-soft">' + esc(goal.title) + '</span>',
        '  </div>',
        '  <div class="tws-pulse-stage">',
        '    <div class="tws-pulse-dhikr">' + esc(goal.dhikr) + '</div>',
        '    <div class="tws-pulse-virtue">' + esc(goal.virtue) + '</div>',
        '    <div class="tws-pulse-counter-row">',
        '      <span class="tws-pulse-big" id="twsPulseGlobalNum">0</span>',
        '      <span class="tws-pulse-target">/ ' + goal.target.toLocaleString("ar-EG") + '</span>',
        '    </div>',
        '    <div class="tws-prog-track"><div class="tws-prog-fill" id="twsPulseFill"></div></div>',
        '    <button type="button" class="tws-pulse-tap-btn" id="twsPulseTapBtn">' + SVG.sparkles + '<span>أضف ذِكرك لعداد الأمة (+1)</span></button>',
        '    <div class="tws-pulse-foot">',
        '      <span id="twsPulseMineTxt">مساهمتك الخفية اليوم: 0</span>',
        '      <span id="twsPulsePctTxt">0% من الهدف</span>',
        '    </div>',
        '  </div>',
        '  <div class="tws-memorial-strip">',
        '    <div><strong>ختمة صدقة جارية عن متوفى</strong><span>أنشئ رابط ختمة عائلي باسم المرحوم مع بطاقة دعوة</span></div>',
        '    <button type="button" class="tws-mini-btn" id="twsOpenMemorialBtn">' + SVG.heart + '<span>إنشاء ختمة</span></button>',
        '  </div>',
        '</div>'
      ].join("\n");
      anchorAfter.insertAdjacentElement("afterend", gridWrap);
    }

    // ج) نافذة إدارة المراجعة المتباعدة الكاملة
    if (!document.getElementById("twsSrsModalBg")) {
      const surahOpts = SURAH_LIST.map((s) => '<option value="' + s[0] + '">' + s[0] + '. سورة ' + s[1] + ' (ص ' + s[2] + ')</option>').join("");
      document.body.insertAdjacentHTML("beforeend", [
        '<div class="tws-modal-bg hidden" id="twsSrsModalBg">',
        '  <div class="tws-modal" role="dialog" aria-label="نظام المراجعة المتباعدة للحفاظ">',
        '    <div class="tws-modal-hd">',
        '      <h3>جدول المراجعة المتباعدة الذكية للحفاظ</h3>',
        '      <button type="button" class="tws-mini-btn" id="twsCloseSrsModal">' + SVG.close + '</button>',
        '    </div>',
        '    <div class="tws-preset-chips">',
        '      <button type="button" class="tws-mini-btn" data-srs-preset="582,604,جزء عمّ">+ جزء عمّ (23 ص)</button>',
        '      <button type="button" class="tws-mini-btn" data-srs-preset="562,581,جزء تبارك">+ جزء تبارك (20 ص)</button>',
        '      <button type="button" class="tws-mini-btn" data-srs-preset="293,304,سورة الكهف">+ سورة الكهف</button>',
        '      <button type="button" class="tws-mini-btn" data-srs-preset="440,445,سورة يس">+ سورة يس</button>',
        '    </div>',
        '    <div class="tws-form-grid">',
        '      <div class="tws-form-row">',
        '        <select id="twsSrsSurahSel" class="tws-inp">' + surahOpts + '</select>',
        '        <button type="button" class="btn-primary" id="twsAddSurahSrsBtn" style="padding:8px 14px;">إضافة السورة</button>',
        '      </div>',
        '      <div class="tws-form-row">',
        '        <input type="number" id="twsSrsFromPage" class="tws-inp" min="1" max="604" placeholder="من صفحة (مثال: 2)" />',
        '        <input type="number" id="twsSrsToPage" class="tws-inp" min="1" max="604" placeholder="إلى صفحة (مثال: 10)" />',
        '        <button type="button" class="tws-mini-btn" id="twsAddRangeSrsBtn" style="height:auto;">إضافة النطاق</button>',
        '      </div>',
        '    </div>',
        '    <div class="tws-srs-preview-list" id="twsSrsModalList"></div>',
        '  </div>',
        '</div>'
      ].join("\n"));

      document.getElementById("twsCloseSrsModal").onclick = () => document.getElementById("twsSrsModalBg").classList.add("hidden");
      document.getElementById("twsSrsModalBg").addEventListener("click", (e) => { if (e.target.id === "twsSrsModalBg") e.currentTarget.classList.add("hidden"); });

      document.querySelectorAll("[data-srs-preset]").forEach((btn) => {
        btn.onclick = () => {
          const [a, b, lbl] = btn.dataset.srsPreset.split(",");
          addSrsItemsRange(Number(a), Number(b), lbl);
        };
      });
      document.getElementById("twsAddSurahSrsBtn").onclick = () => {
        const sNum = Number(document.getElementById("twsSrsSurahSel").value || 1);
        const idx = SURAH_LIST.findIndex((x) => x[0] === sNum);
        if (idx < 0) return;
        const startP = SURAH_LIST[idx][2];
        const endP = idx + 1 < SURAH_LIST.length ? Math.max(startP, SURAH_LIST[idx + 1][2] - 1) : 604;
        addSrsItemsRange(startP, Math.min(endP, startP + 29), "سورة " + SURAH_LIST[idx][1]);
      };
      document.getElementById("twsAddRangeSrsBtn").onclick = () => {
        const a = Number(document.getElementById("twsSrsFromPage").value || 0);
        const b = Number(document.getElementById("twsSrsToPage").value || a);
        if (a < 1 || a > 604) return notify("أدخل رقم صفحة صحيح بين 1 و 604");
        addSrsItemsRange(a, b);
      };
    }

    // د) نافذة إنشاء ختمة الصدقة الجارية عن متوفى
    if (!document.getElementById("twsMemorialModalBg")) {
      document.body.insertAdjacentHTML("beforeend", [
        '<div class="tws-modal-bg hidden" id="twsMemorialModalBg">',
        '  <div class="tws-modal" role="dialog" aria-label="ختمة صدقة جارية عن متوفى">',
        '    <div class="tws-modal-hd">',
        '      <h3>ختمة قرآن صدقةً جارية عن متوفى</h3>',
        '      <button type="button" class="tws-mini-btn" id="twsCloseMemorialModal">' + SVG.close + '</button>',
        '    </div>',
        '    <p class="muted" style="font-size:0.82rem;">أنشئ ختمة جماعية فورية باسم المرحوم أو المرحومة، شارك الرابط أو بطاقة الدعوة مع العائلة ليحجز كل فرد جزءه ويتم التحديث لحظياً للجميع.</p>',
        '    <form id="twsMemorialForm" class="tws-form-grid">',
        '      <input type="text" id="twsDeceasedNameInp" class="tws-inp" placeholder="اسم المرحوم / المرحومة (مثال: الحاج محمد رحمه الله)" required maxlength="70" />',
        '      <input type="text" id="twsCreatorNameInp" class="tws-inp" placeholder="اسمك (اختياري — مثال: العائلة)" maxlength="40" />',
        '      <textarea id="twsMemorialDuaInp" class="tws-inp" rows="3" placeholder="الدعاء المرفق في صفحة الختمة...">' + esc(MEMORIAL_DUAS[0]) + '</textarea>',
        '      <div class="tws-preset-chips">',
        '        <button type="button" class="tws-mini-btn" data-mem-dua="0">دعاء للمتوفى</button>',
        '        <button type="button" class="tws-mini-btn" data-mem-dua="1">دعاء للمتوفاة</button>',
        '        <button type="button" class="tws-mini-btn" data-mem-dua="2">لجميع موتى المسلمين</button>',
        '      </div>',
        '      <button type="submit" class="btn-primary" id="twsCreateMemorialSubmitBtn" style="padding:11px;">إنشاء رابط الختمة الآن</button>',
        '    </form>',
        '    <div id="twsMemorialResultBox" class="tws-mem-result hidden"></div>',
        '  </div>',
        '</div>'
      ].join("\n"));

      document.getElementById("twsCloseMemorialModal").onclick = () => document.getElementById("twsMemorialModalBg").classList.add("hidden");
      document.getElementById("twsMemorialModalBg").addEventListener("click", (e) => { if (e.target.id === "twsMemorialModalBg") e.currentTarget.classList.add("hidden"); });

      document.querySelectorAll("[data-mem-dua]").forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.memDua);
          if (MEMORIAL_DUAS[idx]) document.getElementById("twsMemorialDuaInp").value = MEMORIAL_DUAS[idx];
        };
      });

      document.getElementById("twsMemorialForm").onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById("twsDeceasedNameInp").value.trim();
        const creator = document.getElementById("twsCreatorNameInp").value.trim() || "صدقة جارية";
        const dua = document.getElementById("twsMemorialDuaInp").value.trim() || MEMORIAL_DUAS[0];
        if (!name) return;

        const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
        if (!bridge || typeof bridge.createGroupKhatmah !== "function") {
          return notify("تعذر الاتصال بالسحابة الآن — تأكد من الإنترنت.");
        }

        const subBtn = document.getElementById("twsCreateMemorialSubmitBtn");
        subBtn.disabled = true;
        subBtn.textContent = "جاري إنشاء الختمة...";
        try {
          const fullTitle = "ختمة صدقة جارية عن روح: " + name;
          const id = await bridge.createGroupKhatmah({ title: fullTitle, niyyah: dua, creatorName: creator });
          const shareUrl = location.origin + location.pathname + "?gkhatmah=" + encodeURIComponent(id);
          const waText = "🕊️ *" + fullTitle + "*\n\n" + dua + "\n\nشاركنا الأجر واحجز جزءك الآن عبر منصة تلاوات:\n" + shareUrl;

          const resBox = document.getElementById("twsMemorialResultBox");
          resBox.innerHTML =
            '<strong style="color:#34d399;">تم إنشاء الختمة بنجاح ✓</strong>' +
            '<input type="text" class="tws-inp" value="' + esc(shareUrl) + '" readonly dir="ltr" />' +
            '<div class="tws-form-row">' +
              '<button type="button" class="btn-primary" id="twsMemOpenRoomBtn" style="flex:1;">فتح غرفة الختمة الآن</button>' +
              '<a class="tws-mini-btn" href="https://wa.me/?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener" style="text-decoration:none;height:auto;padding:8px 12px;">' + SVG.share + '<span>واتساب</span></a>' +
              '<button type="button" class="tws-mini-btn" id="twsMemCardPngBtn" style="height:auto;padding:8px 12px;">' + SVG.image + '<span>بطاقة صورة</span></button>' +
              '<button type="button" class="tws-mini-btn" id="twsMemCopyLinkBtn" style="height:auto;padding:8px 12px;">نسخ الرابط</button>' +
            '</div>';
          resBox.classList.remove("hidden");

          document.getElementById("twsMemCopyLinkBtn").onclick = async () => {
            try { await navigator.clipboard.writeText(shareUrl); notify("تم نسخ رابط الختمة ✓"); } catch {}
          };
          document.getElementById("twsMemCardPngBtn").onclick = () => exportMemorialKhatmahCard(name, dua, shareUrl);
          document.getElementById("twsMemOpenRoomBtn").onclick = () => {
            document.getElementById("twsMemorialModalBg").classList.add("hidden");
            if (typeof switchTab === "function") switchTab("library");
            if (typeof bridge.openGroupKhatmahRoom === "function") {
              setTimeout(() => {
                document.querySelector('[data-lsub="group_khatmah"]')?.click();
                bridge.openGroupKhatmahRoom(id);
              }, 120);
            }
          };
          notify("تم إنشاء ختمة الصدقة الجارية بنجاح ✓");
        } catch {
          notify("تعذر إنشاء الختمة — تأكد من الاتصال بالإنترنت.");
        } finally {
          subBtn.disabled = false;
          subBtn.textContent = "إنشاء رابط الختمة الآن";
        }
      };
    }

    // ربط أزرار الفتح والتسبيح
    document.getElementById("twsOpenSrsModalBtn")?.addEventListener("click", () => {
      renderSrsModalList();
      document.getElementById("twsSrsModalBg")?.classList.remove("hidden");
    });
    document.getElementById("twsOpenMemorialBtn")?.addEventListener("click", () => {
      document.getElementById("twsMemorialResultBox")?.classList.add("hidden");
      document.getElementById("twsMemorialModalBg")?.classList.remove("hidden");
    });
    document.getElementById("twsPulseTapBtn")?.addEventListener("click", handleUmmahTap);

    // تشغيل العرض الأولي والاستماع لتجهيز قائمة الخاشعة وجسر فايربيز
    renderSrsHomeCard();
    renderUmmahPulseUI();
    renderDailyKhashiaSpotlight(false);
    bindUmmahPulseRealtime();

    window.addEventListener("tilawat-khashia-ready", () => {
      renderDailyKhashiaSpotlight(false);
      bindUmmahPulseRealtime();
    });
    setTimeout(() => {
      renderDailyKhashiaSpotlight(false);
      bindUmmahPulseRealtime();
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountWorldSuite, 180));
  } else {
    setTimeout(mountWorldSuite, 180);
  }
})();
