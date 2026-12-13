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

  const VH_PRO_DOCK_CSS = [
    '/* حماية آخر سطر في صفحة المصحف من التغطية أثناء التسميع الصوتي (v81) */',
    '.mushaf-app.vh-active .mushaf-page {',
    '  padding-bottom: calc(136px + env(safe-area-inset-bottom, 0px)) !important;',
    '  transition: padding-bottom 0.22s ease;',
    '}',
    '.mushaf-app.vh-active.vh-dock-mini .mushaf-page {',
    '  padding-bottom: calc(68px + env(safe-area-inset-bottom, 0px)) !important;',
    '}',
    '.mushaf-app.vh-active.vh-peek-on .qcf-word:not([data-wend="1"]) {',
    '  color: var(--mushaf-text, #1a1008) !important;',
    '  background: rgba(224, 190, 116, 0.14) !important;',
    '  border-bottom-color: rgba(224, 190, 116, 0.5) !important;',
    '}',
    '',
    '/* لوحة المايك الاحترافية المزدوجة (عنوان + حالة + تبويبات مُسمّاة واضحة) */',
    '.vh-live-dock {',
    '  position: fixed !important;',
    '  bottom: calc(8px + env(safe-area-inset-bottom, 0px)) !important;',
    '  left: 50% !important;',
    '  transform: translateX(-50%) !important;',
    '  width: min(560px, calc(100% - 14px)) !important;',
    '  border-radius: 20px !important;',
    '  padding: 8px 10px 9px !important;',
    '  display: flex !important;',
    '  flex-direction: column !important;',
    '  align-items: stretch !important;',
    '  gap: 7px !important;',
    '  background: linear-gradient(165deg, rgba(8, 28, 21, 0.96), rgba(4, 16, 12, 0.98)) !important;',
    '  border: 1.2px solid rgba(224, 190, 116, 0.42) !important;',
    '  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55) !important;',
    '  backdrop-filter: blur(22px) saturate(160%) !important;',
    '  -webkit-backdrop-filter: blur(22px) saturate(160%) !important;',
    '  direction: rtl;',
    '}',
    '.vh-live-dock.hidden { display: none !important; }',
    '.vh-live-dock.is-mini { padding: 6px 9px !important; border-radius: 999px !important; }',
    '.vh-live-dock.is-mini .vh-dock-tabs-row,',
    '.vh-live-dock.is-mini .vh-page-prog-track,',
    '.vh-live-dock.is-mini .vh-meter-row { display: none !important; }',
    '',
    '.vh-dock-head-row {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 9px;',
    '  min-width: 0;',
    '}',
    '.vh-dock-head-row .vh-mic-btn {',
    '  width: 38px !important;',
    '  height: 38px !important;',
    '}',
    '.vh-pill-top-line {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 6px;',
    '}',
    '.vh-live-stats-pill {',
    '  font-size: 10px;',
    '  font-weight: 800;',
    '  padding: 2px 7px;',
    '  border-radius: 999px;',
    '  background: rgba(16, 185, 129, 0.16);',
    '  border: 1px solid rgba(52, 211, 153, 0.35);',
    '  color: #6ee7b7;',
    '  white-space: nowrap;',
    '  flex-shrink: 0;',
    '}',
    '.vh-head-ctrl-pair {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 5px;',
    '  flex-shrink: 0;',
    '}',
    '.vh-mini-round-btn {',
    '  width: 30px;',
    '  height: 30px;',
    '  border-radius: 50%;',
    '  border: 1px solid rgba(255, 255, 255, 0.14);',
    '  background: rgba(255, 255, 255, 0.07);',
    '  color: #f7f3e8;',
    '  font-size: 13px;',
    '  font-weight: 800;',
    '  cursor: pointer;',
    '  display: grid;',
    '  place-items: center;',
    '}',
    '.vh-mini-round-btn.end-x {',
    '  background: rgba(239, 68, 68, 0.2);',
    '  border-color: rgba(239, 68, 68, 0.45);',
    '  color: #fca5a5;',
    '}',
    '.vh-page-prog-track {',
    '  width: 100%;',
    '  height: 3px;',
    '  border-radius: 99px;',
    '  background: rgba(255, 255, 255, 0.09);',
    '  overflow: hidden;',
    '}',
    '.vh-page-prog-fill {',
    '  width: 0%;',
    '  height: 100%;',
    '  background: linear-gradient(90deg, #10b981, #eccd82);',
    '  transition: width 0.25s ease;',
    '}',
    '',
    '/* صف التبويبات المُسمّاة بالأسفل — واضح تماماً وسلس التمرير */',
    '.vh-dock-tabs-row {',
    '  display: grid;',
    '  grid-template-columns: repeat(8, minmax(0, 1fr));',
    '  gap: 4px;',
    '}',
    '@media (max-width: 520px) {',
    '  .vh-dock-tabs-row {',
    '    display: flex;',
    '    overflow-x: auto;',
    '    scrollbar-width: none;',
    '    gap: 5px;',
    '    padding-bottom: 1px;',
    '  }',
    '  .vh-dock-tabs-row::-webkit-scrollbar { display: none; }',
    '}',
    '.vh-tab-btn {',
    '  flex: 0 0 auto;',
    '  min-width: 58px;',
    '  padding: 5px 6px;',
    '  border-radius: 11px;',
    '  border: 1px solid rgba(255, 255, 255, 0.11);',
    '  background: rgba(255, 255, 255, 0.055);',
    '  color: #f3efe6;',
    '  font-family: inherit;',
    '  cursor: pointer;',
    '  display: flex;',
    '  flex-direction: column;',
    '  align-items: center;',
    '  justify-content: center;',
    '  gap: 2px;',
    '  transition: all 0.15s ease;',
    '}',
    '.vh-tab-btn .vht-ico { font-size: 13.5px; line-height: 1.1; }',
    '.vh-tab-btn .vht-lbl { font-size: 9.5px; font-weight: 700; white-space: nowrap; color: rgba(247, 243, 232, 0.88); }',
    '.vh-tab-btn:active { transform: scale(0.94); }',
    '.vh-tab-btn.is-on {',
    '  background: linear-gradient(135deg, rgba(224, 190, 116, 0.28), rgba(16, 185, 129, 0.22));',
    '  border-color: rgba(224, 190, 116, 0.72);',
    '}',
    '.vh-tab-btn.is-on .vht-lbl { color: #f7e2a8; }',
    '',
    '/* نافذة إعدادات التسميع السريعة وسجل الجلسات */',
    '.vh-set-row {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 10px;',
    '  padding: 9px 11px;',
    '  border-radius: 12px;',
    '  background: rgba(255, 255, 255, 0.045);',
    '  border: 1px solid rgba(255, 255, 255, 0.08);',
    '  font-size: 12.5px;',
    '}',
    '.vh-sens-group { display: flex; gap: 5px; }',
    '.vh-sens-chip {',
    '  border: 1px solid rgba(255,255,255,0.16);',
    '  background: rgba(255,255,255,0.06);',
    '  color: #f3efe6;',
    '  border-radius: 9px;',
    '  padding: 4px 9px;',
    '  font-family: inherit;',
    '  font-size: 11px;',
    '  font-weight: 700;',
    '  cursor: pointer;',
    '}',
    '.vh-sens-chip.active {',
    '  background: linear-gradient(135deg, #eccd82, #c19442);',
    '  color: #081913;',
    '  border-color: transparent;',
    '}',
    '.vh-history-box {',
    '  display: flex;',
    '  flex-direction: column;',
    '  gap: 6px;',
    '  padding: 9px 10px;',
    '  border-radius: 12px;',
    '  background: rgba(224, 190, 116, 0.07);',
    '  border: 1px solid rgba(224, 190, 116, 0.22);',
    '  font-size: 11.5px;',
    '}'
  ].join("\n");
  const proDockStyleEl = document.createElement("style");
  proDockStyleEl.id = "tilawatVoiceHifzProDockStyles";
  proDockStyleEl.textContent = VH_PRO_DOCK_CSS;
  document.head.appendChild(proDockStyleEl);
  // ================= 1. QURANIC PHONETIC NORMALIZATION & FUZZY MATCHER (PRO v62 FAST HADR) =================
  const SMALL_PARTICLES = new Set([
    "في", "من", "عن", "ان", "ما", "لا", "قد", "بل", "او", "ثم", "هو", "هي", "هم",
    "اذ", "لو", "لم", "لن", "يا", "كل", "كم", "به", "له", "لها", "بها", "علي", "الي",
    "ام", "انا", "فهم", "وان", "فان", "وما", "ولا", "فلا", "بما", "لما", "اذا", "و", "ف"
  ]);

  // كلمات قصيرة/موصولة يبتلعها محرك التعرف كثيراً في القراءة السريعة (الحدر) مع الإدغام والإخفاء
  const FAST_SWALLOW_WORDS = new Set([
    "في", "من", "عن", "ان", "ما", "لا", "قد", "بل", "او", "ثم", "هو", "هي", "هم", "هن",
    "اذ", "لو", "لم", "لن", "يا", "كل", "كم", "به", "له", "لها", "بها", "علي", "الي",
    "ام", "انا", "فهم", "وان", "فان", "وما", "ولا", "فلا", "بما", "لما", "اذا", "و", "ف",
    "لهم", "بهم", "فيها", "منها", "منهم", "عنهم", "عليهم", "اليهم", "فيه", "منه", "عنه",
    "عليه", "اليه", "كان", "قال", "فقد", "وقد", "ولقد", "وهو", "فهو", "وهم", "فما", "الا",
    "حتي", "عند", "بعد", "قبل", "غير", "دون", "بين", "مع", "ذلك", "تلك", "هذا", "هذه",
    "الذي", "التي", "الذين", "لقد", "انهم", "انها", "انه", "انك", "عليك", "اليك", "لك", "لكم", "بكم"
  ]);

  const SPLIT_PREFIXES = new Set(["و", "ف", "ب", "ل", "ك", "يا", "ال"]);

  const AR_DIGITS_MAP = {
    "0": "صفر", "1": "واحد", "2": "اثنين", "3": "ثلاثه", "4": "اربعه",
    "5": "خمسه", "6": "سته", "7": "سبعه", "8": "ثمانيه", "9": "تسعه",
    "10": "عشره", "11": "احد عشر", "12": "اثنا عشر", "19": "تسعه عشر",
    "20": "عشرون", "30": "ثلاثون", "40": "اربعون", "50": "خمسون",
    "60": "ستون", "70": "سبعون", "80": "ثمانون", "90": "تسعون",
    "99": "تسع وتسعون", "100": "مايه", "200": "مايتين", "300": "ثلاث مايه",
    "1000": "الف", "2000": "الفين", "3000": "ثلاثه الاف", "5000": "خمسه الاف",
    "50000": "خمسين الف", "100000": "مايه الف"
  };

  const QURAN_EQUIV_MAP = {
    "السموت": "السماوات", "السمات": "السماوات", "سموت": "سماوات", "سمات": "سماوات",
    "الصلوه": "الصلاه", "الزكوه": "الزكاه", "الحيوه": "الحياه",
    "مشكوه": "مشكاه", "الغدوه": "الغداه", "النجوه": "النجاه", "منوه": "مناه",
    "مايه": "ميه", "ميه": "مايه", "سبعه": "سبع", "سبع": "سبعه",
    "ثلاثه": "ثلاث", "ثلاث": "ثلاثه", "اربعه": "اربع", "اربع": "اربعه",
    "خمسه": "خمس", "خمس": "خمسه", "سته": "ست", "ست": "سته",
    "ثمانيه": "ثمان", "ثمان": "ثمانيه", "تسعه": "تسع", "تسع": "تسعه",
    "عشره": "عشر", "عشر": "عشره", "اوليك": "اولائك", "هولا": "هؤلاء",
    "للكن": "لكن", "لاكن": "لكن", "ولكن": "ولاكن", "داود": "داوود", "طاوس": "طاووس",
    "اسحق": "اسحاق", "اسمعيل": "اسماعيل", "ابرهيم": "ابراهيم", "هرون": "هارون",
    "سليمن": "سليمان", "لقمن": "لقمان", "عمرن": "عمران", "الشيطن": "الشيطان",
    "الرحمن": "الرحمان", "سبحن": "سبحان", "يستحي": "يستحيي",
    "هكذا": "هاكذا", "هذا": "هاذا", "هذه": "هاذه", "ذلك": "ذالك", "اله": "الاه",
    "الربوا": "الربا", "الصلوت": "الصلوات", "صلوت": "صلوات", "العلمين": "العالمين", "العلمون": "العالمون",
    "الظلمين": "الظالمين", "الظلمون": "الظالمون", "الكفرين": "الكافرين", "الكفرون": "الكافرون",
    "الخلدين": "الخالدين", "الصلحت": "الصالحات", "الملئكه": "الملائكه", "المليكه": "الملائكه",
    "الكتب": "الكتاب", "القيمه": "القيامه", "المنفقين": "المنافقين", "الصبرين": "الصابرين",
    "الشكرين": "الشاكرين", "الصدقين": "الصادقين", "السجدين": "الساجدين", "الركعين": "الراكعين",
    "الغفلين": "الغافلين", "اليل": "الليل", "يايها": "ياايها", "هانتم": "هاانتم", "اسرايل": "اسرائيل",
    "القرءان": "القران", "تومنون": "تؤمنون", "يومنون": "يؤمنون", "مومنون": "مؤمنون", "مومنين": "مؤمنين",
    "الضعفوا": "الضعفاء", "العلموا": "العلماء", "شركوا": "شركاء", "انبوا": "انباء", "شاي": "شي"
  };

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

  function normalizeQuranic(text = "") {
    let t = String(text || "")
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/\b\d+\b/g, (num) => (AR_DIGITS_MAP[num] ? " " + AR_DIGITS_MAP[num] + " " : " "))
      .replace(/\u0648[\u064B-\u0652]?\u0670/g, "ا")
      .replace(/\u0649[\u064B-\u0652]?\u0670/g, "ي")
      .replace(/([هو][\u064B-\u0652\u0670]*)\u06E5/g, "$1")
      .replace(/([هيى][\u064B-\u0652\u0670]*)\u06E6/g, "$1")
      .replace(/\u06E7/g, "ي")
      .replace(/\u06E5/g, "و")
      .replace(/\u06E6/g, "ي")
      .replace(/\u0640\u0654[\u064B-\u0653]?\u0640?[\u0627\u0670]/g, "ا")
      .replace(/\u0640\u0654\u0650/g, "ي")
      .replace(/\u0640\u0654\u064F/g, "و")
      .replace(/\u0640\u0654/g, "ا")
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF-\u06E8\u06EA-\u06ED\u08D3-\u08FF]/g, "")
      .replace(/[أإآٱ]/g, "ا")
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
      .replace(/(^|\s)([وفبك])?الل(?!ه(?:\s|$))/g, "$1$2ال")
      .replace(/[^\u0621-\u064A\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    for (let i = 0; i < MUQATTAAT_PATTERNS.length; i++) {
      t = t.replace(MUQATTAAT_PATTERNS[i][0], MUQATTAAT_PATTERNS[i][1]);
    }
    return t.replace(/\s+/g, " ").trim();
  }

  function toQuranSkeleton(normWord = "") {
    if (!normWord) return "";
    let w = QURAN_EQUIV_MAP[normWord] || normWord;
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

  function toPhoneticRoot(w = "") {
    return w
      .replace(/[ذظض]/g, "ز")
      .replace(/[ثص]/g, "س")
      .replace(/ط/g, "ت")
      .replace(/ق/g, "ك");
  }

  const PRONOUN_K_STEMS = new Set([
    "ل", "ب", "في", "من", "عن", "علي", "الي", "رب", "مع", "عند", "ان", "نفس", "قبل", "بعد", "يد", "قلب", "اهل", "قوم"
  ]);
  const SHORT_CONFLICT_PAIRS = new Set([
    "قل|قال", "قال|قل", "انا|انه", "انه|انا", "هو|هي", "هي|هو",
    "لا|لم", "لم|لا", "لا|لن", "لن|لا", "لم|لن", "لن|لم",
    "من|عن", "عن|من", "ان|اذ", "اذ|ان", "اذا|اذ", "اذ|اذا", "ان|او", "او|ان"
  ]);

  // حارس الدقة القرآنية (v91): يمنع تمرير أخطاء الحفظ الدقيقة (يشكرون/تشكرون، عليهم/عليكم، المؤمنون/المؤمنين، وقالوا/فقالوا، قل/قال)
  function detectCriticalQuranicConflict(spokenRaw, expectedRaw) {
    const a = normalizeQuranic(spokenRaw);
    const b = normalizeQuranic(expectedRaw);
    if (!a || !b || a === b) return null;
    if (QURAN_EQUIV_MAP[a] === b || QURAN_EQUIV_MAP[b] === a) return null;

    if (a.length >= 3 && b.length >= 3) {
      if (((a[0] === "و" && b[0] === "ف") || (a[0] === "ف" && b[0] === "و")) && simScore(a.slice(1), b.slice(1)) >= 0.84) {
        return "حرف العطف (" + a[0] + " بدل " + b[0] + ")";
      }
    }

    let wa = a;
    let wb = b;
    if (wa.length >= 5 && wb.length >= 5 && wa[0] === wb[0] && "وفلس".includes(wa[0])) {
      wa = wa.slice(1);
      wb = wb.slice(1);
    }
    if (wa.length >= 4 && wb.length >= 4 && wa[0] !== wb[0] && !wa.startsWith("ال") && !wb.startsWith("ال")) {
      if ("يتنا".includes(wa[0]) && "يتنا".includes(wb[0]) && simScore(wa.slice(1), wb.slice(1)) >= 0.80) {
        return "حرف المضارعة (" + wa[0] + " بدل " + wb[0] + ")";
      }
    }

    const pPairs = [["هم", "كم"], ["هن", "كن"], ["هما", "كما"], ["هم", "هن"], ["كم", "كن"], ["هم", "نا"], ["كم", "نا"]];
    for (let k = 0; k < pPairs.length; k++) {
      const p1 = pPairs[k][0];
      const p2 = pPairs[k][1];
      if (a.endsWith(p1) && b.endsWith(p2) && a.length > p1.length && a.slice(0, -p1.length) === b.slice(0, -p2.length)) {
        return "الضمير (" + p1 + " بدل " + p2 + ")";
      }
      if (a.endsWith(p2) && b.endsWith(p1) && a.length > p2.length && a.slice(0, -p2.length) === b.slice(0, -p1.length)) {
        return "الضمير (" + p2 + " بدل " + p1 + ")";
      }
    }

    if ((a.endsWith("ها") && b.endsWith("ه") && b.length >= 2 && a.slice(0, -2) === b.slice(0, -1)) ||
        (b.endsWith("ها") && a.endsWith("ه") && a.length >= 2 && b.slice(0, -2) === a.slice(0, -1))) {
      return "الضمير (ها / ه)";
    }

    if ((a.endsWith("ك") && b.endsWith("ه") && a.slice(0, -1) === b.slice(0, -1) && PRONOUN_K_STEMS.has(a.slice(0, -1))) ||
        (b.endsWith("ك") && a.endsWith("ه") && b.slice(0, -1) === a.slice(0, -1) && PRONOUN_K_STEMS.has(b.slice(0, -1)))) {
      return "الضمير (ك / ه)";
    }

    if (a.length >= 5 && b.length >= 5 && a.slice(0, -2) === b.slice(0, -2)) {
      if ((a.endsWith("ون") && b.endsWith("ين")) || (a.endsWith("ين") && b.endsWith("ون"))) {
        return "نهاية الجمع (ون / ين)";
      }
    }

    if (a.length >= 3 && b.length >= 3) {
      if ((a + "ت" === b || b + "ت" === a) && !a.endsWith("ه") && !b.endsWith("ه")) {
        return "تاء التأنيث";
      }
      if (a + "وا" === b || b + "وا" === a) {
        return "الإفراد والجمع (وا)";
      }
    }

    if (SHORT_CONFLICT_PAIRS.has(a + "|" + b)) {
      return "تبديل الكلمة (" + a + " بدل " + b + ")";
    }
    return null;
  }

  function quranWordSimilarity(spokenRaw, expectedRaw) {
    const a = normalizeQuranic(spokenRaw);
    const b = normalizeQuranic(expectedRaw);
    if (!a || !b) return 0;
    if (a === b) return 1.0;

    if (QURAN_EQUIV_MAP[a] && QURAN_EQUIV_MAP[a] === b) return 0.98;
    if (QURAN_EQUIV_MAP[b] && QURAN_EQUIV_MAP[b] === a) return 0.98;

    const critConf = detectCriticalQuranicConflict(a, b);
    if (critConf) {
      if (vhConfig.sensitivity === "strict") return 0.25;
      if (SHORT_CONFLICT_PAIRS.has(a + "|" + b)) return 0.35;
      // في الوضع العادي/المرن: كثيراً ما يبدّل محرك جوجل حرفاً واحداً (و/ف أو ي/ت أو هم/كم) أثناء القراءة السريعة الصحيحة؛
      // نضع تقييماً متوسطاً يمنع التجميد الكاذب مع استمرار التنبيه إن توقف القارئ على الخطأ فعلاً!
      return 0.56;
    }

    if (a.endsWith("ه") && b.endsWith("ت") && a.slice(0, -1) === b.slice(0, -1)) return 0.96;
    if (b.endsWith("ه") && a.endsWith("ت") && a.slice(0, -1) === b.slice(0, -1)) return 0.96;

    if (a.length >= 4 && b.length >= 4) {
      if (a.endsWith("ا") && a.slice(0, -1) === b) return 0.92;
      if (b.endsWith("ا") && b.slice(0, -1) === a) return 0.92;
    }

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
      if (pa === pb && pa.length >= 2) phonSim = 0.91;
      else if (pa.length >= 3 && pb.length >= 3) phonSim = simScore(pa, pb) * 0.89;
    }

    return Math.max(rawSim, skelSim, phonSim);
  }

  function getMatchThreshold(sensitivity, wordLen = 4) {
    let base = sensitivity === "relaxed" ? 0.54 : sensitivity === "strict" ? 0.82 : 0.64;
    if (wordLen <= 3 && sensitivity !== "strict") {
      base = Math.min(base, 0.56);
    } else if (wordLen >= 7 && sensitivity !== "strict") {
      base = Math.min(base, 0.60);
    }
    return base;
  }

  // اختيار أفضل بديل من بدائل جوجل الخمسة في أندرويد APK لمنع التوقيف المفاجئ وأنت تقرأ صح
  function pickBestFromAlternativesArray(altsRaw) {
    if (!Array.isArray(altsRaw) || !altsRaw.length) return "";
    const primary = String(altsRaw[0] || "").trim();
    if (altsRaw.length <= 1 || vhLocatingMode || !vhPageWords.length) return primary;

    const upcoming = vhPageWords.slice(vhCursorIdx, vhCursorIdx + 10).map((el) => el.dataset.wtext || "");
    if (!upcoming.length) return primary;

    let bestText = primary;
    let bestScore = -1;
    const altCount = Math.min(5, altsRaw.length);

    for (let a = 0; a < altCount; a++) {
      const cand = String(altsRaw[a] || "").trim();
      const toks = normalizeQuranic(cand).split(" ").filter(Boolean);
      if (!toks.length) continue;

      let score = 0;
      let wPtr = 0;
      for (let t = 0; t < toks.length; t++) {
        for (let look = wPtr; look < Math.min(upcoming.length, wPtr + 3); look++) {
          const sc = quranWordSimilarity(toks[t], upcoming[look]);
          if (sc >= 0.70) {
            score += sc + (look === 0 ? 0.25 : 0);
            wPtr = look + 1;
            break;
          }
        }
      }
      score -= a * 0.01;
      if (score > bestScore) {
        bestScore = score;
        bestText = cand;
      }
    }
    return bestText;
  }

  function isSwallowableFastWord(expNorm) {
    if (!expNorm) return true;
    if (expNorm.length <= 4) return true;
    if (FAST_SWALLOW_WORDS.has(expNorm)) return true;
    return false;
  }

  // ================= 2. HIGH-CLARITY PRE-UNLOCKED ERROR BUZZER & HAPTIC ENGINE =================
  let vhAudioCtx = null;
  let vhErrorWavUrl = null;
  const vhErrorAudioEl = new Audio();
  vhErrorAudioEl.preload = "auto";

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

      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        let sample = 0;
        if (t < 0.16) {
          const env = Math.sin((t / 0.16) * Math.PI);
          const f = 370;
          sample = env * (
            0.56 * Math.sin(2 * Math.PI * f * t) +
            0.28 * Math.sin(2 * Math.PI * f * 2 * t) +
            0.14 * Math.sin(2 * Math.PI * f * 3 * t)
          );
        } else if (t >= 0.20 && t < 0.42) {
          const lt = t - 0.20;
          const env = Math.sin((lt / 0.22) * Math.PI);
          const f = 245;
          sample = env * (
            0.62 * Math.sin(2 * Math.PI * f * lt) +
            0.30 * Math.sin(2 * Math.PI * f * 2 * lt) +
            0.15 * Math.sin(2 * Math.PI * f * 3 * lt)
          );
        }
        const clamped = Math.max(-0.98, Math.min(0.98, sample));
        view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      }

      vhErrorWavUrl = URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
      return vhErrorWavUrl;
    } catch {
      return null;
    }
  }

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

    const wavUrl = getErrorAlertWavUrl();
    if (wavUrl) {
      try {
        vhErrorAudioEl.src = wavUrl;
        vhErrorAudioEl.muted = true;
        vhErrorAudioEl.volume = 1.0;
        const p = vhErrorAudioEl.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            vhErrorAudioEl.pause();
            vhErrorAudioEl.currentTime = 0;
            vhErrorAudioEl.muted = false;
          }).catch(() => {
            vhErrorAudioEl.muted = false;
          });
        } else {
          vhErrorAudioEl.muted = false;
        }
      } catch {}
    }
  }

  function triggerStrongErrorVibration() {
    try {
      if ("vibrate" in navigator) navigator.vibrate([150, 65, 220]);
    } catch {}
  }

  function playVhTone(type = "error") {
    if (type === "error") triggerStrongErrorVibration();
    if (!vhConfig.soundAlert) return;

    if (type === "error") {
      const wavUrl = getErrorAlertWavUrl();
      if (wavUrl) {
        try {
          if (vhErrorAudioEl.src !== wavUrl) vhErrorAudioEl.src = wavUrl;
          vhErrorAudioEl.muted = false;
          vhErrorAudioEl.volume = 1.0;
          vhErrorAudioEl.currentTime = 0;
          vhErrorAudioEl.play().catch(() => {});
        } catch {}
      }
    }

    try {
      vhAudioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const playSynth = () => {
        const now = vhAudioCtx.currentTime;
        const osc = vhAudioCtx.createOscillator();
        const gain = vhAudioCtx.createGain();

        if (type === "error") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(370, now);
          osc.frequency.setValueAtTime(245, now + 0.18);
          gain.gain.setValueAtTime(0.45, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          osc.connect(gain);
          gain.connect(vhAudioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.43);
        } else if (type === "locate" || type === "reroute") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.16);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(gain);
          gain.connect(vhAudioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        } else if (type === "page_done") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(587.33, now);
          osc.frequency.setValueAtTime(880, now + 0.12);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(gain);
          gain.connect(vhAudioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.30);
        }
      };

      if (vhAudioCtx.state === "suspended") {
        vhAudioCtx.resume().then(playSynth).catch(() => {});
      } else {
        playSynth();
      }
    } catch {}
  }

  // ================= 3. STATE (PRO v62 FAST HADR + MUTASHABIHAT ENGINE) =================
  const SpeechRecClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const vhConfig = {
    hideMode: "all",
    sensitivity: "balanced",
    lang: "ar-SA",
    soundAlert: true,
    autoTurnPage: true,
    silenceAutoHint: true,
    silenceTimeoutMs: 10500,
    silenceWhisper: true,
    voiceCommands: true
  };

  let vhActive = false;
  let vhListening = false;
  let vhIsSpeaking = false;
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
  let vhLastFinalHash = "";
  let vhLastFinalTs = 0;
  let vhSameWordFailWid = "";
  let vhSameWordFailCount = 0;
  let vhLocateBuffer = [];
  let vhSearchCache = null;
  let vhLocateAmbiguityMsg = "";
  let vhLocateBusy = false;
  let vhLastLocateKey = "";
  let vhConsecutiveMismatches = 0;
  let vhLastMatchedTs = 0;
  let vhTrailingPrefix = "";
  let vhRecentMatchedNorms = [];
  let vhWordsMatchedSinceLock = 0;
  let vhRerouteBusy = false;
  let vhCarryOverTokens = [];
  let vhProcessQueue = Promise.resolve();

  function enqueueVhTask(fn) {
    vhProcessQueue = vhProcessQueue.then(fn).catch(() => {});
    return vhProcessQueue;
  }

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
    if (vhActive && document.visibilityState === "visible") acquireVhWakeLock();
  });

  // ================= 4. INJECT ULTRA-CLEAN PILL & REPORT MODAL =================
  const VH_HTML = [
    '<div class="vh-live-dock hidden" id="vhLiveDock">',
    '  <div class="vh-dock-head-row">',
    '    <button type="button" class="vh-mic-btn" id="vhMicToggleBtn" title="إيقاف مؤقت / استكمال">',
    '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>',
    '    </button>',
    '    <div class="vh-pill-center">',
    '      <div class="vh-pill-top-line">',
    '        <span class="vh-status-title" id="vhStatusTitle">اقرأ من أي آية...</span>',
    '        <span class="vh-live-stats-pill" id="vhLiveStatsBadge">✓ 0 • 100%</span>',
    '      </div>',
    '      <div class="vh-transcript-strip" id="vhTranscriptStrip">ابدأ التلاوة بصوت واضح...</div>',
    '      <div class="vh-meter-row" style="display:flex;align-items:center;gap:6px;margin-top:3px;"><div style="flex:1;height:4px;border-radius:99px;background:rgba(255,255,255,0.14);overflow:hidden;"><div id="vhMicLevelFill" style="width:6%;height:100%;background:linear-gradient(90deg,#10b981,#eccd82);transition:width 0.12s linear;"></div></div><span id="vhMicLevelHint" style="font-size:9.5px;color:rgba(247,243,232,0.78);white-space:nowrap;">🎙️ جاهز</span></div>',
    '    </div>',
    '    <div class="vh-head-ctrl-pair">',
    '      <button type="button" class="vh-mini-round-btn" id="vhDockCollapseBtn" title="تصغير / توسيع اللوحة">⌄</button>',
    '      <button type="button" class="vh-mini-round-btn end-x" id="vhFinishBtn" title="إنهاء وعرض التقرير">✕</button>',
    '    </div>',
    '  </div>',
    '  <div class="vh-page-prog-track"><div class="vh-page-prog-fill" id="vhPageProgressFill"></div></div>',
    '  <div class="vh-dock-tabs-row">',
    '    <button type="button" class="vh-tab-btn" id="vhHintBtn" title="إظهار الكلمة الحالية">',
    '      <span class="vht-ico">💡</span><span class="vht-lbl">تلميح</span>',
    '    </button>',
    '    <button type="button" class="vh-tab-btn" id="vhListenAyahBtn" title="استمع للآية الحالية بصوت الشيخ">',
    '      <span class="vht-ico">🔊</span><span class="vht-lbl">اسمع الآية</span>',
    '    </button>',
    '    <button type="button" class="vh-tab-btn" id="vhPeekPageBtn" title="نظرة خاطفة للصفحة لمدة ثانيتين">',
    '      <span class="vht-ico">👁️</span><span class="vht-lbl">لمحة</span>',
    '    </button>',
    '    <button type="button" class="vh-tab-btn" id="vhKeepFirstToggleBtn" title="إظهار أول كلمة من كل آية">',
    '      <span class="vht-ico">🔤</span><span class="vht-lbl">أول كلمة</span>',
    '    </button>',
    '    <button type="button" class="vh-tab-btn" id="vhLockCurrentPageBtn" title="ابدأ التسميع فوراً من أول هذه الصفحة">',
    '      <span class="vht-ico">📍</span><span class="vht-lbl">أول الصفحة</span>',
    '    </button>',
    '    <button type="button" class="vh-tab-btn" id="vhRelocateBtn" title="الانتقال لقراءة آية أخرى بالصوت">',
    '      <span class="vht-ico">🧭</span><span class="vht-lbl">آية أخرى</span>',
    '    </button>',
    '    <button type="button" class="vh-tab-btn" id="vhSkipWordBtn" title="تخطّي الكلمة الحالية">',
    '      <span class="vht-ico">⏭️</span><span class="vht-lbl">تخطّي</span>',
    '    </button>',
    '    <button type="button" class="vh-tab-btn" id="vhQuickSettingsBtn" title="إعدادات المايك والدقة ومايك جوجل">',
    '      <span class="vht-ico">⚙️</span><span class="vht-lbl">إعدادات</span>',
    '    </button>',
    '  </div>',
    '</div>',
    '<div class="modal-backdrop center-modal hidden" id="vhSettingsSheetModal">',
    '  <div class="sheet-card" style="max-width:440px;">',
    '    <div class="sheet-head">',
    '      <div class="sheet-head-title"><div><h3>⚙️ إعدادات التسميع الصوتي</h3><div style="font-size:11px;color:var(--ui-muted);">تحكم كامل في الدقة والتنبيه واللهجة</div></div></div>',
    '      <button type="button" class="ctrl-round-btn" id="closeVhSettingsBtn">✕</button>',
    '    </div>',
    '    <div style="display:flex;flex-direction:column;gap:8px;">',
    '      <div class="vh-set-row">',
    '        <strong>🎯 دقة المطابقة</strong>',
    '        <div class="vh-sens-group" id="vhSensGroup">',
    '          <button type="button" class="vh-sens-chip" data-vh-sens="lenient">متسامح</button>',
    '          <button type="button" class="vh-sens-chip active" data-vh-sens="balanced">متوازن</button>',
    '          <button type="button" class="vh-sens-chip" data-vh-sens="strict">صارم</button>',
    '        </div>',
    '      </div>',
    '      <label class="vh-set-row" style="cursor:pointer;">',
    '        <span>🔔 صوت تنبيه عند الخطأ</span>',
    '        <input type="checkbox" id="vhSetSoundAlertChk" checked style="width:18px;height:18px;accent-color:#e0be74;" />',
    '      </label>',
    '      <label class="vh-set-row" style="cursor:pointer;">',
    '        <span>⏳ تلميح تلقائي عند السكوت طويلاً</span>',
    '        <input type="checkbox" id="vhSetSilenceHintChk" checked style="width:18px;height:18px;accent-color:#e0be74;" />',
    '      </label>',
    '      <div class="vh-set-row">',
    '        <strong>🌐 لهجة التعرّف الصوتي</strong>',
    '        <div class="vh-sens-group" id="vhLangGroup">',
    '          <button type="button" class="vh-sens-chip active" data-vh-lang="ar-SA">السعودية</button>',
    '          <button type="button" class="vh-sens-chip" data-vh-lang="ar-EG">مصر</button>',
    '        </div>',
    '      </div>',
    '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">',
    '        <button type="button" class="jump-tool-btn primary" id="vhGoogleDialogBtn" style="padding:10px;">🎙️ مايك جوجل</button>',
    '        <button type="button" class="jump-tool-btn" id="vhHelpGuideBtn" style="padding:10px;">💡 دليل المايك</button>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
    '<div class="modal-backdrop center-modal hidden" id="vhReportModal">',
    '  <div class="sheet-card" style="max-height:88vh;">',
    '    <div class="sheet-head">',
    '      <div class="sheet-head-title">',
    '        <div><h3>تقرير المراجعة الصوتية</h3><div id="vhReportSub" style="font-size:11px; color:var(--ui-muted);">ملخص أدائك في هذه الجلسة</div></div>',
    '      </div>',
    '      <button type="button" class="ctrl-round-btn" id="closeVhReportBtn">✕</button>',
    '    </div>',
    '    <div class="vh-score-ring" id="vhReportRing" style="--vh-pct:100;">',
    '      <div class="vh-score-ring-inner"><strong id="vhReportPct">100%</strong><span style="font-size:10.5px; color:var(--ui-muted);">الدقة</span></div>',
    '    </div>',
    '    <div class="vh-report-stats">',
    '      <div class="vh-stat-box"><strong id="vhRepCorrect" style="color:#6ee7b7;">0</strong><span>كلمات صحيحة</span></div>',
    '      <div class="vh-stat-box"><strong id="vhRepMistakes" style="color:#fca5a5;">0</strong><span>أخطاء مسجلة</span></div>',
    '      <div class="vh-stat-box"><strong id="vhRepDuration" style="color:var(--gold);">00:00</strong><span>مدة المراجعة</span></div>',
    '    </div>',
    '    <div class="vh-history-box" id="vhHistorySummaryBox"></div>',
    '    <div class="sheet-scroll" id="vhReportMistakesList" style="max-height:200px;"></div>',
    '    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">',
    '      <button type="button" class="primary-cta" id="vhRestartAgainBtn">بدء مراجعة جديدة</button>',
    '      <button type="button" class="jump-tool-btn" id="vhCloseReportDoneBtn" style="padding:10px;">إغلاق</button>',
    '    </div>',
    '  </div>',
    '</div>'
  ].join("");

  document.body.insertAdjacentHTML("beforeend", VH_HTML);

  // ================= 5. ONE-TAP DIRECT START ENTRY BUTTONS =================
  function mountVoiceHifzEntryButtons() {
    const drawerScroll = document.querySelector("#proToolsDrawerModal .sheet-scroll");
    if (drawerScroll && !document.getElementById("drawerVoiceHifzItem")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pro-drawer-item";
      btn.id = "drawerVoiceHifzItem";
      btn.innerHTML =
        '<div class="pro-drawer-icon" style="background:rgba(16,185,129,0.16); border-color:rgba(16,185,129,0.45); color:#6ee7b7;">🎙️</div>' +
        '<div class="pro-drawer-text"><span class="pro-drawer-title">المراجعة بالتلاوة الصوتية</span><span class="pro-drawer-sub">ابدأ فوراً بضغطة واحدة من أي آية في المصحف</span></div>' +
        '<span class="pro-drawer-pill" id="drawerVoiceHifzPill">بدء ◀</span>';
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
      vBtn.innerHTML = "<span>🎙️ تسميع بالصوت</span>";
      hifzTopRight.insertBefore(vBtn, hifzTopRight.firstChild);
      vBtn.addEventListener("click", () => {
        if (typeof setHifzModeActive === "function") setHifzModeActive(false);
        startVoiceHifzSession();
      });
    }

    const toolsStrip = document.querySelector(".header-tools-strip");
    if (toolsStrip && !document.getElementById("vhHeaderFallbackBtn")) {
      const fb = document.createElement("button");
      fb.type = "button";
      fb.className = "header-chip-btn";
      fb.id = "vhHeaderFallbackBtn";
      fb.title = "المراجعة بالتلاوة الصوتية (المايك)";
      fb.setAttribute("aria-label", "التسميع الصوتي بالمايك");
      fb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg><span>المايك</span>';
      toolsStrip.insertBefore(fb, toolsStrip.firstChild);
      fb.addEventListener("click", () => {
        if (vhActive) finishVoiceHifzSession(true);
        else startVoiceHifzSession();
      });
    }
  }

  mountVoiceHifzEntryButtons();
  setTimeout(mountVoiceHifzEntryButtons, 300);

  // ================= 6 & 7. UI SYNC, PAGE WORDS & SMART SILENCE MONITOR =================
  const vhLiveDock = document.getElementById("vhLiveDock");
  const vhReportModal = document.getElementById("vhReportModal");

  const SVG_MIC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>';
  const SVG_PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>';

  const WAQF_NEVER_WORD = new Set(["ج", "م", "ط", "ز", "س", "ع", "قف", "وقف", "سكته", "سكت", "۞", "۩", "ۖ", "ۗ", "ۘ", "ۙ", "ۚ", "ۛ", "ۜ", "صلے", "قلے"]);
  const WAQF_UNVOWELLED = new Set(["صل", "صلي", "قل", "قلي", "لا"]);
  let vhPageHasAudio = false;

  function isNonSpokenWordEl(el, pageHasAudio = false) {
    if (!el) return true;
    if (el.dataset.wend === "1" || el.dataset.wtype === "pause" || el.dataset.wtype === "end" || el.classList.contains("is-pause-mark")) return true;
    const rawTxt0 = String(el.dataset.wtext || "").trim();
    if (!rawTxt0 || /^[\u06D6-\u06ED\u0640\s]+$/.test(rawTxt0)) return true;

    const raw = String(el.dataset.wtext || "").trim();
    const norm = normalizeQuranic(raw);
    if (!norm) return true;
    if (raw.includes("ے") && norm.length <= 3) return true;
    if (WAQF_NEVER_WORD.has(norm)) return true;

    const vkey = el.dataset.vkey || "";
    if ((norm === "ص" && vkey !== "38:1") ||
        (norm === "ق" && vkey !== "50:1") ||
        (norm === "ن" && vkey !== "68:1")) {
      return true;
    }

    const hasHarakat = /[\u064B-\u0652]/.test(raw);
    if (WAQF_UNVOWELLED.has(norm) && (!hasHarakat || (pageHasAudio && !el.dataset.waudio))) {
      return true;
    }
    if (pageHasAudio && !el.dataset.waudio && !hasHarakat && norm.length <= 4) {
      return true;
    }
    return false;
  }

  function collectCurrentPageWords(pageOverride = null) {
    const p = pageOverride ?? (typeof currentPage !== "undefined" ? currentPage : 1);
    const pageEl = document.getElementById("mpage_" + p);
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
      await new Promise((r) => setTimeout(r, 60));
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
    if (typeof updateVhLiveStatsAndProgress === "function") updateVhLiveStatsAndProgress();
    if (curWord?.dataset.vkey) {
      const [sNum, aNum] = curWord.dataset.vkey.split(":").map(Number);
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === sNum) : null;
      statusEl.textContent = "سورة " + (sObj ? sObj.name : sNum) + " • آية " + aNum + " (ص " + currentPage + ")";
    } else {
      statusEl.textContent = "صفحة " + currentPage + " • جاري الاستماع...";
    }
  }

  function startSilenceMonitor() {
    stopSilenceMonitor();
    vhLastActivityTs = Date.now();
    vhSilenceCheckTimer = setInterval(() => {
      if (!vhActive || !vhListening || vhIsSpeaking || vhPausedForAudio || vhTransitioningPage || vhLocatingMode) return;
      if (Date.now() - vhLastActivityTs < vhConfig.silenceTimeoutMs) return;

      const cur = vhPageWords[vhCursorIdx];
      if (!cur) return;

      vhLastActivityTs = Date.now();
      revealHintWord(cur, vhConfig.silenceWhisper);
    }, 600);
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
    const normExp = normalizeQuranic(wordEl.dataset.wtext || "");
    if (normExp) {
      vhRecentMatchedNorms.push(normExp);
      if (vhRecentMatchedNorms.length > 16) vhRecentMatchedNorms.shift();
    }
    vhCursorIdx++;
    vhUtteranceStartCursor = vhCursorIdx;
    vhConsecutiveMismatches = 0;

    if (withWhisper && wordEl.dataset.waudio) {
      vhPausedForAudio = true;
      stopSpeechEngine();
      vhWhisperAudio.src = "https://audio.qurancdn.com/" + wordEl.dataset.waudio;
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

    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
    else updateCursorHighlight();
  }

  // ================= 8. SMART AUTO-LOCATE + POST-LOCK MUTASHABIHAT AUTO-SWITCH =================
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
    return sSkel.length >= 3 && simScore(sSkel, aSkel) >= 0.74;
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

      if (locateTokensMatch(sSkels[sPtr], sPhons[sPtr], aSkel, aPhon)) {
        matched++;
        sPtr++;
        tIdx++;
        lastAyahIdx = aIdx;
        lastTokEnd = tIdx;
        continue;
      }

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
      return "متشابهات (" + candidates.length + " مواضع في سورة " + surahNames[0] + ") — أكمل للتحديد...";
    }
    const preview = surahNames.slice(0, 3).join("، ");
    const extra = surahNames.length > 3 ? "..." : "";
    return "متشابهات (" + candidates.length + " مواضع: " + preview + extra + ") — أكمل للتحديد...";
  }

  function findFullIndexMatches(cache, words, minNeeded, allowStartShift = true) {
    // نجرب العبارة كاملة أولاً، ولو فيها كلمة أخيرة ناقصة/مقطوعة نجرب بدون آخر كلمة، ثم آخر 6 كلمات
    const probes = [words];
    if (words.length >= 4) probes.push(words.slice(0, -1));
    if (words.length >= 7) probes.push(words.slice(-6));
    if (words.length >= 7) probes.push(words.slice(-6, -1));

    for (const probe of probes) {
      if (probe.length < minNeeded) continue;
      const sSkels = probe.map(toQuranSkeleton);
      const sPhons = sSkels.map(toPhoneticRoot);
      const maxStartShift = allowStartShift ? Math.max(0, probe.length - minNeeded) : 0;

      for (let sStart = 0; sStart <= maxStartShift; sStart++) {
        const neededFromHere = probe.length - sStart;
        if (neededFromHere < minNeeded) break;

        const firstSkel = sSkels[sStart];
        const firstPhon = sPhons[sStart];
        const hits = [];

        for (let i = 0; i < cache.length; i++) {
          const item = cache[i];
          const len = item.words.length;
          for (let pos = 0; pos < len; pos++) {
            if (!locateTokensMatch(firstSkel, firstPhon, item.skels[pos], item.phons[pos])) continue;
            const res = matchAcrossAyahs(cache, i, pos, probe, sSkels, sPhons, sStart);
            // قبول التطابق إذا وصل لآخر العبارة أو تبقّت كلمة واحدة فقط بشرط مطابقة 3 كلمات على الأقل
            const reachedEnd = res.sPtr === probe.length || (res.sPtr >= probe.length - 1 && res.matched >= Math.max(3, minNeeded));
            if (reachedEnd && res.matched >= minNeeded) {
              hits.push(res);
            }
          }
        }

        if (hits.length > 0) {
          const uniqueMap = new Map();
          for (const c of hits) {
            const key = c.startAyahIdx + ":" + c.startTokIdx;
            const prev = uniqueMap.get(key);
            if (!prev || c.mismatches < prev.mismatches || (c.mismatches === prev.mismatches && c.matched > prev.matched)) {
              uniqueMap.set(key, c);
            }
          }
          const deduped = Array.from(uniqueMap.values());
          const minMis = Math.min(...deduped.map((c) => c.mismatches));
          const closeList = deduped.filter((c) => c.mismatches <= minMis + (probe.length <= 4 ? 1 : 0));
          const bestStrict = deduped.filter((c) => c.mismatches === minMis);
          return { bestStrict, closeList, minMis };
        }
      }
    }
    return { bestStrict: [], closeList: [], minMis: 99 };
  }

  function tryQuickLocateOnCurrentPage(cleanWords, minNeeded) {
    const pageWordsNow = collectCurrentPageWords();
    if (pageWordsNow.length < minNeeded || cleanWords.length < minNeeded) return null;

    const testSlices = [cleanWords];
    if (cleanWords.length >= 4) testSlices.push(cleanWords.slice(0, -1));
    if (cleanWords.length >= 6) testSlices.push(cleanWords.slice(-5));

    for (const slice of testSlices) {
      if (slice.length < minNeeded) continue;
      const localHits = [];
      for (let i = 0; i <= pageWordsNow.length - slice.length; i++) {
        let mismatches = 0;
        let matched = 0;
        for (let k = 0; k < slice.length; k++) {
          const score = quranWordSimilarity(slice[k], pageWordsNow[i + k].dataset.wtext || "");
          if (score >= 0.72) matched++;
          else {
            mismatches++;
            if (mismatches > (slice.length >= 5 ? 1 : 0)) break;
          }
        }
        if (matched >= minNeeded && mismatches <= (slice.length >= 5 ? 1 : 0)) {
          localHits.push({ startIdx: i, len: slice.length, mismatches });
        }
      }
      if (localHits.length === 1) {
        return { pageWordsNow, hit: localHits[0] };
      }
    }
    return null;
  }

  async function tryAutoLocateAyah(spokenWords, isFinal = false) {
    if (vhTransitioningPage || vhLocateBusy) return false;

    const cleanedStr = stripSpokenIntro(spokenWords.join(" "));
    const cleanWords = cleanedStr ? cleanedStr.split(" ").filter(Boolean) : spokenWords;
    if (!cleanWords.length) return false;

    const locateKey = (isFinal ? "F:" : "I:") + cleanWords.join(" ");
    if (locateKey === vhLastLocateKey) return false;
    vhLastLocateKey = locateKey;

    const firstUniqueSurah = UNIQUE_MUQATTAAT_SURAH[cleanWords[0]] || 0;
    if (firstUniqueSurah && cleanWords.length === 1 && isFinal) {
      const targetPage = (typeof SURAH_START_PAGES !== "undefined" && SURAH_START_PAGES[firstUniqueSurah - 1])
        ? SURAH_START_PAGES[firstUniqueSurah - 1]
        : 1;
      const item = { s: firstUniqueSurah, a: 1, p: targetPage };
      await jumpAndLockToTarget(item, 0, item, 1, false);
      return true;
    }

    const hasMuqattaah = cleanWords.some((w) => MUQATTAAT_SET.has(w));
    const minNeeded = isFinal ? (hasMuqattaah ? 2 : 2) : (hasMuqattaah ? 2 : 3);
    if (cleanWords.length < minNeeded) return false;

    vhLocateBusy = true;
    try {
      // 1) فحص فوري للصفحة المفتوحة حالياً أولاً (0 مللي ثانية — لو تقرأ من الصفحة التي أمامك)
      const localFound = tryQuickLocateOnCurrentPage(cleanWords, Math.max(3, minNeeded));
      if (localFound && (isFinal || localFound.hit.len >= 3)) {
        vhPageWords = localFound.pageWordsNow;
        const { startIdx, len } = localFound.hit;
        vhRecentMatchedNorms = [];
        for (let k = 0; k < len; k++) {
          vhPageWords[startIdx + k].classList.add("vh-correct");
          vhSessionStats.correctWords++;
          const wn = normalizeQuranic(vhPageWords[startIdx + k].dataset.wtext || "");
          if (wn) vhRecentMatchedNorms.push(wn);
        }
        vhCursorIdx = Math.min(vhPageWords.length, startIdx + len);
        vhUtteranceStartCursor = vhCursorIdx;
        vhWordsMatchedSinceLock = len;
        vhLocatingMode = false;
        vhLocateAmbiguityMsg = "";
        vhLocateBuffer = [];
        playVhTone("locate");
        updateCursorHighlight();
        if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
        return true;
      }

      // 2) البحث الشامل في المصحف الكامل (6,236 آية) للانتقال التلقائي لأي سورة وصفحة
      const idxData = typeof ensureFullSearchIndex === "function" ? await ensureFullSearchIndex() : null;
      if (!Array.isArray(idxData) || !idxData.length) return false;

      const cache = buildVhSearchCache(idxData);
      const { bestStrict, closeList, minMis } = findFullIndexMatches(cache, cleanWords, minNeeded, true);
      if (!bestStrict.length) return false;

      // قفل فوري عند وجود آية فريدة مطابقة (حتى من 3 كلمات في interim أو 2-3 في final)
      if (bestStrict.length === 1 && (closeList.length === 1 || (minMis === 0 && bestStrict[0].matched >= 3))) {
        const win = bestStrict[0];
        if (!isFinal && win.matched < 3) return false;
        await jumpAndLockToTarget(cache[win.startAyahIdx], win.startTokIdx, cache[win.endAyahIdx], win.endTokIdx, false);
        return true;
      }

      // لو أحد الاحتمالات موجود في الصفحة المفتوحة حالياً نفضّله فوراً
      const onCurPage = bestStrict.find((c) => cache[c.startAyahIdx].p === currentPage);
      if (onCurPage && (isFinal || onCurPage.matched >= 4)) {
        await jumpAndLockToTarget(cache[onCurPage.startAyahIdx], onCurPage.startTokIdx, cache[onCurPage.endAyahIdx], onCurPage.endTokIdx, false);
        return true;
      }

      const displayList = closeList.length > 1 ? closeList : bestStrict;
      const maxMatched = Math.max(...bestStrict.map((c) => c.matched));
      if (maxMatched < 12) {
        vhLocateAmbiguityMsg = formatMutashabihatStatus(displayList, cache);
        syncDockHeaderUI();
        return false;
      }

      const pick = bestStrict[0];
      await jumpAndLockToTarget(cache[pick.startAyahIdx], pick.startTokIdx, cache[pick.endAyahIdx], pick.endTokIdx, false);
      return true;
    } finally {
      vhLocateBusy = false;
    }
  }

  async function tryMutashabihaReroute(remainingWords) {
    if (vhRerouteBusy || vhTransitioningPage || !remainingWords.length) return false;
    const curEl = vhPageWords[vhCursorIdx];
    if (!curEl || !vhRecentMatchedNorms.length) return false;

    const [curS, curA] = (curEl.dataset.vkey || "0:0").split(":").map(Number);
    vhRerouteBusy = true;
    try {
      const idxData = typeof ensureFullSearchIndex === "function" ? await ensureFullSearchIndex() : null;
      if (!Array.isArray(idxData) || !idxData.length) return false;
      const cache = buildVhSearchCache(idxData);

      const prefixWindow = vhRecentMatchedNorms.slice(-7);
      const tailNew = remainingWords.slice(0, 6);
      if (prefixWindow.length + tailNew.length < 4) return false;

      for (let prefLen = Math.min(6, prefixWindow.length); prefLen >= 2; prefLen--) {
        const probe = prefixWindow.slice(-prefLen).concat(tailNew);
        if (probe.length < 4) continue;
        const { bestStrict } = findFullIndexMatches(cache, probe, probe.length, false);
        if (!bestStrict.length) continue;

        const siblings = bestStrict.filter((c) => {
          const endItem = cache[c.endAyahIdx];
          const sameSpot = endItem.s === curS && Math.abs(endItem.a - curA) <= 1;
          return !sameSpot && c.mismatches === 0;
        });

        if (siblings.length === 1) {
          const win = siblings[0];
          await jumpAndLockToTarget(cache[win.startAyahIdx], win.startTokIdx, cache[win.endAyahIdx], win.endTokIdx, true);
          return true;
        }
        if (siblings.length > 1 && vhWordsMatchedSinceLock <= 12) {
          const stripEl = document.getElementById("vhTranscriptStrip");
          if (stripEl) stripEl.textContent = formatMutashabihatStatus(siblings, cache);
          vhRecentMatchedNorms = vhRecentMatchedNorms.concat(tailNew).slice(-16);
          return "WAIT_SIBLING";
        }
      }
      return false;
    } finally {
      vhRerouteBusy = false;
    }
  }

  async function jumpAndLockToTarget(startItem, startTokIdx, endItem, endTokIdx, isReroute = false) {
    const targetItem = endItem || startItem;
    const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === targetItem.s) : null;

    vhTransitioningPage = true;
    vhLocatingMode = false;
    vhLocateAmbiguityMsg = "";
    vhLocateBuffer = [];
    vhLastLocateKey = "";
    vhTrailingPrefix = "";
    playVhTone(isReroute ? "reroute" : "locate");
    const prefixIcon = isReroute ? "🔄 تم التحويل للمتشابهة: سورة " : "📍 سورة ";
    showToast(prefixIcon + (sObj ? sObj.name : targetItem.s) + " • الآية " + targetItem.a + " (صفحة " + targetItem.p + ")");

    const targetPage = targetItem.p;
    if (Number(targetPage) !== Number(currentPage) && typeof openMushafAtPage === "function") {
      stopSpeechEngine();
      await openMushafAtPage(targetPage);
    }

    vhPageWords = await waitForPageWordsReady(targetPage);
    clearVhWordClasses();

    const endVKey = targetItem.s + ":" + targetItem.a;
    const endAyahFirstIdx = vhPageWords.findIndex((el) => el.dataset.vkey === endVKey);

    vhRecentMatchedNorms = [];
    if (endAyahFirstIdx >= 0) {
      const cursorTarget = Math.min(vhPageWords.length, endAyahFirstIdx + Math.max(1, endTokIdx));
      let revealStart = endAyahFirstIdx;

      if (startItem.p === targetPage) {
        const startVKey = startItem.s + ":" + startItem.a;
        const startAyahFirstIdx = vhPageWords.findIndex((el) => el.dataset.vkey === startVKey);
        if (startAyahFirstIdx >= 0) {
          revealStart = Math.min(cursorTarget, startAyahFirstIdx + Math.max(0, startTokIdx));
        }
      } else {
        revealStart = 0;
      }

      for (let k = revealStart; k < cursorTarget; k++) {
        vhPageWords[k].classList.add("vh-correct");
        if (!isReroute) vhSessionStats.correctWords++;
        const wn = normalizeQuranic(vhPageWords[k].dataset.wtext || "");
        if (wn) vhRecentMatchedNorms.push(wn);
      }
      if (vhRecentMatchedNorms.length > 16) vhRecentMatchedNorms = vhRecentMatchedNorms.slice(-16);
      vhCursorIdx = cursorTarget;
      vhWordsMatchedSinceLock = Math.max(1, cursorTarget - revealStart);
    } else {
      vhCursorIdx = 0;
      vhWordsMatchedSinceLock = 0;
    }

    vhUtteranceStartCursor = vhCursorIdx;
    vhConsecutiveMismatches = 0;
    vhSameWordFailWid = "";
    vhSameWordFailCount = 0;
    vhTransitioningPage = false;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
    if (vhActive && !vhListening) startSpeechEngine();
    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
  }

  // ================= 9. ULTRA-FAST HADR STREAMING & ZERO-FREEZE MATCHING ENGINE =================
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

  async function handlePageCompleted(leftoverTokens = []) {
    if (vhTransitioningPage || !vhActive) return;
    playVhTone("page_done");

    if (vhConfig.autoTurnPage && currentPage < 604 && typeof openMushafAtPage === "function") {
      vhTransitioningPage = true;
      vhCarryOverTokens = Array.isArray(leftoverTokens) ? leftoverTokens.slice(0, 12) : [];
      const nextP = currentPage + 1;
      syncDockHeaderUI();
      showToast("أحسنت! أتممت صفحة " + currentPage + " — جاري الانتقال لصفحة " + nextP + " ✓");

      stopSpeechEngine();
      await openMushafAtPage(nextP);

      vhPageWords = await waitForPageWordsReady(nextP);
      clearVhWordClasses();
      vhCursorIdx = 0;
      vhUtteranceStartCursor = 0;
      vhConsecutiveMismatches = 0;
      vhLastAlertedWid = "";
      vhTrailingPrefix = "";
      vhTransitioningPage = false;
      vhLastActivityTs = Date.now();

      updateCursorHighlight();

      // استكمال الكلمات الزائدة من نفس النَفَس على أول الصفحة الجديدة فوراً بدون توقف
      if (vhCarryOverTokens.length && vhActive) {
        const carry = vhCarryOverTokens;
        vhCarryOverTokens = [];
        await processSpokenTokens(carry, false, []);
      }

      if (vhActive && !vhListening) startSpeechEngine();
    } else {
      showToast("ما شاء الله! أتممت الصفحة " + currentPage + " بالكامل ✓");
      finishVoiceHifzSession(true);
    }
  }

  function triggerInstantMistakeAlert(wordEl, heardPhrase) {
    if (!wordEl || vhTransitioningPage) return;
    const now = Date.now();
    const wid = wordEl.dataset.wid || "";
    if (wid === vhLastAlertedWid && (now - vhLastAlertTs) < 1500) return;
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
      stripEl.textContent = "✕ خطأ: " + (heardPhrase || "أعد الكلمة") + " — أعد القراءة أو اضغط تلميح";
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
    }, 950);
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

  // قص متقدم بالمرساة الثنائية: مقاوم لتعديل جوجل للكلمات القديمة أثناء القراءة السريعة المتصلة
  function stripAlreadyMatchedPrefix(finalNormTokens) {
    if (vhCursorIdx <= vhUtteranceStartCursor || !finalNormTokens.length) return finalNormTokens;
    const curEl = vhPageWords[vhCursorIdx];
    const nextEl = vhCursorIdx + 1 < vhPageWords.length ? vhPageWords[vhCursorIdx + 1] : null;

    // 0) البحث المباشر عن مرساة ثنائية تطابق (الكلمة الحالية + الكلمة التالية) في أي موضع بالجملة
    if (curEl && nextEl && finalNormTokens.length >= 2) {
      for (let t = 0; t < finalNormTokens.length - 1; t++) {
        if (quranWordSimilarity(finalNormTokens[t], curEl.dataset.wtext || "") >= 0.74 &&
            quranWordSimilarity(finalNormTokens[t + 1], nextEl.dataset.wtext || "") >= 0.74) {
          return finalNormTokens.slice(t);
        }
      }
    }

    if (curEl) {
      const curSim = quranWordSimilarity(finalNormTokens[0], curEl.dataset.wtext || "");
      if (curSim >= 0.72) {
        if (finalNormTokens.length === 1) {
          const prevText = vhPageWords[vhCursorIdx - 1]?.dataset.wtext || "";
          if (quranWordSimilarity(finalNormTokens[0], prevText) < 0.72) return finalNormTokens;
        } else if (nextEl && quranWordSimilarity(finalNormTokens[1], nextEl.dataset.wtext || "") >= 0.72) {
          return finalNormTokens;
        }
      }
    }

    const windowStart = Math.max(vhUtteranceStartCursor, vhCursorIdx - 14);
    const matchedWindow = vhPageWords.slice(windowStart, vhCursorIdx);
    const mLen = matchedWindow.length;
    if (!mLen) return finalNormTokens;

    // 1) البحث العكسي من آخر كلمة تم كشفها (أو قبلها بواحدة لو شوش جوجل الأخيرة)
    for (let t = finalNormTokens.length - 1; t >= 0; t--) {
      const lastExp = matchedWindow[mLen - 1].dataset.wtext || "";
      if (quranWordSimilarity(finalNormTokens[t], lastExp) >= 0.64) {
        if (mLen === 1 || t === 0) return finalNormTokens.slice(t + 1);
        if (quranWordSimilarity(finalNormTokens[t - 1], matchedWindow[mLen - 2].dataset.wtext || "") >= 0.62) {
          return finalNormTokens.slice(t + 1);
        }
        if (mLen >= 3 && quranWordSimilarity(finalNormTokens[t - 1], matchedWindow[mLen - 3].dataset.wtext || "") >= 0.65) {
          return finalNormTokens.slice(t + 1);
        }
      }
      if (t > 0 && quranWordSimilarity(finalNormTokens[t - 1] + finalNormTokens[t], lastExp) >= 0.65) {
        return finalNormTokens.slice(t + 1);
      }
    }

    // 2) البحث عن بداية الكلمة الحالية المنتظرة داخل الجملة
    if (curEl) {
      for (let t = 1; t < Math.min(finalNormTokens.length, mLen + 4); t++) {
        if (quranWordSimilarity(finalNormTokens[t], curEl.dataset.wtext || "") >= 0.76) {
          return finalNormTokens.slice(t);
        }
      }
    }

    // 3) مطابقة أمامية مرنة
    let tIdx = 0, wIdx = 0, lastConsumedT = -1;
    while (tIdx < finalNormTokens.length && wIdx < mLen) {
      const tok = finalNormTokens[tIdx];
      let foundW = -1;
      for (let look = wIdx; look < Math.min(mLen, wIdx + 5); look++) {
        if (quranWordSimilarity(tok, matchedWindow[look].dataset.wtext || "") >= 0.62) {
          foundW = look;
          break;
        }
      }
      if (foundW >= 0) { lastConsumedT = tIdx; wIdx = foundW + 1; tIdx++; continue; }
      if (tIdx + 1 < finalNormTokens.length &&
        quranWordSimilarity(tok + finalNormTokens[tIdx + 1], matchedWindow[wIdx].dataset.wtext || "") >= 0.62) {
        lastConsumedT = tIdx + 1; wIdx++; tIdx += 2; continue;
      }
      tIdx++;
    }
    return lastConsumedT >= 0 ? finalNormTokens.slice(lastConsumedT + 1) : finalNormTokens;
  }

  function pickBestTranscriptAlternative(res) {
    const primary = (res[0]?.transcript || "").trim();
    if (!res || res.length <= 1 || vhLocatingMode || !vhPageWords.length) return primary;

    const upcoming = vhPageWords.slice(vhCursorIdx, vhCursorIdx + 10).map((el) => el.dataset.wtext || "");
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
          if (sc >= 0.68) {
            score += sc;
            wPtr = look + 1;
            break;
          }
        }
      }
      score -= a * 0.012;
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
      const limit = Math.min(toks.length, 6);
      for (let t = 0; t < limit; t++) {
        if (quranWordSimilarity(toks[t], expectedText) >= threshold) return true;
        if (t + 1 < limit && quranWordSimilarity(toks[t] + toks[t + 1], expectedText) >= threshold) return true;
      }
    }
    return false;
  }

  // ================= محرك عدم التجميد والالتقاط الأمامي المستمر (v139 Zero-Freeze Catch-Up) =================
  // ذاكرة متدحرجة لآخر الكلمات غير المطابقة خلال 7 ثوانٍ؛ لو القارئ مكمل صح بعد كلمة شوّهها جوجل يلحق به تلقائياً عبر الجمل!
  let vhRollingUnmatched = []; // [{ tok, ts }]

  function pushRollingUnmatched(tok) {
    if (!tok) return;
    const now = Date.now();
    vhRollingUnmatched = vhRollingUnmatched.filter((x) => (now - x.ts) < 7000);
    vhRollingUnmatched.push({ tok, ts: now });
    if (vhRollingUnmatched.length > 10) vhRollingUnmatched.shift();
  }

  function clearRollingUnmatched() {
    vhRollingUnmatched = [];
  }

  // فحص هل الكلمتان المتتاليتان (tA, tB) تطابقان أي موضع أمامي قريب W[cursor+d], W[cursor+d+1] (d = 1..10)
  // إذا طابقتا: فالقارئ 100% مكمل قراءة نفس الآية صح وجوجل فقط ابتلع/شوّه الـ d كلمات في المنتصف -> نقفز له فوراً بدون أي تعليق!
  function tryForwardPairCatchUp(tokList, startIdx, unconsumedAlts) {
    if (vhConfig.sensitivity === "strict") return null;
    if (!tokList || startIdx >= tokList.length) return null;
    const maxLookAhead = Math.min(10, vhPageWords.length - vhCursorIdx - 2);
    if (maxLookAhead < 1) return null;

    // 1) مطابقة زوج متتالي من الجملة الحالية (normWords[startIdx], normWords[startIdx+1])
    if (startIdx + 1 < tokList.length) {
      const a0 = tokList[startIdx];
      const a1 = tokList[startIdx + 1];
      for (let d = 1; d <= maxLookAhead; d++) {
        const w1 = vhPageWords[vhCursorIdx + d]?.dataset?.wtext || "";
        const w2 = vhPageWords[vhCursorIdx + d + 1]?.dataset?.wtext || "";
        const reqSim = d === 1 ? 0.68 : (d <= 4 ? 0.72 : 0.76);
        const m1 = quranWordSimilarity(a0, w1) >= reqSim;
        const m2 = quranWordSimilarity(a1, w2) >= reqSim;
        if (m1 && m2) {
          return { skipWords: d, advanceWords: d + 2, consumeTokens: 2 };
        }
        // دمج كلمتين من القارئ في الكلمة الثانية
        if (m1 && startIdx + 2 < tokList.length && quranWordSimilarity(a1 + tokList[startIdx + 2], w2) >= reqSim) {
          return { skipWords: d, advanceWords: d + 2, consumeTokens: 3 };
        }
        // قفزة كلمة واحدة بين a0 و a2 مع مطابقة و1 و و3 (لو جوجل شوش كلمة وسطى أيضاً)
        if (m1 && startIdx + 2 < tokList.length && vhCursorIdx + d + 2 < vhPageWords.length) {
          const w3 = vhPageWords[vhCursorIdx + d + 2]?.dataset?.wtext || "";
          if (quranWordSimilarity(tokList[startIdx + 2], w3) >= 0.76) {
            return { skipWords: d, advanceWords: d + 3, consumeTokens: 3 };
          }
        }
      }
    }

    // 2) مطابقة عبر الذاكرة المتدحرجة (لو كلمة جاءت في دفعة سابقة والكلمة التالية في هذه الدفعة!)
    if (vhRollingUnmatched.length > 0) {
      const now = Date.now();
      const recent = vhRollingUnmatched.filter((x) => (now - x.ts) < 6500);
      const curTok = tokList[startIdx];
      for (let r = recent.length - 1; r >= Math.max(0, recent.length - 4); r--) {
        const prevTok = recent[r].tok;
        for (let d = 1; d <= Math.min(8, maxLookAhead); d++) {
          const w1 = vhPageWords[vhCursorIdx + d]?.dataset?.wtext || "";
          const w2 = vhPageWords[vhCursorIdx + d + 1]?.dataset?.wtext || "";
          const reqSim = d <= 2 ? 0.70 : 0.76;
          if (quranWordSimilarity(prevTok, w1) >= reqSim && quranWordSimilarity(curTok, w2) >= reqSim) {
            return { skipWords: d, advanceWords: d + 2, consumeTokens: 1 };
          }
        }
      }
    }

    // 3) فحص بدائل جوجل الخمسة لأقرب زوج أمامي (d = 1..4)
    if (Array.isArray(unconsumedAlts) && unconsumedAlts.length) {
      for (let a = 0; a < Math.min(5, unconsumedAlts.length); a++) {
        const altToks = unconsumedAlts[a];
        if (!Array.isArray(altToks) || altToks.length < 2) continue;
        for (let t = 0; t < Math.min(altToks.length - 1, 5); t++) {
          for (let d = 1; d <= Math.min(4, maxLookAhead); d++) {
            const w1 = vhPageWords[vhCursorIdx + d]?.dataset?.wtext || "";
            const w2 = vhPageWords[vhCursorIdx + d + 1]?.dataset?.wtext || "";
            if (quranWordSimilarity(altToks[t], w1) >= 0.72 && quranWordSimilarity(altToks[t + 1], w2) >= 0.72) {
              return { skipWords: d, advanceWords: d + 2, consumeTokens: Math.min(2, tokList.length - startIdx) };
            }
          }
        }
      }
    }
    return null;
  }

  async function processSpokenTokens(rawWords, isFinal, unconsumedAlts = []) {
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
        vhLocateBuffer = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-24);
        await tryAutoLocateAyah(vhLocateBuffer, true);
      } else {
        const tempBuf = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-24);
        await tryAutoLocateAyah(tempBuf, false);
      }
      return;
    }

    if (!vhPageWords.length) {
      vhPageWords = collectCurrentPageWords();
      if (!vhPageWords.length) return;
    }

    if (vhTrailingPrefix && normWords.length) {
      const curExpForPref = vhPageWords[vhCursorIdx]?.dataset.wtext || "";
      if (quranWordSimilarity(vhTrailingPrefix + normWords[0], curExpForPref) >= 0.68) {
        normWords[0] = vhTrailingPrefix + normWords[0];
      }
      vhTrailingPrefix = "";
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
        clearRollingUnmatched();
        i++;
        continue;
      }

      // 2) دمج كلمتين منطوقتين في كلمة عثمانية واحدة (يا أيها = يأيها، و الذين = والذين)
      if (i + 1 < normWords.length && quranWordSimilarity(spk + normWords[i + 1], expText) >= threshold) {
        markCursorWordCorrect(curEl);
        clearRollingUnmatched();
        i += 2;
        continue;
      }

      // 3) دمج 3 كلمات منطوقة في كلمة عثمانية واحدة (يا ابن أم = يبنؤم)
      if (i + 2 < normWords.length &&
        quranWordSimilarity(spk + normWords[i + 1] + normWords[i + 2], expText) >= threshold) {
        markCursorWordCorrect(curEl);
        clearRollingUnmatched();
        i += 3;
        continue;
      }

      // 4) دمج كلمتين عثمانيتين في كلمة منطوقة واحدة (من ما = مما، من ربهم = مربهم)
      if (vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        const mergedExp = expNorm + normalizeQuranic(nextEl.dataset.wtext || "");
        if (quranWordSimilarity(spk, mergedExp) >= threshold) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          clearRollingUnmatched();
          i++;
          continue;
        }
      }

      // 4.5) فحص بدائل جوجل الخمسة فوراً (حتى أثناء القراءة السريعة interim بدون انتظار الوقف!)
      if (matchesUnconsumedAlternative(unconsumedAlts, expText, threshold)) {
        markCursorWordCorrect(curEl);
        clearRollingUnmatched();
        i++;
        continue;
      }

      // 5) تمرير الحروف والأدوات القصيرة جداً إذا طابقت الكلمة التي تليها
      if (vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        if ((SMALL_PARTICLES.has(expNorm) || expNorm.length <= 2) &&
          quranWordSimilarity(spk, nextEl.dataset.wtext || "") >= 0.72) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          clearRollingUnmatched();
          i++;
          continue;
        }
      }

      // 5.4) تطابق الاحتواء (إذا ألصق محرك جوجل حرفاً زائداً بالكلمة الصحيحة)
      if (vhConfig.sensitivity !== "strict" && expNorm.length >= 3 && spk.length >= 3 &&
          (spk.includes(expNorm) || (expNorm.includes(spk) && spk.length >= expNorm.length - 1))) {
        markCursorWordCorrect(curEl);
        clearRollingUnmatched();
        i++;
        continue;
      }

      // 5.5) ★ محرك عدم التجميد والالتقاط الأمامي الشامل (v139 Zero-Freeze Catch-Up — يعمل في interim و final!) ★
      // إذا أخطأ جوجل في التقاط كلمة أو ابتلع 1..10 كلمات أثناء القراءة السريعة لكن القارئ مكمل قراءة الآية صح -> يلحق به فوراً ولا يوقفه أبداً!
      const catchUp = tryForwardPairCatchUp(normWords, i, unconsumedAlts);
      if (catchUp) {
        for (let step = 0; step < catchUp.advanceWords && vhCursorIdx < vhPageWords.length; step++) {
          markCursorWordCorrect(vhPageWords[vhCursorIdx]);
        }
        clearRollingUnmatched();
        i += catchUp.consumeTokens;
        continue;
      }

      // 5.6) محرك الملاحقة السريعة (لو الكلمة الحالية تشوهت بالكامل لكن الكلمتين التاليتين في كلامك تطابقان W+1 و W+2)
      const criticalConflictNow = vhConfig.sensitivity === "strict" ? detectCriticalQuranicConflict(spk, expText) : null;
      if (!criticalConflictNow && vhCursorIdx + 2 < vhPageWords.length && i + 2 < normWords.length) {
        const next1 = vhPageWords[vhCursorIdx + 1];
        const next2 = vhPageWords[vhCursorIdx + 2];
        const n1Ok = quranWordSimilarity(normWords[i + 1], next1.dataset.wtext || "") >= 0.70;
        const n2Ok = quranWordSimilarity(normWords[i + 2], next2.dataset.wtext || "") >= 0.70;
        if (n1Ok && n2Ok) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(next1);
          markCursorWordCorrect(next2);
          clearRollingUnmatched();
          i += 3;
          continue;
        }
      }

      // 6) تجاهل إعادة الكلمات السابقة في نفس النَفَس (حتى 10 كلمات للخلف)
      if (vhCursorIdx > 0) {
        const backLimit = Math.min(isFinal ? 8 : 10, vhCursorIdx);
        let isBreathRepeat = false;
        const justMatchedRecently = (Date.now() - vhLastMatchedTs) < 2500;
        for (let back = 1; back <= backLimit; back++) {
          const prevW = vhPageWords[vhCursorIdx - back].dataset.wtext || "";
          const backThresh = (isFinal && back <= 3 && justMatchedRecently && !criticalConflictNow) ? 0.55 : 0.70;
          if (quranWordSimilarity(spk, prevW) >= backThresh) {
            isBreathRepeat = true;
            break;
          }
        }
        if (isBreathRepeat) {
          i++;
          continue;
        }
      }

      // 6.5) تخطي تلقائي لأي رمز وقف غير منطوق بمجرد نطق الكلمة التي تليه
      if (vhPageHasAudio && !curEl.dataset.waudio && vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        if (quranWordSimilarity(spk, nextEl.dataset.wtext || "") >= 0.70) {
          curEl.classList.remove("vh-cursor", "vh-error");
          curEl.classList.add("vh-symbol");
          vhCursorIdx++;
          markCursorWordCorrect(nextEl);
          clearRollingUnmatched();
          i++;
          continue;
        }
      }

      if (SPLIT_PREFIXES.has(spk) && i === normWords.length - 1) {
        vhTrailingPrefix = spk;
        i++;
        continue;
      }

      // في النتائج المؤقتة (أثناء الكلام): نكشف الصحيح بأقصى سرعة ولا نطلق صوت خطأ قبل استقرار الجملة
      if (!isFinal) {
        pushRollingUnmatched(spk);
        i++;
        continue;
      }

      // 7.5) إذا كانت الكلمة الحالية زائدة/تشويشاً والكلمة التي تليها في كلامك تطابق الكلمة المطلوبة -> تجاهل التشويش وتابع!
      if (i + 1 < normWords.length) {
        if (quranWordSimilarity(normWords[i + 1], expText) >= threshold) {
          i++;
          continue;
        }
        if (i + 2 < normWords.length && quranWordSimilarity(normWords[i + 1] + normWords[i + 2], expText) >= threshold) {
          i++;
          continue;
        }
      }

      // 8) تعافي لكلمة واحدة وسط جملة سريعة نهائية مع تطابق واضح للكلمة التالية
      if (vhCursorIdx + 1 < vhPageWords.length && i + 1 < normWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        const nextMatches =
          quranWordSimilarity(normWords[i + 1], nextEl.dataset.wtext || "") >= 0.70 ||
          (i + 2 < normWords.length && quranWordSimilarity(normWords[i + 1] + normWords[i + 2], nextEl.dataset.wtext || "") >= 0.70);
        const partialCur = !criticalConflictNow && (quranWordSimilarity(spk, expText) >= 0.34 || vhConfig.sensitivity !== "strict");
        if (nextMatches && partialCur) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          clearRollingUnmatched();
          i += 2;
          continue;
        }
      }

      // 8.5) فحص التحويل الذكي للمتشابهات قبل إطلاق صوت الخطأ
      const remainingSlice = normWords.slice(i);
      const rerouteRes = await tryMutashabihaReroute(remainingSlice);
      if (rerouteRes === true || rerouteRes === "WAIT_SIBLING") {
        return;
      }

      // 9) منع التعليق اللانهائي على كلمة عاجز محرك جوجل عن فهمها
      const curWid = curEl.dataset.wid || String(vhCursorIdx);
      if (vhSameWordFailWid === curWid && vhSameWordFailCount >= 1 && quranWordSimilarity(spk, expText) >= 0.42) {
        markCursorWordCorrect(curEl);
        clearRollingUnmatched();
        i++;
        continue;
      }

      // 9.5) حماية من التوقف المفاجئ إذا قطع جوجل الكلمة في منتصفها عند أخذ النفس
      if (!criticalConflictNow && i === normWords.length - 1 && spk.length >= 2 && spk.length < expNorm.length && expNorm.startsWith(spk)) {
        vhTrailingPrefix = spk;
        i++;
        continue;
      }

      // 10) كشف الخطأ الحقيقي — مع عدم إهدار باقي الجملة أبداً!
      const skippedToNext = vhCursorIdx + 1 < vhPageWords.length &&
        quranWordSimilarity(spk, vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.78;

      // لو الكلمة التي تلتها في نفس الجملة أيضاً غير متطابقة -> احفظها في الذاكرة المتدحرجة لالتقاطها مع الدفعة التالية!
      pushRollingUnmatched(spk);

      const isShortTrailingGlitch = !criticalConflictNow && !skippedToNext &&
        spk.length <= 3 && (Date.now() - vhLastMatchedTs) < 1400 && vhConsecutiveMismatches === 0;
      if (isShortTrailingGlitch) {
        vhConsecutiveMismatches++;
        i++;
        continue;
      }

      const isRealMismatch = Boolean(criticalConflictNow) || skippedToNext || spk.length >= 3 || vhConsecutiveMismatches >= 2;
      if (isRealMismatch) {
        // لو فيه كلمات تالية في نفس الجملة: لا ترمِها وتعمل return! واصل فحص باقي الجملة لعل القارئ أكمل صح!
        if (i + 1 < normWords.length && vhConfig.sensitivity !== "strict" && !criticalConflictNow) {
          vhSameWordFailWid = curWid;
          vhSameWordFailCount = Math.max(1, vhSameWordFailCount);
          i++;
          continue;
        }

        const isFirstSoftGlitch =
          vhConfig.sensitivity !== "strict" &&
          !criticalConflictNow &&
          vhSameWordFailWid !== curWid;

        if (isFirstSoftGlitch) {
          vhSameWordFailWid = curWid;
          vhSameWordFailCount = 1;
          vhUtteranceStartCursor = vhCursorIdx;
          const stripEl = document.getElementById("vhTranscriptStrip");
          if (stripEl) stripEl.textContent = "🎙️ واصل القراءة أو أعد الكلمة بوضوح: « " + spk + " »";
          return;
        }

        if (vhSameWordFailWid === curWid) vhSameWordFailCount++;
        else {
          vhSameWordFailWid = curWid;
          vhSameWordFailCount = 1;
        }

        if (vhSameWordFailCount >= 2 && !criticalConflictNow) {
          vhSameWordFailWid = "";
          vhSameWordFailCount = 0;
          revealHintWord(curEl, false);
          clearRollingUnmatched();
          i++;
          continue;
        }

        vhConsecutiveMismatches = 0;
        const errLabel = criticalConflictNow
          ? ("انتبه لـ " + criticalConflictNow + " — نطقت «" + spk + "»")
          : (skippedToNext ? ("تخطّيت كلمة (نطقت: " + spk + ")") : ("نطقت «" + spk + "»"));
        triggerInstantMistakeAlert(curEl, errLabel);
        return;
      } else {
        vhConsecutiveMismatches++;
      }

      i++;
    }

    if (vhCursorIdx >= vhPageWords.length && vhPageWords.length > 0) {
      const leftover = normWords.slice(i);
      await handlePageCompleted(leftover);
    }
  }

  function markCursorWordCorrect(wordEl) {
    wordEl.classList.remove("vh-cursor", "vh-error");
    wordEl.classList.add("vh-correct");
    vhSessionStats.correctWords++;
    const normExp = normalizeQuranic(wordEl.dataset.wtext || "");
    if (normExp) {
      vhRecentMatchedNorms.push(normExp);
      if (vhRecentMatchedNorms.length > 16) vhRecentMatchedNorms.shift();
    }
    vhCursorIdx++;
    vhWordsMatchedSinceLock++;
    vhConsecutiveMismatches = 0;
    vhPendingInterimErr = null;
    vhSameWordFailWid = "";
    vhSameWordFailCount = 0;
    vhLastActivityTs = Date.now();
    vhLastMatchedTs = Date.now();
    updateCursorHighlight();
  }

  // ================= 10. SERIALIZED WEB SPEECH ENGINE (FAST HADR + 5 ALTERNATIVES) =================
  const getNativeSpeechPlugin = () => window.Capacitor?.Plugins?.TilawatSpeech || null;
  let vhUsingNativeSpeech = false;
  let vhNativeListenerAdded = false;
  let vhNativeConfirmed = false;
  let vhNativeReadyTimer = null;
  let vhPreferWebSpeech = false;
  let vhWebErrorStreak = 0;

  function clearNativeReadyTimer() {
    if (vhNativeReadyTimer) { clearTimeout(vhNativeReadyTimer); vhNativeReadyTimer = null; }
  }

  function handleNativeSpeechEvent(d) {
    if (!d || !vhActive || vhPausedForAudio || vhTransitioningPage) return;

    if (d.type === "start") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      vhListening = true;
      vhLastActivityTs = Date.now();
      syncDockHeaderUI();
      const hint = document.getElementById("vhMicLevelHint");
      if (hint) { hint.textContent = "🎙️ يستمع الآن (اقرأ)..."; hint.style.color = "#6ee7b7"; }
      return;
    }
    if (d.type === "speech_start") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      vhIsSpeaking = true;
      vhLastActivityTs = Date.now();
      return;
    }
    if (d.type === "speech_end") {
      vhIsSpeaking = false;
      vhLastActivityTs = Date.now();
      return;
    }
    if (d.type === "rms") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      const rmsDb = Number(d.rms);
      const fill = document.getElementById("vhMicLevelFill");
      const hint = document.getElementById("vhMicLevelHint");
      const pct = Math.min(100, Math.max(6, Math.round(((rmsDb + 2) / 12) * 100)));
      if (fill) fill.style.width = pct + "%";
      if (rmsDb > 2.2) {
        vhQuietSince = Date.now();
        if (hint) { hint.textContent = "🎙️ صوت واضح"; hint.style.color = "#6ee7b7"; }
      } else if (Date.now() - vhQuietSince > 5500) {
        if (hint) { hint.textContent = "🔊 ارفع صوتك قليلاً"; hint.style.color = "#fcd34d"; }
      }
      return;
    }
    if (d.type === "error") {
      clearNativeReadyTimer();
      vhUsingNativeSpeech = false;
      vhListening = false;
      vhIsSpeaking = false;
      // إذا فشل المايك الخلفي الأصلي وكان متصفح WebView يدعم SpeechRecClass ننتقل له فوراً زي الأول!
      if (d.code !== 9 && SpeechRecClass && !vhPreferWebSpeech) {
        vhPreferWebSpeech = true;
        startSpeechEngine();
        return;
      }
      syncDockHeaderUI();
      const msg = d.message || (d.code === 9
        ? "اسمح بصلاحية المايكروفون من زر 💡 ثم اضغط المايك"
        : "اضغط زر «🎙️» الذهبي (مايك جوجل) للتسميع فوراً");
      const stripEl = document.getElementById("vhTranscriptStrip");
      if (stripEl) stripEl.textContent = msg;
      if (typeof showToast === "function") showToast(msg);
      return;
    }
    if (d.type === "partial" || d.type === "final") {
      clearNativeReadyTimer();
      vhNativeConfirmed = true;
      const isFinal = d.type === "final";
      const altsRaw = Array.isArray(d.alternatives) ? d.alternatives.filter(Boolean) : [];
      if (!altsRaw.length) return;
      vhLastActivityTs = Date.now();
      const bestTxt = pickBestFromAlternativesArray(altsRaw) || altsRaw[0];
      const stripEl = document.getElementById("vhTranscriptStrip");
      if (stripEl && bestTxt) {
        stripEl.textContent = "« " + bestTxt.trim().split(/\s+/).slice(-7).join(" ") + " »";
      }
      const altsNorm = altsRaw
        .map((t) => normalizeQuranic(t).split(" ").filter(Boolean))
        .filter((arr) => arr.length > 0);
      if (!altsNorm.length) return;

      enqueueVhTask(async () => {
        if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
        if (isFinal) {
          const hash = normalizeQuranic(bestTxt);
          const now = Date.now();
          if (hash && hash === vhLastFinalHash && (now - vhLastFinalTs) < 1500) return;
          vhLastFinalHash = hash;
          vhLastFinalTs = now;
          if (vhLocatingMode) {
            await processSpokenTokens(bestTxt.split(/\s+/).filter(Boolean), true, altsNorm);
          } else {
            const normFinals = normalizeQuranic(bestTxt).split(" ").filter(Boolean);
            const unconsumed = stripAlreadyMatchedPrefix(normFinals);
            const unconsumedAlts = altsNorm.map((toks) => stripAlreadyMatchedPrefix(toks)).filter((t) => t.length > 0);
            vhUtteranceStartCursor = vhCursorIdx;
            if (unconsumed.length > 0) {
              await processSpokenTokens(unconsumed, true, unconsumedAlts);
              vhUtteranceStartCursor = vhCursorIdx;
            }
          }
        } else {
          const normPartial = normalizeQuranic(bestTxt).split(" ").filter(Boolean);
          const fresh = vhLocatingMode ? normPartial : stripAlreadyMatchedPrefix(normPartial);
          const partialAlts = altsNorm.map((toks) => (vhLocatingMode ? toks : stripAlreadyMatchedPrefix(toks))).filter((t) => t.length > 0);
          if (fresh.length > 0) {
            await processSpokenTokens(fresh, false, partialAlts);
          }
        }
      });
    }
  }

  if (!window.__TILAWAT_NATIVE_SPEECH_BOUND__) {
    window.__TILAWAT_NATIVE_SPEECH_BOUND__ = true;
    window.addEventListener("tilawat-native-speech", (ev) => handleNativeSpeechEvent(ev?.detail));
  }

  function ensureNativeSpeechListener(nativeSpeech) {
    if (vhNativeListenerAdded || !nativeSpeech || typeof nativeSpeech.addListener !== "function") return;
    vhNativeListenerAdded = true;
    try {
      nativeSpeech.addListener("speech", (data) => handleNativeSpeechEvent(data));
    } catch {}
  }

  async function triggerGoogleSpeechDialog() {
    const nativeSpeech = getNativeSpeechPlugin();
    if (!nativeSpeech || typeof nativeSpeech.startDialog !== "function") {
      if (SpeechRecClass) {
        vhPreferWebSpeech = true;
        startSpeechEngine();
        return;
      }
      vhConfig.lang = vhConfig.lang === "ar-EG" ? "ar-SA" : "ar-EG";
      if (typeof showToast === "function") showToast("تم تبديل لغة التعرّف إلى " + (vhConfig.lang === "ar-EG" ? "العربية (مصر)" : "العربية (السعودية)") + " ✓");
      startSpeechEngine();
      return;
    }
    clearNativeReadyTimer();
    stopSpeechEngine();
    vhUsingNativeSpeech = true;
    try {
      const res = await nativeSpeech.startDialog({ lang: vhConfig.lang || "ar-SA" });
      if (res && Array.isArray(res.alternatives) && res.alternatives.length) {
        handleNativeSpeechEvent({ type: "final", alternatives: res.alternatives });
      }
    } catch {
      if (typeof showToast === "function") showToast("اسمح بصلاحية المايكروفون وتأكد من وجود تطبيق Google على الهاتف.");
    }
  }

  function startSpeechEngine() {
    if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
    clearNativeReadyTimer();
    const nativeSpeech = getNativeSpeechPlugin();

    // في APK نجرّب المحرك الأصلي بدون stop مسبق (لمنع التعارض) مع مؤقت أمان 2.5 ثانية للانتقال التلقائي لمحرك المتصفح زي الأول
    if (nativeSpeech && typeof nativeSpeech.start === "function" && !vhPreferWebSpeech) {
      ensureNativeSpeechListener(nativeSpeech);
      if (vhRecognition) {
        const oldR = vhRecognition;
        vhRecognition = null;
        try { oldR.onend = null; oldR.stop(); } catch {}
      }
      vhUsingNativeSpeech = true;
      vhNativeConfirmed = false;
      vhListening = true;
      vhLastActivityTs = Date.now();
      syncDockHeaderUI();
      const hint = document.getElementById("vhMicLevelHint");
      if (hint) { hint.textContent = "⏳ جاري تشغيل المايك..."; hint.style.color = "#fcd34d"; }

      nativeSpeech.start({ lang: vhConfig.lang || "ar-SA" }).then((res) => {
        if (!vhActive) return;
        if (res && res.started === false) {
          clearNativeReadyTimer();
          vhUsingNativeSpeech = false;
          vhListening = false;
          if (res.reason === "permission_required") {
            syncDockHeaderUI();
            if (typeof showToast === "function") showToast("اسمح بصلاحية المايكروفون ثم اضغط زر المايك 🎙️");
          } else if (SpeechRecClass) {
            vhPreferWebSpeech = true;
            startSpeechEngine();
          } else {
            syncDockHeaderUI();
            triggerGoogleSpeechDialog();
          }
        }
      }).catch(() => {
        clearNativeReadyTimer();
        vhUsingNativeSpeech = false;
        if (SpeechRecClass) {
          vhPreferWebSpeech = true;
          startSpeechEngine();
        } else {
          vhListening = false;
          syncDockHeaderUI();
        }
      });

      // مؤقت الأمان: لو لم يصل onReadyForSpeech أو صوت خلال 2.5 ثانية نحول فوراً لمحرك المتصفح (زي الأول) أو مايك جوجل
      vhNativeReadyTimer = setTimeout(() => {
        if (!vhActive || !vhUsingNativeSpeech || vhNativeConfirmed) return;
        try { nativeSpeech.stop().catch(() => {}); } catch {}
        vhUsingNativeSpeech = false;
        if (SpeechRecClass) {
          vhPreferWebSpeech = true;
          startSpeechEngine();
        } else {
          vhListening = false;
          syncDockHeaderUI();
          triggerGoogleSpeechDialog();
        }
      }, 2600);
      return;
    }

    vhUsingNativeSpeech = false;
    if (!SpeechRecClass) {
      if (nativeSpeech && typeof nativeSpeech.startDialog === "function") {
        triggerGoogleSpeechDialog();
      }
      return;
    }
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
        vhWebErrorStreak = 0;
        vhLastFinalResultIdx = 0;
        vhUtteranceStartCursor = vhCursorIdx;
        vhLastActivityTs = Date.now();
        syncDockHeaderUI();
        const hint = document.getElementById("vhMicLevelHint");
        if (hint) { hint.textContent = "🎙️ يستمع الآن..."; hint.style.color = "#6ee7b7"; }
      };
      rec.onsoundstart = () => {
        vhIsSpeaking = true;
        vhLastActivityTs = Date.now();
        const fill = document.getElementById("vhMicLevelFill");
        const hint = document.getElementById("vhMicLevelHint");
        if (fill) fill.style.width = "62%";
        if (hint) { hint.textContent = "🎙️ صوت واضح"; hint.style.color = "#6ee7b7"; }
      };
      rec.onspeechstart = () => {
        vhIsSpeaking = true;
        vhLastActivityTs = Date.now();
        const fill = document.getElementById("vhMicLevelFill");
        const hint = document.getElementById("vhMicLevelHint");
        if (fill) fill.style.width = "84%";
        if (hint) { hint.textContent = "🎙️ جاري التعرّف..."; hint.style.color = "#6ee7b7"; }
      };
      rec.onspeechend = () => {
        vhIsSpeaking = false;
        vhLastActivityTs = Date.now();
        const fill = document.getElementById("vhMicLevelFill");
        if (fill) fill.style.width = "14%";
      };
      rec.onsoundend = () => {
        vhIsSpeaking = false;
        const fill = document.getElementById("vhMicLevelFill");
        if (fill) fill.style.width = "8%";
      };

      rec.onresult = (event) => {
        if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
        vhLastActivityTs = Date.now();

        const newFinalResults = [];
        const interimResList = [];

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
          stripEl.textContent = "« " + lastWords + " »";
        }

        // تنفيذ تسلسلي صارم يمنع أي تداخل بين النتائج المتلاحقة أثناء التسميع السريع
        enqueueVhTask(async () => {
          if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;

          for (const res of newFinalResults) {
            if (!vhActive || vhPausedForAudio || vhTransitioningPage) break;
            const alts = extractResultAlternatives(res);
            const bestTxt = pickBestTranscriptAlternative(res);
            const rawTokens = bestTxt ? bestTxt.split(/\s+/).filter(Boolean) : [];
            if (!rawTokens.length) continue;

            const hash = normalizeQuranic(bestTxt);
            const now = Date.now();
            if (hash && hash === vhLastFinalHash && (now - vhLastFinalTs) < 1600) {
              continue;
            }
            vhLastFinalHash = hash;
            vhLastFinalTs = now;

            if (vhLocatingMode) {
              await processSpokenTokens(rawTokens, true, alts);
            } else {
              const normFinals = normalizeQuranic(rawTokens.join(" ")).split(" ").filter(Boolean);
              const unconsumedFinals = stripAlreadyMatchedPrefix(normFinals);
              const unconsumedAlts = alts
                .map((toks) => stripAlreadyMatchedPrefix(toks))
                .filter((toks) => toks.length > 0);
              vhUtteranceStartCursor = vhCursorIdx;
              if (unconsumedFinals.length > 0) {
                await processSpokenTokens(unconsumedFinals, true, unconsumedAlts);
                vhUtteranceStartCursor = vhCursorIdx;
              }
            }
          }

          if (interimResList.length && !vhPausedForAudio && !vhTransitioningPage) {
            const lastInterim = interimResList[interimResList.length - 1];
            const interimText = interimResList
              .map((res) => pickBestTranscriptAlternative(res))
              .join(" ")
              .trim();
            if (interimText) {
              const normInterim = normalizeQuranic(interimText).split(" ").filter(Boolean);
              const freshInterim = vhLocatingMode ? normInterim : stripAlreadyMatchedPrefix(normInterim);
              const interimAlts = extractResultAlternatives(lastInterim)
                .map((toks) => (vhLocatingMode ? toks : stripAlreadyMatchedPrefix(toks)))
                .filter((toks) => toks.length > 0);
              if (freshInterim.length > 0) {
                await processSpokenTokens(freshInterim, false, interimAlts);
              }
            }
          }
        });
      };

      rec.onerror = (event) => {
        const err = event.error;
        if (err === "not-allowed" || err === "service-not-allowed") {
          vhListening = false;
          vhIsSpeaking = false;
          vhWebErrorStreak = 99;
          syncDockHeaderUI();
          const msg = "يرجى السماح بصلاحية المايكروفون في المتصفح ثم اضغط زر المايك.";
          const stripEl = document.getElementById("vhTranscriptStrip");
          if (stripEl) stripEl.textContent = msg;
          if (typeof showToast === "function") showToast(msg);
          return;
        }
        // تجاهل الصمت العادي أو الإلغاء المؤقت — سيعيد rec.onend التشغيل بهدوء بدون زيادة عداد الأخطاء
        if (err === "no-speech" || err === "aborted") {
          return;
        }
        vhWebErrorStreak++;
        const stripEl = document.getElementById("vhTranscriptStrip");
        if (err === "network") {
          if (stripEl) stripEl.textContent = "⚠️ تعذر الاتصال بخدمة التعرّف الصوتي (تأكد من الإنترنت)";
        } else if (err === "audio-capture") {
          if (stripEl) stripEl.textContent = "⚠️ لا يوجد مايكروفون متاح — أغلق أي برنامج يستخدم المايك";
        }
        if (vhWebErrorStreak >= 5) {
          vhListening = false;
          vhIsSpeaking = false;
          syncDockHeaderUI();
          if (typeof showToast === "function") showToast("توقف المايك — اضغط أيقونة المايك لإعادة المحاولة.");
        }
      };

      rec.onend = () => {
        vhListening = false;
        vhIsSpeaking = false;
        syncDockHeaderUI();
        if (vhActive && !vhPausedForAudio && !vhTransitioningPage && vhRecognition === rec && vhWebErrorStreak < 5) {
          clearTimeout(vhRestartTimer);
          const delay = vhWebErrorStreak > 0 ? (420 * vhWebErrorStreak) : 60;
          vhRestartTimer = setTimeout(() => {
            if (vhActive && !vhPausedForAudio && !vhTransitioningPage) startSpeechEngine();
          }, delay);
        }
      };

      rec.start();
    } catch {
      vhListening = false;
      vhIsSpeaking = false;
      syncDockHeaderUI();
    }
  }

  function stopSpeechEngine() {
    clearTimeout(vhRestartTimer);
    const nativeSpeech = getNativeSpeechPlugin();
    if (vhUsingNativeSpeech && nativeSpeech && typeof nativeSpeech.stop === "function") {
      nativeSpeech.stop().catch(() => {});
    }
    vhUsingNativeSpeech = false;
    vhRestartTimer = null;
    vhListening = false;
    vhIsSpeaking = false;
    if (vhRecognition) {
      const r = vhRecognition;
      vhRecognition = null;
      try { r.onend = null; r.stop(); } catch {}
    }
    syncDockHeaderUI();
  }

  // ================= 11 & 12. ONE-TAP START, FINISH, REPORT & SWIPE SUPPORT =================
  let vhWatchdogTimer = null;
  let vhMicStream = null;
  let vhMicAudioCtx = null;
  let vhMicMeterRaf = null;
  let vhQuietSince = 0;

  function openVhHelpGuideModal() {
    let m = document.getElementById("vhHelpGuideModal");
    if (!m) {
      m = document.createElement("div");
      m.id = "vhHelpGuideModal";
      m.className = "modal-backdrop center-modal hidden";
      m.innerHTML = [
        '<div class="sheet-card" style="max-width:440px;">',
        '  <div class="sheet-head"><div class="sheet-head-title"><h3>💡 دليل التسميع الصوتي السليم</h3></div><button type="button" class="ctrl-round-btn" id="closeVhHelpBtn">✕</button></div>',
        '  <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;line-height:1.7;color:var(--ui-text);">',
        '    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">1️⃣ <strong>ارفع صوتك بوضوح:</strong> اجعل شريط الصوت أسفل الكبسولة يتحرك باللون الأخضر/الذهبي وأنت تقرأ، وتجنب الضوضاء الجانبية.</div>',
        '    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">2️⃣ <strong>ابدأ بـ 3 كلمات متتالية:</strong> اقرأ من أي آية في المصحف وسيتعرّف المحرك على مكانك ويفتح الصفحة تلقائياً.</div>',
        '    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">3️⃣ <strong>تخطي رموز الوقف تلقائياً:</strong> علامات (صل / ج / م / ۞ / ۩) يتم تخطيها تلقائياً دون توقف، والمراقب الذكي يمنع تجمد المايك.</div>',
        '    <div style="padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.05);">4️⃣ <strong>عند أخذ النفس:</strong> توقف بثبات ثم أكمل القراءة، أو اضغط زر المايك لإيقاف الجلسة مؤقتاً.</div>',
        '  </div>',
        '  <button type="button" class="primary-cta" id="vhGrantMicDirectBtn" style="margin-top:4px;">🎙️ تفعيل صلاحية المايكروفون الآن</button>',
        '</div>'
      ].join("");
      document.body.appendChild(m);
      document.getElementById("closeVhHelpBtn")?.addEventListener("click", () => m.classList.add("hidden"));
      m.addEventListener("click", (e) => { if (e.target === m) m.classList.add("hidden"); });
      document.getElementById("vhGrantMicDirectBtn")?.addEventListener("click", async () => {
        const pl = window.Capacitor?.Plugins?.TilawatAdhan;
        if (pl && typeof pl.requestMicPermission === "function") {
          await pl.requestMicPermission().catch(() => {});
        }
        try {
          const s = await navigator.mediaDevices.getUserMedia({ audio: true });
          s.getTracks().forEach((t) => t.stop());
          if (typeof showToast === "function") showToast("🎙️ صلاحية المايكروفون مفعّلة وجاهزة ✓");
          m.classList.add("hidden");
          if (vhActive) startSpeechEngine();
        } catch {
          if (pl && typeof pl.openPermissionSettings === "function") {
            pl.openPermissionSettings({ target: "microphone" }).catch(() => {});
          } else if (typeof showToast === "function") {
            showToast("اسمح بالمايكروفون من إعدادات التطبيق في الموبايل.");
          }
        }
      });
    }
    m.classList.remove("hidden");
  }

  document.getElementById("vhHelpGuideBtn")?.addEventListener("click", openVhHelpGuideModal);
  document.getElementById("vhGoogleDialogBtn")?.addEventListener("click", triggerGoogleSpeechDialog);

  function startVhWatchdogAndMeter() {
    stopVhWatchdogAndMeter();
    vhLastActivityTs = Date.now();
    // مراقب لطيف يعيد التشغيل فقط إذا توقف المحرك فعلياً (بدون قطع الجلسة النشطة أبداً)
    vhWatchdogTimer = setInterval(() => {
      if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
      if (vhWebErrorStreak >= 5) return;
      const idleMs = Date.now() - (vhLastActivityTs || 0);
      if (!vhListening && idleMs > 4500) {
        vhLastActivityTs = Date.now();
        startSpeechEngine();
      }
    }, 3500);

    // ⚠️ مهم جداً: لا نفتح getUserMedia أبداً بالتوازي مع SpeechRecognition لأن Chrome/Edge يسحب المايك من التعرّف الصوتي!
    // نحرّك الشريط بسلاسة اعتماداً على أحداث الصوت والتعرّف الفعلية فقط (بدون أي تعارض هاردوير)
    vhMicMeterRaf = setInterval(() => {
      if (!vhActive) return;
      if (vhUsingNativeSpeech && vhNativeConfirmed) return; // في APK يصلنا RMS حقيقي من أندرويد
      const fill = document.getElementById("vhMicLevelFill");
      const hint = document.getElementById("vhMicLevelHint");
      const recentResult = (Date.now() - (vhLastActivityTs || 0)) < 1800;
      const speaking = vhIsSpeaking || recentResult;
      if (fill) {
        const pct = speaking ? (48 + Math.floor(Math.random() * 44)) : (vhListening ? 10 : 4);
        fill.style.width = pct + "%";
      }
      if (hint) {
        if (!vhListening) {
          hint.textContent = "⏸ متوقف — اضغط المايك";
          hint.style.color = "#fca5a5";
        } else if (speaking) {
          hint.textContent = "🎙️ يستمع ويسجّل...";
          hint.style.color = "#6ee7b7";
        } else {
          hint.textContent = "🎙️ جاهز — اقرأ الآن";
          hint.style.color = "#fcd34d";
        }
      }
    }, 260);
  }

  function stopVhWatchdogAndMeter() {
    clearInterval(vhWatchdogTimer); vhWatchdogTimer = null;
    if (vhMicMeterRaf) { try { cancelAnimationFrame(vhMicMeterRaf); clearInterval(vhMicMeterRaf); } catch {} vhMicMeterRaf = null; }
    if (vhMicStream) { try { vhMicStream.getTracks().forEach((t) => t.stop()); } catch {} vhMicStream = null; }
    if (vhMicAudioCtx) { try { vhMicAudioCtx.close(); } catch {} vhMicAudioCtx = null; }
  }

  function startVoiceHifzSession() {
    vhPreferWebSpeech = false;
    if (!SpeechRecClass && !getNativeSpeechPlugin()) {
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
    vhRecentMatchedNorms = [];
    vhWordsMatchedSinceLock = 0;
    vhTrailingPrefix = "";
    vhCarryOverTokens = [];
    vhLastFinalHash = "";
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
    appEl.classList.remove("vh-dock-mini", "vh-peek-on");
    appEl.classList.add("vh-active", "controls-hidden");
    vhLiveDock.classList.remove("is-mini");
    const colBtn = document.getElementById("vhDockCollapseBtn"); if (colBtn) colBtn.textContent = "⌄";
    document.getElementById("vhKeepFirstToggleBtn")?.classList.remove("is-on");
    if (typeof refitMushafForVhDock === "function") refitMushafForVhDock();

    clearVhWordClasses();
    vhPageWords = collectCurrentPageWords();
    vhCursorIdx = 0;
    vhUtteranceStartCursor = 0;

    if (typeof ensureFullSearchIndex === "function") ensureFullSearchIndex();

    vhLiveDock.classList.remove("hidden");
    document.getElementById("vhTranscriptStrip").textContent = "اقرأ من أي آية في المصحف...";

    syncDockHeaderUI();
    startSpeechEngine();
    startVhWatchdogAndMeter();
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
    vhCarryOverTokens = [];
    stopSilenceMonitor();
    stopVhWatchdogAndMeter();
    releaseVhWakeLock();
    vhPendingInterimErr = null;
    stopSpeechEngine();
    vhGuideAudio.pause();

    const appEl = document.getElementById("mushafApp");
    clearTimeout(vhPeekTimer);
    appEl.classList.remove("vh-active", "vh-keep-first", "vh-drill-only", "vh-dock-mini", "vh-peek-on", "controls-hidden");
    vhLiveDock.classList.remove("is-mini");
    document.getElementById("vhSettingsSheetModal")?.classList.add("hidden");
    if (typeof refitMushafForVhDock === "function") refitMushafForVhDock();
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
    const durTxt = String(Math.floor(durSec / 60)).padStart(2, "0") + ":" + String(durSec % 60).padStart(2, "0");

    document.getElementById("vhReportRing").style.setProperty("--vh-pct", String(pct));
    document.getElementById("vhReportPct").textContent = pct + "%";
    document.getElementById("vhRepCorrect").textContent = String(vhSessionStats.correctWords);
    document.getElementById("vhRepMistakes").textContent = String(vhSessionStats.mistakes.length);
    document.getElementById("vhRepDuration").textContent = durTxt;
    document.getElementById("vhReportSub").textContent =
      pct >= 90 ? "ما شاء الله! تسميع متقن ومميز" : pct >= 70 ? "أداء طيب — راجع المواضع المسجلة بالأسفل" : "مراجعة موفقة — تم حفظ الأخطاء للمراجعة";

    const listEl = document.getElementById("vhReportMistakesList");
    if (!vhSessionStats.mistakes.length) {
      listEl.innerHTML = '<p style="text-align:center; padding:18px; color:#6ee7b7; font-size:13.5px; font-weight:600;">ممتاز! لم تُسجّل أي أخطاء في هذه الجلسة ✓</p>';
    } else {
      listEl.innerHTML = vhSessionStats.mistakes.map((m) =>
        '<div class="mistake-row-card">' +
          '<div style="flex:1; min-width:0;">' +
            '<div class="mistake-word-pill">' + escapeHtml(m.expectedWord) + '</div>' +
            '<div style="font-size:11.5px; color:var(--gold);">سورة ' + escapeHtml(m.surahName) + ' • الآية ' + m.ayah + ' (ص ' + m.page + ')</div>' +
            '<div style="font-size:11px; color:var(--ui-muted);">سُمع: «' + escapeHtml(m.heardWord) + '»</div>' +
          '</div>' +
          '<button type="button" class="jump-tool-btn primary" data-vh-rep-open="' + m.page + '" data-vh-rep-key="' + m.vkey + '" style="padding:6px 10px;">فتح</button>' +
        '</div>'
      ).join("");

      listEl.querySelectorAll("[data-vh-rep-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          vhReportModal.classList.add("hidden");
          if (typeof openMushafAtPage === "function") {
            openMushafAtPage(Number(btn.dataset.vhRepOpen), btn.dataset.vhRepKey);
          }
        });
      });
    }

    if (typeof saveAndRenderVhHistory === "function") saveAndRenderVhHistory(vhSessionStats.correctWords, vhSessionStats.mistakes.length, pct, durTxt);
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
    unlockVhAudioAndHaptics();
    if (vhListening) {
      vhPausedForAudio = true;
      stopSilenceMonitor();
      stopSpeechEngine();
    } else {
      vhPausedForAudio = false;
      vhWebErrorStreak = 0;
      vhLastActivityTs = Date.now();
      startSpeechEngine();
      if (vhConfig.silenceAutoHint) startSilenceMonitor();
    }
  });

  document.getElementById("vhHintBtn")?.addEventListener("click", () => {
    if (!vhActive || vhLocatingMode) return;
    unlockVhAudioAndHaptics();
    const cur = vhPageWords[vhCursorIdx];
    if (cur) revealHintWord(cur, vhConfig.silenceWhisper);
  });

  document.getElementById("vhLockCurrentPageBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    unlockVhAudioAndHaptics();
    vhPageWords = collectCurrentPageWords();
    clearVhWordClasses();
    vhCursorIdx = 0;
    vhUtteranceStartCursor = 0;
    vhWordsMatchedSinceLock = 0;
    vhLocatingMode = false;
    vhLocateBuffer = [];
    vhRecentMatchedNorms = [];
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhTrailingPrefix = "";
    vhCarryOverTokens = [];
    playVhTone("locate");
    updateCursorHighlight();
    const stripEl = document.getElementById("vhTranscriptStrip");
    if (stripEl) stripEl.textContent = "📍 ابدأ التلاوة من أول كلمة في الصفحة...";
    if (typeof showToast === "function") showToast("📍 تم التثبيت على بداية الصفحة الحالية — ابدأ التلاوة!");
  });

  document.getElementById("vhRelocateBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    unlockVhAudioAndHaptics();
    vhLocatingMode = true;
    vhLocateBuffer = [];
    vhRecentMatchedNorms = [];
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhTrailingPrefix = "";
    vhCarryOverTokens = [];
    document.getElementById("vhTranscriptStrip").textContent = "اقرأ 3 كلمات من الآية الجديدة...";
    updateCursorHighlight();
    syncDockHeaderUI();
  });

  document.getElementById("vhFinishBtn")?.addEventListener("click", () => finishVoiceHifzSession(true));
  document.getElementById("closeVhReportBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  document.getElementById("vhCloseReportDoneBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  vhReportModal?.addEventListener("click", (e) => { if (e.target === vhReportModal) vhReportModal.classList.add("hidden"); });

  // ================= V81 PRO VOICE DOCK FEATURES & ZERO-OVERLAP REFIT =================
  const VH_HISTORY_KEY = "tilawat_vh_sessions_history_v1";
  let vhPeekTimer = null;

  function refitMushafForVhDock() {
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (typeof fitAllLoadedPages === "function") {
          fitAllLoadedPages();
        } else if (typeof fitPageLines === "function") {
          document.querySelectorAll(".mushaf-page[data-page]").forEach((pEl) => fitPageLines(pEl));
        }
      }, 60);
    });
  }

  function updateVhLiveStatsAndProgress() {
    const badge = document.getElementById("vhLiveStatsBadge");
    const progFill = document.getElementById("vhPageProgressFill");
    const c = vhSessionStats.correctWords || 0;
    const m = (vhSessionStats.mistakes || []).length;
    const tot = c + m;
    const acc = tot > 0 ? Math.round((c / tot) * 100) : 100;
    if (badge) {
      badge.textContent = m > 0 ? ("✓ " + c + " • ✕ " + m + " • " + acc + "%") : ("✓ " + c + " • " + acc + "%");
    }
    if (progFill) {
      const pLen = vhPageWords.length || 1;
      const pct = vhLocatingMode ? 0 : Math.min(100, Math.round((vhCursorIdx / pLen) * 100));
      progFill.style.width = pct + "%";
    }
  }

  function saveAndRenderVhHistory(correctWords, mistakesCount, pct, durTxt) {
    let hist = [];
    try { hist = JSON.parse(localStorage.getItem(VH_HISTORY_KEY) || "[]"); } catch { hist = []; }
    if (!Array.isArray(hist)) hist = [];
    if (correctWords > 0 || mistakesCount > 0) {
      hist.unshift({
        at: Date.now(),
        correct: correctWords,
        mistakes: mistakesCount,
        pct,
        dur: durTxt,
        page: typeof currentPage !== "undefined" ? currentPage : 1
      });
      hist = hist.slice(0, 40);
      try { localStorage.setItem(VH_HISTORY_KEY, JSON.stringify(hist)); } catch {}
    }
    const box = document.getElementById("vhHistorySummaryBox");
    if (!box) return;
    const totalWordsAll = hist.reduce((acc, it) => acc + (Number(it.correct) || 0), 0);
    const recentHtml = hist.slice(0, 3).map((it) => {
      const dt = new Date(it.at).toLocaleDateString("ar-EG", { month: "short", day: "numeric" });
      return '<div style="display:flex;justify-content:space-between;opacity:0.86;"><span>📅 ' + dt + ' • ص ' + it.page + ' (' + it.dur + ')</span><strong style="color:#6ee7b7;">' + it.pct + '% (' + it.correct + ' كلمة)</strong></div>';
    }).join("");
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;color:var(--gold);font-weight:800;">' +
        '<span>🏆 إنجازك التراكمي بالتسميع الصوتي</span>' +
        '<span>' + hist.length + ' جلسة • ' + totalWordsAll + ' كلمة</span>' +
      '</div>' + recentHtml;
  }

  // زر طي / توسيع لوحة المايك
  document.getElementById("vhDockCollapseBtn")?.addEventListener("click", (e) => {
    const isMini = vhLiveDock.classList.toggle("is-mini");
    document.getElementById("mushafApp")?.classList.toggle("vh-dock-mini", isMini);
    e.currentTarget.textContent = isMini ? "⌃" : "⌄";
    refitMushafForVhDock();
  });

  // زر الاستماع للآية الحالية بصوت الشيخ ثم استكمال المايك تلقائياً
  document.getElementById("vhListenAyahBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    unlockVhAudioAndHaptics();
    const cur = vhPageWords[vhCursorIdx] || vhPageWords[0];
    if (!cur || !cur.dataset.vkey) {
      if (typeof showToast === "function") showToast("اقرأ أو اضغط «أول الصفحة» لتحديد الآية أولاً.");
      return;
    }
    if (typeof showToast === "function") showToast("🔊 جاري تشغيل الآية الحالية للاستماع ثم استكمال التسميع...");
    playGuideAyahForKey(cur.dataset.vkey, true);
  });

  // زر لمحة خاطفة 👁️ (إظهار كلمات الصفحة لمدة 2.5 ثانية ثم إخفاؤها)
  document.getElementById("vhPeekPageBtn")?.addEventListener("click", (e) => {
    if (!vhActive) return;
    const appEl = document.getElementById("mushafApp");
    const btn = e.currentTarget;
    clearTimeout(vhPeekTimer);
    appEl?.classList.add("vh-peek-on");
    btn.classList.add("is-on");
    vhPeekTimer = setTimeout(() => {
      appEl?.classList.remove("vh-peek-on");
      btn.classList.remove("is-on");
    }, 2600);
  });

  // زر إظهار/إخفاء أول كلمة من كل آية
  document.getElementById("vhKeepFirstToggleBtn")?.addEventListener("click", (e) => {
    if (!vhActive) return;
    const appEl = document.getElementById("mushafApp");
    const on = appEl?.classList.toggle("vh-keep-first");
    e.currentTarget.classList.toggle("is-on", Boolean(on));
    if (typeof showToast === "function") {
      showToast(on ? "🔤 تم إظهار أول كلمة من كل آية للتسهيل ✓" : "تم إخفاء أول الكلمات بالكامل");
    }
  });

  // زر تخطّي كلمة واحدة والانتقال للتالية
  document.getElementById("vhSkipWordBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    if (vhLocatingMode) {
      document.getElementById("vhLockCurrentPageBtn")?.click();
      return;
    }
    const cur = vhPageWords[vhCursorIdx];
    if (!cur) return;
    cur.classList.remove("vh-cursor", "vh-error");
    cur.classList.add("vh-hinted");
    vhSessionStats.hintedWords++;
    vhCursorIdx++;
    vhConsecutiveMismatches = 0;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
    updateVhLiveStatsAndProgress();
    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
  });

  // نافذة الإعدادات السريعة للتسميع
  const vhSetModal = document.getElementById("vhSettingsSheetModal");
  document.getElementById("vhQuickSettingsBtn")?.addEventListener("click", () => {
    document.querySelectorAll("#vhSensGroup [data-vh-sens]").forEach((b) => {
      b.classList.toggle("active", b.dataset.vhSens === vhConfig.sensitivity);
    });
    document.querySelectorAll("#vhLangGroup [data-vh-lang]").forEach((b) => {
      b.classList.toggle("active", b.dataset.vhLang === vhConfig.lang);
    });
    const sndChk = document.getElementById("vhSetSoundAlertChk");
    const silChk = document.getElementById("vhSetSilenceHintChk");
    if (sndChk) sndChk.checked = Boolean(vhConfig.soundAlert);
    if (silChk) silChk.checked = Boolean(vhConfig.silenceAutoHint);
    vhSetModal?.classList.remove("hidden");
  });
  document.getElementById("closeVhSettingsBtn")?.addEventListener("click", () => vhSetModal?.classList.add("hidden"));
  vhSetModal?.addEventListener("click", (e) => { if (e.target === vhSetModal) vhSetModal.classList.add("hidden"); });

  document.querySelectorAll("#vhSensGroup [data-vh-sens]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vhConfig.sensitivity = btn.dataset.vhSens;
      document.querySelectorAll("#vhSensGroup [data-vh-sens]").forEach((b) => b.classList.toggle("active", b === btn));
      if (typeof showToast === "function") showToast("🎯 تم ضبط الدقة: " + btn.textContent);
    });
  });
  document.querySelectorAll("#vhLangGroup [data-vh-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vhConfig.lang = btn.dataset.vhLang;
      document.querySelectorAll("#vhLangGroup [data-vh-lang]").forEach((b) => b.classList.toggle("active", b === btn));
      if (vhActive) startSpeechEngine();
      if (typeof showToast === "function") showToast("🌐 تم تغيير اللهجة إلى " + btn.textContent);
    });
  });
  document.getElementById("vhSetSoundAlertChk")?.addEventListener("change", (e) => {
    vhConfig.soundAlert = e.target.checked;
  });
  document.getElementById("vhSetSilenceHintChk")?.addEventListener("change", (e) => {
    vhConfig.silenceAutoHint = e.target.checked;
    if (vhActive) {
      if (vhConfig.silenceAutoHint) startSilenceMonitor();
      else stopSilenceMonitor();
    }
  });

  // تم إلغاء زر «ابدأ التسميع الصوتي من هذه الآية» من قائمة الضغط المطوّل بناءً على طلب v169
  function mountStartVoiceFromAyahBtn() {
    document.getElementById("actStartVoiceFromAyahBtn")?.remove();
    return;
    const actionScroll = document.querySelector("#ayahActionModal .sheet-scroll");
    if (!actionScroll || document.getElementById("actStartVoiceFromAyahBtn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sheet-action-btn";
    btn.id = "actStartVoiceFromAyahBtn";
    btn.style.borderColor = "rgba(16, 185, 129, 0.45)";
    btn.style.background = "linear-gradient(135deg, rgba(16,185,129,0.14), rgba(224,190,116,0.08))";
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>' +
      '<span>ابدأ التسميع الصوتي من هذه الآية</span>';
    actionScroll.prepend(btn);

    btn.addEventListener("click", () => {
      const targetKey = typeof activeActionKey !== "undefined" ? activeActionKey : null;
      if (typeof closeAyahActionSheet === "function") closeAyahActionSheet();
      startVoiceHifzSession();
      if (targetKey) {
        setTimeout(() => {
          vhPageWords = collectCurrentPageWords();
          const idx = vhPageWords.findIndex((el) => el.dataset.vkey === targetKey);
          if (idx >= 0) {
            vhLocatingMode = false;
            vhCursorIdx = idx;
            vhUtteranceStartCursor = idx;
            updateCursorHighlight();
            updateVhLiveStatsAndProgress();
            const stripEl = document.getElementById("vhTranscriptStrip");
            if (stripEl) stripEl.textContent = "🎙️ ابدأ التلاوة من الآية المحددة...";
          }
        }, 120);
      }
    });
  }
  mountStartVoiceFromAyahBtn();
  setTimeout(mountStartVoiceFromAyahBtn, 500);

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
          vhRecentMatchedNorms = [];
          vhWordsMatchedSinceLock = 0;
          vhTrailingPrefix = "";
          vhCarryOverTokens = [];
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
          vhRecentMatchedNorms = [];
          vhWordsMatchedSinceLock = 0;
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
