/* ============================================================================
 *  mushaf-voice-hifz.js — المراجعة بالتلاوة الصوتية الذكية | منصة تلاوات
 *  المميزات:
 *   1) إخفاء آيات المصحف وكشف الكلمات لحظة بلحظة بصوتك (Web Speech API المجاني)
 *   2) التعرف التلقائي على الموضع: اقرأ من أي آية في الـ 604 صفحة وسينقلك المصحف لها ويكمل معك
 *   3) مطابقة قرآنية ذكية بين الرسم العثماني والإملائي (الصلوة/الصلاة، الرحمـٰن/الرحمن، يـٰأيها/يا أيها)
 *   4) كشف الأخطاء بصوت تنبيه وعلامة خطأ حمراء + نافذة سؤال: الاستمرار أم الإيقاف؟
 *   5) تقليب تلقائي للصفحات + تلميح + سماع الآية من الشيخ + تقرير شامل وحفظ الأخطاء للمراجعة
 * ============================================================================ */

(function () {
  "use strict";

  if (window.__TILAWAT_VOICE_HIFZ_LOADED__) return;
  window.__TILAWAT_VOICE_HIFZ_LOADED__ = true;

  // ================= 0. SCOPED STYLES =================
// ================= 0. SCOPED STYLES (MODERN MINIMALIST GLASS UI) =================
  const VH_CSS = `
    .mushaf-app.vh-active .qcf-word:not([data-wend="1"]) {
      color: transparent !important;
      background: color-mix(in srgb, var(--mushaf-border, #c9a259) 20%, transparent);
      border-bottom: 1.5px dashed color-mix(in srgb, var(--mushaf-border, #c9a259) 62%, transparent);
      border-radius: 6px;
      transition: color 0.22s ease, background 0.22s ease, border-color 0.22s ease, transform 0.18s ease;
    }

    /* في جولة إعادة الأخطاء أو النطاق المحدد: إظهار الآيات الأخرى وإخفاء المستهدف فقط */
    .mushaf-app.vh-active.vh-drill-only .qcf-word:not([data-wend="1"]):not(.vh-drill-target) {
      color: var(--mushaf-text, #1a1008) !important;
      background: transparent !important;
      border-bottom: none !important;
      opacity: 0.72;
    }

    .mushaf-app.vh-active.vh-keep-first .qcf-word[data-wfirst="1"] {
      color: var(--mushaf-text, #1a1008) !important;
      background: color-mix(in srgb, var(--mushaf-border, #c9a259) 14%, transparent);
      border-bottom: 1.5px solid color-mix(in srgb, var(--mushaf-border, #c9a259) 55%, transparent);
    }

    .mushaf-app.vh-active .qcf-word[data-wend="1"] { opacity: 0.6; }
.mushaf-app.vh-active .qcf-word.vh-symbol {
      color: var(--mushaf-text, #1a1008) !important;
      background: transparent !important;
      border-bottom: none !important;
      opacity: 0.78;
    }
    .mushaf-app.vh-active .qcf-word.vh-cursor {
      background: rgba(224, 190, 116, 0.34) !important;
      border-bottom: 2.5px solid #e0be74 !important;
      box-shadow: 0 0 0 2px rgba(224, 190, 116, 0.3);
      animation: vhCursorPulse 1.3s ease-in-out infinite;
    }

    @keyframes vhCursorPulse {
      0%, 100% { box-shadow: 0 0 0 1px rgba(224, 190, 116, 0.26); }
      50% { box-shadow: 0 0 0 4px rgba(224, 190, 116, 0.44); }
    }

    .mushaf-app.vh-active .qcf-word.vh-correct {
      color: var(--mushaf-text, #1a1008) !important;
      background: rgba(16, 185, 129, 0.14) !important;
      border-bottom: 1.5px solid rgba(16, 185, 129, 0.55) !important;
      animation: vhRevealPop 0.22s ease;
    }

    @keyframes vhRevealPop {
      0% { transform: scale(1.08); background: rgba(16, 185, 129, 0.34); }
      100% { transform: scale(1); }
    }

    .mushaf-app.vh-active .qcf-word.vh-hinted {
      color: var(--mushaf-text, #1a1008) !important;
      background: rgba(245, 158, 11, 0.2) !important;
      border-bottom: 2px solid #f59e0b !important;
    }

    .mushaf-app.vh-active .qcf-word.vh-error {
      position: relative;
      background: rgba(239, 68, 68, 0.26) !important;
      border-bottom: 2.5px solid #ef4444 !important;
      box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.4);
      animation: vhShake 0.4s ease-in-out;
    }
    .mushaf-app.vh-active .qcf-word.vh-error.vh-error-shown {
      color: var(--mushaf-text, #1a1008) !important;
    }
    .mushaf-app.vh-active .qcf-word.vh-error::after {
      content: "✕";
      position: absolute;
      top: -9px;
      left: 50%;
      transform: translateX(-50%);
      font-family: "IBM Plex Sans Arabic", sans-serif;
      font-size: 9px;
      font-weight: 800;
      line-height: 1;
      padding: 2px 4px;
      border-radius: 999px;
      background: #ef4444;
      color: #fff;
      pointer-events: none;
      box-shadow: 0 2px 6px rgba(239, 68, 68, 0.5);
      z-index: 6;
    }

    @keyframes vhShake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-5px); }
      40% { transform: translateX(5px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
    }

    .mushaf-app.vh-active .mushaf-jump-bar {
      transform: translateX(-50%) translateY(180%) !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    /* كبسولة المايك الزجاجية العصرية البسيطة (Sleek Glass Pill) */
    .vh-live-dock {
      position: fixed;
      bottom: calc(14px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      width: min(460px, calc(100% - 24px));
      z-index: 95;
      background: rgba(9, 28, 21, 0.92);
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      border: 1px solid rgba(224, 190, 116, 0.35);
      border-radius: 999px;
      padding: 6px 8px 6px 10px;
      box-shadow: 0 14px 38px rgba(0, 0, 0, 0.48);
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--ui-text, #f7f3e8);
      transition: border-color 0.25s ease, box-shadow 0.25s ease;
    }

    .vh-live-dock.is-listening {
      border-color: rgba(16, 185, 129, 0.65);
      box-shadow: 0 14px 38px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.2);
    }
    .vh-live-dock.is-locating { border-color: rgba(245, 158, 11, 0.7); }
    .vh-live-dock.is-error-flash {
      border-color: rgba(239, 68, 68, 0.85);
      box-shadow: 0 14px 38px rgba(239, 68, 68, 0.32);
    }

    .vh-mic-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: none;
      background: linear-gradient(145deg, #eccd82, #c19442);
      color: #081913;
      cursor: pointer;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: transform 0.15s ease, background 0.2s ease;
    }
    .vh-mic-btn svg { width: 18px; height: 18px; }
    .vh-mic-btn:active { transform: scale(0.92); }
    .vh-mic-btn.listening {
      background: linear-gradient(145deg, #10b981, #059669);
      color: #fff;
      animation: vhMicPulse 1.5s infinite;
    }
    .vh-mic-btn.locating {
      background: linear-gradient(145deg, #f59e0b, #d97706);
      color: #fff;
      animation: vhMicPulse 1.1s infinite;
    }

    @keyframes vhMicPulse {
      0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5); }
      70% { box-shadow: 0 0 0 11px rgba(16, 185, 129, 0); }
      100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }

    .vh-pill-center {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .vh-pill-top-line {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .vh-status-title {
      font-size: 12px;
      font-weight: 700;
      color: var(--gold, #e0be74);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .vh-lives-dots {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }
    .vh-life-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 6px rgba(16, 185, 129, 0.6);
      transition: all 0.2s ease;
    }
    .vh-life-dot.lost {
      background: rgba(239, 68, 68, 0.35);
      box-shadow: none;
      transform: scale(0.8);
    }

    .vh-transcript-strip {
      font-family: "Amiri", serif;
      font-size: 13.5px;
      color: rgba(247, 243, 232, 0.78);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      direction: rtl;
    }

    .vh-pill-actions {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }

    .vh-icon-circle {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.06);
      color: var(--ui-text, #f7f3e8);
      cursor: pointer;
      display: grid;
      place-items: center;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .vh-icon-circle svg { width: 15px; height: 15px; }
    .vh-icon-circle:hover {
      background: rgba(224, 190, 116, 0.16);
      border-color: rgba(224, 190, 116, 0.5);
      color: var(--gold, #e0be74);
    }
    .vh-icon-circle.end-btn {
      color: #fca5a5;
      border-color: rgba(248, 113, 113, 0.32);
      background: rgba(248, 113, 113, 0.1);
    }

    /* قائمة خيارات مصغّرة منبثقة فوق الكبسولة */
    .vh-mini-popover {
      position: fixed;
      bottom: calc(70px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      width: min(320px, calc(100% - 32px));
      z-index: 96;
      background: rgba(11, 34, 26, 0.98);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(224, 190, 116, 0.42);
      border-radius: 18px;
      padding: 6px;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .vh-pop-item {
      width: 100%;
      padding: 9px 12px;
      border-radius: 12px;
      border: none;
      background: transparent;
      color: var(--ui-text, #f7f3e8);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      text-align: right;
    }
    .vh-pop-item:hover {
      background: rgba(224, 190, 116, 0.12);
      color: var(--gold, #e0be74);
    }

    .vh-option-group { display: flex; flex-direction: column; gap: 6px; }
    .vh-option-label { font-size: 12px; font-weight: 700; color: var(--gold, #e0be74); }
    .vh-seg-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .vh-seg-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .vh-choice-btn {
      padding: 9px 7px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.045);
      color: var(--ui-muted, rgba(247, 243, 232, 0.7));
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      text-align: center;
      transition: all 0.15s ease;
    }
    .vh-choice-btn.active {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      border-color: transparent;
      font-weight: 700;
    }

    .vh-mistake-card {
      border: 1.5px solid rgba(239, 68, 68, 0.75) !important;
      box-shadow: 0 20px 56px rgba(0, 0, 0, 0.72), 0 0 24px rgba(239, 68, 68, 0.24) !important;
    }
    .vh-mistake-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .vh-compare-box {
      padding: 10px;
      border-radius: 13px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .vh-compare-box.heard { background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.38); }
    .vh-compare-box.expected { background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.38); }
    .vh-compare-word { font-family: "Amiri Quran", "Amiri", serif; font-size: 22px; line-height: 1.6; color: #fff; }
    .vh-compare-word.blurred { filter: blur(7px); user-select: none; cursor: pointer; }

    .vh-score-ring {
      width: 112px;
      height: 112px;
      border-radius: 50%;
      margin: 0 auto;
      display: grid;
      place-items: center;
      background: conic-gradient(#10b981 calc(var(--vh-pct, 0) * 1%), rgba(255, 255, 255, 0.1) 0);
      padding: 8px;
    }
    .vh-score-ring-inner {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: #0a2018;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .vh-score-ring-inner strong { font-size: 24px; color: var(--gold, #e0be74); }
    .vh-report-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .vh-stat-box {
      padding: 9px 6px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.08);
      text-align: center;
    }
    .vh-stat-box strong { display: block; font-size: 18px; }
    .vh-stat-box span { font-size: 11px; color: var(--ui-muted, rgba(247, 243, 232, 0.65)); }

    /* مؤشر إيقاع التلاوة وسرعة النفس في وضع المحاكاة */
    .pace-meter-card {
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid rgba(224, 190, 116, 0.28);
      border-radius: 13px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      margin-top: 4px;
    }
    .pace-track {
      position: relative;
      height: 8px;
      border-radius: 999px;
      background: linear-gradient(90deg, #38bdf8 0%, #10b981 35%, #10b981 65%, #f59e0b 85%, #ef4444 100%);
    }
    .pace-needle {
      position: absolute;
      top: -4px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #fff;
      border: 3px solid #081913;
      box-shadow: 0 2px 8px rgba(0,0,0,0.6);
      transform: translateX(-50%);
      transition: left 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mix-reciter-chip {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.05);
      color: var(--ui-text, #f7f3e8);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .mix-reciter-chip.selected {
      background: rgba(224, 190, 116, 0.22);
      border-color: var(--gold, #e0be74);
      color: var(--gold, #e0be74);
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.id = "tilawatVoiceHifzStyles";
  styleEl.textContent = VH_CSS;
  document.head.appendChild(styleEl);
  // ================= 1. QURANIC PHONETIC NORMALIZATION & FUZZY MATCHER =================
const SMALL_PARTICLES = new Set([
    "في", "من", "عن", "ان", "ما", "لا", "قد", "بل", "او", "ثم", "هو", "هي", "هم",
    "اذ", "لو", "لم", "لن", "يا", "كل", "كم", "به", "له", "لها", "بها", "علي", "الي",
    "ام", "انا", "فهم", "وان", "فان", "وما", "ولا", "فلا", "بما", "لما", "اذا"
  ]);

const MUQATTAAT_PATTERNS = [
    [/(?:^|\s)كاف\s*هاء?\s*ياء?\s*عين\s*صاد(?=\s|$)/g, " كهيعص"],
    [/(?:^|\s)الف\s*لام\s*ميم\s*صاد(?=\s|$)/g, " المص"],
    [/(?:^|\s)الف\s*لام\s*ميم\s*راء?(?=\s|$)/g, " المر"],
    [/(?:^|\s)الف\s*لام\s*ميم(?=\s|$)/g, " الم"],
    [/(?:^|\s)الام\s*ميم(?=\s|$)/g, " الم"],
    [/(?:^|\s)الف\s*لام\s*راء?(?=\s|$)/g, " الر"],
    [/(?:^|\s)الام\s*راء?(?=\s|$)/g, " الر"],
    [/(?:^|\s)عين\s*سين\s*قاف(?=\s|$)/g, " عسق"],
    [/(?:^|\s)طاء?\s*سين\s*ميم(?=\s|$)/g, " طسم"],
    [/(?:^|\s)طاء?\s*سين(?=\s|$)/g, " طس"],
    [/(?:^|\s)طاء?\s*هاء?(?=\s|$)/g, " طه"],
    [/(?:^|\s)ياء?\s*سين(?=\s|$)/g, " يس"],
    [/(?:^|\s)يسين(?=\s|$)/g, " يس"],
    [/(?:^|\s)حاء?\s*ميم(?=\s|$)/g, " حم"],
    [/(?:^|\s)صاد(?=\s|$)/g, " ص"],
    [/(?:^|\s)قاف(?=\s|$)/g, " ق"],
    [/(?:^|\s)نون(?=\s|$)/g, " ن"]
  ];

  const MUQATTAAT_SET = new Set([
    "الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "حم", "عسق", "ق", "ن"
  ]);

  const UNIQUE_MUQATTAAT_SURAH = {
    "يس": 36, "طه": 20, "كهيعص": 19, "المص": 7,
    "المر": 13, "طس": 27, "ص": 38, "ق": 50, "ن": 68, "عسق": 42
  };

  function stripBismillahNorm(normText = "", surahNum = 0, ayahNum = 1) {
    if (surahNum !== 1 && surahNum !== 9 && ayahNum === 1) {
      return normText.replace(/^بسم\s+الله\s+الرحمن\s+الرحيم\s*/, "").trim();
    }
    return normText;
  }

  function stripSpokenIntro(normText = "") {
    return normText
      .replace(/^اعوذ\s+بالله\s+من\s+الشيطان\s+الرجيم\s*/, "")
      .replace(/^بسم\s+الله\s+الرحمن\s+الرحيم\s+/, "")
      .trim();
  }

// تحويل الرسم العثماني والإملائي والهمزات والألفات ونطق الحروف المقطعة إلى صورة صوتية موحّدة
  function normalizeQuranic(text = "") {
    let t = String(text || "")
      // الواو والياء + ألف خنجرية حتى لو بينهما حركة (الصَّلَوٰةَ، الزَّكَوٰةَ، الحَيَوٰةِ)
      .replace(/\u0648[\u064B-\u0652]?\u0670/g, "ا")
      .replace(/\u0649[\u064B-\u0652]?\u0670/g, "ي")
// حذف مد الصلة الصغرى بعد الهاء والواو والياء (إِنَّهُۥ -> انه، بِهِۦ -> به، دَاوُۥدَ -> داود)
      .replace(/([هو][\u064B-\u0652\u0670]*)\u06E5/g, "$1")
      .replace(/([هيى][\u064B-\u0652\u0670]*)\u06E6/g, "$1")
      // الياء والواو الصغيرتان العثمانيتان في باقي المواضع (إبرٰهـۧم)
      .replace(/\u06E7/g, "ي")
      .replace(/\u06E5/g, "و")
      .replace(/\u06E6/g, "ي")
      // الهمزة على تطويل (ـٔ) بشكل دقيق حسب ما بعدها (الْـَٔـٰنَ، أَـَٔنتَ، خَـٰسِـِٔينَ، يَـُٔودُهُ)
      .replace(/\u0640\u0654[\u064B-\u0653]?\u0640?[\u0627\u0670]/g, "ا")
      .replace(/\u0640\u0654\u0650/g, "ي")
      .replace(/\u0640\u0654\u064F/g, "و")
      .replace(/\u0640\u0654/g, "ا")
      // إزالة التشكيل وعلامات الوقف والألف الخنجرية والتطويل (شامل علامات الوقف الممتدة)
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF-\u06E8\u06EA-\u06ED\u08D3-\u08FF]/g, "")
      // توحيد الهمزات والألفات
      .replace(/[أإآٱ]/g, "ا")
      // معالجة واو الهمزة العثمانية المتطرفة (جزاؤا -> جزا، بلاؤا -> بلا، علماؤا -> علما)
      .replace(/ؤا(?=\s|$)/g, "ا")
      .replace(/ءا/g, "ا")
      .replace(/اء/g, "ا")
      .replace(/ءي/g, "ي")
      .replace(/ء/g, "ا")
      .replace(/ا{2,}/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      // توحيد اللام المزدوجة في (الليل/اليل، اللاتي/الاتي) مع الحفاظ على لفظ الجلالة (الله)
      .replace(/(^|\s)([وفبك])?الل(?!ه(?:\s|$))/g, "$1$2ال")
      .replace(/[^\u0621-\u064A\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    for (let i = 0; i < MUQATTAAT_PATTERNS.length; i++) {
      t = t.replace(MUQATTAAT_PATTERNS[i][0], MUQATTAAT_PATTERNS[i][1]);
    }
    return t.replace(/\s+/g, " ").trim();
  }

  // الهيكل الصوتي للكلمة (إزالة الألفات الداخلية وألف الجماعة لتطابق تام بين العثماني والإملائي)
  function toQuranSkeleton(normWord = "") {
    if (!normWord) return "";
    let w = normWord;
    if (w.length > 3 && w.endsWith("وا")) w = w.slice(0, -1);
    const prefix = w.startsWith("ال") ? "ال" : w.startsWith("ا") ? "ا" : "";
    const rest = w.slice(prefix.length)
      .replace(/ا/g, "")
      .replace(/ي{2,}/g, "ي")
      .replace(/و{2,}/g, "و");
    return prefix + rest;
  }

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = new Uint16Array(n + 1);
    let curr = new Uint16Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= n; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      [prev, curr] = [curr, prev];
    }
    return prev[n];
  }

  function simScore(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const maxLen = Math.max(a.length, b.length);
    return Math.max(0, 1 - levenshtein(a, b) / maxLen);
  }

  // تطبيع الحروف المتقاربة صوتياً في التعرف الصوتي السريع (للأوضاع غير الصارمة)
  function toPhoneticRoot(w = "") {
    return w
      .replace(/[ذظض]/g, "ز")
      .replace(/[ثص]/g, "س")
      .replace(/ط/g, "ت")
      .replace(/ق/g, "ك");
  }

  function quranWordSimilarity(spokenRaw, expectedRaw) {
    const a = normalizeQuranic(spokenRaw);
    const b = normalizeQuranic(expectedRaw);
    if (!a || !b) return 0;
    if (a === b) return 1.0;

    // مطابقة التاء المفتوحة العثمانية مع التاء المربوطة (رحمت/رحمة، جنت/جنة، سنت/سنة، نعمت/نعمة)
    if (a.endsWith("ه") && b.endsWith("ت") && a.slice(0, -1) === b.slice(0, -1)) return 0.96;

    const sa = toQuranSkeleton(a);
    const sb = toQuranSkeleton(b);
    if (sa === sb && sa.length >= 2) return 0.96;
    if (sa.endsWith("ه") && sb.endsWith("ت") && sa.slice(0, -1) === sb.slice(0, -1)) return 0.94;

    const rawSim = simScore(a, b);
    const skelSim = (sa.length >= 2 && sb.length >= 2) ? simScore(sa, sb) * 0.95 : 0;

    let phonSim = 0;
    if (vhConfig.sensitivity !== "strict") {
      const pa = toPhoneticRoot(sa || a);
      const pb = toPhoneticRoot(sb || b);
      if (pa === pb && pa.length >= 2) phonSim = 0.90;
      else if (pa.length >= 3 && pb.length >= 3) phonSim = simScore(pa, pb) * 0.88;
    }

    return Math.max(rawSim, skelSim, phonSim);
  }

  function getMatchThreshold(sensitivity, wordLen = 4) {
    let base = sensitivity === "relaxed" ? 0.60 : sensitivity === "strict" ? 0.82 : 0.70;
    // الكلمات القصيرة (2-3 حروف) تتأثر بقوة بحرف واحد مختلف في Levenshtein
    if (wordLen <= 3 && sensitivity !== "strict") {
      base = Math.min(base, 0.62);
    }
    return base;
  }
  // ================= 2. AUDIO ALERT TONES (WEB AUDIO API) =================
// ================= 2. HIGH-CLARITY AUDIO ALERT & HAPTIC ENGINE =================
  let vhAudioCtx = null;
  let vhErrorWavUrl = null;

  // توليد ملف صوت WAV حقيقي للتنبيه بالخطأ (يعمل بأعلى صوت على سماعة الموبايل)
  function getErrorAlertWavUrl() {
    if (vhErrorWavUrl) return vhErrorWavUrl;
    try {
      const sampleRate = 22050;
      const durationSec = 0.44;
      const numSamples = Math.floor(sampleRate * durationSec);
      const buffer = new ArrayBuffer(44 + numSamples * 2);
      const view = new DataView(buffer);

      const writeStr = (offset, str) => {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
      };
      writeStr(0, "RIFF");
      view.setUint32(4, 36 + numSamples * 2, true);
      writeStr(8, "WAVE");
      writeStr(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, "data");
      view.setUint32(40, numSamples * 2, true);

      // نغمة تنبيه مزدوجة واضحة (نغمة أولى 440Hz ثم نغمة هابطة 310Hz)
      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        let sample = 0;
        if (t < 0.16) {
          const env = Math.sin((t / 0.16) * Math.PI);
          sample = env * (0.68 * Math.sin(2 * Math.PI * 440 * t) + 0.25 * Math.sin(2 * Math.PI * 880 * t));
        } else if (t >= 0.20 && t < 0.42) {
          const localT = t - 0.20;
          const env = Math.sin((localT / 0.22) * Math.PI);
          sample = env * (0.75 * Math.sin(2 * Math.PI * 310 * t) + 0.25 * Math.sin(2 * Math.PI * 620 * t));
        }
        const clamped = Math.max(-1, Math.min(1, sample));
        view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      }

      vhErrorWavUrl = URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
      return vhErrorWavUrl;
    } catch {
      return null;
    }
  }

  // فك حظر الصوت والاهتزاز في الموبايل فور ضغطة المستخدم على زر البدء
  function unlockVhAudioAndHaptics() {
    try {
      vhAudioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (vhAudioCtx.state === "suspended") vhAudioCtx.resume();
      const osc = vhAudioCtx.createOscillator();
      const g = vhAudioCtx.createGain();
      g.gain.value = 0.0001;
      osc.connect(g);
      g.connect(vhAudioCtx.destination);
      osc.start();
      osc.stop(vhAudioCtx.currentTime + 0.02);
    } catch {}
    getErrorAlertWavUrl();
  }

  function triggerStrongErrorVibration() {
    try {
      if ("vibrate" in navigator) {
        navigator.vibrate([180, 70, 220, 70, 260]);
      }
    } catch {}
  }

  function playVhTone(type = "error") {
    if (type === "error") {
      triggerStrongErrorVibration();
    }
    if (!vhConfig.soundAlert) return;

    if (type === "error") {
      const wavUrl = getErrorAlertWavUrl();
      if (wavUrl) {
        try {
          const alertEl = new Audio(wavUrl);
          alertEl.volume = 1.0;
          alertEl.play().catch(() => {});
        } catch {}
      }
    }

    try {
      vhAudioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (vhAudioCtx.state === "suspended") vhAudioCtx.resume();
      const now = vhAudioCtx.currentTime;
      const osc = vhAudioCtx.createOscillator();
      const gain = vhAudioCtx.createGain();

      if (type === "error") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(310, now + 0.18);
        gain.gain.setValueAtTime(0.38, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain);
        gain.connect(vhAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.43);
      } else if (type === "locate") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(vhAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "page_done") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(vhAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch {}
  }

// ================= 3. STATE (ONE-TAP LEVEL-MAX ENGINE) =================
  const SpeechRecClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const vhConfig = {
    hideMode: "all",
    sensitivity: "balanced",
    lang: "ar-SA",
    soundAlert: true,
    autoTurnPage: true,
    silenceAutoHint: true,
silenceTimeoutMs: 6500,
    silenceWhisper: true,
    voiceCommands: true
  };

  let vhActive = false;
  let vhListening = false;
  let vhPausedForAudio = false;
  let vhTransitioningPage = false;
  let vhLocatingMode = false;
  let vhRecognition = null;
  let vhRestartTimer = null;

  let vhPageWords = [];
  let vhCursorIdx = 0;
let vhUtteranceStartCursor = 0;
  let vhLastAlertedWid = "";
  let vhLastAlertTs = 0;
  let vhPendingInterimErr = null;
  let vhWakeLock = null;

  async function acquireVhWakeLock() {
    try {
      if ("wakeLock" in navigator && !vhWakeLock) {
        vhWakeLock = await navigator.wakeLock.request("screen");
        vhWakeLock.addEventListener("release", () => { vhWakeLock = null; });
      }
    } catch {}
  }

  function releaseVhWakeLock() {
    try { vhWakeLock?.release(); } catch {}
    vhWakeLock = null;
  }

  document.addEventListener("visibilitychange", () => {
    if (vhActive && document.visibilityState === "visible") {
      acquireVhWakeLock();
    }
  });

  let vhLastActivityTs = 0;
  let vhSilenceCheckTimer = null;
  let vhWhisperAudio = new Audio();
  vhWhisperAudio.crossOrigin = "anonymous";
  let vhGuideAudio = new Audio();

  let vhSessionStats = {
    startedAt: 0,
    correctWords: 0,
    hintedWords: 0,
    mistakes: []
  };

let vhLastFinalResultIdx = 0;
  let vhSameWordFailWid = "";
  let vhSameWordFailCount = 0;
  let vhLocateBuffer = [];
  let vhSearchCache = null;
  let vhLocateAmbiguityMsg = "";
  let vhLocateBusy = false;
  let vhLastLocateKey = "";
  let vhConsecutiveMismatches = 0;

  // ================= 4. INJECT ULTRA-CLEAN PILL & REPORT MODAL ONLY =================
  const VH_HTML = `
    <!-- كبسولة المايك العائمة الفورية (بدون أي أزرار زائدة) -->
    <div class="vh-live-dock hidden" id="vhLiveDock">
      <button type="button" class="vh-mic-btn" id="vhMicToggleBtn" title="إيقاف مؤقت / استكمال">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
      </button>

      <div class="vh-pill-center">
        <div class="vh-pill-top-line">
          <span class="vh-status-title" id="vhStatusTitle">اقرأ من أي آية...</span>
        </div>
        <div class="vh-transcript-strip" id="vhTranscriptStrip">ابدأ التلاوة بصوت واضح...</div>
      </div>

      <div class="vh-pill-actions">
        <button type="button" class="vh-icon-circle end-btn" id="vhFinishBtn" title="إنهاء وعرض التقرير">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>

    <!-- نافذة التقرير الختامي بعد الإنهاء -->
    <div class="modal-backdrop center-modal hidden" id="vhReportModal">
      <div class="sheet-card" style="max-height:86vh;">
        <div class="sheet-head">
          <div class="sheet-head-title">
            <div>
              <h3>تقرير المراجعة الصوتية</h3>
              <div id="vhReportSub" style="font-size:11px; color:var(--ui-muted);">ملخص أدائك في هذه الجلسة</div>
            </div>
          </div>
          <button type="button" class="ctrl-round-btn" id="closeVhReportBtn">✕</button>
        </div>

        <div class="vh-score-ring" id="vhReportRing" style="--vh-pct:100;">
          <div class="vh-score-ring-inner">
            <strong id="vhReportPct">100%</strong>
            <span style="font-size:10.5px; color:var(--ui-muted);">الدقة</span>
          </div>
        </div>

        <div class="vh-report-stats">
          <div class="vh-stat-box">
            <strong id="vhRepCorrect" style="color:#6ee7b7;">0</strong>
            <span>كلمات صحيحة</span>
          </div>
          <div class="vh-stat-box">
            <strong id="vhRepMistakes" style="color:#fca5a5;">0</strong>
            <span>أخطاء مسجلة</span>
          </div>
          <div class="vh-stat-box">
            <strong id="vhRepDuration" style="color:var(--gold);">00:00</strong>
            <span>مدة المراجعة</span>
          </div>
        </div>

        <div class="sheet-scroll" id="vhReportMistakesList" style="max-height:220px;"></div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button type="button" class="primary-cta" id="vhRestartAgainBtn">بدء مراجعة جديدة</button>
          <button type="button" class="jump-tool-btn" id="vhCloseReportDoneBtn" style="padding:10px;">إغلاق</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", VH_HTML);

  // ================= 5. ONE-TAP DIRECT START ENTRY BUTTONS =================
  function mountVoiceHifzEntryButtons() {
    const drawerScroll = document.querySelector("#proToolsDrawerModal .sheet-scroll");
    if (drawerScroll && !document.getElementById("drawerVoiceHifzItem")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pro-drawer-item";
      btn.id = "drawerVoiceHifzItem";
      btn.innerHTML = `
        <div class="pro-drawer-icon" style="background:rgba(16,185,129,0.16); border-color:rgba(16,185,129,0.45); color:#6ee7b7;">🎙️</div>
        <div class="pro-drawer-text">
          <span class="pro-drawer-title">المراجعة بالتلاوة الصوتية</span>
          <span class="pro-drawer-sub">ابدأ فوراً بضغطة واحدة من أي آية في المصحف</span>
        </div>
        <span class="pro-drawer-pill" id="drawerVoiceHifzPill">بدء ◀</span>
      `;
      drawerScroll.prepend(btn);
      btn.addEventListener("click", () => {
        document.getElementById("proToolsDrawerModal")?.classList.add("hidden");
        if (vhActive) finishVoiceHifzSession(true);
        else startVoiceHifzSession();
      });
    }

    const hifzTopRight = document.querySelector("#hifzControlBar .hifz-bar-top > div:last-child");
    if (hifzTopRight && !document.getElementById("hifzSwitchToVoiceBtn")) {
      const vBtn = document.createElement("button");
      vBtn.type = "button";
      vBtn.className = "jump-tool-btn primary";
      vBtn.id = "hifzSwitchToVoiceBtn";
      vBtn.style.cssText = "padding:4px 10px; font-size:11px;";
      vBtn.innerHTML = `<span>🎙️ تسميع بالصوت</span>`;
      hifzTopRight.insertBefore(vBtn, hifzTopRight.firstChild);
      vBtn.addEventListener("click", () => {
        if (typeof setHifzModeActive === "function") setHifzModeActive(false);
        startVoiceHifzSession();
      });
    }

    const toolsStrip = document.querySelector(".header-tools-strip");
    if (!drawerScroll && toolsStrip && !document.getElementById("vhHeaderFallbackBtn")) {
      const fb = document.createElement("button");
      fb.type = "button";
      fb.className = "header-chip-btn";
      fb.id = "vhHeaderFallbackBtn";
      fb.title = "المراجعة بالتلاوة الصوتية";
      fb.innerHTML = `<span>🎙️ صوتي</span>`;
      toolsStrip.appendChild(fb);
      fb.addEventListener("click", () => {
        if (vhActive) finishVoiceHifzSession(true);
        else startVoiceHifzSession();
      });
    }
  }

  mountVoiceHifzEntryButtons();
  setTimeout(mountVoiceHifzEntryButtons, 300);

  // ================= 6 & 7. UI SYNC, PAGE WORDS & SILENCE WHISPER =================
  const vhLiveDock = document.getElementById("vhLiveDock");
  const vhReportModal = document.getElementById("vhReportModal");

  const SVG_MIC_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>`;
  const SVG_PLAY_ICON = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>`;

// رموز الوقف التي لا تُنطق في التلاوة (مع حماية الكلمات القرآنية الحقيقية مثل قُلْ، صَلَّىٰ، قَلَىٰ، لَا)
  const WAQF_NEVER_WORD = new Set(["ج", "م", "ط", "ز", "س", "ع", "قف", "وقف", "سكته", "سكت"]);
  const WAQF_UNVOWELLED = new Set(["صل", "صلي", "قل", "قلي", "لا"]);
  let vhPageHasAudio = false;

  function isNonSpokenWordEl(el, pageHasAudio = false) {
    if (!el) return true;
    if (el.dataset.wend === "1" || el.dataset.wtype === "pause" || el.dataset.wtype === "end") return true;

    const raw = String(el.dataset.wtext || "").trim();
    const norm = normalizeQuranic(raw);
    if (!norm) return true;

    // علامات صلے / قلے (حرف ے لا يوجد في أي كلمة قرآنية منطوقة)
    if (raw.includes("ے") && norm.length <= 3) return true;

    // حروف الوقف التي لا تأتي ككلمة قرآنية منفردة أبداً
    if (WAQF_NEVER_WORD.has(norm)) return true;

    // ص / ق / ن كعلامة وقف خارج آيات الحروف المقطعة
    const vkey = el.dataset.vkey || "";
    if ((norm === "ص" && vkey !== "38:1") ||
        (norm === "ق" && vkey !== "50:1") ||
        (norm === "ن" && vkey !== "68:1")) {
      return true;
    }

    // رموز (صل / صلى / قل / قلى / لا): إذا كانت بلا تشكيل أو بلا ملف صوتي في صفحة بها صوت فهي علامة وقف
    const hasHarakat = /[\u064B-\u0652]/.test(raw);
    if (WAQF_UNVOWELLED.has(norm) && (!hasHarakat || (pageHasAudio && !el.dataset.waudio))) {
      return true;
    }

    // أي رمز قصير بدون ملف صوتي وبدون تشكيل داخل صفحة تحتوي على صوت للكلمات
    if (pageHasAudio && !el.dataset.waudio && !hasHarakat && norm.length <= 4) {
      return true;
    }

    return false;
  }

  function collectCurrentPageWords(pageOverride = null) {
    const p = pageOverride ?? (typeof currentPage !== "undefined" ? currentPage : 1);
    const pageEl = document.getElementById(`mpage_${p}`);
    if (!pageEl) return [];
    const allNodes = Array.from(pageEl.querySelectorAll('.qcf-word:not([data-wend="1"])'));
    vhPageHasAudio = allNodes.some((n) => Boolean(n.dataset.waudio));
    const validWords = [];
    for (const el of allNodes) {
      if (isNonSpokenWordEl(el, vhPageHasAudio)) {
        el.classList.add("vh-symbol");
        continue;
      }
      el.classList.remove("vh-symbol");
      validWords.push(el);
    }
    return validWords;
  }

  async function waitForPageWordsReady(targetPage, timeoutMs = 3000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const words = collectCurrentPageWords(targetPage);
      if (words.length > 0) return words;
      await new Promise((r) => setTimeout(r, 70));
    }
    return collectCurrentPageWords(targetPage);
  }

  function clearVhWordClasses(scope = document, includeSymbols = false) {
    scope.querySelectorAll(".qcf-word").forEach((el) => {
      el.classList.remove("vh-cursor", "vh-correct", "vh-hinted", "vh-error", "vh-error-shown");
      if (includeSymbols) el.classList.remove("vh-symbol");
    });
  }


  function updateCursorHighlight() {
    document.querySelectorAll(".qcf-word.vh-cursor").forEach((el) => el.classList.remove("vh-cursor"));
    if (!vhActive || vhLocatingMode || vhTransitioningPage) return;
    const target = vhPageWords[vhCursorIdx];
    if (target) target.classList.add("vh-cursor");
    syncDockHeaderUI();
  }

  function syncDockHeaderUI() {
    const statusEl = document.getElementById("vhStatusTitle");
    const micBtn = document.getElementById("vhMicToggleBtn");
    const drawerPill = document.getElementById("drawerVoiceHifzPill");

    if (drawerPill) drawerPill.textContent = vhActive ? "نشط (إنهاء)" : "بدء ◀";

    vhLiveDock.classList.toggle("is-listening", vhListening && !vhLocatingMode);
    vhLiveDock.classList.toggle("is-locating", vhListening && vhLocatingMode);
    micBtn.classList.toggle("listening", vhListening && !vhLocatingMode);
    micBtn.classList.toggle("locating", vhListening && vhLocatingMode);
    micBtn.innerHTML = vhListening ? SVG_MIC_ICON : SVG_PLAY_ICON;

    if (vhTransitioningPage) {
      statusEl.textContent = "جاري الانتقال للصفحة التالية...";
      return;
    }

    if (!vhListening) {
      statusEl.textContent = vhPausedForAudio ? "تنبيه..." : "متوقف مؤقتاً (اضغط للاستكمال)";
      return;
    }

if (vhLocatingMode) {
      statusEl.textContent = vhLocateAmbiguityMsg || "اقرأ من أي آية في المصحف...";
      return;
    }

    const curWord = vhPageWords[vhCursorIdx];
    if (curWord?.dataset.vkey) {
      const [sNum, aNum] = curWord.dataset.vkey.split(":").map(Number);
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === sNum) : null;
      statusEl.textContent = `سورة ${sObj ? sObj.name : sNum} • آية ${aNum} (ص ${currentPage})`;
    } else {
      statusEl.textContent = `صفحة ${currentPage} • جاري الاستماع...`;
    }
  }

  function startSilenceMonitor() {
    stopSilenceMonitor();
    vhLastActivityTs = Date.now();
    vhSilenceCheckTimer = setInterval(() => {
      if (!vhActive || !vhListening || vhPausedForAudio || vhTransitioningPage || vhLocatingMode) return;
      if (Date.now() - vhLastActivityTs < vhConfig.silenceTimeoutMs) return;

      const cur = vhPageWords[vhCursorIdx];
      if (!cur) return;

      vhLastActivityTs = Date.now();
      revealHintWord(cur, vhConfig.silenceWhisper);
    }, 450);
  }

  function stopSilenceMonitor() {
    if (vhSilenceCheckTimer) {
      clearInterval(vhSilenceCheckTimer);
      vhSilenceCheckTimer = null;
    }
    try { vhWhisperAudio.pause(); } catch {}
  }

  function revealHintWord(wordEl, withWhisper = false) {
    if (!wordEl || vhTransitioningPage) return;
    wordEl.classList.remove("vh-cursor", "vh-error");
    wordEl.classList.add("vh-hinted");
    vhSessionStats.hintedWords++;
    vhCursorIdx++;
    vhUtteranceStartCursor = vhCursorIdx;
    vhConsecutiveMismatches = 0;

    if (withWhisper && wordEl.dataset.waudio) {
      vhPausedForAudio = true;
      stopSpeechEngine();
      vhWhisperAudio.src = `https://audio.qurancdn.com/${wordEl.dataset.waudio}`;
      vhWhisperAudio.volume = 0.78;
      const resumeMic = () => {
        if (vhActive && !vhTransitioningPage) {
          vhPausedForAudio = false;
          vhLastActivityTs = Date.now();
          startSpeechEngine();
        }
      };
      vhWhisperAudio.onended = resumeMic;
      vhWhisperAudio.onerror = resumeMic;
      vhWhisperAudio.play().catch(resumeMic);
    }

    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted();
    else updateCursorHighlight();
  }

// ================= 8. SMART AUTO-LOCATE WITH MUTASHABIHAT AWARENESS =================
  function buildVhSearchCache(idxData) {
    if (vhSearchCache && vhSearchCache.length === idxData.length) return vhSearchCache;
    vhSearchCache = idxData.map((item) => {
      const norm = stripBismillahNorm(normalizeQuranic(item.t), item.s, item.a);
      const words = norm ? norm.split(" ").filter(Boolean) : [];
      const skels = words.map(toQuranSkeleton);
      const phons = skels.map(toPhoneticRoot);
      return { s: item.s, a: item.a, p: item.p, words, skels, phons };
    });
    return vhSearchCache;
  }

  function locateTokensMatch(sSkel, sPhon, aSkel, aPhon) {
    if (!sSkel || !aSkel) return false;
    if (sSkel === aSkel) return true;
    if (sPhon === aPhon && sPhon.length >= 2) return true;
    if (Math.abs(sSkel.length - aSkel.length) > 2) return false;
    return sSkel.length >= 3 && simScore(sSkel, aSkel) >= 0.75;
  }

  function peekNextCacheTok(cache, aIdx, tIdx, surahNum) {
    if (tIdx + 1 < cache[aIdx].words.length) return { aIdx, tIdx: tIdx + 1 };
    let nextA = aIdx + 1;
    while (nextA < cache.length && cache[nextA].s === surahNum) {
      if (cache[nextA].words.length > 0) return { aIdx: nextA, tIdx: 0 };
      nextA++;
    }
    return null;
  }

  // مطابقة متصلة تعبر حدود الآيات داخل نفس السورة (لحل المتشابهات بالآية التالية)
  function matchAcrossAyahs(cache, startAyahIdx, startTokIdx, sWords, sSkels, sPhons, sStart) {
    const startSurah = cache[startAyahIdx].s;
    let aIdx = startAyahIdx;
    let tIdx = startTokIdx;
    let sPtr = sStart;
    let matched = 0;
    let mismatches = 0;
    let lastAyahIdx = startAyahIdx;
    let lastTokEnd = startTokIdx;

    while (sPtr < sSkels.length) {
      if (tIdx >= cache[aIdx].words.length) {
        let nextA = aIdx + 1;
        while (nextA < cache.length && cache[nextA].s === startSurah && !cache[nextA].words.length) {
          nextA++;
        }
        if (nextA >= cache.length || cache[nextA].s !== startSurah) break;
        aIdx = nextA;
        tIdx = 0;
      }

      const aSkel = cache[aIdx].skels[tIdx];
      const aPhon = cache[aIdx].phons[tIdx];

      // 1) مطابقة مباشرة
      if (locateTokensMatch(sSkels[sPtr], sPhons[sPtr], aSkel, aPhon)) {
        matched++;
        sPtr++;
        tIdx++;
        lastAyahIdx = aIdx;
        lastTokEnd = tIdx;
        continue;
      }

      // 2) كلمتان منطوقتان = كلمة عثمانية واحدة (مثل: يا أيها = يأيها)
      if (sPtr + 1 < sSkels.length) {
        const mSkel = toQuranSkeleton(sWords[sPtr] + sWords[sPtr + 1]);
        const mPhon = toPhoneticRoot(mSkel);
        if (locateTokensMatch(mSkel, mPhon, aSkel, aPhon)) {
          matched++;
          sPtr += 2;
          tIdx++;
          lastAyahIdx = aIdx;
          lastTokEnd = tIdx;
          continue;
        }
      }

      // 3) كلمة منطوقة واحدة = كلمتان عثمانيتان (مثل: مما = من ما)
      const nextTok = peekNextCacheTok(cache, aIdx, tIdx, startSurah);
      if (nextTok) {
        const mergedA = toQuranSkeleton(cache[aIdx].words[tIdx] + cache[nextTok.aIdx].words[nextTok.tIdx]);
        const mergedAPhon = toPhoneticRoot(mergedA);
        if (locateTokensMatch(sSkels[sPtr], sPhons[sPtr], mergedA, mergedAPhon)) {
          matched++;
          sPtr++;
          aIdx = nextTok.aIdx;
          tIdx = nextTok.tIdx + 1;
          lastAyahIdx = aIdx;
          lastTokEnd = tIdx;
          continue;
        }

        // 4) تجاوز خطأ تعرف واحد عابر في المنتصف بشرط تطابق الكلمة التي تليه مباشرة
        if (matched >= 2 && mismatches === 0 && sPtr + 1 < sSkels.length) {
          const nSkel = cache[nextTok.aIdx].skels[nextTok.tIdx];
          const nPhon = cache[nextTok.aIdx].phons[nextTok.tIdx];
          if (locateTokensMatch(sSkels[sPtr + 1], sPhons[sPtr + 1], nSkel, nPhon)) {
            mismatches = 1;
            sPtr++;
            aIdx = nextTok.aIdx;
            tIdx = nextTok.tIdx;
            continue;
          }
        }
      }

      break;
    }

    return {
      startAyahIdx,
      startTokIdx,
      endAyahIdx: lastAyahIdx,
      endTokIdx: lastTokEnd,
      matched,
      mismatches,
      sPtr
    };
  }

  function formatMutashabihatStatus(candidates, cache) {
    const surahNames = [];
    const seen = new Set();
    for (const c of candidates) {
      const sNum = cache[c.startAyahIdx].s;
      if (seen.has(sNum)) continue;
      seen.add(sNum);
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((x) => x.n === sNum) : null;
      surahNames.push(sObj ? sObj.name : String(sNum));
    }

    if (surahNames.length === 1) {
      return `متشابهات (${candidates.length} مواضع في سورة ${surahNames[0]}) — أكمل للتحديد...`;
    }
    const preview = surahNames.slice(0, 3).join("، ");
    const extra = surahNames.length > 3 ? "..." : "";
    return `متشابهات (${candidates.length} مواضع: ${preview}${extra}) — أكمل للتحديد...`;
  }

  async function tryAutoLocateAyah(spokenWords, isFinal = false) {
    if (vhTransitioningPage || vhLocateBusy) return false;

    const cleanedStr = stripSpokenIntro(spokenWords.join(" "));
    const cleanWords = cleanedStr ? cleanedStr.split(" ").filter(Boolean) : spokenWords;
    if (!cleanWords.length) return false;

    const locateKey = `${isFinal ? "F" : "I"}:${cleanWords.join(" ")}`;
    if (locateKey === vhLastLocateKey) return false;
    vhLastLocateKey = locateKey;

    // 1) الحروف المقطعة الفريدة (يس، طه، كهيعص...) عند النطق بها منفردة ونهائية
    const firstUniqueSurah = UNIQUE_MUQATTAAT_SURAH[cleanWords[0]] || 0;
    if (firstUniqueSurah && cleanWords.length === 1 && isFinal) {
      const targetPage = (typeof SURAH_START_PAGES !== "undefined" && SURAH_START_PAGES[firstUniqueSurah - 1])
        ? SURAH_START_PAGES[firstUniqueSurah - 1]
        : 1;
      const item = { s: firstUniqueSurah, a: 1, p: targetPage };
      await jumpAndLockToTarget(item, 0, item, 1);
      return true;
    }

    const hasMuqattaah = cleanWords.some((w) => MUQATTAAT_SET.has(w));
    const minNeeded = hasMuqattaah ? 2 : 3;
    if (cleanWords.length < minNeeded) return false;

    vhLocateBusy = true;
    try {
      const idxData = typeof ensureFullSearchIndex === "function" ? await ensureFullSearchIndex() : null;

      // مسار احتياطي للصفحة الحالية فقط إذا لم يكن الفهرس الشامل متاحاً بعد (مع منع القفل عند التكرار)
      if (!Array.isArray(idxData) || !idxData.length) {
        const pageWordsNow = collectCurrentPageWords();
        if (pageWordsNow.length < minNeeded) return false;
        const localHits = [];
        for (let i = 0; i <= pageWordsNow.length - cleanWords.length; i++) {
          let ok = true;
          for (let k = 0; k < cleanWords.length; k++) {
            if (quranWordSimilarity(cleanWords[k], pageWordsNow[i + k].dataset.wtext || "") < 0.74) {
              ok = false;
              break;
            }
          }
          if (ok) localHits.push(i);
        }
        if (localHits.length === 1) {
          vhPageWords = pageWordsNow;
          const startIdx = localHits[0];
          for (let k = 0; k < cleanWords.length; k++) {
            vhPageWords[startIdx + k].classList.add("vh-correct");
            vhSessionStats.correctWords++;
          }
          vhCursorIdx = Math.min(vhPageWords.length, startIdx + cleanWords.length);
          vhUtteranceStartCursor = vhCursorIdx;
          vhLocatingMode = false;
          vhLocateAmbiguityMsg = "";
          vhLocateBuffer = [];
          playVhTone("locate");
          updateCursorHighlight();
          if (vhCursorIdx >= vhPageWords.length) handlePageCompleted();
          return true;
        }
        if (localHits.length > 1) {
          vhLocateAmbiguityMsg = `متشابهات (${localHits.length} مواضع في الصفحة) — أكمل للتحديد...`;
          syncDockHeaderUI();
        }
        return false;
      }

      const cache = buildVhSearchCache(idxData);
      const sSkels = cleanWords.map(toQuranSkeleton);
      const sPhons = sSkels.map(toPhoneticRoot);

      // نبحث عن المواضع التي تطابق كلام المستخدم حتى آخر كلمة نطقها (مع السماح بتجاهل بداية مشوشة أو تغيير الآية)
      let activeCandidates = [];
      const maxStartShift = Math.max(0, cleanWords.length - minNeeded);

      for (let sStart = 0; sStart <= maxStartShift; sStart++) {
        const neededFromHere = cleanWords.length - sStart;
        if (neededFromHere < minNeeded) break;

        const firstSkel = sSkels[sStart];
        const firstPhon = sPhons[sStart];
        const hits = [];

        for (let i = 0; i < cache.length; i++) {
          const item = cache[i];
          const len = item.words.length;
          for (let pos = 0; pos < len; pos++) {
            if (!locateTokensMatch(firstSkel, firstPhon, item.skels[pos], item.phons[pos])) continue;
            const res = matchAcrossAyahs(cache, i, pos, cleanWords, sSkels, sPhons, sStart);
            // يشترط أن يصل التطابق لآخر كلمة نطقها القارئ حتى تُستبعد المتشابهات فور نطق الكلمة الفارقة
            if (res.sPtr === cleanWords.length && res.matched >= minNeeded) {
              hits.push(res);
            }
          }
        }

        if (hits.length > 0) {
          activeCandidates = hits;
          break;
        }
      }

      if (!activeCandidates.length) return false;

      // تصفية وترتيب المرشحين (الأقل أخطاءً والأعلى تطابقاً أولاً)
      const minMismatches = Math.min(...activeCandidates.map((c) => c.mismatches));
      let bestList = activeCandidates.filter((c) => c.mismatches === minMismatches);
      const maxMatched = Math.max(...bestList.map((c) => c.matched));
      bestList = bestList.filter((c) => c.matched === maxMatched);

      // منع تكرار نفس الموضع
      const uniqueMap = new Map();
      for (const c of bestList) {
        const key = `${c.startAyahIdx}:${c.startTokIdx}`;
        if (!uniqueMap.has(key)) uniqueMap.set(key, c);
      }
      const topCandidates = Array.from(uniqueMap.values());

      // حالة 1: موضع فريد واضح -> قفل وانتقال فوري
      if (topCandidates.length === 1) {
        const win = topCandidates[0];
        await jumpAndLockToTarget(cache[win.startAyahIdx], win.startTokIdx, cache[win.endAyahIdx], win.endTokIdx);
        return true;
      }

      // حالة 2: متشابهات (أكثر من موضع متطابق) -> انتظار استكمال القراءة حتى يتضح الموضع
      if (maxMatched < 16) {
        vhLocateAmbiguityMsg = formatMutashabihatStatus(topCandidates, cache);
        syncDockHeaderUI();
        return false;
      }

      // مخرج أمان نادر جداً إذا تجاوزت المتشابهة 16 كلمة متتالية بدون فارق
      const onCurPage = topCandidates.find((c) => cache[c.startAyahIdx].p === currentPage);
      const pick = onCurPage || topCandidates[0];
      await jumpAndLockToTarget(cache[pick.startAyahIdx], pick.startTokIdx, cache[pick.endAyahIdx], pick.endTokIdx);
      return true;
    } finally {
      vhLocateBusy = false;
    }
  }

  async function jumpAndLockToTarget(startItem, startTokIdx, endItem, endTokIdx) {
    const targetItem = endItem || startItem;
    const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === targetItem.s) : null;

    vhTransitioningPage = true;
    vhLocatingMode = false;
    vhLocateAmbiguityMsg = "";
    vhLocateBuffer = [];
    vhLastLocateKey = "";
    playVhTone("locate");
    showToast(`📍 سورة ${sObj ? sObj.name : targetItem.s} • الآية ${targetItem.a} (صفحة ${targetItem.p})`);

    const targetPage = targetItem.p;
    if (Number(targetPage) !== Number(currentPage) && typeof openMushafAtPage === "function") {
      stopSpeechEngine();
      await openMushafAtPage(targetPage);
    }

    vhPageWords = await waitForPageWordsReady(targetPage);
    clearVhWordClasses();

    const endVKey = `${targetItem.s}:${targetItem.a}`;
    const endAyahFirstIdx = vhPageWords.findIndex((el) => el.dataset.vkey === endVKey);

    if (endAyahFirstIdx >= 0) {
      const cursorTarget = Math.min(vhPageWords.length, endAyahFirstIdx + Math.max(1, endTokIdx));
      let revealStart = 0;

      if (startItem.p === targetPage) {
        const startVKey = `${startItem.s}:${startItem.a}`;
        const startAyahFirstIdx = vhPageWords.findIndex((el) => el.dataset.vkey === startVKey);
        if (startAyahFirstIdx >= 0) {
          revealStart = Math.min(cursorTarget, startAyahFirstIdx + Math.max(0, startTokIdx));
        }
      }

      for (let k = revealStart; k < cursorTarget; k++) {
        vhPageWords[k].classList.add("vh-correct");
        vhSessionStats.correctWords++;
      }
      vhCursorIdx = cursorTarget;
    } else {
      vhCursorIdx = 0;
    }

    vhUtteranceStartCursor = vhCursorIdx;
    vhTransitioningPage = false;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
    if (vhActive && !vhListening) startSpeechEngine();
    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted();
  }
  // ================= 9. LEVEL-MAX INSTANT ACCURACY & BULLETPROOF AUTO PAGE TURN =================
  function recordMistakeToMushafBank(wordEl) {
    if (!wordEl) return;
    try {
      const wid = wordEl.dataset.wid;
      const vkey = wordEl.dataset.vkey || "1:1";
      const [sNum, aNum] = vkey.split(":").map(Number);
      const sObj = SURAHS.find((s) => s.n === sNum);
      const vObj = typeof versesByKey !== "undefined" ? versesByKey.get(vkey) : null;
      const pageNum = Number(wordEl.closest(".mushaf-page")?.dataset.page || currentPage);

      if (typeof hifzMistakes !== "undefined" && Array.isArray(hifzMistakes)) {
        if (!hifzMistakes.some((m) => m.wid === wid)) {
          hifzMistakes.unshift({
            wid, vkey, surah: sNum, surahName: sObj ? sObj.name : "",
            ayah: aNum, page: pageNum, wordText: wordEl.dataset.wtext || "كلمة",
            ayahSnippet: vObj ? vObj.text.slice(0, 80) : "", at: Date.now()
          });
          if (typeof saveHifzMistakes === "function") saveHifzMistakes();
        }
      }
    } catch {}
  }

  async function handlePageCompleted() {
    if (vhTransitioningPage || !vhActive) return;
    playVhTone("page_done");

    if (vhConfig.autoTurnPage && currentPage < 604 && typeof openMushafAtPage === "function") {
      vhTransitioningPage = true;
      const nextP = currentPage + 1;
      syncDockHeaderUI();
      showToast(`أحسنت! أتممت صفحة ${currentPage} — جاري الانتقال لصفحة ${nextP} ✓`);

      stopSpeechEngine();
      await openMushafAtPage(nextP);

      vhPageWords = await waitForPageWordsReady(nextP);
      clearVhWordClasses();
      vhCursorIdx = 0;
      vhUtteranceStartCursor = 0;
      vhConsecutiveMismatches = 0;
      vhLastAlertedWid = "";
      vhTransitioningPage = false;
      vhLastActivityTs = Date.now();

      updateCursorHighlight();
      if (vhActive) startSpeechEngine();
    } else {
      showToast(`ما شاء الله! أتممت الصفحة ${currentPage} بالكامل ✓`);
      finishVoiceHifzSession(true);
    }
  }

  // تنبيه فوري بدون نافذة معطّلة: صوت عالٍ + اهتزاز ثلاثي + علامة حمراء + استكمال تلقائي فور التصحيح
  function triggerInstantMistakeAlert(wordEl, heardPhrase) {
    if (!wordEl || vhTransitioningPage) return;
    const now = Date.now();
    const wid = wordEl.dataset.wid || "";
    if (wid === vhLastAlertedWid && (now - vhLastAlertTs) < 1400) return;
    vhLastAlertedWid = wid;
    vhLastAlertTs = now;

    const expectedText = wordEl.dataset.wtext || "";
    const vkey = wordEl.dataset.vkey || "1:1";
    const [sNum, aNum] = vkey.split(":").map(Number);
    const sObj = SURAHS.find((s) => s.n === sNum);

    playVhTone("error");
    wordEl.classList.remove("vh-cursor");
    wordEl.classList.add("vh-error");
    vhLiveDock.classList.add("is-error-flash");
    setTimeout(() => vhLiveDock.classList.remove("is-error-flash"), 950);

    const stripEl = document.getElementById("vhTranscriptStrip");
    if (stripEl) {
      stripEl.textContent = `✕ خطأ: ${heardPhrase || "أعد الكلمة"} — أعد القراءة أو قل «تلميح»`;
    }

    const mistakeObj = {
      wid, vkey, surah: sNum, surahName: sObj ? sObj.name : String(sNum),
      ayah: aNum, page: currentPage, expectedWord: expectedText, heardWord: heardPhrase || "—"
    };
    if (!vhSessionStats.mistakes.some((m) => m.wid === wid)) {
      vhSessionStats.mistakes.push(mistakeObj);
    }
    recordMistakeToMushafBank(wordEl);

vhUtteranceStartCursor = vhCursorIdx;
    vhLastActivityTs = Date.now();
    setTimeout(() => {
      if (!vhActive || vhTransitioningPage) return;
      wordEl.classList.remove("vh-error");
      updateCursorHighlight();
    }, 900);
  }

  function checkAndRunVoiceCommand(normPhrase, expectedWordNorm) {
    if (!vhConfig.voiceCommands || !normPhrase) return false;
    if (expectedWordNorm && simScore(normPhrase, expectedWordNorm) >= 0.75) return false;

    if (normPhrase === "تلميح" || normPhrase === "افتح الكلمه" || normPhrase === "الكلمه التاليه") {
      const cur = vhPageWords[vhCursorIdx];
      if (cur && !vhLocatingMode) revealHintWord(cur, vhConfig.silenceWhisper);
      return true;
    }
    if (normPhrase === "اعد الايه" || normPhrase === "اسمع الايه" || normPhrase === "اقرا الايه") {
      const cur = vhPageWords[vhCursorIdx] || vhPageWords[Math.max(0, vhCursorIdx - 1)];
      if (cur?.dataset.vkey) playGuideAyahForKey(cur.dataset.vkey, true);
      return true;
    }
    if (normPhrase === "توقف" || normPhrase === "ايقاف" || normPhrase === "خلاص" || normPhrase === "انهاء") {
      finishVoiceHifzSession(true);
      return true;
    }
    return false;
  }

function stripAlreadyMatchedPrefix(finalNormTokens) {
    if (vhCursorIdx <= vhUtteranceStartCursor || !finalNormTokens.length) return finalNormTokens;
    // إذا كانت الجملة تبدأ مباشرة بالكلمة المطلوبة عند المؤشر الحالي فلا تقصّ منها شيئاً
    const curEl = vhPageWords[vhCursorIdx];
    if (curEl) {
      const curSim = quranWordSimilarity(finalNormTokens[0], curEl.dataset.wtext || "");
      if (curSim >= 0.72) {
        if (finalNormTokens.length === 1) {
          const prevText = vhPageWords[vhCursorIdx - 1]?.dataset.wtext || "";
          if (quranWordSimilarity(finalNormTokens[0], prevText) < 0.72) return finalNormTokens;
        } else if (vhCursorIdx + 1 < vhPageWords.length &&
          quranWordSimilarity(finalNormTokens[1], vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.72) {
          return finalNormTokens;
        }
      }
    }
    const matchedWindow = vhPageWords.slice(vhUtteranceStartCursor, vhCursorIdx);
    const mLen = matchedWindow.length;

    // 1) البحث العكسي من آخر كلمة تم كشفها (يلتقط القراءة السريعة فوراً حتى لو عدّل المتصفح كلمة سابقة)
    for (let t = finalNormTokens.length - 1; t >= 0; t--) {
      const lastExp = matchedWindow[mLen - 1].dataset.wtext || "";
      if (quranWordSimilarity(finalNormTokens[t], lastExp) >= 0.68) {
        if (mLen === 1 || t === 0) return finalNormTokens.slice(t + 1);
        if (quranWordSimilarity(finalNormTokens[t - 1], matchedWindow[mLen - 2].dataset.wtext || "") >= 0.65) {
          return finalNormTokens.slice(t + 1);
        }
        if (mLen >= 3 && quranWordSimilarity(finalNormTokens[t - 1], matchedWindow[mLen - 3].dataset.wtext || "") >= 0.68) {
          return finalNormTokens.slice(t + 1);
        }
      }
      if (t > 0 && quranWordSimilarity(finalNormTokens[t - 1] + finalNormTokens[t], lastExp) >= 0.68) {
        return finalNormTokens.slice(t + 1);
      }
    }

    // 2) مطابقة أمامية مرنة
    let tIdx = 0, wIdx = 0, lastConsumedT = -1;
    while (tIdx < finalNormTokens.length && wIdx < mLen) {
      const tok = finalNormTokens[tIdx];
      let foundW = -1;
      for (let look = wIdx; look < Math.min(mLen, wIdx + 5); look++) {
        if (quranWordSimilarity(tok, matchedWindow[look].dataset.wtext || "") >= 0.65) {
          foundW = look;
          break;
        }
      }
      if (foundW >= 0) { lastConsumedT = tIdx; wIdx = foundW + 1; tIdx++; continue; }
      if (tIdx + 1 < finalNormTokens.length &&
        quranWordSimilarity(tok + finalNormTokens[tIdx + 1], matchedWindow[wIdx].dataset.wtext || "") >= 0.65) {
        lastConsumedT = tIdx + 1; wIdx++; tIdx += 2; continue;
      }
      tIdx++;
    }
    return lastConsumedT >= 0 ? finalNormTokens.slice(lastConsumedT + 1) : finalNormTokens;
  }

  function pickBestTranscriptAlternative(res) {
    const primary = (res[0]?.transcript || "").trim();
    if (!res || res.length <= 1 || vhLocatingMode || !vhPageWords.length) return primary;

    const upcoming = vhPageWords.slice(vhCursorIdx, vhCursorIdx + 7).map((el) => el.dataset.wtext || "");
    if (!upcoming.length) return primary;

    let bestText = primary;
    let bestScore = -1;
    const altCount = Math.min(5, res.length);

    for (let a = 0; a < altCount; a++) {
      const cand = (res[a]?.transcript || "").trim();
      const toks = normalizeQuranic(cand).split(" ").filter(Boolean);
      if (!toks.length) continue;

      let score = 0;
      let wPtr = 0;
      for (let t = 0; t < toks.length; t++) {
        for (let look = wPtr; look < Math.min(upcoming.length, wPtr + 3); look++) {
          const sc = quranWordSimilarity(toks[t], upcoming[look]);
          if (sc >= 0.72) {
            score += sc;
            wPtr = look + 1;
            break;
          }
        }
      }
      score -= a * 0.015;
      if (score > bestScore) {
        bestScore = score;
        bestText = cand;
      }
    }
    return bestText;
  }

function extractResultAlternatives(res) {
    const out = [];
    if (!res) return out;
    const count = Math.min(5, res.length);
    for (let a = 0; a < count; a++) {
      const norm = normalizeQuranic(res[a]?.transcript || "");
      if (norm) out.push(norm.split(" ").filter(Boolean));
    }
    return out;
  }

  function matchesUnconsumedAlternative(unconsumedAlts, expectedText, threshold) {
    if (!unconsumedAlts || !unconsumedAlts.length) return false;
    for (const toks of unconsumedAlts) {
      const limit = Math.min(toks.length, 4);
      for (let t = 0; t < limit; t++) {
        if (quranWordSimilarity(toks[t], expectedText) >= threshold) return true;
        if (t + 1 < limit && quranWordSimilarity(toks[t] + toks[t + 1], expectedText) >= threshold) return true;
      }
    }
    return false;
  }

  function processSpokenTokens(rawWords, isFinal, unconsumedAlts = []) {
    if (!vhActive || vhPausedForAudio || vhTransitioningPage || !rawWords.length) return;
    vhLastActivityTs = Date.now();

    const normalizedPhrase = normalizeQuranic(rawWords.join(" "));
    let normWords = normalizedPhrase ? normalizedPhrase.split(" ").filter(Boolean) : [];
    if (!normWords.length) return;

    if (isFinal && normWords.length <= 3) {
      const curExpNorm = normalizeQuranic(vhPageWords[vhCursorIdx]?.dataset.wtext || "");
      if (checkAndRunVoiceCommand(normWords.join(" "), curExpNorm)) return;
    }

if (vhLocatingMode) {
      if (isFinal) {
        vhLocateBuffer = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-22);
        tryAutoLocateAyah(vhLocateBuffer, true);
      } else {
        const tempBuf = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-22);
        tryAutoLocateAyah(tempBuf, false);
      }
      return;
    }

    if (!vhPageWords.length) {
      vhPageWords = collectCurrentPageWords();
      if (!vhPageWords.length) return;
    }

    const firstExpNorm = normalizeQuranic(vhPageWords[vhCursorIdx]?.dataset.wtext || "");
    if (firstExpNorm !== "بسم") {
      const withoutIntro = stripSpokenIntro(normWords.join(" "));
      if (!withoutIntro) return;
      normWords = withoutIntro.split(" ").filter(Boolean);
    }

    let i = 0;

    while (i < normWords.length && vhCursorIdx < vhPageWords.length) {
      const spk = normWords[i];
      const curEl = vhPageWords[vhCursorIdx];
      const expText = curEl.dataset.wtext || "";
      const expNorm = normalizeQuranic(expText);
      const threshold = getMatchThreshold(vhConfig.sensitivity, expNorm.length);

      // 1) مطابقة مباشرة
      if (quranWordSimilarity(spk, expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      // 2) دمج كلمتين منطوقتين في كلمة عثمانية واحدة (مثل: يا أيها = يأيها)
      if (i + 1 < normWords.length && quranWordSimilarity(spk + normWords[i + 1], expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i += 2;
        continue;
      }

      // 3) دمج 3 كلمات منطوقة في كلمة عثمانية واحدة (مثل: يا ابن أم = يبنؤم)
      if (i + 2 < normWords.length &&
        quranWordSimilarity(spk + normWords[i + 1] + normWords[i + 2], expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i += 3;
        continue;
      }

      // 4) دمج كلمتين عثمانيتين في كلمة منطوقة واحدة (مثل: من ما = مما، من ربهم = مربهم)
      if (vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        const mergedExp = expNorm + normalizeQuranic(nextEl.dataset.wtext || "");
        if (quranWordSimilarity(spk, mergedExp) >= threshold) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }

      // 5) تمرير الحروف والأدوات القصيرة جداً إذا طابقت الكلمة التي تليها
      if (vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        if ((SMALL_PARTICLES.has(expNorm) || expNorm.length <= 2) &&
          quranWordSimilarity(spk, nextEl.dataset.wtext || "") >= 0.78) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }

      // 6) تجاهل إعادة آخر 3 كلمات عند أخذ النفس أو تكرار متصفح أندرويد
      if (vhCursorIdx > 0) {
        let isBreathRepeat = false;
        for (let back = 1; back <= Math.min(3, vhCursorIdx); back++) {
          if (quranWordSimilarity(spk, vhPageWords[vhCursorIdx - back].dataset.wtext || "") >= 0.72) {
            isBreathRepeat = true;
            break;
          }
        }
        if (isBreathRepeat) {
          i++;
          continue;
        }
      }
// 6.5) تخطي تلقائي لأي رمز وقف غير منطوق (بلا صوت) بمجرد نطق الكلمة التي تليه
      if (vhPageHasAudio && !curEl.dataset.waudio && vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        if (quranWordSimilarity(spk, nextEl.dataset.wtext || "") >= 0.72) {
          curEl.classList.remove("vh-cursor", "vh-error");
          curEl.classList.add("vh-symbol");
          vhCursorIdx++;
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }
      // في النتائج المؤقتة (أثناء الكلام): نكشف الصحيح فوراً ولا نغلطك أبداً قبل اكتمال الجملة
      if (!isFinal) {
        i++;
        continue;
      }

      // 7) فحص بدائل جوجل الخمسة قبل اعتبارها خطأ
      if (matchesUnconsumedAlternative(unconsumedAlts, expText, threshold)) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      // 8) تعافي ذكي إذا أخطأ جوجل في كلمة وسط قراءة متصلة صحيحة لما بعدها
      if (vhCursorIdx + 1 < vhPageWords.length && i + 1 < normWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        const nextMatches = quranWordSimilarity(normWords[i + 1], nextEl.dataset.wtext || "") >= 0.78;
        const partialCur = quranWordSimilarity(spk, expText) >= 0.45;
        const twoAheadMatch = vhCursorIdx + 2 < vhPageWords.length &&
          i + 2 < normWords.length &&
          quranWordSimilarity(normWords[i + 2], vhPageWords[vhCursorIdx + 2].dataset.wtext || "") >= 0.78;

        if (nextMatches && (partialCur || twoAheadMatch)) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i += 2;
          continue;
        }
      }

      // 9) منع التعليق اللانهائي على كلمة عاجز محرك جوجل عن فهمها
      const curWid = curEl.dataset.wid || String(vhCursorIdx);
      if (vhSameWordFailWid === curWid && vhSameWordFailCount >= 2 && quranWordSimilarity(spk, expText) >= 0.45) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      // 10) كشف الخطأ الحقيقي (فقط بعد استقرار النتيجة النهائية)
      const skippedToNext = vhCursorIdx + 1 < vhPageWords.length &&
        quranWordSimilarity(spk, vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.82;

      const isRealMismatch = skippedToNext || spk.length >= 3 || vhConsecutiveMismatches >= 2;
      if (isRealMismatch) {
        if (vhSameWordFailWid === curWid) vhSameWordFailCount++;
        else {
          vhSameWordFailWid = curWid;
          vhSameWordFailCount = 1;
        }

        // بعد محاولتين فاشلتين على نفس الكلمة: نكشفها كتلميح في الثالثة بدل حبس المستخدم
        if (vhSameWordFailCount >= 3) {
          vhSameWordFailWid = "";
          vhSameWordFailCount = 0;
          revealHintWord(curEl, false);
          i++;
          continue;
        }

        vhConsecutiveMismatches = 0;
        const errLabel = skippedToNext ? `تخطّيت كلمة (نطقت: ${spk})` : spk;
        triggerInstantMistakeAlert(curEl, errLabel);
        return;
      } else {
        vhConsecutiveMismatches++;
      }

      i++;
    }

    if (vhCursorIdx >= vhPageWords.length && vhPageWords.length > 0) {
      handlePageCompleted();
    }
  }

  function markCursorWordCorrect(wordEl) {
    wordEl.classList.remove("vh-cursor", "vh-error");
    wordEl.classList.add("vh-correct");
    vhSessionStats.correctWords++;
    vhCursorIdx++;
    vhConsecutiveMismatches = 0;
    vhPendingInterimErr = null;
    vhSameWordFailWid = "";
    vhSameWordFailCount = 0;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
  }

  // ================= 10. WEB SPEECH RECOGNITION ENGINE (5-ALTERNATIVES LEVEL MAX) =================
  function startSpeechEngine() {
    if (!SpeechRecClass || !vhActive || vhPausedForAudio || vhTransitioningPage) return;
    stopSpeechEngine();

    try {
      const rec = new SpeechRecClass();
      rec.lang = vhConfig.lang || "ar-SA";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 5;

      vhRecognition = rec;
      vhLastFinalResultIdx = 0;
      vhUtteranceStartCursor = vhCursorIdx;

      rec.onstart = () => {
        vhListening = true;
        vhLastFinalResultIdx = 0;
        vhUtteranceStartCursor = vhCursorIdx;
        syncDockHeaderUI();
      };
      rec.onsoundstart = () => { vhLastActivityTs = Date.now(); };
      rec.onspeechstart = () => { vhLastActivityTs = Date.now(); };

      rec.onresult = (event) => {
        if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
        vhLastActivityTs = Date.now();

        const newFinalResults = [];
        const interimResList = [];

        // قراءة النتائج الجديدة فقط من آخر موضع نهائي بدون إعادة لمس الجمل القديمة
        for (let r = vhLastFinalResultIdx; r < event.results.length; r++) {
          const res = event.results[r];
          if (res.isFinal) {
            newFinalResults.push(res);
            vhLastFinalResultIdx = r + 1;
          } else {
            interimResList.push(res);
          }
        }

        const lastRes = event.results[event.results.length - 1];
        const stripEl = document.getElementById("vhTranscriptStrip");
        if (stripEl && lastRes?.[0]?.transcript) {
          const lastWords = lastRes[0].transcript.trim().split(/\s+/).slice(-7).join(" ");
          stripEl.textContent = `« ${lastWords} »`;
        }

        // 1) معالجة النتائج النهائية (كشف الكلمات + فحص البدائل + التنبيه عند الخطأ الحقيقي)
        for (const res of newFinalResults) {
          if (!vhActive || vhPausedForAudio || vhTransitioningPage) break;
          const alts = extractResultAlternatives(res);
          const bestTxt = pickBestTranscriptAlternative(res);
          const rawTokens = bestTxt ? bestTxt.split(/\s+/).filter(Boolean) : [];
          if (!rawTokens.length) continue;

          if (vhLocatingMode) {
            processSpokenTokens(rawTokens, true, alts);
          } else {
            const normFinals = normalizeQuranic(rawTokens.join(" ")).split(" ").filter(Boolean);
            const unconsumedFinals = stripAlreadyMatchedPrefix(normFinals);
            const unconsumedAlts = alts
              .map((toks) => stripAlreadyMatchedPrefix(toks))
              .filter((toks) => toks.length > 0);
            vhUtteranceStartCursor = vhCursorIdx;
            if (unconsumedFinals.length > 0) {
              processSpokenTokens(unconsumedFinals, true, unconsumedAlts);
              vhUtteranceStartCursor = vhCursorIdx;
            }
          }
        }

        // 2) معالجة النتائج المؤقتة (للكشف الفوري السريع للكلمات الصحيحة فقط بدون تغليط)
        if (interimResList.length && !vhPausedForAudio && !vhTransitioningPage) {
          const interimText = interimResList
            .map((res) => pickBestTranscriptAlternative(res))
            .join(" ")
            .trim();
          if (interimText) {
            const normInterim = normalizeQuranic(interimText).split(" ").filter(Boolean);
            const freshInterim = vhLocatingMode ? normInterim : stripAlreadyMatchedPrefix(normInterim);
            if (freshInterim.length > 0) {
              processSpokenTokens(freshInterim, false, []);
            }
          }
        }
      };

      rec.onerror = (event) => {
        const err = event.error;
        if (err === "not-allowed" || err === "service-not-allowed") {
          vhListening = false;
          syncDockHeaderUI();
          showToast("يرجى السماح بصلاحية المايكروفون لتشغيل المراجعة الصوتية.");
        }
      };

      rec.onend = () => {
        vhListening = false;
        syncDockHeaderUI();
        if (vhActive && !vhPausedForAudio && !vhTransitioningPage && vhRecognition === rec) {
          clearTimeout(vhRestartTimer);
          vhRestartTimer = setTimeout(() => {
            if (vhActive && !vhPausedForAudio && !vhTransitioningPage) startSpeechEngine();
          }, 220);
        }
      };

      rec.start();
    } catch {
      vhListening = false;
      syncDockHeaderUI();
    }
  }

  function stopSpeechEngine() {
    clearTimeout(vhRestartTimer);
    vhRestartTimer = null;
    vhListening = false;
    if (vhRecognition) {
      const r = vhRecognition;
      vhRecognition = null;
      try { r.onend = null; r.stop(); } catch {}
    }
    syncDockHeaderUI();
  }

  // ================= 11 & 12. ONE-TAP START, FINISH, REPORT & SWIPE SUPPORT =================
  function startVoiceHifzSession() {
    if (!SpeechRecClass) {
      if (typeof showToast === "function") {
        showToast("متصفحك الحالي لا يدعم التعرف الصوتي — افتح التطبيق على Chrome أو Edge أو Safari.");
      }
      return;
    }

    unlockVhAudioAndHaptics();
acquireVhWakeLock();
    vhPendingInterimErr = null;
    if (typeof stopAudio === "function") stopAudio();
    if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") {
      setHifzModeActive(false);
    }

    vhActive = true;
    vhPausedForAudio = false;
    vhTransitioningPage = false;
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhLocatingMode = true;
    vhLocateBuffer = [];
    vhConsecutiveMismatches = 0;
    vhLastAlertedWid = "";

    vhSessionStats = {
      startedAt: Date.now(),
      correctWords: 0,
      hintedWords: 0,
      mistakes: []
    };

    const appEl = document.getElementById("mushafApp");
    appEl.classList.remove("vh-drill-only", "vh-keep-first");
    appEl.classList.add("vh-active", "controls-hidden");

    clearVhWordClasses();
    vhPageWords = collectCurrentPageWords();
    vhCursorIdx = 0;
    vhUtteranceStartCursor = 0;

    if (typeof ensureFullSearchIndex === "function") ensureFullSearchIndex();

    vhLiveDock.classList.remove("hidden");
    document.getElementById("vhTranscriptStrip").textContent = "اقرأ من أي آية في المصحف...";

    syncDockHeaderUI();
    startSpeechEngine();
    if (vhConfig.silenceAutoHint) startSilenceMonitor();
  }

  function finishVoiceHifzSession(showReport = true) {
    const hadSession = vhActive;
    vhActive = false;
    vhPausedForAudio = false;
    vhTransitioningPage = false;
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhLocatingMode = false;
    stopSilenceMonitor();
    releaseVhWakeLock();
    vhPendingInterimErr = null;
    stopSpeechEngine();
    vhGuideAudio.pause();

    const appEl = document.getElementById("mushafApp");
    appEl.classList.remove("vh-active", "vh-keep-first", "vh-drill-only", "controls-hidden");
    vhLiveDock.classList.add("hidden");
    clearVhWordClasses(document, true);
    syncDockHeaderUI();

    if (showReport && hadSession && (vhSessionStats.correctWords > 0 || vhSessionStats.mistakes.length > 0)) {
      openVhReportModal();
    }
  }

  function openVhReportModal() {
    const totalAttempts = vhSessionStats.correctWords + vhSessionStats.mistakes.length;
    const pct = totalAttempts > 0 ? Math.round((vhSessionStats.correctWords / totalAttempts) * 100) : 100;
    const durSec = Math.max(1, Math.floor((Date.now() - vhSessionStats.startedAt) / 1000));
    const durTxt = `${String(Math.floor(durSec / 60)).padStart(2, "0")}:${String(durSec % 60).padStart(2, "0")}`;

    document.getElementById("vhReportRing").style.setProperty("--vh-pct", String(pct));
    document.getElementById("vhReportPct").textContent = `${pct}%`;
    document.getElementById("vhRepCorrect").textContent = String(vhSessionStats.correctWords);
    document.getElementById("vhRepMistakes").textContent = String(vhSessionStats.mistakes.length);
    document.getElementById("vhRepDuration").textContent = durTxt;
    document.getElementById("vhReportSub").textContent =
      pct >= 90 ? "ما شاء الله! تسميع متقن ومميز" : pct >= 70 ? "أداء طيب — راجع المواضع المسجلة بالأسفل" : "مراجعة موفقة — تم حفظ الأخطاء للمراجعة";

    const listEl = document.getElementById("vhReportMistakesList");
    if (!vhSessionStats.mistakes.length) {
      listEl.innerHTML = `<p style="text-align:center; padding:18px; color:#6ee7b7; font-size:13.5px; font-weight:600;">ممتاز! لم تُسجّل أي أخطاء في هذه الجلسة ✓</p>`;
    } else {
      listEl.innerHTML = vhSessionStats.mistakes.map((m) => `
        <div class="mistake-row-card">
          <div style="flex:1; min-width:0;">
            <div class="mistake-word-pill">${escapeHtml(m.expectedWord)}</div>
            <div style="font-size:11.5px; color:var(--gold);">سورة ${escapeHtml(m.surahName)} • الآية ${m.ayah} (ص ${m.page})</div>
            <div style="font-size:11px; color:var(--ui-muted);">سُمع: «${escapeHtml(m.heardWord)}»</div>
          </div>
          <button type="button" class="jump-tool-btn primary" data-vh-rep-open="${m.page}" data-vh-rep-key="${m.vkey}" style="padding:6px 10px;">فتح</button>
        </div>
      `).join("");

      listEl.querySelectorAll("[data-vh-rep-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          vhReportModal.classList.add("hidden");
          if (typeof openMushafAtPage === "function") {
            openMushafAtPage(Number(btn.dataset.vhRepOpen), btn.dataset.vhRepKey);
          }
        });
      });
    }

    vhReportModal.classList.remove("hidden");
  }

  function playGuideAyahForKey(vkey, resumeAfter = true) {
    if (!vkey || typeof getAyahAudioUrl !== "function") return;
    const [s, a] = vkey.split(":").map(Number);
    const recKey = (typeof currentReciter !== "undefined" && !MUSHAF_RECITERS[currentReciter]?.fullSurahOnly)
      ? currentReciter
      : "husary";
    const url = getAyahAudioUrl(recKey, s, a);
    if (!url) return showToast("الصوت غير متاح حالياً.");

    vhPausedForAudio = true;
    stopSilenceMonitor();
    stopSpeechEngine();
    vhGuideAudio.pause();
    vhGuideAudio.src = url;
    vhGuideAudio.onended = () => {
      if (resumeAfter && vhActive && !vhTransitioningPage) {
        vhPausedForAudio = false;
        vhLastActivityTs = Date.now();
        startSpeechEngine();
        if (vhConfig.silenceAutoHint) startSilenceMonitor();
      }
    };
    vhGuideAudio.play().catch(() => {});
  }

  document.getElementById("vhMicToggleBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    if (vhListening) {
      vhPausedForAudio = true;
      stopSilenceMonitor();
      stopSpeechEngine();
    } else {
      vhPausedForAudio = false;
      vhLastActivityTs = Date.now();
      startSpeechEngine();
      if (vhConfig.silenceAutoHint) startSilenceMonitor();
    }
  });

  document.getElementById("vhFinishBtn")?.addEventListener("click", () => finishVoiceHifzSession(true));
  document.getElementById("closeVhReportBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  document.getElementById("vhCloseReportDoneBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  vhReportModal?.addEventListener("click", (e) => { if (e.target === vhReportModal) vhReportModal.classList.add("hidden"); });
  document.getElementById("vhRestartAgainBtn")?.addEventListener("click", () => {
    vhReportModal.classList.add("hidden");
    startVoiceHifzSession();
  });

  const sliderEl = document.getElementById("mushafSlider");
  if (sliderEl) {
    let tapStart = { x: 0, y: 0, ts: 0 };
    sliderEl.addEventListener("pointerdown", (e) => {
      tapStart = { x: e.clientX, y: e.clientY, ts: Date.now() };
    }, true);

    sliderEl.addEventListener("pointerup", (e) => {
      if (!vhActive) return;
      const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) > 12;
      const held = Date.now() - tapStart.ts >= 430;
      if (moved || held) return;

      const word = e.target.closest(".qcf-word");
      if (word && word.dataset.wend !== "1") {
        e.stopImmediatePropagation();
        vhPageWords = collectCurrentPageWords();
        const idx = vhPageWords.indexOf(word);
        if (idx >= 0) {
          vhLocatingMode = false;
          vhCursorIdx = idx;
          vhUtteranceStartCursor = idx;
          vhConsecutiveMismatches = 0;
          vhLastActivityTs = Date.now();
          updateCursorHighlight();
          showToast("تم تحديد نقطة البدء ✓");
        }
      }
    }, true);

    let vhScrollTimer = null;
    sliderEl.addEventListener("scroll", () => {
      if (!vhActive || vhTransitioningPage) return;
      clearTimeout(vhScrollTimer);
      vhScrollTimer = setTimeout(() => {
        const freshWords = collectCurrentPageWords();
        if (freshWords.length && freshWords[0] !== vhPageWords[0]) {
          vhPageWords = freshWords;
          vhCursorIdx = 0;
          vhUtteranceStartCursor = 0;
          vhConsecutiveMismatches = 0;
          vhLastActivityTs = Date.now();
          updateCursorHighlight();
        }
      }, 220);
    }, { passive: true });
  }

  // ================= 13. RECITATION PACE METER & KHATMAH RECITER MIX =================
  function initShadowingPaceGauge() {
    const durLabel = document.getElementById("shadowDurationCompare");
    const userRow = document.getElementById("shadowUserRow");
    if (!durLabel || !userRow || document.getElementById("shadowPaceMeterCard")) return;

    const meter = document.createElement("div");
    meter.id = "shadowPaceMeterCard";
    meter.className = "pace-meter-card hidden";
    meter.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px;">
        <span style="color:var(--gold); font-weight:700;">مؤشر إيقاع التلاوة وسرعة النَفَس</span>
        <span id="paceBadgeTxt" style="font-weight:700; color:#6ee7b7;">متوازن</span>
      </div>
      <div class="pace-track">
        <div class="pace-needle" id="paceNeedleDot" style="left:50%;"></div>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:10px; color:var(--ui-muted);">
        <span>أبطأ (نَفَس طويل)</span>
        <span>إيقاع الشيخ</span>
        <span>أسرع (احذر خطف المدود)</span>
      </div>
    `;
    userRow.parentElement.insertBefore(meter, userRow.nextSibling);

    const updatePaceFromText = () => {
      const txt = durLabel.textContent || "";
      const nums = txt.match(/(\d+(?:\.\d+)?)\s*ث/g);
      if (!nums || nums.length < 2) {
        meter.classList.add("hidden");
        return;
      }
      const mySec = parseFloat(nums[0]);
      const shSec = parseFloat(nums[1]);
      if (!mySec || !shSec) return;

      meter.classList.remove("hidden");
      const ratio = mySec / shSec;
      const pct = Math.max(6, Math.min(94, Math.round(50 + (1 - ratio) * 110)));
      const needle = document.getElementById("paceNeedleDot");
      const badge = document.getElementById("paceBadgeTxt");
      if (needle) needle.style.left = `${pct}%`;

      if (ratio < 0.78) {
        badge.textContent = "سريع — احذر خطف المدود والغنن";
        badge.style.color = "#fca5a5";
      } else if (ratio > 1.28) {
        badge.textContent = "بطيء — حاول وصل التلاوة وضبط النَفَس";
        badge.style.color = "#7dd3fc";
      } else {
        badge.textContent = "إيقاع متوازن ومطابق للشيخ ✓";
        badge.style.color = "#6ee7b7";
      }
    };

    const obs = new MutationObserver(updatePaceFromText);
    obs.observe(durLabel, { childList: true, characterData: true, subtree: true });
  }

  function initKhatmahReciterMix() {
    const MIX_KEY = "tilawat_reciter_mix_v1";
    const DEFAULT_POOL = ["minsh", "husary", "basit", "afs", "dosr", "maher"];
    let mixState = { enabled: false, interval: "page", pool: ["minsh", "husary", "afs"] };
    try {
      const saved = JSON.parse(localStorage.getItem(MIX_KEY) || "null");
      if (saved && Array.isArray(saved.pool)) mixState = { ...mixState, ...saved };
    } catch {}

    let mixCursor = 0;
    let lastPageSeen = typeof currentPage !== "undefined" ? currentPage : 1;
    let lastRubText = "";

    const saveMix = () => localStorage.setItem(MIX_KEY, JSON.stringify(mixState));

    const mountMixInDrawer = () => {
      const drawerScroll = document.querySelector("#proToolsDrawerModal .sheet-scroll");
      if (!drawerScroll || document.getElementById("drawerReciterMixBox")) return;

      const box = document.createElement("div");
      box.id = "drawerReciterMixBox";
      box.className = "pro-speed-box";
      box.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div>
            <div style="font-size:13px; font-weight:700; color:var(--gold);">🔀 مِكس القراء في الختمات الطويلة</div>
            <div style="font-size:11px; color:var(--ui-muted);">يبدّل القارئ تلقائياً لتجديد التركيز والخشوع</div>
          </div>
          <input type="checkbox" id="mixEnableToggle" ${mixState.enabled ? "checked" : ""} style="width:18px; height:18px; accent-color:var(--gold);" />
        </div>
        <div id="mixDetailsWrap" class="${mixState.enabled ? "" : "hidden"}" style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
            <span style="font-size:11px; color:var(--ui-muted);">التبديل تلقائياً عند:</span>
            <select id="mixIntervalSel" class="reciter-select" style="max-width:155px; padding:4px 8px; font-size:11.5px;">
              <option value="page" ${mixState.interval === "page" ? "selected" : ""}>كل صفحة جديدة</option>
              <option value="rub" ${mixState.interval === "rub" ? "selected" : ""}>كل ربع حزب</option>
            </select>
          </div>
          <div id="mixPoolChips" style="display:flex; flex-wrap:wrap; gap:5px;">
            ${DEFAULT_POOL.map((rk) => {
              const rName = (typeof MUSHAF_RECITERS !== "undefined" && MUSHAF_RECITERS[rk]?.name)
                ? MUSHAF_RECITERS[rk].name.replace("الشيخ ", "").split(" (")[0]
                : rk;
              const sel = mixState.pool.includes(rk) ? "selected" : "";
              return `<button type="button" class="mix-reciter-chip ${sel}" data-mix-rec="${rk}">${rName}</button>`;
            }).join("")}
          </div>
        </div>
      `;
      drawerScroll.appendChild(box);

      const tog = document.getElementById("mixEnableToggle");
      const det = document.getElementById("mixDetailsWrap");
      tog?.addEventListener("change", () => {
        mixState.enabled = tog.checked;
        det?.classList.toggle("hidden", !mixState.enabled);
        saveMix();
        if (typeof showToast === "function") {
          showToast(mixState.enabled ? "تم تفعيل مِكس القراء الذكي 🔀" : "تم إيقاف مِكس القراء");
        }
      });

      document.getElementById("mixIntervalSel")?.addEventListener("change", (e) => {
        mixState.interval = e.target.value;
        saveMix();
      });

      box.querySelectorAll("[data-mix-rec]").forEach((chip) => {
        chip.addEventListener("click", () => {
          const rk = chip.dataset.mixRec;
          if (mixState.pool.includes(rk)) {
            if (mixState.pool.length <= 2) return showToast("اختر قارئين على الأقل للمِكس.");
            mixState.pool = mixState.pool.filter((x) => x !== rk);
            chip.classList.remove("selected");
          } else {
            mixState.pool.push(rk);
            chip.classList.add("selected");
          }
          saveMix();
        });
      });
    };

    mountMixInDrawer();
    setTimeout(mountMixInDrawer, 400);

    const subEl = document.getElementById("surahHeaderSub");
    if (subEl) {
      const obs = new MutationObserver(() => {
        if (!mixState.enabled || mixState.pool.length < 2) return;
        const curP = typeof currentPage !== "undefined" ? currentPage : 1;
        const rubPart = (subEl.textContent || "").split("•")[1]?.trim() || "";

        let shouldRotate = false;
        if (mixState.interval === "page" && curP !== lastPageSeen) shouldRotate = true;
        else if (mixState.interval === "rub" && rubPart && rubPart !== lastRubText) shouldRotate = true;

        lastPageSeen = curP;
        lastRubText = rubPart;
        if (!shouldRotate) return;

        mixCursor = (mixCursor + 1) % mixState.pool.length;
        const nextRec = mixState.pool[mixCursor];
        const recSel = document.getElementById("reciterSelect");
        if (recSel && nextRec && recSel.value !== nextRec) {
          const wasPlaying = typeof isPlaying !== "undefined" && isPlaying;
          recSel.value = nextRec;
          recSel.dispatchEvent(new Event("change"));
          const rLabel = MUSHAF_RECITERS[nextRec]?.name || nextRec;
          if (typeof showToast === "function") showToast(`🔀 مِكس القراء: ${rLabel}`);
          if (wasPlaying && typeof toggleAudio === "function") {
            setTimeout(() => toggleAudio(), 120);
          }
        }
      });
      obs.observe(subEl, { childList: true, characterData: true, subtree: true });
    }
  }

  initShadowingPaceGauge();
  initKhatmahReciterMix();
  setTimeout(() => {
    initShadowingPaceGauge();
    initKhatmahReciterMix();
  }, 500);
})();
