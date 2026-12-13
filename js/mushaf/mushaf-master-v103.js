// js/mushaf/mushaf-master-v103.js — v160:
// 1) بطاقة السورة الموسّعة والموثّقة للـ 114 سورة (تقرأ السورة الحالية تلقائياً بدقة + تنقل بين السور + نسخ + انتقال لأول السورة)
// 2) علامات الوقف والابتداء التفاعلية (8 علامات موثّقة بلمسة واحدة + دليل شامل)
// 3) شريط أدوات المصحف النظيف (أيقونة + اسم عربي واضح + التفاف تلقائي مريح على صفّين للموبايل)
// 4) تطوير نافذة «أدوات التلاوة والحفظ» (مؤقت النوم الصوتي + متابع الورد اليومي + حجم الخط السريع + ألوان الورق السريعة + إبقاء الشاشة مضيئة + التمرير التلقائي + دليل علامات الوقف)
// * تم إزالة: خريطة مواضع الضعف، دفتر خواطري، وضع قيام الليل، وخريطة الصفحة الذهنية نهائياً.
(function () {
  "use strict";
  if (window.__TILAWAT_MUSHAF_MASTER_V160__) return;
  window.__TILAWAT_MUSHAF_MASTER_V160__ = true;
  window.__TILAWAT_MUSHAF_MASTER_V103__ = true;

  const WIRD_STORAGE_KEY = "tilawat_mushaf_daily_wird_v1";

  const SVG = {
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };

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

  // ==================== 1. اكتشاف السورة الحالية المفتوحة بدقة 100% ====================
  function detectCurrentSurahNum() {
    // 1) من الجسر المباشر في mushaf.html إن وُجد
    if (typeof window.__TILAWAT_CURRENT_SURAH_NUM__ === "number" && window.__TILAWAT_CURRENT_SURAH_NUM__ >= 1 && window.__TILAWAT_CURRENT_SURAH_NUM__ <= 114) {
      return window.__TILAWAT_CURRENT_SURAH_NUM__;
    }
    // 2) من عنوان السورة الظاهر أعلى الشاشة (#surahScreenTitle) بمقارنته مع قاعدة الـ 114 سورة
    const db = window.__TILAWAT_SURAH_CARDS_114__ || {};
    const titleEl = document.getElementById("surahScreenTitle");
    if (titleEl) {
      const cleanTitle = String(titleEl.textContent || "").replace(/^سورة\s+/i, "").trim();
      if (cleanTitle) {
        for (let n = 1; n <= 114; n++) {
          const c = db[String(n)];
          if (c && c.name === cleanTitle) return n;
        }
      }
    }
    // 3) من أول كلمة آية في الصفحة الحالية المحفوظة في localStorage
    const curPg = Math.max(1, Math.min(604, Number(localStorage.getItem("tilawat_mushaf_page")) || 1));
    const pageEl = document.getElementById("mpage_" + curPg);
    if (pageEl) {
      const banner = pageEl.querySelector("[data-surah-banner-id]");
      if (banner && Number(banner.dataset.surahBannerId)) return Number(banner.dataset.surahBannerId);
      const word = pageEl.querySelector(".qcf-word[data-vkey]");
      if (word && word.dataset.vkey) {
        const s = Number(String(word.dataset.vkey).split(":")[0]);
        if (s >= 1 && s <= 114) return s;
      }
    }
    // 4) من رقم الصفحة ضد صفحات بداية السور في قاعدة البيانات
    let best = 1;
    for (let n = 1; n <= 114; n++) {
      const c = db[String(n)];
      if (c && curPg >= (c.p || 1)) best = n;
    }
    return best;
  }

  // ==================== 2. قاموس علامات الوقف والابتداء الموثّق (8 علامات) ====================
  const WAQF_CATALOG = [
    { id: "lazim", symbol: "مـ", chars: ["\u06D8", "م", "مـ"], name: "الوقف اللازم", badge: "يلزم الوقف هنا", badgeTone: "danger", meaning: "يفيد وجوب الوقف عند هذه الكلمة لأن وصلها بما بعدها يوهم معنى غير مراد أو فاسداً في المعنى.", tip: "قف هنا وتنفّس ثم ابدأ مما بعدها ليستقيم المعنى القرآني بوضوح تام." },
    { id: "mamnoo", symbol: "لا", chars: ["\u06D9", "لا", "ـلا"], name: "الوقف الممنوع", badge: "لا تقف هنا", badgeTone: "warn", meaning: "ينهى عن الوقف في هذا الموضع لأن الكلام لم يتمّ وما بعده متعلق به لفظاً ومعنى تعلقاً شديداً.", tip: "واصل القراءة دون وقف؛ وإن انقطع نفسك اضطراراً فارجع كلمة أو كلمتين قبلها لتصل المعنى." },
    { id: "jaiz", symbol: "ج", chars: ["\u06DA", "ج"], name: "الوقف الجائز (مستوي الطرفين)", badge: "الوقف والوصل سواء", badgeTone: "ok", meaning: "يدل على جواز الوقف وجواز الوصل بدرجة متساوية دون ترجيح أحدهما على الآخر.", tip: "لك مطلق الخيار بين الوقف وأخذ النفس أو إكمال القراءة بسلاسة." },
    { id: "wasl_awla", symbol: "صلى", chars: ["\u06D6", "صل", "صلى", "صلے"], name: "الوقف الجائز والوصل أولى", badge: "الوصل أولى", badgeTone: "ok", meaning: "يجوز الوقف هنا، ولكن وصل الكلمة بما بعدها أولى وأفضل لشدة ارتباط المعنى بين الجملتين.", tip: "إن كان نفسك يكفي فواصل القراءة، وإن وقفت فلا حرج عليك." },
    { id: "waqf_awla", symbol: "قلى", chars: ["\u06D7", "قل", "قلى", "قلے", "قف", "ط"], name: "الوقف الجائز والوقف أولى", badge: "الوقف أولى", badgeTone: "gold", meaning: "يجوز الوصل هنا، لكن الوقف أولى وأجمل لأن الجملة المعنوية تمّت وما بعدها بداية معنى جديد.", tip: "يُستحب الوقف هنا لتدبّر المعنى وإظهار تمام الجملة ثم البدء بما بعدها." },
    { id: "muanaqah", symbol: "ۛ ۛ", chars: ["\u06DB", "ۛ"], name: "تعانق الوقف", badge: "قف على أحدهما فقط", badgeTone: "gold", meaning: "علامتان متقاربتان تدلان على أنه إذا وقفت على الموضع الأول فلا يجوز الوقف على الثاني، وإذا وصلت الأول جاز الوقف على الثاني.", tip: "اختر أحد الموضعين فقط للوقف (مثل: ﴿لا ريبۛ فيهۛ هدى للمتقين﴾) ولا تقف على كليهما." },
    { id: "sakt", symbol: "س", chars: ["\u06DC", "س", "سكتة"], name: "السكتة اللطيفة", badge: "سكتة بلا تنفس", badgeTone: "gold", meaning: "قطع الصوت زمناً يسيراً جداً (نحو حركتين) بنية استئناف القراءة دون أخذ نفس، حفاظاً على المعنى والرواية.", tip: "توقف بصوتك لحظة خفيفة دون أن تتنفس ثم أكمل الكلمة التالية مباشرة." },
    { id: "sajdah", symbol: "۩", chars: ["\u06E9", "۩"], name: "موضع سجدة التلاوة", badge: "يُسنّ السجود لله", badgeTone: "ok", meaning: "موضع من مواضع السجدات في القرآن الكريم، يُسنّ للقارئ والمستمع السجود لله تعظيماً وخشوعاً.", tip: "الدعاء المأثور: «سَجَدَ وَجْهِيَ لِلَّذِي خَلَقَهُ، وَشَقَّ سَمْعَهُ وَبَصَرَهُ بِحَوْلِهِ وَقُوَّتِهِ»." }
  ];

  function detectWaqfEntry(wordEl) {
    if (!wordEl) return null;
    const raw = String(wordEl.dataset.wtext || "").trim();
    const isPauseCls = wordEl.classList.contains("is-pause-mark");
    if (!raw && !isPauseCls) return null;
    for (let i = 0; i < WAQF_CATALOG.length; i++) {
      const entry = WAQF_CATALOG[i];
      if (entry.chars.some((ch) => raw === ch || raw.includes(ch))) return entry;
    }
    if (isPauseCls) return WAQF_CATALOG[2];
    return null;
  }

  // ==================== 3. مؤقت النوم الصوتي + إبقاء الشاشة مضيئة + متابع الورد اليومي ====================
  let sleepTimerId = null;
  let sleepEndTs = 0;
  let sleepTickId = null;
  let wakeLockObj = null;
  let wakeLockEnabled = false;

  function loadWirdState() {
    const today = getTodayKey();
    try {
      const raw = JSON.parse(localStorage.getItem(WIRD_STORAGE_KEY) || "null");
      if (raw && raw.date === today) {
        return { date: today, goal: Number(raw.goal) || 10, pages: Array.isArray(raw.pages) ? raw.pages : [] };
      }
      const prevGoal = raw && Number(raw.goal) ? Number(raw.goal) : 10;
      return { date: today, goal: prevGoal, pages: [] };
    } catch {
      return { date: today, goal: 10, pages: [] };
    }
  }
  function saveWirdState(st) {
    try { localStorage.setItem(WIRD_STORAGE_KEY, JSON.stringify(st)); } catch {}
  }
  function recordPageInDailyWird(pageNum) {
    const p = Number(pageNum);
    if (!p || p < 1 || p > 604) return;
    const st = loadWirdState();
    if (!st.pages.includes(p)) {
      st.pages.push(p);
      saveWirdState(st);
      if (st.pages.length === st.goal) {
        notify("🎉 ما شاء الله! أتممت وردك اليومي (" + st.goal + " صفحات) — تقبّل الله منك ✓");
      }
    }
    refreshDrawerUpgradesUI();
  }

  function clearSleepTimer(silent = false) {
    if (sleepTimerId) { clearTimeout(sleepTimerId); sleepTimerId = null; }
    if (sleepTickId) { clearInterval(sleepTickId); sleepTickId = null; }
    sleepEndTs = 0;
    refreshDrawerUpgradesUI();
    if (!silent) notify("تم إلغاء مؤقت إيقاف التلاوة");
  }

  function startSleepTimer(minutes) {
    clearSleepTimer(true);
    const mins = Number(minutes) || 0;
    if (mins <= 0) return;
    sleepEndTs = Date.now() + mins * 60 * 1000;
    sleepTimerId = setTimeout(() => {
      document.querySelectorAll("audio").forEach((a) => { try { a.pause(); } catch {} });
      if (typeof window.stopAudio === "function") { try { window.stopAudio(); } catch {} }
      clearSleepTimer(true);
      notify("🌙 انتهى المؤقت وتم إيقاف التلاوة تلقائياً — تصبح على خير");
    }, mins * 60 * 1000);
    sleepTickId = setInterval(refreshDrawerUpgradesUI, 10000);
    refreshDrawerUpgradesUI();
    notify("⏰ تم ضبط مؤقت التلاوة على " + mins + " دقيقة ✓");
  }

  async function toggleKeepAwake() {
    if (wakeLockEnabled) {
      wakeLockEnabled = false;
      try { if (wakeLockObj) await wakeLockObj.release(); } catch {}
      wakeLockObj = null;
      refreshDrawerUpgradesUI();
      notify("تم إيقاف وضع إبقاء الشاشة مضيئة");
      return;
    }
    try {
      if ("wakeLock" in navigator) {
        wakeLockObj = await navigator.wakeLock.request("screen");
        wakeLockObj.addEventListener("release", () => { wakeLockObj = null; });
        wakeLockEnabled = true;
        refreshDrawerUpgradesUI();
        notify("☀️ الشاشة ستبقى مضيئة طوال فترة قراءتك للمصحف ✓");
      } else {
        notify("متصفحك لا يدعم ميزة منع انطفاء الشاشة تلقائياً.");
      }
    } catch {
      notify("تعذر تفعيل منع انطفاء الشاشة في هذه اللحظة.");
    }
  }

  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "visible" && wakeLockEnabled && "wakeLock" in navigator && !wakeLockObj) {
      try { wakeLockObj = await navigator.wakeLock.request("screen"); } catch {}
    }
  });

  // ==================== 4. حقن التنسيقات الأنيقة لشريط الأدوات وبطاقة السورة والدرج ====================
  function injectStyles() {
    const old = document.getElementById("tilawatMushafMasterV160Css");
    if (old) old.remove();
    const css = [
      "/* === شريط أدوات المصحف الجديد: أيقونة + اسم عربي واضح + التفاف أنيق على صفّين للموبايل === */",
      ".header-tools-strip {",
      "  width: 100% !important;",
      "  display: flex !important;",
      "  flex-wrap: wrap !important;",
      "  align-items: center !important;",
      "  justify-content: center !important;",
      "  gap: 6px !important;",
      "  padding: 5px 6px 3px !important;",
      "  overflow: visible !important;",
      "}",
      ".header-tools-strip .header-chip-btn {",
      "  width: auto !important;",
      "  max-width: none !important;",
      "  min-width: 0 !important;",
      "  height: 32px !important;",
      "  padding: 0 11px !important;",
      "  border-radius: 10px !important;",
      "  gap: 5px !important;",
      "  font-size: 11.5px !important;",
      "  font-weight: 700 !important;",
      "  white-space: nowrap !important;",
      "  border: 1px solid rgba(255,255,255,0.13);",
      "  background: rgba(255,255,255,0.055);",
      "  color: rgba(244,239,227,0.84);",
      "  box-shadow: 0 2px 6px rgba(0,0,0,0.14);",
      "}",
      ".header-tools-strip .header-chip-btn > span:not(.pro-menu-dot) {",
      "  display: inline-block !important;",
      "  line-height: 1 !important;",
      "}",
      ".header-tools-strip .header-chip-btn svg {",
      "  width: 14px !important;",
      "  height: 14px !important;",
      "  color: rgba(224,190,116,0.72);",
      "  flex-shrink: 0 !important;",
      "}",
      "/* حالات التفعيل الحقيقية فقط (مضيء = شغّال، هادئ = مطفأ) */",
      ".header-tools-strip .header-chip-btn.gharib-on { background: linear-gradient(135deg, #d97706, #92400e) !important; border-color: #fbbf24 !important; color: #fff !important; box-shadow: 0 0 12px rgba(245,158,11,0.5) !important; }",
      ".header-tools-strip .header-chip-btn.gharib-on svg { color: #fff !important; }",
      ".header-tools-strip .header-chip-btn.asbab-on { background: linear-gradient(135deg, #059669, #065f46) !important; border-color: #34d399 !important; color: #fff !important; box-shadow: 0 0 12px rgba(16,185,129,0.5) !important; }",
      ".header-tools-strip .header-chip-btn.asbab-on svg { color: #fff !important; }",
      ".header-tools-strip .header-chip-btn.wbw-on { background: linear-gradient(135deg, #10b981, #047857) !important; border-color: #34d399 !important; color: #fff !important; box-shadow: 0 0 12px rgba(16,185,129,0.5) !important; }",
      ".header-tools-strip .header-chip-btn.wbw-on svg { color: #fff !important; }",
      ".header-tools-strip .header-chip-btn.hifz-on { background: linear-gradient(135deg, #eccd82, #c19442) !important; border-color: #fde68a !important; color: #081913 !important; box-shadow: 0 0 12px rgba(224,190,116,0.5) !important; }",
      ".header-tools-strip .header-chip-btn.hifz-on svg { color: #081913 !important; }",
      ".header-tools-strip .header-chip-btn.tj-on { background: linear-gradient(135deg, #e11d48, #9f1239) !important; border-color: #fb7185 !important; color: #fff !important; box-shadow: 0 0 12px rgba(225,29,72,0.5) !important; }",
      ".header-tools-strip .header-chip-btn.tj-on svg { color: #fff !important; }",
      ".header-tools-strip .header-chip-btn.rw-on { background: linear-gradient(135deg, #0284c7, #075985) !important; border-color: #38bdf8 !important; color: #fff !important; box-shadow: 0 0 12px rgba(56,189,248,0.5) !important; }",
      ".header-tools-strip .header-chip-btn.rw-on svg { color: #fff !important; }",
      ".header-tools-strip .header-chip-btn.night-on { background: linear-gradient(135deg, #334155, #1e293b) !important; border-color: #f5d782 !important; color: #f5d782 !important; box-shadow: 0 0 10px rgba(245,215,130,0.35) !important; }",
      ".header-tools-strip .header-chip-btn.night-on svg { color: #f5d782 !important; }",
      ".header-tools-strip .header-chip-btn.pro-menu-chip { border-color: rgba(224,190,116,0.36); color: #f4efe3; }",
      ".header-tools-strip .header-chip-btn.pro-menu-chip.has-active-tool { background: linear-gradient(135deg, rgba(224,190,116,0.28), rgba(16,185,129,0.24)) !important; border-color: #eccd82 !important; color: #fde68a !important; }",
      "@media (max-width: 480px) {",
      "  .header-tools-strip { gap: 5px !important; padding: 4px 4px 2px !important; }",
      "  .header-tools-strip .header-chip-btn { height: 30px !important; padding: 0 8px !important; font-size: 11px !important; gap: 4px !important; border-radius: 9px !important; }",
      "  .header-tools-strip .header-chip-btn svg { width: 13px !important; height: 13px !important; }",
      "}",
      "/* إخفاء أي آثار قديمة للمزايا المحذوفة */",
      "#hmToolbarBtn, #notesToolbarBtn, #qiyamToolbarBtn, #pmmToolbarBtn, .pmm-strip, #qiyamBar, #actMushafNoteBtn, .mn-note-badge { display: none !important; }",

      "/* === أيقونة بطاقة السورة عند مطلع كل سورة === */",
      ".sc-banner-btn {",
      "  position: absolute; left: 10px; top: 50%; transform: translateY(-50%); z-index: 4;",
      "  display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px;",
      "  border: 1px solid color-mix(in srgb, var(--mushaf-border) 78%, transparent);",
      "  background: color-mix(in srgb, var(--mushaf-bg) 90%, transparent);",
      "  color: var(--mushaf-accent); font-family: 'IBM Plex Sans Arabic', sans-serif;",
      "  font-size: 10.5px; font-weight: 800; cursor: pointer; backdrop-filter: blur(4px);",
      "  transition: transform 0.14s ease, background 0.14s ease;",
      "}",
      ".sc-banner-btn:hover { background: color-mix(in srgb, var(--mushaf-border) 24%, var(--mushaf-bg)); transform: translateY(-50%) scale(1.04); }",
      ".sc-banner-btn svg { width: 12px; height: 12px; }",

      "/* === نافذة بطاقة السورة الموسّعة وبطاقة الوقف === */",
      ".m160-bg { position: fixed; inset: 0; z-index: 2600; background: rgba(2,10,7,0.74); backdrop-filter: blur(8px); display: flex; align-items: flex-end; justify-content: center; padding: 12px; }",
      ".m160-bg.hidden { display: none !important; }",
      "@media (min-width: 720px) { .m160-bg { align-items: center; } }",
      ".m160-sheet { width: min(590px, 100%); max-height: 88vh; overflow-y: auto; border-radius: 24px; background: linear-gradient(165deg, #0c261d 0%, #071913 100%); border: 1.5px solid rgba(224,190,116,0.5); box-shadow: 0 26px 70px rgba(0,0,0,0.65); padding: 18px 16px 20px; color: #f6f2e6; direction: rtl; display: flex; flex-direction: column; gap: 11px; }",
      ".m160-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 10px; border-bottom: 1px solid rgba(224,190,116,0.22); }",
      ".m160-hd h3 { margin: 0; font-family: 'Amiri', serif; font-size: 21px; color: #f5d88f; display: flex; align-items: center; gap: 8px; }",
      ".m160-hd h3 svg { width: 20px; height: 20px; color: #f5d88f; flex-shrink: 0; }",
      ".m160-close { width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(224,190,116,0.34); background: rgba(255,255,255,0.06); color: #f5d88f; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; }",
      ".m160-close svg { width: 16px; height: 16px; }",
      ".m160-nav-row { display: flex; align-items: center; gap: 6px; }",
      ".m160-sel { flex: 1; padding: 7px 10px; border-radius: 11px; border: 1px solid rgba(224,190,116,0.34); background: rgba(0,0,0,0.28); color: #f6f2e6; font-family: inherit; font-size: 12.5px; font-weight: 700; outline: none; }",
      ".m160-pills { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".m160-pill { padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 800; background: rgba(224,190,116,0.16); border: 1px solid rgba(224,190,116,0.36); color: #f5d88f; }",
      ".m160-pill.green { background: rgba(16,185,129,0.18); border-color: rgba(16,185,129,0.42); color: #6ee7b7; }",
      ".m160-pill.blue { background: rgba(56,189,248,0.16); border-color: rgba(56,189,248,0.42); color: #7dd3fc; }",
      ".m160-pill.amber { background: rgba(245,158,11,0.18); border-color: rgba(245,158,11,0.45); color: #fcd34d; }",
      ".m160-card { padding: 12px 13px; border-radius: 15px; background: rgba(255,255,255,0.045); border: 1px solid rgba(224,190,116,0.2); display: flex; flex-direction: column; gap: 5px; }",
      ".m160-lbl { font-size: 11.5px; font-weight: 800; color: #f5d88f; display: flex; align-items: center; gap: 5px; }",
      ".m160-txt { margin: 0; font-size: 13.5px; line-height: 1.85; color: #f6f2e6; }",
      ".m160-btn { padding: 8px 13px; border-radius: 11px; border: 1px solid rgba(224,190,116,0.34); background: rgba(255,255,255,0.06); color: #f6f2e6; font-family: inherit; font-size: 12px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }",
      ".m160-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".m160-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".m160-btn svg { width: 14px; height: 14px; }",

      "/* === تحسينات نافذة أدوات التلاوة والحفظ (المزيد) === */",
      ".m160-drawer-sec-title { font-size: 11.5px; font-weight: 900; color: #f5d88f; letter-spacing: 0.2px; padding: 8px 4px 2px; border-top: 1px dashed rgba(224,190,116,0.24); margin-top: 4px; display: flex; align-items: center; justify-content: space-between; }",
      ".m160-drawer-box { padding: 12px 13px; border-radius: 15px; background: rgba(255,255,255,0.045); border: 1px solid rgba(224,190,116,0.22); display: flex; flex-direction: column; gap: 9px; }",
      ".m160-mini-grid { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".m160-mini-chip { flex: 1; min-width: 58px; padding: 7px 6px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.05); color: #f6f2e6; font-family: inherit; font-size: 11.5px; font-weight: 800; cursor: pointer; text-align: center; }",
      ".m160-mini-chip.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".m160-wird-bar { width: 100%; height: 8px; border-radius: 999px; background: rgba(255,255,255,0.1); overflow: hidden; }",
      ".m160-wird-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #eccd82); transition: width 0.3s ease; }",
      ".waqf-sym-big { width: 52px; height: 52px; border-radius: 15px; flex-shrink: 0; background: linear-gradient(135deg, rgba(224,190,116,0.22), rgba(16,185,129,0.16)); border: 1.5px solid rgba(224,190,116,0.55); display: grid; place-items: center; font-family: 'Amiri', serif; font-size: 27px; font-weight: 700; color: #f5d88f; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatMushafMasterV160Css";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ==================== 5. بطاقة السورة الموسّعة للـ 114 سورة ====================
  function ensureModals() {
    if (document.getElementById("m160SurahBg")) return;
    document.body.insertAdjacentHTML("beforeend", [
      '<div class="m160-bg hidden" id="m160SurahBg"><div class="m160-sheet">',
      '  <div class="m160-hd"><h3 id="m160SurahTitle">بطاقة السورة</h3><button type="button" class="m160-close" data-m160-close="m160SurahBg">' + SVG.close + '</button></div>',
      '  <div class="m160-nav-row">',
      '    <button type="button" class="m160-btn" id="m160SurahPrevBtn" style="padding:7px 10px;">→ السابقة</button>',
      '    <select id="m160SurahPickSel" class="m160-sel"></select>',
      '    <button type="button" class="m160-btn" id="m160SurahNextBtn" style="padding:7px 10px;">التالية ←</button>',
      '  </div>',
      '  <div id="m160SurahBody" style="display:flex;flex-direction:column;gap:9px;"></div>',
      '</div></div>',
      '<div class="m160-bg hidden" id="m160WaqfBg"><div class="m160-sheet" id="m160WaqfSheet"></div></div>'
    ].join("\n"));

    document.querySelectorAll("[data-m160-close]").forEach((b) => {
      b.onclick = () => document.getElementById(b.dataset.m160Close)?.classList.add("hidden");
    });
    ["m160SurahBg", "m160WaqfBg"].forEach((id) => {
      const bg = document.getElementById(id);
      bg?.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    });

    const sel = document.getElementById("m160SurahPickSel");
    const db = window.__TILAWAT_SURAH_CARDS_114__ || {};
    if (sel) {
      let opts = "";
      for (let n = 1; n <= 114; n++) {
        const c = db[String(n)];
        opts += '<option value="' + n + '">' + n + '. سورة ' + esc(c ? c.name : n) + '</option>';
      }
      sel.innerHTML = opts;
      sel.onchange = () => openSurahIdentityCard(Number(sel.value));
    }
  }

  let activeCardSurahNum = 1;

  function openSurahIdentityCard(surahNum) {
    ensureModals();
    const sNum = Math.max(1, Math.min(114, Number(surahNum) || detectCurrentSurahNum()));
    activeCardSurahNum = sNum;
    const db = window.__TILAWAT_SURAH_CARDS_114__ || {};
    const card = db[String(sNum)];
    if (!card) return notify("جاري تحميل بطاقة السورة...");

    const sel = document.getElementById("m160SurahPickSel");
    if (sel) sel.value = String(sNum);
    const prevB = document.getElementById("m160SurahPrevBtn");
    const nextB = document.getElementById("m160SurahNextBtn");
    if (prevB) { prevB.disabled = sNum <= 1; prevB.onclick = () => { if (sNum > 1) openSurahIdentityCard(sNum - 1); }; }
    if (nextB) { nextB.disabled = sNum >= 114; nextB.onclick = () => { if (sNum < 114) openSurahIdentityCard(sNum + 1); }; }

    document.getElementById("m160SurahTitle").innerHTML = SVG.info + '<span>بطاقة سورة ' + esc(card.name || sNum) + '</span>';

    const pcLbl = card.pc === 1 ? "صفحة واحدة" : (card.pc === 2 ? "صفحتان" : (card.pc + " صفحات"));

    document.getElementById("m160SurahBody").innerHTML = [
      '<div class="m160-pills">',
      '  <span class="m160-pill">' + esc(card.t) + '</span>',
      '  <span class="m160-pill green">' + card.a + ' آية</span>',
      '  <span class="m160-pill">ترتيب المصحف: ' + sNum + '</span>',
      '  <span class="m160-pill green">ترتيب النزول: ' + card.o + ' / 114</span>',
      '  <span class="m160-pill blue">📖 صفحة ' + card.p + ' (' + pcLbl + ')</span>',
      '  <span class="m160-pill blue">' + esc(card.j) + '</span>',
      (card.saj ? '  <span class="m160-pill amber">۩ ' + esc(card.saj) + '</span>' : ''),
      '</div>',

      (card.alt
        ? '<div class="m160-card" style="border-right:3px solid #c084fc;"><span class="m160-lbl" style="color:#d8b4fe;">🌟 أسماؤها المشهورة</span><p class="m160-txt">' + esc(card.alt) + '</p></div>'
        : ''),

      '<div class="m160-card" style="border-right:3px solid #eccd82;"><span class="m160-lbl">🎯 المحور الرئيسي ومقصد السورة</span><p class="m160-txt">' + esc(card.m) + '</p></div>',
      '<div class="m160-card" style="border-right:3px solid #10b981;"><span class="m160-lbl" style="color:#6ee7b7;">📚 أبرز موضوعات السورة</span><p class="m160-txt">' + esc(card.k) + '</p></div>',
      '<div class="m160-card" style="border-right:3px solid #f59e0b;"><span class="m160-lbl" style="color:#fcd34d;">🏷️ سبب التسمية</span><p class="m160-txt">' + esc(card.s) + '</p></div>',
      '<div class="m160-card" style="border-right:3px solid #34d399;"><span class="m160-lbl" style="color:#6ee7b7;">✨ ما صحّ في فضلها وقيمتها</span><p class="m160-txt">' + esc(card.v) + '</p></div>',
      '<div class="m160-card" style="border-right:3px solid #38bdf8;"><span class="m160-lbl" style="color:#7dd3fc;">🔗 مناسبة ارتباطها بالسورة التي قبلها</span><p class="m160-txt">' + esc(card.c) + '</p></div>',

      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">',
      '  <button type="button" class="m160-btn gold" id="m160GoSurahBtn" style="flex:1;">' + SVG.book + '<span>الانتقال لأول السورة (ص ' + card.p + ')</span></button>',
      '  <button type="button" class="m160-btn" id="m160CopySurahBtn">' + SVG.copy + '<span>نسخ البطاقة</span></button>',
      '</div>'
    ].join("\n");

    document.getElementById("m160GoSurahBtn").onclick = () => {
      document.getElementById("m160SurahBg").classList.add("hidden");
      if (typeof window.goToPage === "function") window.goToPage(card.p);
    };
    document.getElementById("m160CopySurahBtn").onclick = () => {
      const txt = [
        "📖 بطاقة سورة " + card.name + " (" + card.t + " • " + card.a + " آية • ترتيب النزول " + card.o + ")",
        card.alt ? ("🌟 أسماؤها: " + card.alt) : "",
        "🎯 المحور الرئيسي: " + card.m,
        "📚 أبرز الموضوعات: " + card.k,
        "🏷️ سبب التسمية: " + card.s,
        "✨ فضلها: " + card.v,
        "🔗 الارتباط بما قبلها: " + card.c,
        "— منصة تلاوات"
      ].filter(Boolean).join("\n");
      navigator.clipboard?.writeText(txt).then(() => notify("✅ تم نسخ بطاقة سورة " + card.name + " ✓")).catch(() => {});
    };

    document.getElementById("m160SurahBg").classList.remove("hidden");
  }
  window.openTilawatSurahCard = openSurahIdentityCard;

  // ==================== 6. بطاقة ودليل علامات الوقف والابتداء ====================
  function openWaqfCard(entry, showAllGuide = false) {
    ensureModals();
    const bg = document.getElementById("m160WaqfBg");
    const sheet = document.getElementById("m160WaqfSheet");
    if (!bg || !sheet) return;

    if (showAllGuide || !entry) {
      sheet.innerHTML = [
        '<div class="m160-hd"><h3>🔖 دليل علامات الوقف والابتداء في المصحف</h3><button type="button" class="m160-close" id="m160WaqfX">' + SVG.close + '</button></div>',
        WAQF_CATALOG.map((w) =>
          '<div class="m160-card" style="flex-direction:row;align-items:flex-start;gap:11px;">' +
            '<div class="waqf-sym-big">' + esc(w.symbol) + '</div>' +
            '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
                '<strong style="font-size:14px;color:#f5d88f;">' + esc(w.name) + '</strong>' +
                '<span class="m160-pill ' + (w.badgeTone === "ok" ? "green" : (w.badgeTone === "danger" ? "amber" : "")) + '">' + esc(w.badge) + '</span>' +
              '</div>' +
              '<p class="m160-txt" style="font-size:12.5px;">' + esc(w.meaning) + '</p>' +
              '<div style="font-size:11.5px;color:#6ee7b7;">💡 ' + esc(w.tip) + '</div>' +
            '</div>' +
          '</div>'
        ).join("\n")
      ].join("\n");
    } else {
      sheet.innerHTML = [
        '<div class="m160-hd">',
        '  <div style="display:flex;align-items:center;gap:10px;">',
        '    <div class="waqf-sym-big">' + esc(entry.symbol) + '</div>',
        '    <div><h3 style="font-size:19px;">' + esc(entry.name) + '</h3><span class="m160-pill green" style="margin-top:4px;display:inline-block;">' + esc(entry.badge) + '</span></div>',
        '  </div>',
        '  <button type="button" class="m160-close" id="m160WaqfX">' + SVG.close + '</button>',
        '</div>',
        '<div class="m160-card"><span class="m160-lbl">📖 معنى العلامة</span><p class="m160-txt">' + esc(entry.meaning) + '</p></div>',
        '<div class="m160-card" style="border-right:3px solid #34d399;"><span class="m160-lbl" style="color:#6ee7b7;">💡 كيف تقرأ عندها؟</span><p class="m160-txt">' + esc(entry.tip) + '</p></div>',
        '<button type="button" class="m160-btn gold" id="m160WaqfAllBtn">عرض دليل جميع علامات الوقف (8 علامات)</button>'
      ].join("\n");
      document.getElementById("m160WaqfAllBtn").onclick = () => openWaqfCard(null, true);
    }

    document.getElementById("m160WaqfX").onclick = () => bg.classList.add("hidden");
    bg.classList.remove("hidden");
  }
  window.openTilawatWaqfGuide = () => openWaqfCard(null, true);

  // ==================== 7. تزيين بانر السور بزر «بطاقة السورة» + تسميات واضحة للشريط العلوي ====================
  function decoratePage(pageEl) {
    if (!pageEl || !pageEl.classList.contains("mushaf-page")) return;
    pageEl.querySelectorAll(".surah-banner-wrap").forEach((wrap) => {
      if (wrap.querySelector(".sc-banner-btn")) return;
      const ttl = wrap.querySelector("[data-surah-banner-id]");
      const sNum = ttl ? Number(ttl.dataset.surahBannerId) : 0;
      if (!sNum) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sc-banner-btn";
      btn.title = "بطاقة السورة: المحور والموضوعات والفضل والترتيب";
      btn.innerHTML = SVG.info + '<span>بطاقة السورة</span>';
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        e.preventDefault();
        openSurahIdentityCard(sNum);
      });
      wrap.appendChild(btn);
    });
  }

  function ensureClearLabelsOnToolbar() {
    const strip = document.querySelector(".header-tools-strip");
    if (!strip) return;

    // إزالة أي بقايا لأزرار المزايا المحذوفة
    ["hmToolbarBtn", "notesToolbarBtn", "qiyamToolbarBtn", "pmmToolbarBtn"].forEach((id) => {
      document.getElementById(id)?.remove();
    });

    // إضافة زر بطاقة السورة في الشريط العلوي
    if (!document.getElementById("surahCardToolbarBtn")) {
      const b = document.createElement("button");
      b.type = "button";
      b.id = "surahCardToolbarBtn";
      b.className = "header-chip-btn";
      b.title = "بطاقة السورة الحالية (المحور والفضل والموضوعات)";
      b.innerHTML = SVG.info + '<span>بطاقة السورة</span>';
      b.onclick = () => openSurahIdentityCard(detectCurrentSurahNum());
      const moreBtn = document.getElementById("proMoreMenuBtn");
      if (moreBtn && moreBtn.parentElement === strip) strip.insertBefore(b, moreBtn);
      else strip.appendChild(b);
    }

    // ضمان وجود اسم عربي واضح بجانب كل أيقونة في الشريط العلوي
    const LABEL_MAP = {
      vhHeaderFallbackBtn: "المايك",
      gharibModeBtn: "غريب القرآن",
      wbwAudioModeBtn: "تلقين كلمة",
      hifzModeBtn: "إخفاء للحفظ",
      quickNightBtn: (["night", "midnight", "amoled"].includes(localStorage.getItem("tilawat_mushaf_theme") || "") ? "نهاري" : "ليلي"),
      tajweedModeBtn: "تجويد",
      headerQiraatBtn: "القراءات",
      surahCardToolbarBtn: "بطاقة السورة",
      proMoreMenuBtn: "المزيد"
    };

    Object.keys(LABEL_MAP).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      let sp = el.querySelector(":scope > span:not(.pro-menu-dot)");
      if (!sp) {
        sp = document.createElement("span");
        el.appendChild(sp);
      }
      sp.textContent = LABEL_MAP[id];
    });

    // زر «اختبار الحفظ» (رابط a)
    const testLink = strip.querySelector('a[href="hifz-test.html"]');
    if (testLink) {
      let sp = testLink.querySelector(":scope > span");
      if (!sp) { sp = document.createElement("span"); testLink.appendChild(sp); }
      sp.textContent = "اختبار حفظ";
    }
  }

  // ==================== 8. ترقية نافذة «أدوات التلاوة والحفظ» (المزيد) ====================
  function refreshDrawerUpgradesUI() {
    // 1) حالة مؤقت النوم
    const stLbl = document.getElementById("m160SleepStatusLbl");
    if (stLbl) {
      if (sleepEndTs > Date.now()) {
        const rem = Math.max(1, Math.ceil((sleepEndTs - Date.now()) / 60000));
        stLbl.textContent = "متبقي " + rem + " د";
        stLbl.style.color = "#6ee7b7";
      } else {
        stLbl.textContent = "غير مفعّل";
        stLbl.style.color = "var(--ui-muted)";
      }
    }
    document.querySelectorAll("[data-m160-sleep]").forEach((b) => {
      const m = Number(b.dataset.m160Sleep);
      const isOn = m === 0 ? !sleepEndTs : (sleepEndTs > Date.now() && Math.abs((sleepEndTs - Date.now()) / 60000 - m) <= m);
      b.classList.toggle("active", m === 0 && !sleepEndTs);
    });

    // 2) حالة الورد اليومي
    const wst = loadWirdState();
    const wTxt = document.getElementById("m160WirdTxt");
    const wFill = document.getElementById("m160WirdFill");
    if (wTxt) wTxt.textContent = wst.pages.length + " / " + wst.goal + " صفحة اليوم";
    if (wFill) wFill.style.width = Math.min(100, Math.round((wst.pages.length / Math.max(1, wst.goal)) * 100)) + "%";
    document.querySelectorAll("[data-m160-wgoal]").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.m160Wgoal) === wst.goal);
    });

    // 3) حالة حجم الخط والثيم وإبقاء الشاشة مضيئة
    const sc = Number(localStorage.getItem("tilawat_mushaf_scale") || 1);
    const scLbl = document.getElementById("m160ScaleLbl");
    if (scLbl) scLbl.textContent = Math.round(sc * 100) + "%";

    const curTh = localStorage.getItem("tilawat_mushaf_theme") || "cream";
    document.querySelectorAll("[data-m160-qtheme]").forEach((b) => {
      b.classList.toggle("active", b.dataset.m160Qtheme === curTh);
    });

    const awPill = document.getElementById("m160AwakePill");
    const awItem = document.getElementById("m160AwakeItem");
    if (awPill) awPill.textContent = wakeLockEnabled ? "مفعّل ✓" : "تشغيل ◀";
    if (awItem) awItem.classList.toggle("is-on", wakeLockEnabled);
  }

  function enhanceProToolsDrawer() {
    const scroll = document.querySelector("#proToolsDrawerModal .sheet-scroll");
    if (!scroll || document.getElementById("m160DrawerUpgradeBlock")) return;

    const block = document.createElement("div");
    block.id = "m160DrawerUpgradeBlock";
    block.style.cssText = "display:flex;flex-direction:column;gap:9px;";
    block.innerHTML = [
      '<div class="m160-drawer-sec-title"><span>🌿 أدوات القراءة والراحة والمظهر</span><span style="font-size:10.5px;color:#a7c4b8;">مزايا سريعة بدون مغادرة الصفحة</span></div>',

      '<!-- 1. مؤقت إيقاف التلاوة (Sleep Timer) -->',
      '<div class="m160-drawer-box">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;">',
      '    <span style="font-size:13px;font-weight:800;color:#f5d88f;">⏰ مؤقت إيقاف التلاوة تلقائياً</span>',
      '    <span id="m160SleepStatusLbl" style="font-size:11.5px;font-weight:800;color:var(--ui-muted);">غير مفعّل</span>',
      '  </div>',
      '  <div class="m160-mini-grid">',
      '    <button type="button" class="m160-mini-chip" data-m160-sleep="15">15 د</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-sleep="30">30 د</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-sleep="45">45 د</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-sleep="60">60 د</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-sleep="0">إلغاء</button>',
      '  </div>',
      '</div>',

      '<!-- 2. متابع الورد اليومي -->',
      '<div class="m160-drawer-box">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;">',
      '    <span style="font-size:13px;font-weight:800;color:#6ee7b7;">🎯 متابع الورد اليومي</span>',
      '    <span id="m160WirdTxt" style="font-size:12px;font-weight:800;color:#f5d88f;">0 / 10 صفحة اليوم</span>',
      '  </div>',
      '  <div class="m160-wird-bar"><div class="m160-wird-fill" id="m160WirdFill" style="width:0%;"></div></div>',
      '  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">',
      '    <span style="font-size:11px;color:var(--ui-muted);">الهدف:</span>',
      '    <button type="button" class="m160-mini-chip" data-m160-wgoal="5" style="min-width:48px;padding:5px;">5 ص</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-wgoal="10" style="min-width:48px;padding:5px;">10 ص</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-wgoal="20" style="min-width:48px;padding:5px;">جزء</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-wgoal="40" style="min-width:48px;padding:5px;">جزآن</button>',
      '  </div>',
      '</div>',

      '<!-- 3. حجم خط المصحف + ألوان الورق السريعة -->',
      '<div class="m160-drawer-box">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
      '    <span style="font-size:13px;font-weight:800;color:#f5d88f;">🔤 حجم خط المصحف السريع</span>',
      '    <div style="display:flex;align-items:center;gap:6px;">',
      '      <button type="button" class="m160-btn" id="m160FontDownBtn" style="padding:5px 11px;">A−</button>',
      '      <span id="m160ScaleLbl" style="font-size:12px;font-weight:900;min-width:38px;text-align:center;">100%</span>',
      '      <button type="button" class="m160-btn" id="m160FontUpBtn" style="padding:5px 11px;">A+</button>',
      '    </div>',
      '  </div>',
      '  <div class="m160-mini-grid">',
      '    <button type="button" class="m160-mini-chip" data-m160-qtheme="cream">📜 عاجي</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-qtheme="beige">🤎 مخطوطة</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-qtheme="night">🌙 زمردي</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-qtheme="midnight">🌌 كحلي</button>',
      '    <button type="button" class="m160-mini-chip" data-m160-qtheme="amoled">🖤 أسود</button>',
      '  </div>',
      '</div>',

      '<!-- 4. إبقاء الشاشة مضيئة -->',
      '<button type="button" class="pro-drawer-item" id="m160AwakeItem">',
      '  <div class="pro-drawer-icon">☀️</div>',
      '  <div class="pro-drawer-text">',
      '    <span class="pro-drawer-title">إبقاء الشاشة مضيئة أثناء القراءة</span>',
      '    <span class="pro-drawer-sub">يمنع انطفاء شاشة الهاتف تلقائياً طوال تلاوتك للقرآن</span>',
      '  </div>',
      '  <span class="pro-drawer-pill" id="m160AwakePill">تشغيل ◀</span>',
      '</button>',

      '<!-- 5. التمرير التلقائي -->',
      '<button type="button" class="pro-drawer-item" id="m160AutoScrollItem">',
      '  <div class="pro-drawer-icon">📜</div>',
      '  <div class="pro-drawer-text">',
      '    <span class="pro-drawer-title">التمرير التلقائي للصفحات</span>',
      '    <span class="pro-drawer-sub">تشغيل شريط القراءة الانسيابية مع التحكم بالسرعة</span>',
      '  </div>',
      '  <span class="pro-drawer-pill">فتح ◀</span>',
      '</button>',

      '<!-- 6. بطاقة السورة الحالية -->',
      '<button type="button" class="pro-drawer-item" id="m160DrawerSurahCardItem">',
      '  <div class="pro-drawer-icon">ℹ️</div>',
      '  <div class="pro-drawer-text">',
      '    <span class="pro-drawer-title">بطاقة السورة الحالية (114 سورة)</span>',
      '    <span class="pro-drawer-sub">المحور الرئيسي • أبرز الموضوعات • سبب التسمية • الفضل • الارتباط</span>',
      '  </div>',
      '  <span class="pro-drawer-pill">عرض ◀</span>',
      '</button>',

      '<!-- 7. دليل علامات الوقف -->',
      '<button type="button" class="pro-drawer-item" id="m160WaqfGuideItem">',
      '  <div class="pro-drawer-icon">🔖</div>',
      '  <div class="pro-drawer-text">',
      '    <span class="pro-drawer-title">دليل علامات الوقف والابتداء (8 علامات)</span>',
      '    <span class="pro-drawer-sub">شرح مبسّط لعلامات (مـ، لا، ج، صلى، قلى، تعانق الوقف، السكتة، السجدة)</span>',
      '  </div>',
      '  <span class="pro-drawer-pill">دليل ◀</span>',
      '</button>'
    ].join("\n");

    scroll.appendChild(block);

    block.querySelectorAll("[data-m160-sleep]").forEach((b) => {
      b.onclick = () => {
        const m = Number(b.dataset.m160Sleep);
        if (m <= 0) clearSleepTimer(false);
        else startSleepTimer(m);
      };
    });

    block.querySelectorAll("[data-m160-wgoal]").forEach((b) => {
      b.onclick = () => {
        const st = loadWirdState();
        st.goal = Number(b.dataset.m160Wgoal) || 10;
        saveWirdState(st);
        refreshDrawerUpgradesUI();
        notify("🎯 تم ضبط هدفك اليومي على " + st.goal + " صفحات ✓");
      };
    });

    document.getElementById("m160FontDownBtn")?.addEventListener("click", () => {
      const cur = Number(localStorage.getItem("tilawat_mushaf_scale") || 1);
      if (typeof window.applyMushafFontScale === "function") window.applyMushafFontScale(Math.max(0.82, Number((cur - 0.06).toFixed(2))));
      refreshDrawerUpgradesUI();
    });
    document.getElementById("m160FontUpBtn")?.addEventListener("click", () => {
      const cur = Number(localStorage.getItem("tilawat_mushaf_scale") || 1);
      if (typeof window.applyMushafFontScale === "function") window.applyMushafFontScale(Math.min(1.2, Number((cur + 0.06).toFixed(2))));
      refreshDrawerUpgradesUI();
    });

    block.querySelectorAll("[data-m160-qtheme]").forEach((b) => {
      b.onclick = () => {
        if (typeof window.applyMushafThemeById === "function") window.applyMushafThemeById(b.dataset.m160Qtheme);
        ensureClearLabelsOnToolbar();
        refreshDrawerUpgradesUI();
      };
    });

    document.getElementById("m160AwakeItem")?.addEventListener("click", toggleKeepAwake);
    document.getElementById("m160AutoScrollItem")?.addEventListener("click", () => {
      document.getElementById("proToolsDrawerModal")?.classList.add("hidden");
      document.getElementById("toggleAutoScrollBtn")?.click();
    });
    document.getElementById("m160DrawerSurahCardItem")?.addEventListener("click", () => {
      document.getElementById("proToolsDrawerModal")?.classList.add("hidden");
      openSurahIdentityCard(detectCurrentSurahNum());
    });
    document.getElementById("m160WaqfGuideItem")?.addEventListener("click", () => {
      document.getElementById("proToolsDrawerModal")?.classList.add("hidden");
      openWaqfCard(null, true);
    });

    refreshDrawerUpgradesUI();
  }

  // ==================== 9. التركيب والمراقبة ====================
  function mountAll() {
    injectStyles();
    ensureModals();
    ensureClearLabelsOnToolbar();
    enhanceProToolsDrawer();

    // إزالة أي بقايا لأزرار المزايا المحذوفة لو أُضيفت متأخرة
    const strip = document.querySelector(".header-tools-strip");
    if (strip) {
      new MutationObserver(() => {
        setTimeout(ensureClearLabelsOnToolbar, 40);
      }).observe(strip, { childList: true });
    }

    // تسجيل فتح درج الأدوات لتحديث الأرقام والورد والمؤقت
    document.getElementById("proMoreMenuBtn")?.addEventListener("click", () => {
      enhanceProToolsDrawer();
      refreshDrawerUpgradesUI();
    });

    // تزيين صفحات المصحف + التقاط لمس علامات الوقف
    const slider = document.getElementById("mushafSlider");
    if (slider) {
      slider.querySelectorAll(".mushaf-page").forEach(decoratePage);
      new MutationObserver(() => {
        slider.querySelectorAll(".mushaf-page").forEach(decoratePage);
      }).observe(slider, { childList: true, subtree: true });

      let downX = 0, downY = 0, downTime = 0;
      slider.addEventListener("pointerdown", (e) => {
        downX = e.clientX; downY = e.clientY; downTime = Date.now();
        const pauseWord = e.target.closest(".qcf-word.is-pause-mark");
        if (pauseWord) {
          const entry = detectWaqfEntry(pauseWord);
          if (entry) { e.stopPropagation(); openWaqfCard(entry, false); }
        }
      }, true);

      slider.addEventListener("pointerup", (e) => {
        const dt = Date.now() - downTime;
        if (dt > 340 || Math.hypot(e.clientX - downX, e.clientY - downY) > 14) return;
        const wEl = e.target.closest(".qcf-word");
        if (wEl && !wEl.classList.contains("is-pause-mark")) {
          const entry = detectWaqfEntry(wEl);
          if (entry) openWaqfCard(entry, false);
        }
      });
    }

    // تتبع الصفحة الحالية للورد اليومي
    let lastRecordedPg = 0;
    const syncPageTrack = () => {
      const pg = Number(localStorage.getItem("tilawat_mushaf_page")) || 1;
      if (pg !== lastRecordedPg) {
        lastRecordedPg = pg;
        recordPageInDailyWird(pg);
      }
    };
    syncPageTrack();
    setInterval(syncPageTrack, 4000);

    // التأكد بعد تحميل بقية الإضافات أن كل الأزرار مسمّاة ومنظمة
    setTimeout(() => { ensureClearLabelsOnToolbar(); enhanceProToolsDrawer(); }, 500);
    setTimeout(() => { ensureClearLabelsOnToolbar(); enhanceProToolsDrawer(); }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountAll, 140));
  } else {
    setTimeout(mountAll, 140);
  }
})();
