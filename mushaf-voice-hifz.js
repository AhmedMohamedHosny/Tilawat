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
  const VH_CSS = `
    /* إخفاء كلمات المصحف أثناء وضع المراجعة الصوتية */
    .mushaf-app.vh-active .qcf-word:not([data-wend="1"]) {
      color: transparent !important;
      background: color-mix(in srgb, var(--mushaf-border, #c9a259) 22%, transparent);
      border-bottom: 1.5px dashed color-mix(in srgb, var(--mushaf-border, #c9a259) 65%, transparent);
      border-radius: 6px;
      transition: color 0.22s ease, background 0.22s ease, border-color 0.22s ease, transform 0.18s ease;
    }

    .mushaf-app.vh-active.vh-keep-first .qcf-word[data-wfirst="1"] {
      color: var(--mushaf-text, #1a1008) !important;
      background: color-mix(in srgb, var(--mushaf-border, #c9a259) 14%, transparent);
      border-bottom: 1.5px solid color-mix(in srgb, var(--mushaf-border, #c9a259) 55%, transparent);
    }

    .mushaf-app.vh-active .qcf-word[data-wend="1"] {
      opacity: 0.62;
    }

    /* الكلمة المتوقعة حالياً (مؤشر نابض هادئ) */
    .mushaf-app.vh-active .qcf-word.vh-cursor {
      background: rgba(224, 190, 116, 0.34) !important;
      border-bottom: 2.5px solid #e0be74 !important;
      box-shadow: 0 0 0 2px rgba(224, 190, 116, 0.32);
      animation: vhCursorPulse 1.3s ease-in-out infinite;
    }

    @keyframes vhCursorPulse {
      0%, 100% { box-shadow: 0 0 0 1px rgba(224, 190, 116, 0.28); }
      50% { box-shadow: 0 0 0 4px rgba(224, 190, 116, 0.45); }
    }

    /* الكلمة التي قرأها المستخدم بشكل صحيح */
    .mushaf-app.vh-active .qcf-word.vh-correct {
      color: var(--mushaf-text, #1a1008) !important;
      background: rgba(16, 185, 129, 0.16) !important;
      border-bottom: 1.5px solid rgba(16, 185, 129, 0.6) !important;
      animation: vhRevealPop 0.24s ease;
    }

    @keyframes vhRevealPop {
      0% { transform: scale(1.09); background: rgba(16, 185, 129, 0.38); }
      100% { transform: scale(1); }
    }

    /* الكلمة المكشوفة بتلميح */
    .mushaf-app.vh-active .qcf-word.vh-hinted {
      color: var(--mushaf-text, #1a1008) !important;
      background: rgba(245, 158, 11, 0.22) !important;
      border-bottom: 2px solid #f59e0b !important;
    }

    /* الكلمة التي أخطأ بها (علامة خطأ حمراء + اهتزاز) */
    .mushaf-app.vh-active .qcf-word.vh-error {
      position: relative;
      background: rgba(239, 68, 68, 0.28) !important;
      border-bottom: 2.5px solid #ef4444 !important;
      box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.42);
      animation: vhShake 0.42s ease-in-out;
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
      box-shadow: 0 2px 6px rgba(239, 68, 68, 0.55);
      z-index: 6;
    }

    @keyframes vhShake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-5px); }
      40% { transform: translateX(5px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
    }

    /* إخفاء شريط التنقل السفلي أثناء التسميع الصوتي لإعطاء مساحة كاملة للشريط الصوتي */
    .mushaf-app.vh-active .mushaf-jump-bar {
      transform: translateX(-50%) translateY(180%) !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    /* الشريط العائم للتسميع الصوتي */
    .vh-live-dock {
      position: fixed;
      bottom: calc(10px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      width: min(600px, calc(100% - 16px));
      z-index: 95;
      background: linear-gradient(145deg, rgba(11, 36, 28, 0.97), rgba(6, 18, 13, 0.99));
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border: 1.5px solid rgba(224, 190, 116, 0.52);
      border-radius: 20px;
      padding: 10px 12px;
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.56);
      display: flex;
      flex-direction: column;
      gap: 8px;
      color: var(--ui-text, #f7f3e8);
    }

    .vh-live-dock.is-listening {
      border-color: #10b981;
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.56), 0 0 18px rgba(16, 185, 129, 0.22);
    }

    .vh-live-dock.is-locating {
      border-color: #f59e0b;
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.56), 0 0 18px rgba(245, 158, 11, 0.25);
    }

    .vh-live-dock.is-error-flash {
      border-color: #ef4444;
      box-shadow: 0 16px 42px rgba(239, 68, 68, 0.35);
    }

    .vh-dock-top {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .vh-mic-btn {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      border: 2px solid rgba(224, 190, 116, 0.55);
      background: linear-gradient(145deg, #eccd82, #c19442);
      color: #081913;
      font-size: 20px;
      cursor: pointer;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: transform 0.15s ease, background 0.2s ease;
    }
    .vh-mic-btn:active { transform: scale(0.92); }
    .vh-mic-btn.listening {
      background: linear-gradient(145deg, #10b981, #047857);
      border-color: #6ee7b7;
      color: #fff;
      animation: vhMicPulse 1.4s infinite;
    }
    .vh-mic-btn.locating {
      background: linear-gradient(145deg, #f59e0b, #b45309);
      border-color: #fde68a;
      color: #fff;
      animation: vhMicPulse 1.1s infinite;
    }

    @keyframes vhMicPulse {
      0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55); }
      70% { box-shadow: 0 0 0 12px rgba(16, 185, 129, 0); }
      100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }

    .vh-dock-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .vh-status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
    }

    .vh-status-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--gold, #e0be74);
    }

    .vh-stats-mini {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 700;
    }

    .vh-pill-ok {
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.18);
      color: #6ee7b7;
      border: 1px solid rgba(16, 185, 129, 0.35);
    }

    .vh-pill-err {
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(239, 68, 68, 0.18);
      color: #fca5a5;
      border: 1px solid rgba(239, 68, 68, 0.38);
    }

    .vh-transcript-strip {
      font-family: "Amiri", serif;
      font-size: 14px;
      color: rgba(247, 243, 232, 0.85);
      background: rgba(0, 0, 0, 0.32);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      padding: 4px 10px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      direction: rtl;
    }

    .vh-dock-actions {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }

    .vh-dock-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.11);
      color: var(--ui-text, #f7f3e8);
      padding: 6px 4px;
      border-radius: 11px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      white-space: nowrap;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .vh-dock-btn:hover {
      background: rgba(224, 190, 116, 0.14);
      border-color: rgba(224, 190, 116, 0.45);
    }
    .vh-dock-btn.danger {
      color: #fca5a5;
      border-color: rgba(248, 113, 113, 0.42);
      background: rgba(248, 113, 113, 0.12);
    }

    /* نافذة الإعداد ونوافذ التنبيه والتقرير */
    .vh-option-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .vh-option-label {
      font-size: 12px;
      font-weight: 700;
      color: var(--gold, #e0be74);
    }
    .vh-seg-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }
    .vh-seg-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }
    .vh-choice-btn {
      padding: 9px 8px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.045);
      color: var(--ui-muted, rgba(247, 243, 232, 0.7));
      font-family: inherit;
      font-size: 12px;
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

    .vh-note-box {
      font-size: 11.5px;
      line-height: 1.7;
      color: rgba(247, 243, 232, 0.75);
      background: rgba(224, 190, 116, 0.08);
      border: 1px dashed rgba(224, 190, 116, 0.35);
      border-radius: 12px;
      padding: 8px 11px;
    }

    /* كارت التنبيه عند الخطأ (الاستمرار أو الإيقاف) */
    .vh-mistake-card {
      border: 1.5px solid rgba(239, 68, 68, 0.75) !important;
      box-shadow: 0 20px 56px rgba(0, 0, 0, 0.72), 0 0 24px rgba(239, 68, 68, 0.24) !important;
    }
    .vh-mistake-compare {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .vh-compare-box {
      padding: 10px;
      border-radius: 13px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .vh-compare-box.heard {
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.38);
    }
    .vh-compare-box.expected {
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.38);
    }
    .vh-compare-word {
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: 22px;
      line-height: 1.6;
      color: #fff;
    }
    .vh-compare-word.blurred {
      filter: blur(7px);
      user-select: none;
      cursor: pointer;
    }

    /* دائرة الدقة في التقرير الختامي */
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
    .vh-score-ring-inner strong {
      font-size: 24px;
      color: var(--gold, #e0be74);
    }
    .vh-report-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .vh-stat-box {
      padding: 9px 6px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.08);
      text-align: center;
    }
    .vh-stat-box strong {
      display: block;
      font-size: 18px;
    }
    .vh-stat-box span {
      font-size: 11px;
      color: var(--ui-muted, rgba(247, 243, 232, 0.65));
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

  // تحويل الرسم العثماني والإملائي إلى صورة صوتية موحّدة
  function normalizeQuranic(text = "") {
    return String(text || "")
      // معالجة الألف الخنجرية بعد الواو (الصلوة -> الصلاة، الزكوة -> الزكاة، الحيوة -> الحياة، مشكوة -> مشكاة)
      .replace(/\u0648\u0670/g, "ا")
      // معالجة الألف المقصورة + خنجرية والياء الصغيرة العثمانية (مثل: إِبۡرَٰهِـۧمَ)
      .replace(/\u0649\u0670/g, "ي")
      .replace(/\u06E7/g, "ي")
      // إزالة التطويل وعلامات الوقف والتشكيل العثماني
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF-\u06E8\u06EA-\u06ED]/g, "")
      // توحيد الهمزات والألفات
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      // حذف أي رموز أو أرقام غير الحروف العربية
      .replace(/[^\u0621-\u064A\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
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
    return Math.max(rawSim, skelSim);
  }

  function getMatchThreshold(sensitivity) {
    if (sensitivity === "relaxed") return 0.62;
    if (sensitivity === "strict") return 0.84;
    return 0.72; // balanced
  }

  // ================= 2. AUDIO ALERT TONES (WEB AUDIO API) =================
  let vhAudioCtx = null;
  function playVhTone(type = "error") {
    if (!vhConfig.soundAlert) return;
    try {
      vhAudioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (vhAudioCtx.state === "suspended") vhAudioCtx.resume();
      const now = vhAudioCtx.currentTime;
      const osc = vhAudioCtx.createOscillator();
      const gain = vhAudioCtx.createGain();

      if (type === "error") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.setValueAtTime(220, now + 0.13);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(gain);
        gain.connect(vhAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "locate") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(vhAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "page_done") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(vhAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch {}
  }

  // ================= 3. STATE =================
  const SpeechRecClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const vhConfig = {
    startMode: "page",       // "page" | "auto_locate"
    hideMode: "all",         // "all" | "first"
    onErrorAction: "ask",    // "ask" (توقف وسؤال الاستمرار/الإيقاف) | "continue" (تنبيه أحمر مع استمرار)
    sensitivity: "balanced", // "relaxed" | "balanced" | "strict"
    lang: "ar-SA",
    soundAlert: true,
    autoTurnPage: true
  };

  let vhActive = false;
  let vhListening = false;
  let vhPausedForPrompt = false;
  let vhLocatingMode = false;
  let vhRecognition = null;
  let vhRestartTimer = null;

  let vhPageWords = [];      // Array of DOM <span> elements on current page (spoken words only)
  let vhCursorIdx = 0;       // Index into vhPageWords
  let vhSessionStats = {
    startedAt: 0,
    correctWords: 0,
    hintedWords: 0,
    mistakes: []             // { wid, vkey, surah, surahName, ayah, page, expectedWord, heardWord }
  };

  // تتبع الكلمات المعالجة في كل جلسة تعرف صوتي لمنع التكرار
  let vhProcessedFinalCount = 0;
  let vhLocateBuffer = [];
  let vhConsecutiveMismatches = 0;
  let vhPendingMistake = null;
  let vhGuideAudio = new Audio();

  // ================= 4. INJECT MODALS & FLOATING DOCK =================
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
              <div style="font-size:11px; color:var(--ui-muted);">تُخفى الآيات وتظهر تلقائياً مع قراءتك مع تنبيه عند الخطأ</div>
            </div>
          </div>
          <button type="button" class="ctrl-round-btn" id="closeVhSetupBtn">✕</button>
        </div>

        <div class="sheet-scroll" style="gap:11px;">
          <div class="vh-option-group">
            <span class="vh-option-label">1) طريقة البدء:</span>
            <div class="vh-seg-2" id="vhStartModeRow">
              <button type="button" class="vh-choice-btn active" data-vhstart="page">🎯 من الصفحة الحالية</button>
              <button type="button" class="vh-choice-btn" data-vhstart="auto_locate">🧭 اقرأ أي آية وسأنتقل إليها</button>
            </div>
          </div>

          <div class="vh-option-group">
            <span class="vh-option-label">2) إخفاء كلمات المصحف:</span>
            <div class="vh-seg-2" id="vhHideModeRow">
              <button type="button" class="vh-choice-btn active" data-vhhide="all">إخفاء الكل</button>
              <button type="button" class="vh-choice-btn" data-vhhide="first">إبقاء أول كلمة من كل آية</button>
            </div>
          </div>

          <div class="vh-option-group">
            <span class="vh-option-label">3) عند حدوث خطأ في التلاوة:</span>
            <div class="vh-seg-2" id="vhErrorActionRow">
              <button type="button" class="vh-choice-btn active" data-vherr="ask">⏸ توقف وسؤالي (استمرار/إيقاف)</button>
              <button type="button" class="vh-choice-btn" data-vherr="continue">🔴 تنبيه أحمر ومتابعة تلقائية</button>
            </div>
          </div>

          <div class="vh-option-group">
            <span class="vh-option-label">4) دقة التصحيح والمطابقة:</span>
            <div class="vh-seg-3" id="vhSensRow">
              <button type="button" class="vh-choice-btn" data-vhsens="relaxed">مرن</button>
              <button type="button" class="vh-choice-btn active" data-vhsens="balanced">متوازن</button>
              <button type="button" class="vh-choice-btn" data-vhsens="strict">صارم</button>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <label class="studio-toggle-row" style="padding:8px 10px; font-size:11.5px;">
              <span>🔔 صوت تنبيه للخطأ</span>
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
              <option value="ar-SA">العربية الفصحى (ar-SA — الأفضل للتلاوة)</option>
              <option value="ar-EG">العربية (مصر — ar-EG)</option>
              <option value="ar-AE">العربية (الإمارات — ar-AE)</option>
            </select>
          </div>

          <div class="vh-note-box">
            💡 <strong>معلومة هامة:</strong> تعمل الميزة مجاناً عبر محرك التعرف الصوتي بالمتصفح (Web Speech API). اقرأ بصوت واضح وسرعة متوسطة؛ ويمكنك لمس أي كلمة مخفية على الصفحة للبدء منها مباشرة.
          </div>
        </div>

        <button type="button" class="primary-cta" id="vhStartSessionBtn" style="background:linear-gradient(135deg, #10b981, #047857); color:#fff;">
          🎙️ بدء المراجعة الصوتية الآن
        </button>
      </div>
    </div>

    <!-- 2) الشريط العائم أثناء المراجعة الصوتية -->
    <div class="vh-live-dock hidden" id="vhLiveDock">
      <div class="vh-dock-top">
        <button type="button" class="vh-mic-btn" id="vhMicToggleBtn" title="إيقاف مؤقت / استكمال المايكروفون">🎙️</button>
        <div class="vh-dock-info">
          <div class="vh-status-row">
            <span class="vh-status-title" id="vhStatusTitle">جاري الاستماع...</span>
            <div class="vh-stats-mini">
              <span class="vh-pill-ok" id="vhOkCounter">✓ 0</span>
              <span class="vh-pill-err" id="vhErrCounter">✕ 0</span>
            </div>
          </div>
          <div class="vh-transcript-strip" id="vhTranscriptStrip">ابدأ التلاوة بصوت واضح...</div>
        </div>
      </div>
      <div class="vh-dock-actions">
        <button type="button" class="vh-dock-btn" id="vhHintBtn" title="كشف الكلمة التالية">💡 تلميح</button>
        <button type="button" class="vh-dock-btn" id="vhHearAyahBtn" title="سماع الآية الحالية من الشيخ">🔊 الآية</button>
        <button type="button" class="vh-dock-btn" id="vhLocateBtn" title="اقرأ أي آية من المصحف للانتقال إليها تلقائياً">🧭 موضع آخر</button>
        <button type="button" class="vh-dock-btn danger" id="vhFinishBtn" title="إنهاء وعرض التقرير">⏹ إنهاء</button>
      </div>
    </div>

    <!-- 3) نافذة التنبيه عند الخطأ (هل تريد الاستمرار أم الإيقاف؟) -->
    <div class="modal-backdrop center-modal hidden" id="vhMistakeModal">
      <div class="sheet-card vh-mistake-card">
        <div class="sheet-head" style="border-bottom-color:rgba(239,68,68,0.28);">
          <div class="sheet-head-title">
            <span style="width:28px;height:28px;border-radius:50%;background:#ef4444;color:#fff;display:grid;place-items:center;font-weight:800;font-size:15px;">✕</span>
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

        <p style="font-size:12.5px; text-align:center; color:var(--ui-text);">هل تودّ الاستمرار في المراجعة أم التوقف الآن؟</p>

        <div style="display:flex; flex-direction:column; gap:7px;">
          <button type="button" class="primary-cta" id="vhErrRetryBtn" style="background:linear-gradient(135deg, #10b981, #047857); color:#fff;">
            🔁 إعادة قراءة الكلمة والاستمرار
          </button>
          <button type="button" class="sheet-action-btn" id="vhErrRevealContinueBtn" style="justify-content:center; border-color:rgba(224,190,116,0.45); color:var(--gold); font-weight:700;">
            👁️ إظهار الكلمة وتخطّيها للاستمرار ←
          </button>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
            <button type="button" class="jump-tool-btn" id="vhErrListenSheikhBtn" style="padding:9px;">🔊 اسمع الآية من الشيخ</button>
            <button type="button" class="jump-tool-btn" id="vhErrStopSessionBtn" style="padding:9px; color:#fca5a5; border-color:rgba(248,113,113,0.45);">⏹ خلاص (إنهاء وتقرير)</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 4) نافذة التقرير الختامي بعد إنهاء المراجعة -->
    <div class="modal-backdrop center-modal hidden" id="vhReportModal">
      <div class="sheet-card" style="max-height:86vh;">
        <div class="sheet-head">
          <div class="sheet-head-title">
            <span style="font-size:20px;">📊</span>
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
          <button type="button" class="primary-cta" id="vhRestartAgainBtn">🎙️ مراجعة جديدة</button>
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
  const vhMistakeModal = document.getElementById("vhMistakeModal");
  const vhReportModal = document.getElementById("vhReportModal");

  function openVhSetupModal() {
    if (!SpeechRecClass) {
      if (typeof showToast === "function") {
        showToast("متصفحك الحالي لا يدعم التعرف الصوتي المجاني — افتح التطبيق على Google Chrome أو Edge أو Safari.");
      }
      return;
    }
    vhSetupModal.classList.remove("hidden");
  }

  document.getElementById("closeVhSetupBtn")?.addEventListener("click", () => vhSetupModal.classList.add("hidden"));
  vhSetupModal?.addEventListener("click", (e) => { if (e.target === vhSetupModal) vhSetupModal.classList.add("hidden"); });

  document.querySelectorAll("#vhStartModeRow [data-vhstart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vhConfig.startMode = btn.dataset.vhstart;
      document.querySelectorAll("#vhStartModeRow [data-vhstart]").forEach((b) => b.classList.toggle("active", b === btn));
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

  // ================= 7. PAGE WORD INDEXING & CURSOR MANAGEMENT =================
  function collectCurrentPageWords() {
    const pageEl = document.getElementById(`mpage_${currentPage}`);
    if (!pageEl) return [];
    return Array.from(pageEl.querySelectorAll('.qcf-word:not([data-wend="1"])'));
  }

  function clearVhWordClasses(scope = document) {
    scope.querySelectorAll(".qcf-word").forEach((el) => {
      el.classList.remove("vh-cursor", "vh-correct", "vh-hinted", "vh-error", "vh-error-shown");
    });
  }

  function updateCursorHighlight() {
    document.querySelectorAll(".qcf-word.vh-cursor").forEach((el) => el.classList.remove("vh-cursor"));
    if (!vhActive || vhLocatingMode) return;
    const target = vhPageWords[vhCursorIdx];
    if (target) {
      target.classList.add("vh-cursor");
    }
    syncDockHeaderUI();
  }

  function syncDockHeaderUI() {
    const statusEl = document.getElementById("vhStatusTitle");
    const okEl = document.getElementById("vhOkCounter");
    const errEl = document.getElementById("vhErrCounter");
    const micBtn = document.getElementById("vhMicToggleBtn");
    const drawerPill = document.getElementById("drawerVoiceHifzPill");

    if (okEl) okEl.textContent = `✓ ${vhSessionStats.correctWords}`;
    if (errEl) errEl.textContent = `✕ ${vhSessionStats.mistakes.length}`;
    if (drawerPill) drawerPill.textContent = vhActive ? "نشط (إنهاء)" : "بدء ◀";

    vhLiveDock.classList.toggle("is-listening", vhListening && !vhLocatingMode);
    vhLiveDock.classList.toggle("is-locating", vhListening && vhLocatingMode);
    micBtn.classList.toggle("listening", vhListening && !vhLocatingMode);
    micBtn.classList.toggle("locating", vhListening && vhLocatingMode);
    micBtn.textContent = vhListening ? "🎙️" : "▶";

    if (!vhListening) {
      statusEl.textContent = vhPausedForPrompt ? "⏸ متوقف لتأكيد الخطأ..." : "⏸ المايكروفون متوقف مؤقتاً (اضغط ▶ للاستكمال)";
      return;
    }

    if (vhLocatingMode) {
      statusEl.textContent = "🧭 اقرأ 3 كلمات من أي آية للانتقال التلقائي...";
      return;
    }

    const curWord = vhPageWords[vhCursorIdx];
    if (curWord?.dataset.vkey) {
      const [sNum, aNum] = curWord.dataset.vkey.split(":").map(Number);
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === sNum) : null;
      statusEl.textContent = `🎙️ استمع • سورة ${sObj ? sObj.name : sNum} • الآية ${aNum}`;
    } else {
      statusEl.textContent = "🎙️ جاري الاستماع لتلاوتك...";
    }
  }

  // ================= 8. AUTO-LOCATE ACROSS ALL 604 PAGES =================
  async function tryAutoLocateAyah(spokenWords) {
    if (spokenWords.length < 3) return false;
    const recent = spokenWords.slice(-6);
    const spokenJoined = recent.join(" ");
    const spokenSkels = recent.map(toQuranSkeleton).filter(Boolean);

    // 1) فحص الصفحة الحالية أولاً لسرعة القفل الفوري
    const pageWordsNow = collectCurrentPageWords();
    if (pageWordsNow.length >= 3) {
      let bestLocal = { score: 0, startIdx: 0, matchedLen: 0 };
      for (let i = 0; i <= pageWordsNow.length - 3; i++) {
        let hits = 0;
        const winLen = Math.min(recent.length, pageWordsNow.length - i);
        for (let k = 0; k < winLen; k++) {
          if (quranWordSimilarity(recent[k], pageWordsNow[i + k].dataset.wtext || "") >= 0.72) {
            hits++;
          }
        }
        const ratio = hits / winLen;
        if (hits >= 3 && ratio > bestLocal.score) {
          bestLocal = { score: ratio, startIdx: i, matchedLen: winLen };
        }
      }
      if (bestLocal.score >= 0.72) {
        vhPageWords = pageWordsNow;
        for (let k = 0; k < bestLocal.matchedLen; k++) {
          const w = vhPageWords[bestLocal.startIdx + k];
          if (w) {
            w.classList.add("vh-correct");
            vhSessionStats.correctWords++;
          }
        }
        vhCursorIdx = Math.min(vhPageWords.length, bestLocal.startIdx + bestLocal.matchedLen);
        vhLocatingMode = false;
        vhLocateBuffer = [];
        playVhTone("locate");
        const refKey = vhPageWords[bestLocal.startIdx]?.dataset.vkey || "";
        const [sN, aN] = refKey.split(":").map(Number);
        const sObj = SURAHS.find((s) => s.n === sN);
        showToast(`📍 تم التعرف على الموضع: سورة ${sObj ? sObj.name : ""} • الآية ${aN} ✓`);
        updateCursorHighlight();
        return true;
      }
    }

    // 2) البحث الشامل في كامل المصحف (6,236 آية / 604 صفحات)
    if (typeof ensureFullSearchIndex !== "function") return false;
    const idxData = await ensureFullSearchIndex();
    if (!Array.isArray(idxData) || !idxData.length) return false;

    let bestGlobal = { score: 0, item: null, matchEndToken: 0 };

    for (let i = 0; i < idxData.length; i++) {
      const item = idxData[i];
      // فحص سريع أولي للسرعة القصوى
      const ayahTokens = normalizeQuranic(item.t).split(" ").filter(Boolean);
      if (ayahTokens.length < 2) continue;

      const ayahSkels = ayahTokens.map(toQuranSkeleton);
      // إيجاد أطول تطابق متسلسل داخل الآية
      for (let start = 0; start < ayahSkels.length; start++) {
        let matched = 0;
        let sPtr = 0;
        let aPtr = start;
        while (sPtr < spokenSkels.length && aPtr < ayahSkels.length) {
          const sc = simScore(spokenSkels[sPtr], ayahSkels[aPtr]);
          if (sc >= 0.75) {
            matched++;
            sPtr++;
            aPtr++;
          } else {
            break;
          }
        }
        if (matched >= 3) {
          const score = matched * 10 + (start === 0 ? 3 : 0) + (item.p === currentPage ? 4 : 0);
          if (score > bestGlobal.score) {
            bestGlobal = { score, item, matchEndToken: aPtr };
          }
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
    showToast(`📍 تم العثور على سورة ${sObj ? sObj.name : found.s} • الآية ${found.a} (صفحة ${found.p}) ✓`);

    // الانتقال التلقائي للصفحة المطلوبة دون إيقاف جلسة التسميع الصوتي
    if (Number(found.p) !== Number(currentPage) && typeof openMushafAtPage === "function") {
      await openMushafAtPage(found.p);
      await new Promise((r) => setTimeout(r, 120));
    }

    vhPageWords = collectCurrentPageWords();
    clearVhWordClasses();

    const firstWordIdx = vhPageWords.findIndex((el) => el.dataset.vkey === targetVKey);
    if (firstWordIdx >= 0) {
      const revealCount = Math.max(1, bestGlobal.matchEndToken);
      for (let k = 0; k < revealCount && (firstWordIdx + k) < vhPageWords.length; k++) {
        if (vhPageWords[firstWordIdx + k].dataset.vkey !== targetVKey) break;
        vhPageWords[firstWordIdx + k].classList.add("vh-correct");
        vhSessionStats.correctWords++;
      }
      vhCursorIdx = Math.min(vhPageWords.length, firstWordIdx + revealCount);
    } else {
      vhCursorIdx = 0;
    }

    updateCursorHighlight();
    return true;
  }

  // ================= 9. REAL-TIME RECITATION MATCHING & MISTAKE HANDLING =================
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
            wid,
            vkey,
            surah: sNum,
            surahName: sObj ? sObj.name : "",
            ayah: aNum,
            page: pageNum,
            wordText: wordEl.dataset.wtext || "كلمة",
            ayahSnippet: vObj ? vObj.text.slice(0, 80) : "",
            at: Date.now()
          });
          if (typeof saveHifzMistakes === "function") saveHifzMistakes();
        }
      }
    } catch {}
  }

  async function handlePageCompleted() {
    playVhTone("page_done");
    if (vhConfig.autoTurnPage && currentPage < 604 && typeof openMushafAtPage === "function") {
      showToast(`ما شاء الله! أتممت صفحة ${currentPage} — جاري الانتقال لصفحة ${currentPage + 1} ✓`);
      const nextP = currentPage + 1;
      await openMushafAtPage(nextP);
      await new Promise((r) => setTimeout(r, 150));
      vhPageWords = collectCurrentPageWords();
      vhCursorIdx = 0;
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

    // 1) صوت التنبيه + الاهتزاز + العلامة الحمراء على الكلمة
    playVhTone("error");
    if (navigator.vibrate) navigator.vibrate([70, 45, 90]);

    wordEl.classList.remove("vh-cursor");
    wordEl.classList.add("vh-error");
    vhLiveDock.classList.add("is-error-flash");
    setTimeout(() => vhLiveDock.classList.remove("is-error-flash"), 900);

    // 2) تسجيل الخطأ في الجلسة وفي بنك المراجعة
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
    syncDockHeaderUI();

    // 3) إما التوقف وسؤال المستخدم (الاستمرار أم الإيقاف؟) أو التنبيه والمتابعة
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
      // وضع المتابعة التلقائية: إظهار الكلمة باللون الأحمر وتخطيها
      wordEl.classList.add("vh-error-shown");
      vhCursorIdx++;
      vhConsecutiveMismatches = 0;
      showToast(`✕ خطأ عند «${expectedText}» — تم تمييزها بالأحمر للمراجعة`);
      if (vhCursorIdx >= vhPageWords.length) {
        handlePageCompleted();
      } else {
        updateCursorHighlight();
      }
    }
  }

  function processSpokenTokens(rawWords, isFinal) {
    if (!vhActive || vhPausedForPrompt || !rawWords.length) return;
    const normWords = rawWords.map(normalizeQuranic).filter(Boolean);
    if (!normWords.length) return;

    // وضع البحث التلقائي عن الموضع في كامل المصحف
    if (vhLocatingMode) {
      if (isFinal) {
        vhLocateBuffer = vhLocateBuffer.concat(normWords).slice(-8);
        tryAutoLocateAyah(vhLocateBuffer);
      } else {
        const tempBuf = vhLocateBuffer.concat(normWords).slice(-8);
        if (tempBuf.length >= 3) tryAutoLocateAyah(tempBuf);
      }
      return;
    }

    if (!vhPageWords.length) {
      vhPageWords = collectCurrentPageWords();
      if (!vhPageWords.length) return;
    }

    const threshold = getMatchThreshold(vhConfig.sensitivity);
    let i = 0;

    while (i < normWords.length && vhCursorIdx < vhPageWords.length) {
      const spk = normWords[i];
      const curEl = vhPageWords[vhCursorIdx];
      const expText = curEl.dataset.wtext || "";

      // 1) مطابقة مباشرة: كلمة بكلمة
      const directSim = quranWordSimilarity(spk, expText);
      if (directSim >= threshold) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      // 2) مطابقة كلمتين منطوقتين مع كلمة عثمانية مركبة (مثل: "يا" + "ايها" == "يـٰأيها")
      if (i + 1 < normWords.length) {
        const mergedSpk = spk + normWords[i + 1];
        if (quranWordSimilarity(mergedSpk, expText) >= threshold) {
          markCursorWordCorrect(curEl);
          i += 2;
          continue;
        }
      }

      // 3) مطابقة كلمة منطوقة واحدة مع كلمتين متجاورتين (مثل: "مما" == "من" + "ما")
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

      // 4) تجاوز حرف أو أداة قصيرة جداً سقطت في التعرف الصوتي السريع (في الوضع المرن والمتوازن فقط)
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

      // 5) إذا كانت الكلمة نهائية (Final) ولم تتطابق -> نحقق هل أخطأ المستخدم فعلياً
      if (isFinal) {
        vhConsecutiveMismatches++;
        // إذا قال كلمة مختلفة واضحة (بطول >= 3 حروف) أو أخطأ في كلمتين متتاليتين -> تنبيه فوري!
        const strongNextMatch = vhCursorIdx + 1 < vhPageWords.length &&
          quranWordSimilarity(spk, vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.85;

        if (strongNextMatch || spk.length >= 3 || vhConsecutiveMismatches >= 2) {
          const heardSlice = rawWords.slice(Math.max(0, i), i + 2).join(" ");
          vhConsecutiveMismatches = 0;
          triggerMistakeAlert(curEl, heardSlice);
          return;
        }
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

      rec.onstart = () => {
        vhListening = true;
        vhProcessedFinalCount = 0;
        syncDockHeaderUI();
      };

      rec.onresult = (event) => {
        if (!vhActive || vhPausedForPrompt) return;
        let allFinalText = "";
        let interimText = "";

        for (let r = 0; r < event.results.length; r++) {
          const res = event.results[r];
          const txt = (res[0]?.transcript || "").trim();
          if (res.isFinal) {
            allFinalText += (allFinalText ? " " : "") + txt;
          } else {
            interimText += (interimText ? " " : "") + txt;
          }
        }

        const displayTranscript = (allFinalText + " " + interimText).trim();
        const stripEl = document.getElementById("vhTranscriptStrip");
        if (stripEl && displayTranscript) {
          const lastWords = displayTranscript.split(/\s+/).slice(-8).join(" ");
          stripEl.textContent = `« ${lastWords} »`;
        }

        // معالجة الكلمات النهائية الجديدة فقط (منع التكرار في Android Chrome)
        const finalTokens = allFinalText ? allFinalText.split(/\s+/).filter(Boolean) : [];
        if (finalTokens.length > vhProcessedFinalCount) {
          const newFinals = finalTokens.slice(vhProcessedFinalCount);
          vhProcessedFinalCount = finalTokens.length;
          processSpokenTokens(newFinals, true);
        }

        // معالجة الكلمات المؤقتة (interim) للكشف السريع الفوري للكلمات الصحيحة فقط
        if (interimText && !vhPausedForPrompt) {
          const interimTokens = interimText.split(/\s+/).filter(Boolean);
          processSpokenTokens(interimTokens, false);
        }
      };

      rec.onerror = (event) => {
        const err = event.error;
        if (err === "not-allowed" || err === "service-not-allowed") {
          vhListening = false;
          syncDockHeaderUI();
          showToast("يرجى السماح بصلاحية المايكروفون لتشغيل المراجعة الصوتية.");
          return;
        }
        if (err === "network") {
          showToast("التعرف الصوتي يحتاج اتصالاً بالإنترنت — تأكد من الشبكة.");
        }
      };

      rec.onend = () => {
        vhListening = false;
        syncDockHeaderUI();
        // إعادة التشغيل التلقائي السلس طالما الجلسة نشطة وغير متوقفة
        if (vhActive && !vhPausedForPrompt && vhRecognition === rec) {
          clearTimeout(vhRestartTimer);
          vhRestartTimer = setTimeout(() => {
            if (vhActive && !vhPausedForPrompt) startSpeechEngine();
          }, 260);
        }
      };

      rec.start();
    } catch (e) {
      vhListening = false;
      syncDockHeaderUI();
      showToast("تعذر بدء المايكروفون، حاول مجدداً.");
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
    vhConfig.soundAlert = Boolean(document.getElementById("vhSoundAlertChk")?.checked);
    vhConfig.autoTurnPage = Boolean(document.getElementById("vhAutoPageChk")?.checked);
    vhConfig.lang = document.getElementById("vhLangSelect")?.value || "ar-SA";

    vhSetupModal.classList.add("hidden");

    // إيقاف أي تلاوة أو وضع تسميع يدوي مفتوح
    if (typeof stopAudio === "function") stopAudio();
    if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") {
      setHifzModeActive(false);
    }

    vhActive = true;
    vhPausedForPrompt = false;
    vhLocatingMode = vhConfig.startMode === "auto_locate";
    vhLocateBuffer = [];
    vhConsecutiveMismatches = 0;
    vhSessionStats = {
      startedAt: Date.now(),
      correctWords: 0,
      hintedWords: 0,
      mistakes: []
    };

    const appEl = document.getElementById("mushafApp");
    appEl.classList.add("vh-active");
    appEl.classList.toggle("vh-keep-first", vhConfig.hideMode === "first");
    appEl.classList.add("controls-hidden"); // رؤية كاملة ومريحة لصفحة المصحف!

    clearVhWordClasses();
    vhPageWords = collectCurrentPageWords();
    vhCursorIdx = 0;

    if (vhConfig.startMode === "auto_locate" && typeof ensureFullSearchIndex === "function") {
      ensureFullSearchIndex();
    }

    vhLiveDock.classList.remove("hidden");
    document.getElementById("vhTranscriptStrip").textContent = vhLocatingMode
      ? "اقرأ 3 كلمات من أي آية في المصحف وسأنتقل إليها تلقائياً..."
      : "ابدأ القراءة من أول الصفحة (أو المس أي كلمة مخفية للبدء منها)...";

    updateCursorHighlight();
    startSpeechEngine();
  }

  function finishVoiceHifzSession(showReport = true) {
    const hadSession = vhActive;
    vhActive = false;
    vhPausedForPrompt = false;
    vhLocatingMode = false;
    stopSpeechEngine();
    vhGuideAudio.pause();

    const appEl = document.getElementById("mushafApp");
    appEl.classList.remove("vh-active", "vh-keep-first", "controls-hidden");
    vhLiveDock.classList.add("hidden");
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
      pct >= 90 ? "ما شاء الله! تسميع متقن ومميز 🌟" : pct >= 70 ? "أداء طيب — راجع المواضع المسجلة بالأسفل" : "مراجعة موفقة — تم حفظ الأخطاء في قائمة المراجعة";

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

  // ================= 12. EVENT LISTENERS =================
  document.getElementById("vhStartSessionBtn")?.addEventListener("click", startVoiceHifzSession);

  document.getElementById("vhMicToggleBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    if (vhListening) {
      vhPausedForPrompt = true;
      stopSpeechEngine();
    } else {
      vhPausedForPrompt = false;
      startSpeechEngine();
    }
  });

  // تلميح: كشف الكلمة الحالية
  document.getElementById("vhHintBtn")?.addEventListener("click", () => {
    if (!vhActive || vhLocatingMode) return;
    const cur = vhPageWords[vhCursorIdx];
    if (!cur) return;
    cur.classList.remove("vh-cursor");
    cur.classList.add("vh-hinted");
    vhSessionStats.hintedWords++;
    vhCursorIdx++;
    vhConsecutiveMismatches = 0;
    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted();
    else updateCursorHighlight();
  });

  // سماع الآية الحالية من الشيخ (مع إيقاف المايك مؤقتاً ثم استئنافه)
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
    stopSpeechEngine();
    vhGuideAudio.pause();
    vhGuideAudio.src = url;
    vhGuideAudio.onended = () => {
      if (resumeAfter && vhActive && wasListening && vhMistakeModal.classList.contains("hidden")) {
        vhPausedForPrompt = false;
        startSpeechEngine();
      }
    };
    vhGuideAudio.play().catch(() => showToast("تعذر تشغيل صوت الآية."));
  }

  document.getElementById("vhHearAyahBtn")?.addEventListener("click", () => {
    const cur = vhPageWords[vhCursorIdx] || vhPageWords[Math.max(0, vhCursorIdx - 1)];
    if (cur?.dataset.vkey) playGuideAyahForKey(cur.dataset.vkey, true);
  });

  // التبديل للبحث الصوتي عن أي موضع آخر في المصحف
  document.getElementById("vhLocateBtn")?.addEventListener("click", () => {
    vhLocatingMode = !vhLocatingMode;
    vhLocateBuffer = [];
    if (vhLocatingMode) {
      if (typeof ensureFullSearchIndex === "function") ensureFullSearchIndex();
      document.getElementById("vhTranscriptStrip").textContent = "اقرأ 3 كلمات من أي آية للانتقال إليها تلقائياً...";
      showToast("🧭 وضع التعرف التلقائي — اقرأ من أي آية في القرآن!");
    } else {
      vhPageWords = collectCurrentPageWords();
      updateCursorHighlight();
    }
    syncDockHeaderUI();
  });

  document.getElementById("vhFinishBtn")?.addEventListener("click", () => finishVoiceHifzSession(true));

  // أزرار نافذة الخطأ (الاستمرار أم الإيقاف؟)
  document.getElementById("vhMistakeExpected")?.addEventListener("click", (e) => {
    e.target.classList.toggle("blurred");
  });

  document.getElementById("vhErrRetryBtn")?.addEventListener("click", () => {
    vhGuideAudio.pause();
    vhMistakeModal.classList.add("hidden");
    if (vhPendingMistake?.wordEl) {
      vhPendingMistake.wordEl.classList.remove("vh-error");
    }
    vhPendingMistake = null;
    vhPausedForPrompt = false;
    vhConsecutiveMismatches = 0;
    updateCursorHighlight();
    startSpeechEngine();
  });

  document.getElementById("vhErrRevealContinueBtn")?.addEventListener("click", () => {
    vhGuideAudio.pause();
    vhMistakeModal.classList.add("hidden");
    if (vhPendingMistake?.wordEl) {
      vhPendingMistake.wordEl.classList.add("vh-error-shown");
    }
    vhPendingMistake = null;
    vhPausedForPrompt = false;
    vhConsecutiveMismatches = 0;
    vhCursorIdx++;
    if (vhCursorIdx >= vhPageWords.length) {
      handlePageCompleted();
    } else {
      updateCursorHighlight();
      startSpeechEngine();
    }
  });

  document.getElementById("vhErrListenSheikhBtn")?.addEventListener("click", () => {
    if (vhPendingMistake?.vkey) {
      playGuideAyahForKey(vhPendingMistake.vkey, false);
    }
  });

  document.getElementById("vhErrStopSessionBtn")?.addEventListener("click", () => {
    vhMistakeModal.classList.add("hidden");
    vhPendingMistake = null;
    finishVoiceHifzSession(true);
  });

  // أزرار نافذة التقرير الختامي
  document.getElementById("closeVhReportBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  document.getElementById("vhCloseReportDoneBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  vhReportModal?.addEventListener("click", (e) => { if (e.target === vhReportModal) vhReportModal.classList.add("hidden"); });
  document.getElementById("vhRestartAgainBtn")?.addEventListener("click", () => {
    vhReportModal.classList.add("hidden");
    openVhSetupModal();
  });

  // السماح للمستخدم بلمس أي كلمة مخفية لتحديد نقطة البداية أثناء وضع المراجعة الصوتية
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
          updateCursorHighlight();
          showToast("تم تحديد نقطة البدء من هذه الكلمة ✓");
        }
      }
    }, true);

    // عند تقليب الصفحة يدوياً أثناء التسميع الصوتي، حدّث قائمة كلمات الصفحة الجديدة
    let vhScrollTimer = null;
    sliderEl.addEventListener("scroll", () => {
      if (!vhActive || vhLocatingMode) return;
      clearTimeout(vhScrollTimer);
      vhScrollTimer = setTimeout(() => {
        const freshWords = collectCurrentPageWords();
        if (freshWords.length && freshWords[0] !== vhPageWords[0]) {
          vhPageWords = freshWords;
          vhCursorIdx = 0;
          vhConsecutiveMismatches = 0;
          updateCursorHighlight();
        }
      }, 220);
    }, { passive: true });
  }
})();
