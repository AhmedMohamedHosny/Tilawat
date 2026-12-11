// js/mushaf/mushaf-master-v103.js — حزمة المصحف الاحترافية v103:
// 1) خريطة مواضع الضعف في الحفظ (Personal Hifz Heatmap) + قائمة مراجعة أخطائي
// 2) هامش التدبّر والخواطر الشخصية (My Mushaf Notes) مع المزامنة السحابية وتصدير PDF
// 3) كاشف علامات الوقف والابتداء التفاعلي (مـ • لا • ج • صلى • قلى • ۛ ۛ • س • ۩)
// 4) وضع قيام الليل والتهجّد (OLED أسود خالص + Wake Lock + خط كبير + تقليب بلمسة واسعة)
// 5) بطاقة السورة المركّزة عند مطلع كل سورة من الـ 114 سورة
import {
  subscribeAuth,
  getUserProfileData,
  saveUserProfileData
} from "../core/firebase.js";

(function () {
  "use strict";
  if (window.__TILAWAT_MUSHAF_MASTER_V103__) return;
  window.__TILAWAT_MUSHAF_MASTER_V103__ = true;

  const HM_KEY = "tilawat_hifz_heatmap_v1";
  const HM_ON_KEY = "tilawat_hifz_heatmap_on_v1";
  const NOTES_KEY = "tilawat_mushaf_notes_v1";

  let currentUid = null;
  let heatmapData = {};
  let notesData = {};
  let heatmapActive = localStorage.getItem(HM_ON_KEY) === "1";
  let qiyamActive = false;
  let qiyamWakeLock = null;
  let qiyamPrevScale = 1;
  let qiyamScale = 1.18;
  let qiyamAutoScrollTimer = null;
  let qiyamAutoScrollOn = false;
  let qiyamScrollSpeed = 18;
  let activeNoteVkey = "";
  let notesSearchQuery = "";
  let cloudSaveTimer = null;

  try { heatmapData = JSON.parse(localStorage.getItem(HM_KEY) || "{}"); } catch { heatmapData = {}; }
  try { notesData = JSON.parse(localStorage.getItem(NOTES_KEY) || "{}"); } catch { notesData = {}; }

  // ================= 0. أيقونات SVG وأدوات مساعدة =================
  const SVG = {
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.5 4.2-3 6.2-3 10a5 5 0 0 0 10 0c0-3.2-2-5.5-3.5-7.5-.4 1.8-1.4 2.8-2.5 2.8 0-2-.2-3.8-1-5.3Z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    waqf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="10" y1="9" x2="10" y2="15"/><line x1="14" y1="9" x2="14" y2="15"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>'
  };

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function getSurahObj(sNum) {
    if (typeof window.SURAHS !== "undefined" && Array.isArray(window.SURAHS)) {
      return window.SURAHS.find((s) => s.n === Number(sNum)) || null;
    }
    return null;
  }
  function getSurahName(sNum) {
    const o = getSurahObj(sNum);
    return o ? o.name : ("سورة " + sNum);
  }
  function getCurrentPageNum() {
    return typeof window.currentPage !== "undefined" ? Number(window.currentPage) : Number(localStorage.getItem("tilawat_mushaf_page") || 1);
  }
  function jumpToPageSafe(pageNum, vkey = null) {
    const p = Math.max(1, Math.min(604, Number(pageNum) || 1));
    if (typeof window.goToPage === "function") window.goToPage(p, vkey);
    else if (typeof window.openMushafAtPage === "function") window.openMushafAtPage(p, vkey);
  }

  // ================= 1. المزامنة السحابية للخواطر وخريطة الضعف =================
  function persistLocalAndCloud() {
    try { localStorage.setItem(HM_KEY, JSON.stringify(heatmapData)); } catch {}
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(notesData)); } catch {}
    if (!currentUid) return;
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(() => {
      saveUserProfileData(currentUid, {
        mushafNotes: notesData,
        hifzHeatmap: heatmapData
      }).catch(() => {});
    }, 900);
  }

  function initCloudSync() {
    try {
      subscribeAuth(async (user) => {
        currentUid = user ? user.uid : null;
        if (!currentUid) return;
        try {
          const prof = await getUserProfileData(currentUid);
          let changed = false;
          if (prof && prof.mushafNotes && typeof prof.mushafNotes === "object") {
            Object.entries(prof.mushafNotes).forEach(([k, v]) => {
              if (!notesData[k] || (v.updatedAt || 0) > (notesData[k].updatedAt || 0)) {
                notesData[k] = v;
                changed = true;
              }
            });
          }
          if (prof && prof.hifzHeatmap && typeof prof.hifzHeatmap === "object") {
            Object.entries(prof.hifzHeatmap).forEach(([k, v]) => {
              if (!heatmapData[k] || (v.count || 0) > (heatmapData[k].count || 0)) {
                heatmapData[k] = v;
                changed = true;
              }
            });
          }
          if (changed) {
            try { localStorage.setItem(HM_KEY, JSON.stringify(heatmapData)); } catch {}
            try { localStorage.setItem(NOTES_KEY, JSON.stringify(notesData)); } catch {}
            decorateAllPages();
            syncToolbarBadges();
          }
        } catch {}
      });
    } catch {}
  }

  // ================= 2. قاموس علامات الوقف والابتداء الموثّق =================
  const WAQF_CATALOG = [
    {
      id: "lazim",
      symbol: "مـ",
      chars: ["\u06D8", "م", "مـ"],
      name: "الوقف اللازم",
      badge: "يلزم الوقف هنا",
      badgeTone: "danger",
      meaning: "يفيد وجوب الوقف عند هذه الكلمة لأن وصلها بما بعدها يوهم معنى غير مراد أو فاسداً في المعنى.",
      tip: "قف هنا وتنفّس ثم ابدأ مما بعدها ليستقيم المعنى القرآني بوضوح تام."
    },
    {
      id: "mamnoo",
      symbol: "لا",
      chars: ["\u06D9", "لا", "ـلا"],
      name: "الوقف الممنوع",
      badge: "لا تقف هنا",
      badgeTone: "warn",
      meaning: "ينهى عن الوقف في هذا الموضع لأن الكلام لم يتمّ وما بعده متعلق به لفظاً ومعنى تعلقاً شديداً.",
      tip: "واصل القراءة دون وقف؛ وإن انقطع نفسك اضطراراً فارجع كلمة أو كلمتين قبلها لتصل المعنى."
    },
    {
      id: "jaiz",
      symbol: "ج",
      chars: ["\u06DA", "ج"],
      name: "الوقف الجائز (مستوي الطرفين)",
      badge: "الوقف والوصل سواء",
      badgeTone: "ok",
      meaning: "يدل على جواز الوقف وجواز الوصل بدرجة متساوية دون ترجيح أحدهما على الآخر.",
      tip: "لك مطلق الخيار بين الوقف وأخذ النفس أو إكمال القراءة بسلاسة."
    },
    {
      id: "wasl_awla",
      symbol: "صلى",
      chars: ["\u06D6", "صل", "صلى", "صلے"],
      name: "الوقف الجائز والوصل أولى",
      badge: "الوصل أولى",
      badgeTone: "ok",
      meaning: "يجوز الوقف هنا، ولكن وصل الكلمة بما بعدها أولى وأفضل لشدة ارتباط المعنى بين الجملتين.",
      tip: "إن كان نفسك يكفي فواصل القراءة، وإن وقفت فلا حرج عليك."
    },
    {
      id: "waqf_awla",
      symbol: "قلى",
      chars: ["\u06D7", "قل", "قلى", "قلے", "قف", "ط"],
      name: "الوقف الجائز والوقف أولى",
      badge: "الوقف أولى",
      badgeTone: "gold",
      meaning: "يجوز الوصل هنا، لكن الوقف أولى وأجمل لأن الجملة المعنوية تمّت وما بعدها بداية معنى جديد.",
      tip: "يُستحب الوقف هنا لتدبّر المعنى وإظهار تمام الجملة ثم البدء بما بعدها."
    },
    {
      id: "muanaqah",
      symbol: "ۛ ۛ",
      chars: ["\u06DB", "ۛ"],
      name: "تعانق الوقف",
      badge: "قف على أحدهما فقط",
      badgeTone: "gold",
      meaning: "علامتان متقاربتان تدلان على أنه إذا وقفت على الموضع الأول فلا يجوز الوقف على الثاني، وإذا وصلت الأول جاز الوقف على الثاني.",
      tip: "اختر أحد الموضعين فقط للوقف (مثل: ﴿لا ريبۛ فيهۛ هدى للمتقين﴾) ولا تقف على كليهما."
    },
    {
      id: "sakt",
      symbol: "س",
      chars: ["\u06DC", "س", "سكتة"],
      name: "السكتة اللطيفة",
      badge: "سكتة بلا تنفس",
      badgeTone: "gold",
      meaning: "قطع الصوت زمناً يسيراً جداً (نحو حركتين) بنية استئناف القراءة دون أخذ نفس، حفاظاً على المعنى والرواية.",
      tip: "توقف بصوتك لحظة خفيفة دون أن تتنفس ثم أكمل الكلمة التالية مباشرة."
    },
    {
      id: "sajdah",
      symbol: "۩",
      chars: ["\u06E9", "۩"],
      name: "موضع سجدة التلاوة",
      badge: "يُسنّ السجود لله",
      badgeTone: "ok",
      meaning: "موضع من مواضع السجدات في القرآن الكريم، يُسنّ للقارئ والمستمع السجود لله تعظيماً وخشوعاً.",
      tip: "الدعاء المأثور: «سَجَدَ وَجْهِيَ لِلَّذِي خَلَقَهُ، وَشَقَّ سَمْعَهُ وَبَصَرَهُ بِحَوْلِهِ وَقُوَّتِهِ»."
    }
  ];

  function detectWaqfEntry(wordEl) {
    if (!wordEl) return null;
    const raw = String(wordEl.dataset.wtext || "").trim();
    const isPauseCls = wordEl.classList.contains("is-pause-mark");
    if (!raw && !isPauseCls) return null;
    for (let i = 0; i < WAQF_CATALOG.length; i++) {
      const entry = WAQF_CATALOG[i];
      if (entry.chars.some((ch) => raw === ch || raw.includes(ch))) {
        return entry;
      }
    }
    if (isPauseCls) return WAQF_CATALOG[2]; // وقف جائز احتياطي
    return null;
  }

  // ================= 3. التنسيق العام الفاخر لكل الميزات الـ 5 =================
  function injectStyles() {
    if (document.getElementById("tilawatMasterV103Css")) return;
    const css = [
      "/* === 1) خريطة مواضع الضعف (Hifz Heatmap) === */",
      ".header-chip-btn.hm-on { background: linear-gradient(135deg, #d97706, #9a3412) !important; border-color: #fbbf24 !important; color: #fff !important; }",
      ".header-chip-btn.qiyam-on { background: linear-gradient(135deg, #1e293b, #020617) !important; border-color: #f3d58e !important; color: #f3d58e !important; }",
      ".mushaf-app.hm-active .qcf-word[data-hm='1'] { background: rgba(245, 158, 11, 0.22) !important; border-bottom: 2px dashed rgba(245, 158, 11, 0.72); border-radius: 5px; }",
      ".mushaf-app.hm-active .qcf-word[data-hm='2'] { background: rgba(249, 115, 22, 0.30) !important; border-bottom: 2px solid rgba(249, 115, 22, 0.85); border-radius: 5px; }",
      ".mushaf-app.hm-active .qcf-word[data-hm='3'] { background: rgba(239, 68, 68, 0.34) !important; border-bottom: 2.5px solid #ef4444; border-radius: 5px; box-shadow: 0 0 8px rgba(239,68,68,0.28); }",
      ".hm-float-pill {",
      "  position: fixed; bottom: calc(14px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%); z-index: 125;",
      "  display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 999px;",
      "  background: rgba(20, 12, 6, 0.92); border: 1px solid rgba(251, 191, 36, 0.65); color: #fef3c7;",
      "  font-family: 'Cairo', sans-serif; font-size: 11.5px; font-weight: 800; direction: rtl; white-space: nowrap;",
      "  box-shadow: 0 10px 26px rgba(0,0,0,0.48);",
      "}",
      ".hm-float-pill.hidden { display: none !important; }",
      ".hm-float-pill button { border: none; border-radius: 999px; padding: 4px 10px; font-family: inherit; font-size: 11px; font-weight: 800; cursor: pointer; }",
      "",
      "/* === 2) هامش التدبّر والخواطر (My Mushaf Notes) === */",
      ".qcf-word.mn-has-note { border-bottom: 1.5px dotted rgba(212, 175, 100, 0.72); }",
      ".mn-pen-badge {",
      "  display: inline-flex; align-items: center; justify-content: center; vertical-align: super;",
      "  width: 15px; height: 15px; margin-right: 2px; border-radius: 50%; border: 1px solid rgba(212,175,100,0.7);",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; cursor: pointer;",
      "  font-family: sans-serif; line-height: 1; padding: 0; box-shadow: 0 1px 4px rgba(0,0,0,0.25);",
      "}",
      ".mn-pen-badge svg { width: 9px; height: 9px; }",
      "",
      "/* === 3) كاشف علامات الوقف التفاعلي === */",
      ".qcf-word.is-pause-mark { cursor: pointer !important; }",
      ".waqf-pop-backdrop {",
      "  position: fixed; inset: 0; z-index: 480; background: rgba(2,10,7,0.58);",
      "  backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);",
      "  display: flex; align-items: center; justify-content: center; padding: 14px; direction: rtl;",
      "}",
      ".waqf-pop-backdrop.hidden { display: none !important; }",
      ".waqf-card {",
      "  width: min(440px, 100%); max-height: 84vh; overflow-y: auto; padding: 16px; border-radius: 20px;",
      "  background: linear-gradient(158deg, #0d261e, #06140f); color: #f7f3e8;",
      "  border: 1.5px solid rgba(224, 190, 116, 0.55); box-shadow: 0 22px 54px rgba(0,0,0,0.68);",
      "  font-family: 'Cairo', sans-serif; display: flex; flex-direction: column; gap: 11px;",
      "}",
      ".waqf-sym-orb {",
      "  width: 50px; height: 50px; border-radius: 15px; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  font-family: 'Amiri Quran', 'Amiri', serif; font-size: 26px; font-weight: 700;",
      "  display: grid; place-items: center;",
      "}",
      ".waqf-ruling-pill { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; }",
      ".waqf-ruling-pill.danger { background: rgba(239,68,68,0.2); color: #fca5a5; }",
      ".waqf-ruling-pill.warn { background: rgba(245,158,11,0.2); color: #fde68a; }",
      ".waqf-ruling-pill.ok { background: rgba(16,185,129,0.2); color: #6ee7b7; }",
      ".waqf-ruling-pill.gold { background: rgba(224,190,116,0.2); color: #f4d88c; }",
      "",
      "/* === 4) وضع قيام الليل والتهجّد (Pure OLED Black + Large Stand-up Type) === */",
      "html.qiyam-mode, body.qiyam-mode, #mushafApp.qiyam-mode {",
      "  background: #000000 !important; color: #f3e6c8 !important;",
      "  --mushaf-bg: #000000; --mushaf-bg-edge: #000000; --mushaf-frame-bg: #000000;",
      "  --mushaf-ink: #f4e7c9; --mushaf-accent: #d4b062; --mushaf-border: rgba(212,176,98,0.22);",
      "}",
      "#mushafApp.qiyam-mode .mushaf-top-controls,",
      "#mushafApp.qiyam-mode .mushaf-jump-bar,",
      "#mushafApp.qiyam-mode .pmm-strip,",
      "#mushafApp.qiyam-mode .corner-ornament { display: none !important; }",
      "#mushafApp.qiyam-mode .mushaf-page { padding: 4px 4px 48px !important; background: #000000 !important; }",
      "#mushafApp.qiyam-mode .mushaf-page-frame {",
      "  background: #000000 !important; border-color: rgba(212,176,98,0.16) !important; box-shadow: none !important;",
      "  max-width: 760px !important;",
      "}",
      "#mushafApp.qiyam-mode .qcf-word { color: #f4e7c9 !important; }",
      "#mushafApp.qiyam-mode .page-top-meta { opacity: 0.55; border-bottom-color: rgba(212,176,98,0.14); }",
      ".qiyam-bar {",
      "  position: fixed; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%); z-index: 210;",
      "  display: flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px;",
      "  background: rgba(12, 12, 12, 0.84); border: 1px solid rgba(212, 176, 98, 0.34);",
      "  color: #e6cfa0; font-family: 'Cairo', sans-serif; font-size: 11px; font-weight: 800; direction: rtl;",
      "  opacity: 0.48; transition: opacity 0.25s ease; white-space: nowrap;",
      "}",
      ".qiyam-bar:hover, .qiyam-bar:active { opacity: 0.98; }",
      ".qiyam-bar.hidden { display: none !important; }",
      ".qiyam-bar button {",
      "  border: 1px solid rgba(212,176,98,0.3); background: rgba(255,255,255,0.05); color: #f3e6c8;",
      "  border-radius: 999px; padding: 4px 9px; font-family: inherit; font-size: 11px; font-weight: 800; cursor: pointer;",
      "}",
      ".qiyam-bar button.active { background: #d4b062; color: #000; border-color: transparent; }",
      ".qiyam-bar button.exit { background: rgba(239,68,68,0.2); border-color: rgba(239,68,68,0.45); color: #fca5a5; }",
      ".qiyam-tap-hint {",
      "  position: fixed; top: max(12px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); z-index: 205;",
      "  padding: 5px 14px; border-radius: 999px; background: rgba(20,20,20,0.88); border: 1px solid rgba(212,176,98,0.35);",
      "  color: #e6cfa0; font-family: 'Cairo', sans-serif; font-size: 11px; font-weight: 700; pointer-events: none;",
      "  animation: qiyamHintFade 5s forwards;",
      "}",
      "@keyframes qiyamHintFade { 0%, 72% { opacity: 0.9; } 100% { opacity: 0; visibility: hidden; } }",
      "",
      "/* === 5) أيقونة «بطاقة السورة» عند مطلع كل سورة === */",
      ".sc-banner-btn {",
      "  position: absolute; left: 12px; top: 50%; transform: translateY(-50%); z-index: 4;",
      "  height: 24px; padding: 0 8px; border-radius: 999px;",
      "  border: 1px solid color-mix(in srgb, var(--mushaf-border, #c5a25b) 65%, transparent);",
      "  background: color-mix(in srgb, var(--mushaf-frame-bg, #fff) 86%, var(--mushaf-accent, #c5a25b));",
      "  color: var(--mushaf-accent, #8f6b24); font-family: 'Cairo', sans-serif; font-size: 10px; font-weight: 800;",
      "  display: inline-flex; align-items: center; gap: 3px; cursor: pointer;",
      "}",
      ".sc-banner-btn svg { width: 12px; height: 12px; }",
      ".sc-banner-btn:active { transform: translateY(-50%) scale(0.92); }",
      "",
      "/* === النوافذ الموحدة (بطاقة السورة • مراجعة الأخطاء • دفتر الخواطر) === */",
      ".m103-bg {",
      "  position: fixed; inset: 0; z-index: 470; background: rgba(2,10,8,0.8);",
      "  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);",
      "  display: flex; align-items: flex-end; justify-content: center; padding: 10px; direction: rtl;",
      "}",
      ".m103-bg.hidden { display: none !important; }",
      ".m103-sheet {",
      "  width: min(560px, 100%); max-height: 87vh; overflow-y: auto; padding: 16px; border-radius: 22px;",
      "  background: linear-gradient(160deg, #0d251d, #06140f); color: #f7f3e8;",
      "  border: 1.5px solid rgba(224,190,116,0.48); box-shadow: 0 22px 60px rgba(0,0,0,0.68);",
      "  font-family: 'Cairo', sans-serif; display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".m103-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".m103-hd h3 { margin: 0; font-size: 1.02rem; color: #f3d58e; display: inline-flex; align-items: center; gap: 7px; }",
      ".m103-hd h3 svg { width: 18px; height: 18px; }",
      ".m103-close { width: 32px; height: 32px; border-radius: 50%; border: 1px solid rgba(224,190,116,0.35); background: rgba(255,255,255,0.06); color: #f7f3e8; display: grid; place-items: center; cursor: pointer; }",
      ".m103-close svg { width: 15px; height: 15px; }",
      ".m103-card { padding: 12px 13px; border-radius: 14px; background: rgba(255,255,255,0.045); border: 1px solid rgba(224,190,116,0.22); display: flex; flex-direction: column; gap: 6px; }",
      ".m103-lbl { font-size: 11.5px; font-weight: 800; color: #f3d58e; }",
      ".m103-txt { font-size: 13.5px; line-height: 1.8; color: #f4f1e8; margin: 0; }",
      ".m103-pills { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".m103-pill { padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; background: rgba(224,190,116,0.16); color: #f4d88c; border: 1px solid rgba(224,190,116,0.3); }",
      ".m103-pill.green { background: rgba(16,185,129,0.18); color: #6ee7b7; border-color: rgba(16,185,129,0.35); }",
      ".m103-btn {",
      "  min-height: 36px; padding: 7px 12px; border-radius: 11px; font-family: inherit; font-size: 12px; font-weight: 800;",
      "  cursor: pointer; border: 1px solid rgba(224,190,116,0.35); background: rgba(255,255,255,0.06); color: #f7f3e8;",
      "  display: inline-flex; align-items: center; justify-content: center; gap: 5px;",
      "}",
      ".m103-btn svg { width: 14px; height: 14px; }",
      ".m103-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".m103-btn.green { background: rgba(16,185,129,0.22); border-color: rgba(16,185,129,0.45); color: #6ee7b7; }",
      ".m103-btn.danger { background: rgba(239,68,68,0.16); border-color: rgba(239,68,68,0.42); color: #fca5a5; }",
      ".m103-inp, .m103-ta {",
      "  width: 100%; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(224,190,116,0.3);",
      "  background: rgba(0,0,0,0.3); color: #f7f3e8; font-family: inherit; font-size: 13.5px; outline: none;",
      "}",
      ".m103-ta { min-height: 110px; resize: vertical; line-height: 1.75; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatMasterV103Css";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= 4. الميزة 1: خريطة مواضع الضعف (Hifz Heatmap) =================
  function recordWeakWord(wordEl, reason = "reveal") {
    if (!wordEl || !wordEl.dataset || !wordEl.dataset.wid) return;
    if (wordEl.dataset.wend === "1") return;
    const wid = wordEl.dataset.wid;
    const vkey = wordEl.dataset.vkey || "1:1";
    const parts = vkey.split(":");
    const surah = Number(parts[0] || 1);
    const ayah = Number(parts[1] || 1);
    const page = Number(wordEl.closest(".mushaf-page")?.dataset.page || getCurrentPageNum());
    const wordText = (wordEl.dataset.wtext || "").trim() || "كلمة";
    const prev = heatmapData[wid];
    // منع تكرار التسجيل لنفس الكلمة خلال 4 ثوانٍ متتالية
    if (prev && (Date.now() - (prev.lastAt || 0)) < 4000) return;

    heatmapData[wid] = {
      wid,
      vkey,
      surah,
      surahName: getSurahName(surah),
      ayah,
      page,
      wordText,
      count: (prev ? Number(prev.count || 0) : 0) + 1,
      lastReason: reason,
      lastAt: Date.now()
    };
    persistLocalAndCloud();
    applyHeatmapOnWordEl(wordEl);
    syncToolbarBadges();
  }
  window.__tilawatRecordWeakWord = recordWeakWord;

  function applyHeatmapOnWordEl(el) {
    const wid = el.dataset.wid;
    const rec = wid ? heatmapData[wid] : null;
    if (rec && rec.count > 0) {
      const lvl = rec.count >= 3 ? "3" : (rec.count === 2 ? "2" : "1");
      if (el.dataset.hm !== lvl) el.dataset.hm = lvl;
    } else if (el.dataset.hm) {
      delete el.dataset.hm;
    }
  }

  function setHeatmapActive(on) {
    heatmapActive = Boolean(on);
    try { localStorage.setItem(HM_ON_KEY, heatmapActive ? "1" : "0"); } catch {}
    document.getElementById("mushafApp")?.classList.toggle("hm-active", heatmapActive);
    document.getElementById("hmToolbarBtn")?.classList.toggle("hm-on", heatmapActive);
    ensureHeatmapPill();
    document.getElementById("hmFloatPill")?.classList.toggle("hidden", !heatmapActive);
    decorateAllPages();
    const total = Object.keys(heatmapData).length;
    notify(heatmapActive
      ? (total ? ("🔥 خريطة مواضع الضعف مفعّلة (" + total + " موضع مسجّل)") : "🔥 خريطة الضعف مفعّلة — ستُلوّن الكلمات تلقائياً كلما تعثرت أو كشفت كلمة أثناء الحفظ")
      : "تم إخفاء تلوين مواضع الضعف");
  }

  function ensureHeatmapPill() {
    if (document.getElementById("hmFloatPill")) return;
    document.body.insertAdjacentHTML("beforeend",
      '<div class="hm-float-pill hidden" id="hmFloatPill">' +
        '<span>🔥 مواضع ضعفي</span>' +
        '<button type="button" id="hmOpenReviewFromPill" style="background:#eccd82;color:#061b14;">مراجعة أخطائي</button>' +
        '<button type="button" id="hmHideFromPill" style="background:rgba(239,68,68,0.22);color:#fca5a5;">إخفاء ✕</button>' +
      '</div>'
    );
    document.getElementById("hmOpenReviewFromPill").onclick = () => openHeatmapReviewModal();
    document.getElementById("hmHideFromPill").onclick = () => setHeatmapActive(false);
  }

  function openHeatmapReviewModal() {
    ensureMasterModals();
    const bg = document.getElementById("m103HeatmapBg");
    const items = Object.values(heatmapData).sort((a, b) => (b.count - a.count) || ((b.lastAt || 0) - (a.lastAt || 0)));
    const body = document.getElementById("m103HeatmapBody");

    if (!items.length) {
      body.innerHTML =
        '<div class="m103-card" style="text-align:center;padding:22px 14px;">' +
          '<div style="font-size:15px;font-weight:800;color:#6ee7b7;">سجلك نظيف تماماً — ما شاء الله! ✓</div>' +
          '<p class="m103-txt" style="opacity:0.8;">أثناء التسميع الصوتي أو وضع إخفاء الكلمات، أي كلمة تتعثر فيها أو تضطر لكشفها ستُسجّل هنا تلقائياً بصمت لتثبيتها قبل التسميع على شيخك.</p>' +
        '</div>';
    } else {
      const pagesCount = new Set(items.map((x) => x.page)).size;
      const topSurahMap = {};
      items.forEach((x) => { topSurahMap[x.surahName] = (topSurahMap[x.surahName] || 0) + x.count; });
      const topSurah = Object.entries(topSurahMap).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

      body.innerHTML = [
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;text-align:center;">',
        '  <div class="m103-card" style="padding:8px;"><strong style="color:#fbbf24;font-size:17px;">' + items.length + '</strong><span style="font-size:11px;opacity:0.75;">كلمة تحتاج تثبيت</span></div>',
        '  <div class="m103-card" style="padding:8px;"><strong style="color:#f87171;font-size:17px;">' + pagesCount + '</strong><span style="font-size:11px;opacity:0.75;">صفحة بالمصحف</span></div>',
        '  <div class="m103-card" style="padding:8px;"><strong style="color:#6ee7b7;font-size:14px;">' + esc(topSurah) + '</strong><span style="font-size:11px;opacity:0.75;">أكثر سورة</span></div>',
        '</div>',
        '<div style="display:flex;gap:7px;flex-wrap:wrap;">',
        '  <button type="button" class="m103-btn gold" id="hmToggleInModalBtn" style="flex:1;">' + (heatmapActive ? "إخفاء التلوين من الصفحات" : "تفعيل تلوين مواضع ضعفي على الصفحات") + '</button>',
        '  <button type="button" class="m103-btn danger" id="hmClearAllBtn">' + SVG.trash + '<span>تصفير الكل</span></button>',
        '</div>',
        items.map((it) => {
          const heatColor = it.count >= 3 ? "#f87171" : (it.count === 2 ? "#fb923c" : "#fbbf24");
          return '<div class="m103-card" style="border-right:4px solid ' + heatColor + ';">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<span style="font-family:\'Amiri Quran\',serif;font-size:21px;color:#fff8e6;">' + esc(it.wordText) + '</span>' +
              '<span class="m103-pill" style="background:rgba(239,68,68,0.18);color:' + heatColor + ';border-color:' + heatColor + ';">تعثّرت ' + it.count + '×</span>' +
            '</div>' +
            '<div style="font-size:11.5px;color:#a7c6ba;">سورة ' + esc(it.surahName) + ' • آية ' + it.ayah + ' • صفحة ' + it.page + '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' +
              '<button type="button" class="m103-btn gold" style="flex:1;" data-hm-jump="' + it.page + '" data-hm-vkey="' + esc(it.vkey) + '">فتح ص ' + it.page + '</button>' +
              '<button type="button" class="m103-btn green" data-hm-master="' + esc(it.wid) + '">' + SVG.check + '<span>أتقنتها ✓</span></button>' +
            '</div>' +
          '</div>';
        }).join("")
      ].join("\n");

      document.getElementById("hmToggleInModalBtn").onclick = () => {
        setHeatmapActive(!heatmapActive);
        openHeatmapReviewModal();
      };
      document.getElementById("hmClearAllBtn").onclick = () => {
        if (!confirm("تصفير جميع مواضع الضعف المسجّلة؟")) return;
        heatmapData = {};
        persistLocalAndCloud();
        decorateAllPages();
        syncToolbarBadges();
        openHeatmapReviewModal();
        notify("تم تصفير سجل مواضع الضعف ✓");
      };
      body.querySelectorAll("[data-hm-jump]").forEach((b) => {
        b.onclick = () => {
          bg.classList.add("hidden");
          if (!heatmapActive) setHeatmapActive(true);
          jumpToPageSafe(Number(b.dataset.hmJump), b.dataset.hmVkey);
        };
      });
      body.querySelectorAll("[data-hm-master]").forEach((b) => {
        b.onclick = () => {
          delete heatmapData[b.dataset.hmMaster];
          persistLocalAndCloud();
          decorateAllPages();
          syncToolbarBadges();
          openHeatmapReviewModal();
          notify("أحسنت! تمت إزالة الموضع بعد الإتقان ✓");
        };
      });
    }
    bg.classList.remove("hidden");
  }

  // ================= 5. الميزة 2: هامش التدبّر والخواطر (My Mushaf Notes + PDF) =================
  function openNoteEditorModal(vkey) {
    if (!vkey) return;
    ensureMasterModals();
    activeNoteVkey = vkey;
    const parts = vkey.split(":");
    const sNum = Number(parts[0] || 1);
    const aNum = Number(parts[1] || 1);
    const existing = notesData[vkey];
    let verseTxt = "";
    try {
      if (typeof window.versesByKey !== "undefined" && window.versesByKey.has(vkey)) {
        const vo = window.versesByKey.get(vkey);
        verseTxt = vo.text_uthmani || vo.text || "";
      }
    } catch {}

    document.getElementById("m103NoteEditMeta").textContent = "سورة " + getSurahName(sNum) + " • الآية " + aNum + " • صفحة " + (existing?.page || getCurrentPageNum());
    const vPrev = document.getElementById("m103NoteEditAyah");
    vPrev.textContent = verseTxt ? ("﴿ " + verseTxt + " ﴾") : ("الآية " + vkey);
    document.getElementById("m103NoteTextarea").value = existing ? (existing.text || "") : "";
    document.getElementById("m103NoteTagInp").value = existing ? (existing.tag || "") : "";
    document.getElementById("m103NoteDeleteBtn").classList.toggle("hidden", !existing);
    document.getElementById("m103NoteEditBg").classList.remove("hidden");
    setTimeout(() => document.getElementById("m103NoteTextarea")?.focus(), 80);
  }

  function exportNotesToPdf() {
    const entries = Object.values(notesData).sort((a, b) => (a.surah - b.surah) || (a.ayah - b.ayah));
    if (!entries.length) return notify("دفتر الخواطر فارغ حالياً — أضف خاطرة على أي آية أولاً.");

    const grouped = {};
    entries.forEach((n) => {
      const k = n.surah;
      if (!grouped[k]) grouped[k] = { name: getSurahName(k), items: [] };
      grouped[k].items.push(n);
    });

    const todayStr = new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    const sectionsHtml = Object.values(grouped).map((g) =>
      '<section class="surah-sec"><h2>سورة ' + esc(g.name) + '</h2>' +
      g.items.map((it) =>
        '<article class="note-box">' +
          '<div class="meta">الآية ' + it.ayah + ' • صفحة ' + it.page + (it.tag ? (' • ' + esc(it.tag)) : '') + '</div>' +
          (it.ayahSnippet ? '<div class="ayah">﴿ ' + esc(it.ayahSnippet) + ' ﴾</div>' : '') +
          '<p class="body">' + esc(it.text).replace(/\n/g, "<br/>") + '</p>' +
        '</article>'
      ).join("") + '</section>'
    ).join("");

    const docHtml = [
      '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"/>',
      '<title>دفتر خواطري وتدبّري في القرآن الكريم — منصة تلاوات</title>',
      '<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Cairo:wght@400;700;800&display=swap" rel="stylesheet"/>',
      '<style>',
      'body{font-family:Cairo,sans-serif;background:#fdfaf2;color:#1a1a1a;margin:0;padding:28px;direction:rtl;}',
      '.head{text-align:center;border-bottom:2px solid #b58d3d;padding-bottom:14px;margin-bottom:22px;}',
      '.head h1{font-family:Amiri,serif;color:#7a5812;margin:0 0 4px;font-size:28px;}',
      '.head small{color:#555;font-size:13px;}',
      '.surah-sec{margin-bottom:24px;page-break-inside:avoid;}',
      '.surah-sec h2{font-family:Amiri,serif;color:#0b4d37;border-right:4px solid #b58d3d;padding-right:10px;margin:0 0 10px;}',
      '.note-box{background:#fff;border:1px solid #e2d5b7;border-radius:12px;padding:12px 15px;margin-bottom:10px;page-break-inside:avoid;}',
      '.meta{font-size:12px;font-weight:700;color:#8c6514;margin-bottom:6px;}',
      '.ayah{font-family:Amiri,serif;font-size:19px;color:#063b2a;background:#f8f3e4;padding:8px 12px;border-radius:8px;margin-bottom:8px;line-height:1.9;}',
      '.body{font-size:14.5px;line-height:1.85;margin:0;color:#222;}',
      '@media print{body{background:#fff;padding:10px;} .no-print{display:none!important;}}',
      '</style></head><body>',
      '<div class="head"><h1>دفتر خواطري وتدبّري في القرآن الكريم</h1><small>منصة تلاوات • ' + entries.length + ' خاطرة • ' + esc(todayStr) + '</small></div>',
      '<div class="no-print" style="text-align:center;margin-bottom:18px;"><button onclick="window.print()" style="padding:10px 22px;border-radius:10px;border:none;background:#0b4d37;color:#fff;font-family:Cairo,sans-serif;font-weight:800;cursor:pointer;">🖨️ حفظ كملف PDF / طباعة الآن</button></div>',
      sectionsHtml,
      '<script>setTimeout(function(){ try{ window.print(); }catch(e){} }, 500);</script></body></html>'
    ].join("");

    const win = window.open("", "_blank");
    if (win) {
      win.document.open();
      win.document.write(docHtml);
      win.document.close();
      notify("📄 جاري فتح نسخة PDF للطباعة والحفظ ✓");
    } else {
      // بديل مباشر لهواتف WebView: تحميل ملف دفتر الخواطر جاهز للطباعة/PDF
      const blob = new Blob([docHtml], { type: "text/html;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "دفتر-خواطري-القرآنية-تلاوات.html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      notify("📄 تم تنزيل ملف دفتر خواطرك — افتحه واختر طباعة/PDF ✓");
    }
  }

  function openNotesNotebookModal() {
    ensureMasterModals();
    const bg = document.getElementById("m103NotesBg");
    const listEl = document.getElementById("m103NotesList");
    const all = Object.values(notesData).sort((a, b) => (a.surah - b.surah) || (a.ayah - b.ayah));
    const filtered = all.filter((n) => {
      if (!notesSearchQuery) return true;
      const q = notesSearchQuery.toLowerCase();
      return String(n.text || "").toLowerCase().includes(q) ||
        String(n.tag || "").toLowerCase().includes(q) ||
        String(n.ayahSnippet || "").toLowerCase().includes(q) ||
        getSurahName(n.surah).toLowerCase().includes(q);
    });

    document.getElementById("m103NotesCountMeta").textContent =
      all.length + " خاطرة محفوظة" + (currentUid ? " • متزامن سحابياً ☁️" : " • محفوظ على جهازك");

    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="m103-card" style="text-align:center;padding:20px 14px;">' +
          '<div style="color:#f3d58e;font-weight:800;">' + (notesSearchQuery ? "لا توجد خواطر مطابقة للبحث" : "دفتر خواطرك جاهز لأول فائدة") + '</div>' +
          '<p class="m103-txt" style="opacity:0.78;">اضغط مطوّلاً على أي آية في المصحف ثم اختر «✍️ خاطرة في الهامش» لتدوين تدبّراتك وفوائدك، فتظهر علامة قلم ذهبية بجانب الآية وتُحفظ هنا مرتبة حسب السور.</p>' +
        '</div>';
    } else {
      const bySurah = new Map();
      filtered.forEach((n) => {
        if (!bySurah.has(n.surah)) bySurah.set(n.surah, []);
        bySurah.get(n.surah).push(n);
      });
      let html = "";
      bySurah.forEach((arr, sNum) => {
        html += '<div style="font-size:12px;font-weight:900;color:#6ee7b7;padding:4px 2px 0;">سورة ' + esc(getSurahName(sNum)) + ' (' + arr.length + ')</div>';
        arr.forEach((it) => {
          html += '<div class="m103-card" style="border-right:3px solid #eccd82;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span class="m103-pill">آية ' + it.ayah + ' • صفحة ' + it.page + '</span>' +
              (it.tag ? '<span class="m103-pill green">' + esc(it.tag) + '</span>' : '') +
            '</div>' +
            (it.ayahSnippet ? '<div style="font-family:\'Amiri Quran\',serif;font-size:15.5px;color:#f5dfa0;opacity:0.9;">﴿ ' + esc(it.ayahSnippet) + ' ﴾</div>' : '') +
            '<p class="m103-txt">' + esc(it.text).replace(/\n/g, "<br/>") + '</p>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' +
              '<button type="button" class="m103-btn gold" style="flex:1;" data-mn-jump="' + it.page + '" data-mn-vk="' + esc(it.vkey) + '">الانتقال للآية</button>' +
              '<button type="button" class="m103-btn" data-mn-edit="' + esc(it.vkey) + '">' + SVG.pen + '<span>تعديل</span></button>' +
              '<button type="button" class="m103-btn danger" data-mn-del="' + esc(it.vkey) + '">' + SVG.trash + '</button>' +
            '</div>' +
          '</div>';
        });
      });
      listEl.innerHTML = html;

      listEl.querySelectorAll("[data-mn-jump]").forEach((b) => {
        b.onclick = () => {
          bg.classList.add("hidden");
          jumpToPageSafe(Number(b.dataset.mnJump), b.dataset.mnVk);
        };
      });
      listEl.querySelectorAll("[data-mn-edit]").forEach((b) => {
        b.onclick = () => {
          bg.classList.add("hidden");
          openNoteEditorModal(b.dataset.mnEdit);
        };
      });
      listEl.querySelectorAll("[data-mn-del]").forEach((b) => {
        b.onclick = () => {
          if (!confirm("حذف هذه الخاطرة من دفترك؟")) return;
          delete notesData[b.dataset.mnDel];
          persistLocalAndCloud();
          decorateAllPages();
          syncToolbarBadges();
          openNotesNotebookModal();
          notify("تم حذف الخاطرة ✓");
        };
      });
    }
    bg.classList.remove("hidden");
  }

  // ================= 6. الميزة 3: كاشف علامات الوقف والابتداء =================
  function openWaqfCard(entry, showAllGuide = false) {
    ensureMasterModals();
    const bg = document.getElementById("m103WaqfBg");
    const box = document.getElementById("m103WaqfCard");

    if (showAllGuide || !entry) {
      box.innerHTML = [
        '<div class="m103-hd"><h3>' + SVG.waqf + '<span>دليل علامات الوقف والابتداء في المصحف</span></h3><button type="button" class="m103-close" id="waqfCloseX">' + SVG.close + '</button></div>',
        '<div style="display:flex;flex-direction:column;gap:8px;">' +
          WAQF_CATALOG.map((w) =>
            '<div class="m103-card" style="flex-direction:row;align-items:center;gap:11px;">' +
              '<div class="waqf-sym-orb" style="width:42px;height:42px;font-size:21px;">' + esc(w.symbol) + '</div>' +
              '<div style="flex:1;min-width:0;">' +
                '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><strong style="font-size:13px;color:#f3d58e;">' + esc(w.name) + '</strong><span class="waqf-ruling-pill ' + w.badgeTone + '">' + esc(w.badge) + '</span></div>' +
                '<p class="m103-txt" style="font-size:12px;opacity:0.9;margin-top:3px;">' + esc(w.meaning) + '</p>' +
              '</div>' +
            '</div>'
          ).join("") +
        '</div>'
      ].join("\n");
    } else {
      box.innerHTML = [
        '<div class="m103-hd">',
        '  <div style="display:flex;align-items:center;gap:10px;">',
        '    <div class="waqf-sym-orb">' + esc(entry.symbol) + '</div>',
        '    <div><h3 style="margin:0;color:#f3d58e;font-size:15.5px;">' + esc(entry.name) + '</h3><span class="waqf-ruling-pill ' + entry.badgeTone + '" style="margin-top:4px;">' + esc(entry.badge) + '</span></div>',
        '  </div>',
        '  <button type="button" class="m103-close" id="waqfCloseX">' + SVG.close + '</button>',
        '</div>',
        '<div class="m103-card"><span class="m103-lbl">معنى العلامة</span><p class="m103-txt">' + esc(entry.meaning) + '</p></div>',
        '<div class="m103-card" style="border-right:3px solid #34d399;"><span class="m103-lbl" style="color:#6ee7b7;">كيف تقرأ عندها؟</span><p class="m103-txt">' + esc(entry.tip) + '</p></div>',
        '<button type="button" class="m103-btn" id="waqfOpenAllGuideBtn">عرض دليل جميع علامات الوقف (8 علامات) ←</button>'
      ].join("\n");
      setTimeout(() => {
        document.getElementById("waqfOpenAllGuideBtn")?.addEventListener("click", () => openWaqfCard(null, true));
      }, 0);
    }
    setTimeout(() => {
      document.getElementById("waqfCloseX")?.addEventListener("click", () => bg.classList.add("hidden"));
    }, 0);
    bg.classList.remove("hidden");
  }

  // ================= 7. الميزة 4: وضع قيام الليل والتهجّد (Qiyam OLED + Wake Lock) =================
  async function acquireQiyamWakeLock() {
    try {
      if ("wakeLock" in navigator && !qiyamWakeLock) {
        qiyamWakeLock = await navigator.wakeLock.request("screen");
        qiyamWakeLock.addEventListener("release", () => { qiyamWakeLock = null; });
      }
    } catch {}
  }
  function releaseQiyamWakeLock() {
    try { if (qiyamWakeLock) qiyamWakeLock.release(); } catch {}
    qiyamWakeLock = null;
  }

  function stopQiyamAutoScroll() {
    qiyamAutoScrollOn = false;
    if (qiyamAutoScrollTimer) { clearInterval(qiyamAutoScrollTimer); qiyamAutoScrollTimer = null; }
    document.getElementById("qiyamAutoBtn")?.classList.remove("active");
  }

  function toggleQiyamAutoPageTurn() {
    if (qiyamAutoScrollOn) {
      stopQiyamAutoScroll();
      notify("تم إيقاف التقليب التلقائي الهادئ");
      return;
    }
    qiyamAutoScrollOn = true;
    document.getElementById("qiyamAutoBtn")?.classList.add("active");
    notify("🌙 التقليب الهادئ مفعّل — ستُقلب الصفحة تلقائياً كل 45 ثانية");
    qiyamAutoScrollTimer = setInterval(() => {
      if (!qiyamActive) { stopQiyamAutoScroll(); return; }
      const p = getCurrentPageNum();
      if (p < 604) jumpToPageSafe(p + 1);
      else stopQiyamAutoScroll();
    }, 45000);
  }

  function setQiyamMode(on) {
    qiyamActive = Boolean(on);
    document.documentElement.classList.toggle("qiyam-mode", qiyamActive);
    document.body.classList.toggle("qiyam-mode", qiyamActive);
    document.getElementById("mushafApp")?.classList.toggle("qiyam-mode", qiyamActive);
    document.getElementById("qiyamToolbarBtn")?.classList.toggle("qiyam-on", qiyamActive);

    ensureQiyamBar();
    document.getElementById("qiyamBar")?.classList.toggle("hidden", !qiyamActive);
    document.getElementById("qiyamTapHint")?.remove();

    if (qiyamActive) {
      qiyamPrevScale = Number(localStorage.getItem("tilawat_mushaf_scale") || 1);
      qiyamScale = Math.max(1.12, Math.min(1.2, qiyamPrevScale + 0.14));
      if (typeof window.applyMushafFontScale === "function") window.applyMushafFontScale(qiyamScale);
      acquireQiyamWakeLock();
      document.body.insertAdjacentHTML("beforeend",
        '<div class="qiyam-tap-hint" id="qiyamTapHint">🌙 وضع قيام الليل • الشاشة مستيقظة • المس يسار الشاشة للصفحة التالية</div>'
      );
      if (typeof window.fitPageLines === "function") {
        document.querySelectorAll("#mushafSlider .mushaf-page").forEach((p) => requestAnimationFrame(() => window.fitPageLines(p)));
      }
    } else {
      stopQiyamAutoScroll();
      releaseQiyamWakeLock();
      if (typeof window.applyMushafFontScale === "function") window.applyMushafFontScale(qiyamPrevScale || 1);
      if (typeof window.fitPageLines === "function") {
        document.querySelectorAll("#mushafSlider .mushaf-page").forEach((p) => requestAnimationFrame(() => window.fitPageLines(p)));
      }
      notify("تم إنهاء وضع قيام الليل والعودة للمصحف العادي");
    }
  }

  function ensureQiyamBar() {
    if (document.getElementById("qiyamBar")) return;
    document.body.insertAdjacentHTML("beforeend",
      '<div class="qiyam-bar hidden" id="qiyamBar">' +
        '<span>🌙 قيام الليل</span>' +
        '<button type="button" id="qiyamFontMinus">A−</button>' +
        '<button type="button" id="qiyamFontPlus">A+</button>' +
        '<button type="button" id="qiyamAutoBtn">تقليب تلقائي</button>' +
        '<button type="button" class="exit" id="qiyamExitBtn">إنهاء ✕</button>' +
      '</div>'
    );
    document.getElementById("qiyamBar").addEventListener("click", (e) => e.stopPropagation());
    document.getElementById("qiyamFontMinus").onclick = () => {
      qiyamScale = Math.max(0.9, Number((qiyamScale - 0.06).toFixed(2)));
      if (typeof window.applyMushafFontScale === "function") window.applyMushafFontScale(qiyamScale);
    };
    document.getElementById("qiyamFontPlus").onclick = () => {
      qiyamScale = Math.min(1.2, Number((qiyamScale + 0.06).toFixed(2)));
      if (typeof window.applyMushafFontScale === "function") window.applyMushafFontScale(qiyamScale);
    };
    document.getElementById("qiyamAutoBtn").onclick = toggleQiyamAutoPageTurn;
    document.getElementById("qiyamExitBtn").onclick = () => setQiyamMode(false);
  }

  // ================= 8. الميزة 5: بطاقة السورة (114 سورة كاملة) =================
  function openSurahIdentityCard(surahNum) {
    ensureMasterModals();
    const sNum = Math.max(1, Math.min(114, Number(surahNum) || (typeof window.currentSurah !== "undefined" ? window.currentSurah.n : 1)));
    const sObj = getSurahObj(sNum);
    const dbCards = window.__TILAWAT_SURAH_CARDS_114__ || {};
    const card = dbCards[String(sNum)];
    if (!card) return notify("جاري تحميل بطاقة السورة...");

    document.getElementById("m103SurahTitle").innerHTML = SVG.info + '<span>بطاقة سورة ' + esc(sObj ? sObj.name : sNum) + '</span>';
    document.getElementById("m103SurahBody").innerHTML = [
      '<div class="m103-pills">',
      '  <span class="m103-pill">' + esc(card.t) + '</span>',
      '  <span class="m103-pill green">ترتيب النزول: ' + card.o + ' من 114</span>',
      '  <span class="m103-pill">ترتيب المصحف: ' + sNum + '</span>',
      (sObj && sObj.ayat ? '<span class="m103-pill">' + sObj.ayat + ' آية</span>' : ''),
      '</div>',
      '<div class="m103-card" style="border-right:3px solid #eccd82;"><span class="m103-lbl">🏷️ سبب التسمية</span><p class="m103-txt">' + esc(card.s) + '</p></div>',
      '<div class="m103-card" style="border-right:3px solid #34d399;"><span class="m103-lbl" style="color:#6ee7b7;">✨ ما صحّ في فضلها وقيمتها</span><p class="m103-txt">' + esc(card.v) + '</p></div>',
      '<div class="m103-card" style="border-right:3px solid #38bdf8;"><span class="m103-lbl" style="color:#7dd3fc;">🔗 مناسبة ارتباطها بالسورة التي قبلها</span><p class="m103-txt">' + esc(card.c) + '</p></div>'
    ].join("\n");
    document.getElementById("m103SurahBg").classList.remove("hidden");
  }
  window.openTilawatSurahCard = openSurahIdentityCard;

  // ================= 9. إنشاء النوافذ الموحدة =================
  function ensureMasterModals() {
    if (document.getElementById("m103SurahBg")) return;
    document.body.insertAdjacentHTML("beforeend", [
      // 1) نافذة بطاقة السورة
      '<div class="m103-bg hidden" id="m103SurahBg"><div class="m103-sheet">',
      '  <div class="m103-hd"><h3 id="m103SurahTitle">بطاقة السورة</h3><button type="button" class="m103-close" data-m103-close="m103SurahBg">' + SVG.close + '</button></div>',
      '  <div id="m103SurahBody" style="display:flex;flex-direction:column;gap:10px;"></div>',
      '</div></div>',

      // 2) نافذة مراجعة أخطائي (Heatmap Review)
      '<div class="m103-bg hidden" id="m103HeatmapBg"><div class="m103-sheet">',
      '  <div class="m103-hd"><h3>' + SVG.flame + '<span>خريطة مواضع ضعفي ومراجعة أخطائي</span></h3><button type="button" class="m103-close" data-m103-close="m103HeatmapBg">' + SVG.close + '</button></div>',
      '  <div id="m103HeatmapBody" style="display:flex;flex-direction:column;gap:10px;"></div>',
      '</div></div>',

      // 3) نافذة دفتر خواطري (Notes Notebook + PDF)
      '<div class="m103-bg hidden" id="m103NotesBg"><div class="m103-sheet">',
      '  <div class="m103-hd"><div><h3>' + SVG.pen + '<span>دفتر خواطري وتدبّري</span></h3><div id="m103NotesCountMeta" style="font-size:11px;color:#a7c6ba;margin-top:2px;"></div></div><button type="button" class="m103-close" data-m103-close="m103NotesBg">' + SVG.close + '</button></div>',
      '  <div style="display:flex;gap:7px;flex-wrap:wrap;">',
      '    <input type="search" id="m103NotesSearchInp" class="m103-inp" style="flex:1;min-width:170px;" placeholder="ابحث في خواطرك أو اسم السورة..." />',
      '    <button type="button" class="m103-btn gold" id="m103ExportPdfBtn">' + SVG.pdf + '<span>تصدير PDF</span></button>',
      '  </div>',
      '  <div id="m103NotesList" style="display:flex;flex-direction:column;gap:9px;"></div>',
      '</div></div>',

      // 4) نافذة كتابة / تعديل خاطرة على آية
      '<div class="m103-bg hidden" id="m103NoteEditBg"><div class="m103-sheet">',
      '  <div class="m103-hd"><div><h3>' + SVG.pen + '<span>هامش التدبّر والخواطر</span></h3><div id="m103NoteEditMeta" style="font-size:11px;color:#a7c6ba;margin-top:2px;"></div></div><button type="button" class="m103-close" data-m103-close="m103NoteEditBg">' + SVG.close + '</button></div>',
      '  <div id="m103NoteEditAyah" style="font-family:\'Amiri Quran\',serif;font-size:17px;color:#f5dfa0;background:rgba(224,190,116,0.09);padding:10px 12px;border-radius:12px;text-align:center;line-height:1.95;max-height:110px;overflow-y:auto;"></div>',
      '  <input type="text" id="m103NoteTagInp" class="m103-inp" placeholder="تصنيف اختياري (مثال: فائدة خطبة • تدبر • دعاء • متشابه)..." />',
      '  <textarea id="m103NoteTextarea" class="m103-ta" placeholder="اكتب خاطرتك أو الفائدة التي سمعتها حول هذه الآية..."></textarea>',
      '  <div style="display:flex;gap:7px;">',
      '    <button type="button" class="m103-btn gold" id="m103NoteSaveBtn" style="flex:1;padding:10px;">' + SVG.check + '<span>حفظ الخاطرة في هامش الآية</span></button>',
      '    <button type="button" class="m103-btn danger hidden" id="m103NoteDeleteBtn">' + SVG.trash + '<span>حذف</span></button>',
      '  </div>',
      '</div></div>',

      // 5) نافذة كاشف علامات الوقف
      '<div class="waqf-pop-backdrop hidden" id="m103WaqfBg"><div class="waqf-card" id="m103WaqfCard"></div></div>'
    ].join("\n"));

    document.querySelectorAll("[data-m103-close]").forEach((btn) => {
      btn.onclick = () => document.getElementById(btn.dataset.m103Close)?.classList.add("hidden");
    });
    ["m103SurahBg", "m103HeatmapBg", "m103NotesBg", "m103NoteEditBg", "m103WaqfBg"].forEach((id) => {
      const bg = document.getElementById(id);
      bg?.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    });

    document.getElementById("m103ExportPdfBtn").onclick = exportNotesToPdf;
    document.getElementById("m103NotesSearchInp").oninput = (e) => {
      notesSearchQuery = e.target.value.trim();
      openNotesNotebookModal();
      const inp = document.getElementById("m103NotesSearchInp");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };

    document.getElementById("m103NoteSaveBtn").onclick = () => {
      if (!activeNoteVkey) return;
      const txt = document.getElementById("m103NoteTextarea").value.trim();
      if (!txt) return notify("اكتب خاطرتك أولاً قبل الحفظ.");
      const tag = document.getElementById("m103NoteTagInp").value.trim();
      const parts = activeNoteVkey.split(":");
      const surah = Number(parts[0] || 1);
      const ayah = Number(parts[1] || 1);
      let snip = "";
      try {
        if (typeof window.versesByKey !== "undefined" && window.versesByKey.has(activeNoteVkey)) {
          const vo = window.versesByKey.get(activeNoteVkey);
          snip = String(vo.text_uthmani || vo.text || "").slice(0, 120);
        }
      } catch {}
      notesData[activeNoteVkey] = {
        vkey: activeNoteVkey,
        surah,
        ayah,
        page: notesData[activeNoteVkey]?.page || getCurrentPageNum(),
        ayahSnippet: snip || notesData[activeNoteVkey]?.ayahSnippet || "",
        tag,
        text: txt,
        updatedAt: Date.now()
      };
      persistLocalAndCloud();
      document.getElementById("m103NoteEditBg").classList.add("hidden");
      decorateAllPages();
      syncToolbarBadges();
      notify("✍️ تم حفظ خاطرتك في هامش الآية ودفتر الخواطر ✓");
    };

    document.getElementById("m103NoteDeleteBtn").onclick = () => {
      if (!activeNoteVkey || !confirm("حذف هذه الخاطرة؟")) return;
      delete notesData[activeNoteVkey];
      persistLocalAndCloud();
      document.getElementById("m103NoteEditBg").classList.add("hidden");
      decorateAllPages();
      syncToolbarBadges();
      notify("تم حذف الخاطرة ✓");
    };
  }

  // ================= 10. تزيين صفحات المصحف (بطاقة السورة + قلم الخواطر + تلوين مواضع الضعف) =================
  function decoratePage(pageEl) {
    if (!pageEl || !pageEl.classList.contains("mushaf-page")) return;

    // أ) أيقونة «بطاقة السورة» داخل كل .surah-banner-wrap
    pageEl.querySelectorAll(".surah-banner-wrap").forEach((wrap) => {
      if (wrap.querySelector(".sc-banner-btn")) return;
      const ttl = wrap.querySelector("[data-surah-banner-id]");
      const sNum = ttl ? Number(ttl.dataset.surahBannerId) : 0;
      if (!sNum) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sc-banner-btn";
      btn.title = "بطاقة السورة: سبب التسمية والفضل والترتيب";
      btn.innerHTML = SVG.info + '<span>بطاقة السورة</span>';
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        e.preventDefault();
        openSurahIdentityCard(sNum);
      });
      wrap.appendChild(btn);
    });

    // ب) تلوين مواضع الضعف + شارة القلم للآيات التي تحتوي خواطر
    const lastWordByNoteVkey = new Map();
    pageEl.querySelectorAll(".qcf-word").forEach((el) => {
      applyHeatmapOnWordEl(el);
      const vk = el.dataset.vkey;
      const hasNote = Boolean(vk && notesData[vk]);
      el.classList.toggle("mn-has-note", hasNote);
      if (hasNote) lastWordByNoteVkey.set(vk, el);
    });

    // تنظيف شارات القلم القديمة وإعادة رسمها على آخر عنصر في كل آية لها خاطرة
    pageEl.querySelectorAll(".mn-pen-badge").forEach((b) => b.remove());
    lastWordByNoteVkey.forEach((wordEl, vk) => {
      const badge = document.createElement("button");
      badge.type = "button";
      badge.className = "mn-pen-badge";
      badge.dataset.noteVk = vk;
      badge.title = "عرض خاطرتك على هذه الآية";
      badge.innerHTML = SVG.pen;
      badge.addEventListener("click", (e) => {
        e.stopPropagation();
        e.preventDefault();
        openNoteEditorModal(vk);
      });
      wordEl.insertAdjacentElement("afterend", badge);
    });
  }

  function decorateAllPages() {
    document.querySelectorAll("#mushafSlider .mushaf-page").forEach(decoratePage);
  }

  function syncToolbarBadges() {
    const hmCnt = Object.keys(heatmapData).length;
    const hmBtn = document.getElementById("hmToolbarBtn");
    if (hmBtn) {
      const sp = hmBtn.querySelector("span");
      if (sp) sp.textContent = hmCnt > 0 ? ("مواضع ضعفي (" + hmCnt + ")") : "مواضع ضعفي";
    }
    const nCnt = Object.keys(notesData).length;
    const nBtn = document.getElementById("notesToolbarBtn");
    if (nBtn) {
      const sp = nBtn.querySelector("span");
      if (sp) sp.textContent = nCnt > 0 ? ("خواطري (" + nCnt + ")") : "خواطري";
    }
  }

  // ================= 11. تركيب الأزرار واعتراض اللمس لقيام الليل وعلامات الوقف =================
  function mountUIAndListeners() {
    injectStyles();
    ensureMasterModals();
    ensureHeatmapPill();
    ensureQiyamBar();

    // 1) أزرار الشريط العلوي (مواضع ضعفي • خواطري • قيام الليل • بطاقة السورة)
    const tools = document.querySelector(".header-tools-strip");
    if (tools) {
      if (!document.getElementById("hmToolbarBtn")) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "hmToolbarBtn";
        b.className = "header-chip-btn" + (heatmapActive ? " hm-on" : "");
        b.title = "خريطة مواضع الضعف في الحفظ ومراجعة الأخطاء";
        b.innerHTML = SVG.flame + '<span>مواضع ضعفي</span>';
        b.onclick = () => {
          if (Object.keys(heatmapData).length > 0) openHeatmapReviewModal();
          else setHeatmapActive(!heatmapActive);
        };
        tools.appendChild(b);
      }
      if (!document.getElementById("notesToolbarBtn")) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "notesToolbarBtn";
        b.className = "header-chip-btn";
        b.title = "دفتر خواطري وتدبّري في المصحف";
        b.innerHTML = SVG.pen + '<span>خواطري</span>';
        b.onclick = () => openNotesNotebookModal();
        tools.appendChild(b);
      }
      if (!document.getElementById("qiyamToolbarBtn")) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "qiyamToolbarBtn";
        b.className = "header-chip-btn";
        b.title = "وضع قيام الليل والتهجّد (أسود OLED ومنع انطفاء الشاشة)";
        b.innerHTML = SVG.moon + '<span>قيام الليل</span>';
        b.onclick = () => setQiyamMode(!qiyamActive);
        tools.appendChild(b);
      }
      if (!document.getElementById("surahCardToolbarBtn")) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "surahCardToolbarBtn";
        b.className = "header-chip-btn";
        b.title = "بطاقة السورة الحالية (سبب التسمية والفضل والارتباط)";
        b.innerHTML = SVG.info + '<span>بطاقة السورة</span>';
        b.onclick = () => openSurahIdentityCard(typeof window.currentSurah !== "undefined" ? window.currentSurah.n : 1);
        tools.appendChild(b);
      }
    }

    // 2) زر «✍️ خاطرة في الهامش» داخل قائمة الضغط المطوّل على الآية (#ayahActionModal)
    const actionModal = document.getElementById("ayahActionModal");
    const actionScroll = document.querySelector("#ayahActionModal .sheet-scroll");
    if (actionScroll && !document.getElementById("actMushafNoteBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sheet-action-btn";
      btn.id = "actMushafNoteBtn";
      btn.innerHTML = SVG.pen + '<span id="actMushafNoteBtnLbl">إضافة خاطرة / فائدة في هامش الآية</span>';
      actionScroll.prepend(btn);
      btn.onclick = () => {
        const vk = typeof window.activeActionKey !== "undefined" ? window.activeActionKey : "";
        if (typeof window.closeAyahActionSheet === "function") window.closeAyahActionSheet();
        if (vk) openNoteEditorModal(vk);
      };
      if (actionModal) {
        new MutationObserver(() => {
          const vk = typeof window.activeActionKey !== "undefined" ? window.activeActionKey : "";
          const lbl = document.getElementById("actMushafNoteBtnLbl");
          if (lbl) lbl.textContent = (vk && notesData[vk]) ? "تعديل خاطرتك المحفوظة على هذه الآية ✓" : "إضافة خاطرة / فائدة في هامش الآية";
        }).observe(actionModal, { attributes: true, attributeFilter: ["class"] });
      }
    }

    // 3) اعتراض لمسات المصحف:
    //    أ) وضع قيام الليل: لمسة واسعة يسار = الصفحة التالية، يمين = الصفحة السابقة
    //    ب) لمسة واحدة على أي رمز وقف (.is-pause-mark) = فتح بطاقة علامة الوقف فوراً
    //    ج) لمسة على كلمة ملوّنة في وضع مواضع ضعفي = عرض عدد تعثراتها
    const slider = document.getElementById("mushafSlider");
    if (slider) {
      let downPos = { x: 0, y: 0 };
      slider.addEventListener("pointerdown", (e) => {
        downPos = { x: e.clientX, y: e.clientY };
        if (e.target.closest(".sc-banner-btn, .mn-pen-badge, .pmm-strip")) return;
        const pauseWord = e.target.closest(".qcf-word.is-pause-mark");
        if (pauseWord && !qiyamActive) {
          const isAsbab = document.getElementById("mushafApp")?.classList.contains("asbab-active");
          const isHifz = typeof window.hifzActive !== "undefined" && window.hifzActive;
          if (!isAsbab && !isHifz) e.stopImmediatePropagation();
        }
      }, true);

      slider.addEventListener("pointerup", (e) => {
        if (e.target.closest(".sc-banner-btn, .mn-pen-badge, .pmm-strip")) return;
        const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 16;
        if (moved) return;

        // وضع قيام الليل: تقليب الصفحة بلمسة واسعة مريحة أثناء الصلاة
        if (qiyamActive) {
          e.stopImmediatePropagation();
          e.preventDefault();
          const p = getCurrentPageNum();
          if (e.clientX < window.innerWidth * 0.62) {
            if (p < 604) jumpToPageSafe(p + 1);
          } else {
            if (p > 1) jumpToPageSafe(p - 1);
          }
          return;
        }

        // كاشف علامات الوقف والابتداء التفاعلي بلمسة واحدة
        const word = e.target.closest(".qcf-word");
        if (word && word.classList.contains("is-pause-mark")) {
          const isAsbab = document.getElementById("mushafApp")?.classList.contains("asbab-active");
          const isHifz = typeof window.hifzActive !== "undefined" && window.hifzActive;
          if (!isAsbab && !isHifz) {
            const entry = detectWaqfEntry(word);
            if (entry) {
              e.stopImmediatePropagation();
              e.preventDefault();
              openWaqfCard(entry, false);
              return;
            }
          }
        }
      }, true);

      // مراقبة الصفحات الجديدة + التقاط أخطاء وتلميحات التسميع الصوتي وإخفاء الكلمات تلقائياً!
      let decTimer = null;
      new MutationObserver((mutations) => {
        let needDec = false;
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.type === "childList") {
            needDec = true;
          } else if (m.type === "attributes" && m.attributeName === "class" && m.target.classList?.contains("qcf-word")) {
            const cl = m.target.classList;
            if (cl.contains("vh-error")) recordWeakWord(m.target, "voice_error");
            else if (cl.contains("vh-hinted")) recordWeakWord(m.target, "voice_hint");
            else if (cl.contains("hifz-revealed")) recordWeakWord(m.target, "hifz_reveal");
            else if (cl.contains("hifz-mistake")) recordWeakWord(m.target, "hifz_mistake");
          }
        }
        if (needDec) {
          clearTimeout(decTimer);
          decTimer = setTimeout(decorateAllPages, 110);
        }
      }).observe(slider, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }

    // إعادة تفعيل Wake Lock تلقائياً إذا عاد المستخدم للشاشة أثناء وضع قيام الليل
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && qiyamActive) acquireQiyamWakeLock();
    });

    // تفعيل حالة خريطة الضعف إن كانت مفعّلة سابقاً
    if (heatmapActive) {
      document.getElementById("mushafApp")?.classList.add("hm-active");
      document.getElementById("hmFloatPill")?.classList.remove("hidden");
    }

    decorateAllPages();
    syncToolbarBadges();
    initCloudSync();
    setTimeout(decorateAllPages, 700);
    setTimeout(decorateAllPages, 1600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountUIAndListeners, 180));
  } else {
    setTimeout(mountUIAndListeners, 180);
  }
})();
