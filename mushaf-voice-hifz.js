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
    "اذ", "لو", "لم", "لن", "يا", "كل", "كم", "به", "له", "لها", "بها", "علي", "الي"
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

  // تحويل الرسم العثماني والإملائي ونطق الحروف المقطعة إلى صورة صوتية موحّدة
  function normalizeQuranic(text = "") {
    let t = String(text || "")
      .replace(/\u0648\u0670/g, "ا")
      .replace(/\u0649\u0670/g, "ي")
      .replace(/\u06E7/g, "ي")
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF-\u06E8\u06EA-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[^\u0621-\u064A\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    for (let i = 0; i < MUQATTAAT_PATTERNS.length; i++) {
      t = t.replace(MUQATTAAT_PATTERNS[i][0], MUQATTAAT_PATTERNS[i][1]);
    }
    return t.replace(/\s+/g, " ").trim();
  }

  // الهيكل الصوتي للكلمة (إزالة الألفات الداخلية لتطابق: ملك/مالك، الرحمن/الرحمان، العلمين/العالمين، هـٰذا/هذا، أولـٰئك/أولئك)
  function toQuranSkeleton(normWord = "") {
    if (!normWord) return "";
    let w = normWord;
    const prefix = w.startsWith("ال") ? "ال" : w.startsWith("ا") ? "ا" : "";
    const rest = w.slice(prefix.length).replace(/ا/g, "");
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
      .replace(/ذ/g, "ز")
      .replace(/ظ/g, "ض")
      .replace(/ث/g, "س")
      .replace(/ص/g, "س")
      .replace(/ط/g, "ت")
      .replace(/ق/g, "ك");
  }

  function quranWordSimilarity(spokenRaw, expectedRaw) {
    const a = normalizeQuranic(spokenRaw);
    const b = normalizeQuranic(expectedRaw);
    if (!a || !b) return 0;
    if (a === b) return 1.0;

    const sa = toQuranSkeleton(a);
    const sb = toQuranSkeleton(b);
    if (sa === sb && sa.length >= 2) return 0.96;

    const rawSim = simScore(a, b);
    const skelSim = (sa.length >= 2 && sb.length >= 2) ? simScore(sa, sb) * 0.95 : 0;

    let phonSim = 0;
    if (vhConfig.sensitivity !== "strict") {
      const pa = toPhoneticRoot(sa || a);
      const pb = toPhoneticRoot(sb || b);
      if (pa === pb && pa.length >= 3) phonSim = 0.90;
      else if (pa.length >= 3 && pb.length >= 3) phonSim = simScore(pa, pb) * 0.88;
    }

    return Math.max(rawSim, skelSim, phonSim);
  }

  function getMatchThreshold(sensitivity) {
    if (sensitivity === "relaxed") return 0.62;
    if (sensitivity === "strict") return 0.84;
    return 0.72; // balanced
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

  // ================= 3. STATE =================
// ================= 3. STATE =================
  const SpeechRecClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const vhConfig = {
    startMode: "page",       // "page" | "range" | "auto_locate"
    rangeStart: 1,
    rangeEnd: 5,
    hideMode: "all",         // "all" | "first"
    onErrorAction: "ask",    // "ask" | "continue"
    sensitivity: "balanced", // "relaxed" | "balanced" | "strict"
    lang: "ar-SA",
    soundAlert: true,
    autoTurnPage: true,
    silenceAutoHint: true,
    silenceTimeoutMs: 4500,
    silenceWhisper: true,
    autoDrillMistakes: true,
    threeLivesMode: false,
    voiceCommands: true
  };

  let vhActive = false;
  let vhListening = false;
  let vhPausedForPrompt = false;
  let vhLocatingMode = false;
  let vhRecognition = null;
  let vhRestartTimer = null;

  let vhPageWords = [];
  let vhCursorIdx = 0;
  let vhLivesRemaining = 3;
  let vhDrillRound = 0;
  let vhDrillErrorVerses = new Set();

  let vhLastActivityTs = 0;
  let vhSilenceCheckTimer = null;
  let vhWhisperAudio = new Audio();
  vhWhisperAudio.crossOrigin = "anonymous";

  let vhSessionStats = {
    startedAt: 0,
    correctWords: 0,
    hintedWords: 0,
    mistakes: []
  };

  let vhProcessedFinalCount = 0;
  let vhUtteranceStartCursor = 0;
  let vhLocateBuffer = [];
  let vhConsecutiveMismatches = 0;
  let vhPendingMistake = null;
  let vhGuideAudio = new Audio();

  // ================= 4. INJECT MODALS & ULTRA-CLEAN FLOATING PILL =================
  const VH_HTML = `
    <!-- 1) نافذة إعداد المراجعة بالتلاوة الصوتية -->
    <div class="modal-backdrop center-modal hidden" id="vhSetupModal">
      <div class="sheet-card" style="max-height:90vh;">
        <div class="sheet-head">
          <div class="sheet-head-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
            <div>
              <h3>المراجعة بالتلاوة الصوتية</h3>
              <div style="font-size:11px; color:var(--ui-muted);">تُخفى الآيات وتظهر بصوتك تلقائياً مع مساعد ذكي</div>
            </div>
          </div>
          <button type="button" class="ctrl-round-btn" id="closeVhSetupBtn">✕</button>
        </div>

        <div class="sheet-scroll" style="gap:10px;">
          <div class="vh-option-group">
            <span class="vh-option-label">1) نطاق التسميع:</span>
            <div class="vh-seg-3" id="vhStartModeRow">
              <button type="button" class="vh-choice-btn active" data-vhstart="page">الوجه الحالي</button>
              <button type="button" class="vh-choice-btn" data-vhstart="range">نطاق آيات</button>
              <button type="button" class="vh-choice-btn" data-vhstart="auto_locate">تحديد تلقائي</button>
            </div>
            <div id="vhRangePickBox" class="hidden" style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:4px; padding:8px 10px; border-radius:12px; background:rgba(0,0,0,0.25); border:1px solid rgba(224,190,116,0.28);">
              <div>
                <div style="font-size:11px; color:var(--ui-muted); margin-bottom:3px;">من آية:</div>
                <select id="vhRangeStartSel" class="reciter-select" style="max-width:100%; padding:5px 8px;"></select>
              </div>
              <div>
                <div style="font-size:11px; color:var(--ui-muted); margin-bottom:3px;">إلى آية:</div>
                <select id="vhRangeEndSel" class="reciter-select" style="max-width:100%; padding:5px 8px;"></select>
              </div>
            </div>
          </div>

          <div class="vh-option-group">
            <span class="vh-option-label">2) إخفاء كلمات المصحف:</span>
            <div class="vh-seg-2" id="vhHideModeRow">
              <button type="button" class="vh-choice-btn active" data-vhhide="all">إخفاء الكل</button>
              <button type="button" class="vh-choice-btn" data-vhhide="first">إبقاء أول كلمة</button>
            </div>
          </div>

          <div class="vh-option-group">
            <span class="vh-option-label">3) عند حدوث خطأ في التلاوة:</span>
            <div class="vh-seg-2" id="vhErrorActionRow">
              <button type="button" class="vh-choice-btn active" data-vherr="ask">توقف وسؤالي</button>
              <button type="button" class="vh-choice-btn" data-vherr="continue">تنبيه ومتابعة</button>
            </div>
          </div>

          <div class="vh-option-group">
            <span class="vh-option-label">4) دقة التصحيح:</span>
            <div class="vh-seg-3" id="vhSensRow">
              <button type="button" class="vh-choice-btn" data-vhsens="relaxed">مرن</button>
              <button type="button" class="vh-choice-btn active" data-vhsens="balanced">متوازن</button>
              <button type="button" class="vh-choice-btn" data-vhsens="strict">صارم</button>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr; gap:6px;">
            <label class="studio-toggle-row" style="padding:8px 10px; font-size:11.5px;">
              <span>🤫 الفتح والهمس التلقائي عند السكوت (4.5 ثوانٍ)</span>
              <input type="checkbox" id="vhSilenceHintChk" checked />
            </label>
            <label class="studio-toggle-row" style="padding:8px 10px; font-size:11.5px;">
              <span>🔁 إعادة الآيات التي أخطأت فيها تلقائياً حتى إتقانها</span>
              <input type="checkbox" id="vhAutoDrillChk" checked />
            </label>
            <label class="studio-toggle-row" style="padding:8px 10px; font-size:11.5px;">
              <span>❤️ تحدي الإتقان (3 محاولات فقط للوجه)</span>
              <input type="checkbox" id="vhThreeLivesChk" />
            </label>
            <label class="studio-toggle-row" style="padding:8px 10px; font-size:11.5px;">
              <span>🗣️ أوامر صوتية («تلميح»، «أعد الآية»، «توقف»)</span>
              <input type="checkbox" id="vhVoiceCmdChk" checked />
            </label>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <label class="studio-toggle-row" style="padding:8px 10px; font-size:11.5px;">
              <span>🔔 صوت تنبيه الخطأ</span>
              <input type="checkbox" id="vhSoundAlertChk" checked />
            </label>
            <label class="studio-toggle-row" style="padding:8px 10px; font-size:11.5px;">
              <span>📄 تقليب الصفحة تلقائياً</span>
              <input type="checkbox" id="vhAutoPageChk" checked />
            </label>
          </div>

          <div>
            <span class="vh-option-label" style="display:block; margin-bottom:4px;">محرك اللغة العربية:</span>
            <select id="vhLangSelect" class="reciter-select" style="max-width:100%; padding:7px 10px;">
              <option value="ar-SA">العربية الفصحى (ar-SA)</option>
              <option value="ar-EG">العربية (مصر — ar-EG)</option>
              <option value="ar-AE">العربية (الإمارات — ar-AE)</option>
            </select>
          </div>
        </div>
<button type="button" class="jump-tool-btn" id="vhTestAlertBtn" style="width:100%; padding:8px; font-size:12px; border-color:rgba(224,190,116,0.4);">
          🔔 تجربة صوت التنبيه والاهتزاز الآن
        </button>
        <button type="button" class="primary-cta" id="vhStartSessionBtn" style="background:linear-gradient(135deg, #10b981, #047857); color:#fff;">
          بدء المراجعة الصوتية
        </button>
      </div>
    </div>

    <!-- 2) كبسولة المايك العائمة العصرية البسيطة -->
    <div class="vh-live-dock hidden" id="vhLiveDock">
      <button type="button" class="vh-mic-btn" id="vhMicToggleBtn" title="إيقاف مؤقت / استكمال">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
      </button>

      <div class="vh-pill-center">
        <div class="vh-pill-top-line">
          <span class="vh-status-title" id="vhStatusTitle">جاري الاستماع...</span>
          <span class="vh-lives-dots hidden" id="vhLivesDots">
            <span class="vh-life-dot"></span>
            <span class="vh-life-dot"></span>
            <span class="vh-life-dot"></span>
          </span>
        </div>
        <div class="vh-transcript-strip" id="vhTranscriptStrip">ابدأ التلاوة بصوت واضح...</div>
      </div>

      <div class="vh-pill-actions">
        <button type="button" class="vh-icon-circle" id="vhMoreMenuBtn" title="أدوات سريعة">
          <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
        </button>
        <button type="button" class="vh-icon-circle end-btn" id="vhFinishBtn" title="إنهاء وعرض التقرير">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>

    <!-- قائمة الأدوات السريعة المنبثقة فوق الكبسولة -->
    <div class="vh-mini-popover hidden" id="vhQuickPopover">
      <button type="button" class="vh-pop-item" id="vhHintBtn">
        <span>كشف الكلمة التالية (تلميح)</span>
        <span style="font-size:11px; color:var(--gold);">«تلميح»</span>
      </button>
      <button type="button" class="vh-pop-item" id="vhHearAyahBtn">
        <span>سماع الآية بصوت الشيخ</span>
        <span style="font-size:11px; color:var(--gold);">«أعد الآية»</span>
      </button>
      <button type="button" class="vh-pop-item" id="vhLocateBtn">
        <span id="vhLocateBtnLabel">الانتقال لآية أخرى بصوتك</span>
        <span style="font-size:11px; color:var(--gold);">🧭</span>
      </button>
    </div>

    <!-- 3) نافذة التنبيه عند الخطأ -->
    <div class="modal-backdrop center-modal hidden" id="vhMistakeModal">
      <div class="sheet-card vh-mistake-card">
        <div class="sheet-head" style="border-bottom-color:rgba(239,68,68,0.28);">
          <div class="sheet-head-title">
            <span style="width:26px;height:26px;border-radius:50%;background:#ef4444;color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px;">✕</span>
            <div>
              <h3 style="color:#fca5a5;">تنبيه: خطأ في التلاوة</h3>
              <div id="vhMistakeMeta" style="font-size:11px; color:var(--ui-muted);">—</div>
            </div>
          </div>
        </div>

        <div class="vh-mistake-compare">
          <div class="vh-compare-box heard">
            <span style="font-size:11px; color:#fca5a5; font-weight:700;">ما سُمع منك</span>
            <div class="vh-compare-word" id="vhMistakeHeard">—</div>
          </div>
          <div class="vh-compare-box expected">
            <span style="font-size:11px; color:#6ee7b7; font-weight:700;">الكلمة الصحيحة (المس للكشف)</span>
            <div class="vh-compare-word blurred" id="vhMistakeExpected" title="اضغط لإظهار الكلمة الصحيحة">—</div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:7px;">
          <button type="button" class="primary-cta" id="vhErrRetryBtn" style="background:linear-gradient(135deg, #10b981, #047857); color:#fff;">
            إعادة قراءة الكلمة والاستمرار
          </button>
          <button type="button" class="sheet-action-btn" id="vhErrRevealContinueBtn" style="justify-content:center; border-color:rgba(224,190,116,0.45); color:var(--gold); font-weight:700;">
            إظهار الكلمة وتخطّيها للاستمرار
          </button>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
            <button type="button" class="jump-tool-btn" id="vhErrListenSheikhBtn" style="padding:9px;">اسمع الآية</button>
            <button type="button" class="jump-tool-btn" id="vhErrStopSessionBtn" style="padding:9px; color:#fca5a5; border-color:rgba(248,113,113,0.45);">إنهاء وتقرير</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 4) نافذة التقرير الختامي -->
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
          <button type="button" class="primary-cta" id="vhRestartAgainBtn">مراجعة جديدة</button>
          <button type="button" class="jump-tool-btn" id="vhCloseReportDoneBtn" style="padding:10px;">إغلاق</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", VH_HTML);

  // ================= 5. WIRE ENTRY BUTTONS (CLEANLY INSIDE ☰ MENU & HIFZ BAR) =================
  function mountVoiceHifzEntryButtons() {
    // 1) داخل قائمة الثلاث شرط (#proToolsDrawerModal) إن كانت موجودة
    const drawerScroll = document.querySelector("#proToolsDrawerModal .sheet-scroll");
    if (drawerScroll && !document.getElementById("drawerVoiceHifzItem")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pro-drawer-item";
      btn.id = "drawerVoiceHifzItem";
      btn.innerHTML = `
        <div class="pro-drawer-icon" style="background:rgba(16,185,129,0.16); border-color:rgba(16,185,129,0.45); color:#6ee7b7;">🎙️</div>
        <div class="pro-drawer-text">
          <span class="pro-drawer-title">المراجعة بالتلاوة الصوتية (ذكي)</span>
          <span class="pro-drawer-sub">تُخفى الآيات وتظهر بصوتك تلقائياً مع تنبيه أحمر عند الخطأ</span>
        </div>
        <span class="pro-drawer-pill" id="drawerVoiceHifzPill">بدء ◀</span>
      `;
      drawerScroll.prepend(btn);
      btn.addEventListener("click", () => {
        document.getElementById("proToolsDrawerModal")?.classList.add("hidden");
        if (vhActive) finishVoiceHifzSession(true);
        else openVhSetupModal();
      });
    }

    // 2) داخل شريط التسميع اليدوي (#hifzControlBar) للوصول السريع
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
        openVhSetupModal();
      });
    }

    // 3) في حال عدم وجود ملف mushaf-pro-addons.js نضيف كبسولة صغيرة نظيفة في الشريط العلوي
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
        else openVhSetupModal();
      });
    }
  }

  mountVoiceHifzEntryButtons();
  setTimeout(mountVoiceHifzEntryButtons, 300);

 // ================= 6. SETUP MODAL CONTROLS =================
  const vhSetupModal = document.getElementById("vhSetupModal");
  const vhLiveDock = document.getElementById("vhLiveDock");
  const vhQuickPopover = document.getElementById("vhQuickPopover");
  const vhMistakeModal = document.getElementById("vhMistakeModal");
  const vhReportModal = document.getElementById("vhReportModal");

  const SVG_MIC_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>`;
  const SVG_PLAY_ICON = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>`;

  function populateVhRangeSelectors() {
    const startSel = document.getElementById("vhRangeStartSel");
    const endSel = document.getElementById("vhRangeEndSel");
    if (!startSel || !endSel || typeof currentSurah === "undefined") return;

    const sObj = currentSurah;
    let html = "";
    for (let a = 1; a <= sObj.ayat; a++) html += `<option value="${a}">الآية ${a}</option>`;
    startSel.innerHTML = html;
    endSel.innerHTML = html;

    const firstVisible = document.querySelector(`#mpage_${currentPage} .qcf-word[data-vkey]`);
    let defStart = 1;
    if (firstVisible) {
      const [fs, fa] = firstVisible.dataset.vkey.split(":").map(Number);
      if (fs === sObj.n) defStart = fa;
    }
    startSel.value = String(defStart);
    endSel.value = String(Math.min(sObj.ayat, defStart + 6));

    startSel.onchange = () => { if (Number(endSel.value) < Number(startSel.value)) endSel.value = startSel.value; };
    endSel.onchange = () => { if (Number(endSel.value) < Number(startSel.value)) startSel.value = endSel.value; };
  }

  function openVhSetupModal() {
    if (!SpeechRecClass) {
      if (typeof showToast === "function") {
        showToast("متصفحك الحالي لا يدعم التعرف الصوتي — افتح التطبيق على Chrome أو Edge أو Safari.");
      }
      return;
    }
    populateVhRangeSelectors();
    vhSetupModal.classList.remove("hidden");
  }

  document.getElementById("closeVhSetupBtn")?.addEventListener("click", () => vhSetupModal.classList.add("hidden"));
  vhSetupModal?.addEventListener("click", (e) => { if (e.target === vhSetupModal) vhSetupModal.classList.add("hidden"); });

  document.querySelectorAll("#vhStartModeRow [data-vhstart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vhConfig.startMode = btn.dataset.vhstart;
      document.querySelectorAll("#vhStartModeRow [data-vhstart]").forEach((b) => b.classList.toggle("active", b === btn));
      document.getElementById("vhRangePickBox")?.classList.toggle("hidden", vhConfig.startMode !== "range");
    });
  });

  document.querySelectorAll("#vhHideModeRow [data-vhhide]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vhConfig.hideMode = btn.dataset.vhhide;
      document.querySelectorAll("#vhHideModeRow [data-vhhide]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("#vhErrorActionRow [data-vherr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vhConfig.onErrorAction = btn.dataset.vherr;
      document.querySelectorAll("#vhErrorActionRow [data-vherr]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("#vhSensRow [data-vhsens]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vhConfig.sensitivity = btn.dataset.vhsens;
      document.querySelectorAll("#vhSensRow [data-vhsens]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // ================= 7. PAGE WORD INDEXING & SILENCE AUTO-HINT ENGINE =================
  function collectCurrentPageWords() {
    const pageEl = document.getElementById(`mpage_${currentPage}`);
    if (!pageEl) return [];
    let words = Array.from(pageEl.querySelectorAll('.qcf-word:not([data-wend="1"])'));

    if (vhConfig.startMode === "range" && typeof currentSurah !== "undefined") {
      const sNum = currentSurah.n;
      words = words.filter((w) => {
        const [ws, wa] = (w.dataset.vkey || "0:0").split(":").map(Number);
        return ws === sNum && wa >= vhConfig.rangeStart && wa <= vhConfig.rangeEnd;
      });
    }
    return words;
  }

  function clearVhWordClasses(scope = document) {
    scope.querySelectorAll(".qcf-word").forEach((el) => {
      el.classList.remove("vh-cursor", "vh-correct", "vh-hinted", "vh-error", "vh-error-shown", "vh-drill-target");
    });
  }

  function updateCursorHighlight() {
    document.querySelectorAll(".qcf-word.vh-cursor").forEach((el) => el.classList.remove("vh-cursor"));
    if (!vhActive || vhLocatingMode) return;
    const target = vhPageWords[vhCursorIdx];
    if (target) target.classList.add("vh-cursor");
    syncDockHeaderUI();
  }

  function renderLivesDotsUI() {
    const dotsWrap = document.getElementById("vhLivesDots");
    if (!dotsWrap) return;
    if (!vhConfig.threeLivesMode) {
      dotsWrap.classList.add("hidden");
      return;
    }
    dotsWrap.classList.remove("hidden");
    dotsWrap.querySelectorAll(".vh-life-dot").forEach((d, idx) => {
      d.classList.toggle("lost", idx >= vhLivesRemaining);
    });
  }

  function syncDockHeaderUI() {
    const statusEl = document.getElementById("vhStatusTitle");
    const micBtn = document.getElementById("vhMicToggleBtn");
    const drawerPill = document.getElementById("drawerVoiceHifzPill");
    const locLabel = document.getElementById("vhLocateBtnLabel");

    if (drawerPill) drawerPill.textContent = vhActive ? "نشط (إنهاء)" : "بدء ◀";
    if (locLabel) locLabel.textContent = vhLocatingMode ? "العودة للتسميع الحالي" : "الانتقال لآية أخرى بصوتك";
    renderLivesDotsUI();

    vhLiveDock.classList.toggle("is-listening", vhListening && !vhLocatingMode);
    vhLiveDock.classList.toggle("is-locating", vhListening && vhLocatingMode);
    micBtn.classList.toggle("listening", vhListening && !vhLocatingMode);
    micBtn.classList.toggle("locating", vhListening && vhLocatingMode);
    micBtn.innerHTML = vhListening ? SVG_MIC_ICON : SVG_PLAY_ICON;

    if (!vhListening) {
      statusEl.textContent = vhPausedForPrompt ? "متوقف مؤقتاً..." : "اضغط للاستكمال";
      return;
    }

    if (vhLocatingMode) {
      statusEl.textContent = "اقرأ 3 كلمات من أي آية...";
      return;
    }

    const drillPrefix = vhDrillRound > 0 ? `إتقان الأخطاء (${vhDrillRound}) • ` : "";
    const curWord = vhPageWords[vhCursorIdx];
    if (curWord?.dataset.vkey) {
      const [sNum, aNum] = curWord.dataset.vkey.split(":").map(Number);
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === sNum) : null;
      statusEl.textContent = `${drillPrefix}${sObj ? sObj.name : sNum} • آية ${aNum}`;
    } else {
      statusEl.textContent = `${drillPrefix}جاري الاستماع...`;
    }
  }

  function startSilenceMonitor() {
    stopSilenceMonitor();
    vhLastActivityTs = Date.now();
    vhSilenceCheckTimer = setInterval(() => {
      if (!vhActive || !vhListening || vhPausedForPrompt || vhLocatingMode) return;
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
    if (!wordEl) return;
    wordEl.classList.remove("vh-cursor");
    wordEl.classList.add("vh-hinted");
    vhSessionStats.hintedWords++;
    vhCursorIdx++;
    vhConsecutiveMismatches = 0;

    if (withWhisper && wordEl.dataset.waudio) {
      vhPausedForPrompt = true;
      stopSpeechEngine();
      vhWhisperAudio.src = `https://audio.qurancdn.com/${wordEl.dataset.waudio}`;
      vhWhisperAudio.volume = 0.72;
      const resumeMic = () => {
        if (vhActive && vhMistakeModal.classList.contains("hidden")) {
          vhPausedForPrompt = false;
          vhLastActivityTs = Date.now();
          startSpeechEngine();
        }
      };
      vhWhisperAudio.onended = resumeMic;
      vhWhisperAudio.onerror = resumeMic;
      vhWhisperAudio.play().catch(resumeMic);
    }

    if (vhCursorIdx >= vhPageWords.length) handleSegmentOrPageCompleted();
    else updateCursorHighlight();
  }

// ================= 8. AUTO-LOCATE ACROSS ALL 604 PAGES =================
  async function tryAutoLocateAyah(spokenWords, isFinal = false) {
    const cleanedStr = stripSpokenIntro(spokenWords.join(" "));
    const cleanWords = cleanedStr ? cleanedStr.split(" ").filter(Boolean) : spokenWords;
    if (!cleanWords.length) return false;

    const firstUniqueSurah = UNIQUE_MUQATTAAT_SURAH[cleanWords[0]] || 0;
    const hasMuqattaah = cleanWords.some((w) => MUQATTAAT_SET.has(w));
    const minNeeded = (firstUniqueSurah && (isFinal || cleanWords.length >= 2)) ? 1 : (hasMuqattaah ? 2 : 3);
    if (cleanWords.length < minNeeded) return false;

    const recent = cleanWords.slice(-6);
    const spokenSkels = recent.map(toQuranSkeleton).filter(Boolean);

    // 1) فحص الصفحة الحالية أولاً
    const pageWordsNow = Array.from(document.querySelectorAll(`#mpage_${currentPage} .qcf-word:not([data-wend="1"])`));
    if (pageWordsNow.length >= minNeeded) {
      let bestLocal = { score: 0, startIdx: 0, matchedLen: 0 };
      for (let i = 0; i <= pageWordsNow.length - minNeeded; i++) {
        let hits = 0;
        const winLen = Math.min(recent.length, pageWordsNow.length - i);
        for (let k = 0; k < winLen; k++) {
          if (quranWordSimilarity(recent[k], pageWordsNow[i + k].dataset.wtext || "") >= 0.72) hits++;
        }
        const ratio = hits / winLen;
        if (hits >= minNeeded && ratio > bestLocal.score) {
          bestLocal = { score: ratio, startIdx: i, matchedLen: winLen };
        }
      }
      if (bestLocal.score >= 0.72) {
        vhPageWords = pageWordsNow;
        for (let k = 0; k < bestLocal.matchedLen; k++) {
          const w = vhPageWords[bestLocal.startIdx + k];
          if (w) { w.classList.add("vh-correct"); vhSessionStats.correctWords++; }
        }
        vhCursorIdx = Math.min(vhPageWords.length, bestLocal.startIdx + bestLocal.matchedLen);
        vhUtteranceStartCursor = vhCursorIdx;
        vhLocatingMode = false;
        vhLocateBuffer = [];
        playVhTone("locate");
        updateCursorHighlight();
        return true;
      }
    }

    // 2) انتقال فوري للسور الفريدة بحروفها المقطعة (يس، طه، كهيعص، المص، المر، طس، ص، ق، ن، عسق)
    if (firstUniqueSurah && (isFinal || cleanWords.length >= 2)) {
      const targetPage = (typeof SURAH_START_PAGES !== "undefined" && SURAH_START_PAGES[firstUniqueSurah - 1])
        ? SURAH_START_PAGES[firstUniqueSurah - 1]
        : 1;
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === firstUniqueSurah) : null;
      vhLocatingMode = false;
      vhLocateBuffer = [];
      playVhTone("locate");
      showToast(`📍 سورة ${sObj ? sObj.name : firstUniqueSurah} • الآية 1 (ص ${targetPage})`);

      if (Number(targetPage) !== Number(currentPage) && typeof openMushafAtPage === "function") {
        await openMushafAtPage(targetPage);
        await new Promise((r) => setTimeout(r, 140));
      }

      vhPageWords = Array.from(document.querySelectorAll(`#mpage_${currentPage} .qcf-word:not([data-wend="1"])`));
      clearVhWordClasses();
      const targetVKey = `${firstUniqueSurah}:1`;
      const firstWordIdx = vhPageWords.findIndex((el) => el.dataset.vkey === targetVKey);
      if (firstWordIdx >= 0) {
        let adv = 0;
        for (let k = 0; k < cleanWords.length && (firstWordIdx + k) < vhPageWords.length; k++) {
          const el = vhPageWords[firstWordIdx + k];
          if (quranWordSimilarity(cleanWords[k], el.dataset.wtext || "") >= 0.70) {
            el.classList.add("vh-correct");
            vhSessionStats.correctWords++;
            adv++;
          } else {
            break;
          }
        }
        vhCursorIdx = Math.min(vhPageWords.length, firstWordIdx + Math.max(1, adv));
      } else {
        vhCursorIdx = 0;
      }
      vhUtteranceStartCursor = vhCursorIdx;
      updateCursorHighlight();
      return true;
    }

    // 3) البحث الشامل في كامل المصحف (تنظيف البسملة + دمج الآية 1 و 2 للحروف المقطعة المشتركة: الم / حم / الر / طسم)
    if (typeof ensureFullSearchIndex !== "function") return false;
    const idxData = await ensureFullSearchIndex();
    if (!Array.isArray(idxData) || !idxData.length) return false;

    let bestGlobal = { score: 0, item: null, matchEndToken: 0 };
    for (let i = 0; i < idxData.length; i++) {
      const item = idxData[i];
      let cleanNorm = stripBismillahNorm(normalizeQuranic(item.t), item.s, item.a);
      const isMuqattaahStart = item.a === 1 && MUQATTAAT_SET.has(cleanNorm);

      if (isMuqattaahStart && idxData[i + 1] && idxData[i + 1].s === item.s) {
        cleanNorm = `${cleanNorm} ${normalizeQuranic(idxData[i + 1].t)}`;
      }

      const ayahTokens = cleanNorm.split(" ").filter(Boolean);
      if (ayahTokens.length < minNeeded) continue;
      const ayahSkels = ayahTokens.map(toQuranSkeleton);

      for (let start = 0; start < ayahSkels.length; start++) {
        let matched = 0, sPtr = 0, aPtr = start;
        while (sPtr < spokenSkels.length && aPtr < ayahSkels.length) {
          if (simScore(spokenSkels[sPtr], ayahSkels[aPtr]) >= 0.75) { matched++; sPtr++; aPtr++; }
          else break;
        }
        if (matched >= minNeeded) {
          const score = matched * 12 + (start === 0 ? 4 : 0) + (item.p === currentPage ? 5 : 0);
          if (score > bestGlobal.score) bestGlobal = { score, item, matchEndToken: aPtr };
        }
      }
    }

    if (!bestGlobal.item) return false;

    const found = bestGlobal.item;
    const targetVKey = `${found.s}:${found.a}`;
    const sObj = SURAHS.find((s) => s.n === found.s);

    vhLocatingMode = false;
    vhLocateBuffer = [];
    playVhTone("locate");
    showToast(`📍 سورة ${sObj ? sObj.name : found.s} • الآية ${found.a} (ص ${found.p})`);

    if (Number(found.p) !== Number(currentPage) && typeof openMushafAtPage === "function") {
      await openMushafAtPage(found.p);
      await new Promise((r) => setTimeout(r, 140));
    }

    vhPageWords = Array.from(document.querySelectorAll(`#mpage_${currentPage} .qcf-word:not([data-wend="1"])`));
    clearVhWordClasses();

    const firstWordIdx = vhPageWords.findIndex((el) => el.dataset.vkey === targetVKey);
    if (firstWordIdx >= 0) {
      const revealCount = Math.max(1, bestGlobal.matchEndToken);
      for (let k = 0; k < revealCount && (firstWordIdx + k) < vhPageWords.length; k++) {
        vhPageWords[firstWordIdx + k].classList.add("vh-correct");
        vhSessionStats.correctWords++;
      }
      vhCursorIdx = Math.min(vhPageWords.length, firstWordIdx + revealCount);
    } else {
      vhCursorIdx = 0;
    }

    vhUtteranceStartCursor = vhCursorIdx;
    updateCursorHighlight();
    return true;
  }

  // ================= 9. MATCHING, VOICE COMMANDS, 3-LIVES & AUTO-DRILL =================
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

  async function handleSegmentOrPageCompleted() {
    const appEl = document.getElementById("mushafApp");

    if (vhConfig.autoDrillMistakes && vhDrillErrorVerses.size > 0) {
      vhDrillRound++;
      const errorKeys = new Set(vhDrillErrorVerses);
      vhDrillErrorVerses.clear();

      clearVhWordClasses();
      appEl.classList.add("vh-drill-only");

      const allPageSpans = Array.from(document.querySelectorAll(`#mpage_${currentPage} .qcf-word:not([data-wend="1"])`));
      const drillWords = [];
      allPageSpans.forEach((el) => {
        if (errorKeys.has(el.dataset.vkey)) {
          el.classList.add("vh-drill-target");
          drillWords.push(el);
        }
      });

      if (drillWords.length > 0) {
        vhPageWords = drillWords;
        vhCursorIdx = 0;
        vhConsecutiveMismatches = 0;
        playVhTone("locate");
        showToast(`🔁 جولة إتقان الأخطاء (${errorKeys.size} آيات) — أعد قراءتها الآن`);
        updateCursorHighlight();
        return;
      }
    }

    appEl.classList.remove("vh-drill-only");
    vhDrillRound = 0;
    playVhTone("page_done");

    if (vhConfig.startMode === "range") {
      showToast("ما شاء الله! أتقنت النطاق المحدد بالكامل ✓");
      finishVoiceHifzSession(true);
      return;
    }

    if (vhConfig.autoTurnPage && currentPage < 604 && typeof openMushafAtPage === "function") {
      showToast(`أتممت صفحة ${currentPage} — جاري الانتقال لصفحة ${currentPage + 1} ✓`);
      const nextP = currentPage + 1;
      await openMushafAtPage(nextP);
      await new Promise((r) => setTimeout(r, 150));
      clearVhWordClasses();
      vhPageWords = collectCurrentPageWords();
      vhCursorIdx = 0;
      vhLivesRemaining = 3;
      vhConsecutiveMismatches = 0;
      updateCursorHighlight();
    } else {
      showToast(`أحسنت! أتممت الصفحة ${currentPage} بالكامل ✓`);
      finishVoiceHifzSession(true);
    }
  }

  function triggerMistakeAlert(wordEl, heardPhrase) {
    if (!wordEl) return;
    const expectedText = wordEl.dataset.wtext || "";
    const vkey = wordEl.dataset.vkey || "1:1";
    const [sNum, aNum] = vkey.split(":").map(Number);
    const sObj = SURAHS.find((s) => s.n === sNum);

    playVhTone("error");
    if (navigator.vibrate) navigator.vibrate([70, 45, 90]);

    wordEl.classList.remove("vh-cursor");
    wordEl.classList.add("vh-error");
    vhLiveDock.classList.add("is-error-flash");
    setTimeout(() => vhLiveDock.classList.remove("is-error-flash"), 900);

    vhDrillErrorVerses.add(vkey);

    const mistakeObj = {
      wid: wordEl.dataset.wid,
      vkey,
      surah: sNum,
      surahName: sObj ? sObj.name : String(sNum),
      ayah: aNum,
      page: currentPage,
      expectedWord: expectedText,
      heardWord: heardPhrase || "—"
    };
    if (!vhSessionStats.mistakes.some((m) => m.wid === mistakeObj.wid)) {
      vhSessionStats.mistakes.push(mistakeObj);
    }
    recordMistakeToMushafBank(wordEl);

    if (vhConfig.threeLivesMode) {
      vhLivesRemaining = Math.max(0, vhLivesRemaining - 1);
      syncDockHeaderUI();
      if (vhLivesRemaining === 0) {
        showToast("❤️ انتهت المحاولات الثلاث — أعد الوجه من بدايته لرفع الإتقان!");
        setTimeout(() => {
          if (!vhActive) return;
          clearVhWordClasses();
          vhDrillErrorVerses.clear();
          vhPageWords = collectCurrentPageWords();
          vhCursorIdx = 0;
          vhLivesRemaining = 3;
          vhConsecutiveMismatches = 0;
          updateCursorHighlight();
        }, 900);
        return;
      }
    } else {
      syncDockHeaderUI();
    }

    if (vhConfig.onErrorAction === "ask") {
      vhPendingMistake = { wordEl, ...mistakeObj };
      vhPausedForPrompt = true;
      stopSpeechEngine();

      document.getElementById("vhMistakeMeta").textContent =
        `سورة ${mistakeObj.surahName} • الآية ${aNum} • صفحة ${currentPage}`;
      document.getElementById("vhMistakeHeard").textContent = heardPhrase || "غير واضح";
      const expEl = document.getElementById("vhMistakeExpected");
      expEl.textContent = expectedText;
      expEl.classList.add("blurred");

      vhMistakeModal.classList.remove("hidden");
    } else {
      wordEl.classList.add("vh-error-shown");
      vhCursorIdx++;
      vhConsecutiveMismatches = 0;
      if (vhCursorIdx >= vhPageWords.length) handleSegmentOrPageCompleted();
      else updateCursorHighlight();
    }
  }

  function checkAndRunVoiceCommand(normPhrase, expectedWordNorm) {
    if (!vhConfig.voiceCommands || !normPhrase) return false;
    if (expectedWordNorm && simScore(normPhrase, expectedWordNorm) >= 0.75) return false;

    if (normPhrase === "تلميح" || normPhrase === "افتح الكلمه" || normPhrase === "الكلمه التاليه") {
      const cur = vhPageWords[vhCursorIdx];
      if (cur && !vhLocatingMode) {
        revealHintWord(cur, vhConfig.silenceWhisper);
        showToast("🗣️ أمر صوتي: تلميح");
      }
      return true;
    }
    if (normPhrase === "اعد الايه" || normPhrase === "اسمع الايه" || normPhrase === "اقرا الايه") {
      const cur = vhPageWords[vhCursorIdx] || vhPageWords[Math.max(0, vhCursorIdx - 1)];
      if (cur?.dataset.vkey) {
        showToast("🗣️ أمر صوتي: سماع الآية");
        playGuideAyahForKey(cur.dataset.vkey, true);
      }
      return true;
    }
    if (normPhrase === "توقف" || normPhrase === "ايقاف" || normPhrase === "خلاص" || normPhrase === "انهاء") {
      showToast("🗣️ أمر صوتي: إنهاء الجلسة");
      finishVoiceHifzSession(true);
      return true;
    }
    return false;
  }

function stripAlreadyMatchedPrefix(finalNormTokens) {
    if (vhCursorIdx <= vhUtteranceStartCursor || !finalNormTokens.length) return finalNormTokens;
    const matchedWindow = vhPageWords.slice(vhUtteranceStartCursor, vhCursorIdx);
    let tIdx = 0;
    let wIdx = 0;
    let lastConsumedT = -1;

    while (tIdx < finalNormTokens.length && wIdx < matchedWindow.length) {
      const tok = finalNormTokens[tIdx];
      let foundW = -1;
      for (let look = wIdx; look < Math.min(matchedWindow.length, wIdx + 3); look++) {
        if (quranWordSimilarity(tok, matchedWindow[look].dataset.wtext || "") >= 0.65) {
          foundW = look;
          break;
        }
      }
      if (foundW >= 0) {
        lastConsumedT = tIdx;
        wIdx = foundW + 1;
        tIdx++;
        continue;
      }
      if (tIdx + 1 < finalNormTokens.length &&
        quranWordSimilarity(tok + finalNormTokens[tIdx + 1], matchedWindow[wIdx].dataset.wtext || "") >= 0.65) {
        lastConsumedT = tIdx + 1;
        wIdx++;
        tIdx += 2;
        continue;
      }
      tIdx++;
    }

    if (lastConsumedT >= 0) return finalNormTokens.slice(lastConsumedT + 1);
    return finalNormTokens;
  }

  function processSpokenTokens(rawWords, isFinal) {
    if (!vhActive || vhPausedForPrompt || !rawWords.length) return;
    vhLastActivityTs = Date.now();

    // توحيد الجملة كاملة أولاً قبل التقسيم حتى تعمل الحروف المقطعة متعددة الكلمات (يا سين -> يس، الف لام ميم -> الم)
    const normalizedPhrase = normalizeQuranic(rawWords.join(" "));
    let normWords = normalizedPhrase ? normalizedPhrase.split(" ").filter(Boolean) : [];
    if (!normWords.length) return;

    if (isFinal && normWords.length <= 3) {
      const curExpNorm = normalizeQuranic(vhPageWords[vhCursorIdx]?.dataset.wtext || "");
      if (checkAndRunVoiceCommand(normWords.join(" "), curExpNorm)) return;
    }

    if (vhLocatingMode) {
      if (isFinal) {
        vhLocateBuffer = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-8);
        tryAutoLocateAyah(vhLocateBuffer, true);
      } else {
        const tempBuf = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-8);
        tryAutoLocateAyah(tempBuf, false);
      }
      return;
    }

    if (!vhPageWords.length) {
      vhPageWords = collectCurrentPageWords();
      if (!vhPageWords.length) return;
    }

    // تجاهل الاستعاذة والبسملة تلقائياً عند بدء السورة إذا لم تكن الكلمة المطلوبة هي «بسم»
    const firstExpNorm = normalizeQuranic(vhPageWords[vhCursorIdx]?.dataset.wtext || "");
    if (firstExpNorm !== "بسم") {
      const withoutIntro = stripSpokenIntro(normWords.join(" "));
      if (!withoutIntro) return;
      normWords = withoutIntro.split(" ").filter(Boolean);
    }

    const threshold = getMatchThreshold(vhConfig.sensitivity);
    let i = 0;

    while (i < normWords.length && vhCursorIdx < vhPageWords.length) {
      const spk = normWords[i];
      const curEl = vhPageWords[vhCursorIdx];
      const expText = curEl.dataset.wtext || "";

      if (quranWordSimilarity(spk, expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      if (i + 1 < normWords.length && quranWordSimilarity(spk + normWords[i + 1], expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i += 2;
        continue;
      }

      if (vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        const mergedExp = normalizeQuranic(expText) + normalizeQuranic(nextEl.dataset.wtext || "");
        if (quranWordSimilarity(spk, mergedExp) >= threshold) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }

      if (vhConfig.sensitivity !== "strict" && vhCursorIdx + 1 < vhPageWords.length) {
        const expNorm = normalizeQuranic(expText);
        const nextEl = vhPageWords[vhCursorIdx + 1];
        if (SMALL_PARTICLES.has(expNorm) && quranWordSimilarity(spk, nextEl.dataset.wtext || "") >= 0.82) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }

      // السماح بتكرار آخر كلمة أو كلمتين بشكل طبيعي عند أخذ النفس دون احتساب خطأ
      if (isFinal && vhCursorIdx > 0) {
        let isBreathRepeat = false;
        for (let back = 1; back <= Math.min(2, vhCursorIdx); back++) {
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

      if (isFinal) {
        vhConsecutiveMismatches++;
        const strongNextMatch = vhCursorIdx + 1 < vhPageWords.length &&
          quranWordSimilarity(spk, vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.82;

        if (strongNextMatch || spk.length >= 3 || vhConsecutiveMismatches >= 2) {
          const heardSlice = strongNextMatch
            ? `تخطّيت الكلمة (نطقت: ${spk})`
            : normWords.slice(Math.max(0, i), i + 2).join(" ");
          vhConsecutiveMismatches = 0;
          triggerMistakeAlert(curEl, heardSlice);
          return;
        }
      }
      i++;
    }

    if (vhCursorIdx >= vhPageWords.length && vhPageWords.length > 0) {
      handleSegmentOrPageCompleted();
    }
  }

  function markCursorWordCorrect(wordEl) {
    wordEl.classList.remove("vh-cursor", "vh-error");
    wordEl.classList.add("vh-correct");
    vhSessionStats.correctWords++;
    vhCursorIdx++;
    vhConsecutiveMismatches = 0;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
  }

  // ================= 10. WEB SPEECH RECOGNITION ENGINE =================
  function startSpeechEngine() {
    if (!SpeechRecClass || !vhActive || vhPausedForPrompt) return;
    stopSpeechEngine();

    try {
      const rec = new SpeechRecClass();
      rec.lang = vhConfig.lang || "ar-SA";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 2;

      vhRecognition = rec;
      vhProcessedFinalCount = 0;
      vhUtteranceStartCursor = vhCursorIdx;

      rec.onstart = () => {
        vhListening = true;
        vhProcessedFinalCount = 0;
        vhUtteranceStartCursor = vhCursorIdx;
        syncDockHeaderUI();
      };

      rec.onresult = (event) => {
        if (!vhActive || vhPausedForPrompt) return;
        vhLastActivityTs = Date.now();
        let allFinalText = "";
        let interimText = "";

        for (let r = 0; r < event.results.length; r++) {
          const res = event.results[r];
          const txt = (res[0]?.transcript || "").trim();
          if (res.isFinal) allFinalText += (allFinalText ? " " : "") + txt;
          else interimText += (interimText ? " " : "") + txt;
        }

        const displayTranscript = (allFinalText + " " + interimText).trim();
        const stripEl = document.getElementById("vhTranscriptStrip");
        if (stripEl && displayTranscript) {
          const lastWords = displayTranscript.split(/\s+/).slice(-7).join(" ");
          stripEl.textContent = `« ${lastWords} »`;
        }

        // 1) عند التوقف لأخذ النفس واستقرار الجملة (isFinal): نستبعد كل الكلمات التي ظهرت بالفعل أثناء interim
        const finalTokens = allFinalText ? allFinalText.split(/\s+/).filter(Boolean) : [];
        if (finalTokens.length > vhProcessedFinalCount) {
          const newFinals = finalTokens.slice(vhProcessedFinalCount);
          vhProcessedFinalCount = finalTokens.length;

          if (vhLocatingMode) {
            processSpokenTokens(newFinals, true);
          } else {
            const normFinals = normalizeQuranic(newFinals.join(" ")).split(" ").filter(Boolean);
            const unconsumedFinals = stripAlreadyMatchedPrefix(normFinals);
            vhUtteranceStartCursor = vhCursorIdx;
            if (unconsumedFinals.length > 0) {
              processSpokenTokens(unconsumedFinals, true);
              vhUtteranceStartCursor = vhCursorIdx;
            }
          }
        }

        // 2) الكشف الفوري للكلمات الصحيحة أثناء القراءة (interim)
        if (interimText && !vhPausedForPrompt) {
          processSpokenTokens(interimText.split(/\s+/).filter(Boolean), false);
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
        if (vhActive && !vhPausedForPrompt && vhRecognition === rec) {
          clearTimeout(vhRestartTimer);
          vhRestartTimer = setTimeout(() => {
            if (vhActive && !vhPausedForPrompt) startSpeechEngine();
          }, 260);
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

  // ================= 11. START / FINISH SESSION =================
  function startVoiceHifzSession() {
    unlockVhAudioAndHaptics();
    vhConfig.soundAlert = Boolean(document.getElementById("vhSoundAlertChk")?.checked);
    vhConfig.autoTurnPage = Boolean(document.getElementById("vhAutoPageChk")?.checked);
    vhConfig.silenceAutoHint = Boolean(document.getElementById("vhSilenceHintChk")?.checked);
    vhConfig.autoDrillMistakes = Boolean(document.getElementById("vhAutoDrillChk")?.checked);
    vhConfig.threeLivesMode = Boolean(document.getElementById("vhThreeLivesChk")?.checked);
    vhConfig.voiceCommands = Boolean(document.getElementById("vhVoiceCmdChk")?.checked);
    vhConfig.lang = document.getElementById("vhLangSelect")?.value || "ar-SA";

    if (vhConfig.startMode === "range") {
      vhConfig.rangeStart = Number(document.getElementById("vhRangeStartSel")?.value || 1);
      vhConfig.rangeEnd = Number(document.getElementById("vhRangeEndSel")?.value || vhConfig.rangeStart);
    }

    vhSetupModal.classList.add("hidden");
    vhQuickPopover?.classList.add("hidden");

    if (typeof stopAudio === "function") stopAudio();
    if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") {
      setHifzModeActive(false);
    }

    vhActive = true;
    vhPausedForPrompt = false;
    vhLocatingMode = vhConfig.startMode === "auto_locate";
    vhLocateBuffer = [];
    vhConsecutiveMismatches = 0;
    vhLivesRemaining = 3;
    vhDrillRound = 0;
    vhDrillErrorVerses.clear();

    vhSessionStats = {
      startedAt: Date.now(),
      correctWords: 0,
      hintedWords: 0,
      mistakes: []
    };

    const appEl = document.getElementById("mushafApp");
    appEl.classList.remove("vh-drill-only");
    appEl.classList.add("vh-active");
    appEl.classList.toggle("vh-keep-first", vhConfig.hideMode === "first");
    appEl.classList.add("controls-hidden");

    clearVhWordClasses();
    vhPageWords = collectCurrentPageWords();
    vhCursorIdx = 0;

    if (vhConfig.startMode === "range") {
      appEl.classList.add("vh-drill-only");
      vhPageWords.forEach((w) => w.classList.add("vh-drill-target"));
    }

    if (vhConfig.startMode === "auto_locate" && typeof ensureFullSearchIndex === "function") {
      ensureFullSearchIndex();
    }

    vhLiveDock.classList.remove("hidden");
    document.getElementById("vhTranscriptStrip").textContent = vhLocatingMode
      ? "اقرأ 3 كلمات من أي آية..."
      : "ابدأ التلاوة بصوت واضح...";

    updateCursorHighlight();
    startSpeechEngine();
    if (vhConfig.silenceAutoHint) startSilenceMonitor();
  }

  function finishVoiceHifzSession(showReport = true) {
    const hadSession = vhActive;
    vhActive = false;
    vhPausedForPrompt = false;
    vhLocatingMode = false;
    stopSilenceMonitor();
    stopSpeechEngine();
    vhGuideAudio.pause();

    const appEl = document.getElementById("mushafApp");
    appEl.classList.remove("vh-active", "vh-keep-first", "vh-drill-only", "controls-hidden");
    vhLiveDock.classList.add("hidden");
    vhQuickPopover?.classList.add("hidden");
    vhMistakeModal.classList.add("hidden");
    clearVhWordClasses();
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

  // ================= 12. CAPSULE, POPOVER & GESTURE LISTENERS =================
  document.getElementById("vhStartSessionBtn")?.addEventListener("click", startVoiceHifzSession);
document.getElementById("vhTestAlertBtn")?.addEventListener("click", () => {
    unlockVhAudioAndHaptics();
    vhConfig.soundAlert = true;
    playVhTone("error");
    if (typeof showToast === "function") showToast("🔔 تم تشغيل صوت التنبيه والاهتزاز");
  });
  document.getElementById("vhMicToggleBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    if (vhListening) {
      vhPausedForPrompt = true;
      stopSilenceMonitor();
      stopSpeechEngine();
    } else {
      vhPausedForPrompt = false;
      startSpeechEngine();
      if (vhConfig.silenceAutoHint) startSilenceMonitor();
    }
  });

  document.getElementById("vhMoreMenuBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    vhQuickPopover?.classList.toggle("hidden");
  });

  document.addEventListener("pointerdown", (e) => {
    if (vhQuickPopover && !vhQuickPopover.classList.contains("hidden")) {
      if (!e.target.closest("#vhQuickPopover") && !e.target.closest("#vhMoreMenuBtn")) {
        vhQuickPopover.classList.add("hidden");
      }
    }
  });

  document.getElementById("vhHintBtn")?.addEventListener("click", () => {
    vhQuickPopover?.classList.add("hidden");
    if (!vhActive || vhLocatingMode) return;
    const cur = vhPageWords[vhCursorIdx];
    if (cur) {
      vhLastActivityTs = Date.now();
      revealHintWord(cur, vhConfig.silenceWhisper);
    }
  });

  function playGuideAyahForKey(vkey, resumeAfter = true) {
    if (!vkey || typeof getAyahAudioUrl !== "function") return;
    const [s, a] = vkey.split(":").map(Number);
    const recKey = (typeof currentReciter !== "undefined" && !MUSHAF_RECITERS[currentReciter]?.fullSurahOnly)
      ? currentReciter
      : "husary";
    const url = getAyahAudioUrl(recKey, s, a);
    if (!url) return showToast("الصوت غير متاح حالياً.");

    const wasListening = vhListening;
    vhPausedForPrompt = true;
    stopSilenceMonitor();
    stopSpeechEngine();
    vhGuideAudio.pause();
    vhGuideAudio.src = url;
    vhGuideAudio.onended = () => {
      if (resumeAfter && vhActive && wasListening && vhMistakeModal.classList.contains("hidden")) {
        vhPausedForPrompt = false;
        vhLastActivityTs = Date.now();
        startSpeechEngine();
        if (vhConfig.silenceAutoHint) startSilenceMonitor();
      }
    };
    vhGuideAudio.play().catch(() => showToast("تعذر تشغيل صوت الآية."));
  }

  document.getElementById("vhHearAyahBtn")?.addEventListener("click", () => {
    vhQuickPopover?.classList.add("hidden");
    const cur = vhPageWords[vhCursorIdx] || vhPageWords[Math.max(0, vhCursorIdx - 1)];
    if (cur?.dataset.vkey) playGuideAyahForKey(cur.dataset.vkey, true);
  });

  document.getElementById("vhLocateBtn")?.addEventListener("click", () => {
    vhQuickPopover?.classList.add("hidden");
    vhLocatingMode = !vhLocatingMode;
    vhLocateBuffer = [];
    if (vhLocatingMode) {
      if (typeof ensureFullSearchIndex === "function") ensureFullSearchIndex();
      document.getElementById("vhTranscriptStrip").textContent = "اقرأ 3 كلمات من أي آية...";
    } else {
      vhPageWords = collectCurrentPageWords();
      updateCursorHighlight();
    }
    syncDockHeaderUI();
  });

  document.getElementById("vhFinishBtn")?.addEventListener("click", () => finishVoiceHifzSession(true));

  document.getElementById("vhMistakeExpected")?.addEventListener("click", (e) => {
    e.target.classList.toggle("blurred");
  });

  document.getElementById("vhErrRetryBtn")?.addEventListener("click", () => {
    vhGuideAudio.pause();
    vhMistakeModal.classList.add("hidden");
    if (vhPendingMistake?.wordEl) vhPendingMistake.wordEl.classList.remove("vh-error");
    vhPendingMistake = null;
    vhPausedForPrompt = false;
    vhConsecutiveMismatches = 0;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
    startSpeechEngine();
    if (vhConfig.silenceAutoHint) startSilenceMonitor();
  });

  document.getElementById("vhErrRevealContinueBtn")?.addEventListener("click", () => {
    vhGuideAudio.pause();
    vhMistakeModal.classList.add("hidden");
    if (vhPendingMistake?.wordEl) vhPendingMistake.wordEl.classList.add("vh-error-shown");
    vhPendingMistake = null;
    vhPausedForPrompt = false;
    vhConsecutiveMismatches = 0;
    vhLastActivityTs = Date.now();
    vhCursorIdx++;
    if (vhCursorIdx >= vhPageWords.length) {
      handleSegmentOrPageCompleted();
    } else {
      updateCursorHighlight();
      startSpeechEngine();
      if (vhConfig.silenceAutoHint) startSilenceMonitor();
    }
  });

  document.getElementById("vhErrListenSheikhBtn")?.addEventListener("click", () => {
    if (vhPendingMistake?.vkey) playGuideAyahForKey(vhPendingMistake.vkey, false);
  });

  document.getElementById("vhErrStopSessionBtn")?.addEventListener("click", () => {
    vhMistakeModal.classList.add("hidden");
    vhPendingMistake = null;
    finishVoiceHifzSession(true);
  });

  document.getElementById("closeVhReportBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  document.getElementById("vhCloseReportDoneBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  vhReportModal?.addEventListener("click", (e) => { if (e.target === vhReportModal) vhReportModal.classList.add("hidden"); });
  document.getElementById("vhRestartAgainBtn")?.addEventListener("click", () => {
    vhReportModal.classList.add("hidden");
    openVhSetupModal();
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
          vhConsecutiveMismatches = 0;
          vhLastActivityTs = Date.now();
          updateCursorHighlight();
          showToast("تم تحديد نقطة البدء ✓");
        }
      }
    }, true);

    let vhScrollTimer = null;
    sliderEl.addEventListener("scroll", () => {
      if (!vhActive || vhLocatingMode || vhConfig.startMode === "range") return;
      clearTimeout(vhScrollTimer);
      vhScrollTimer = setTimeout(() => {
        const freshWords = collectCurrentPageWords();
        if (freshWords.length && freshWords[0] !== vhPageWords[0]) {
          vhPageWords = freshWords;
          vhCursorIdx = 0;
          vhLivesRemaining = 3;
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