const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية CSS لوحة التسميع الصوتي + حماية آخر سطر في المصحف من التغطية
// ============================================================================
const VH_PRO_DOCK_CSS_V81 = String.raw`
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
  document.head.appendChild(proDockStyleEl);`;

// ============================================================================
// 2. استبدال VH_HTML باللوحة المطوّرة ذات التبويبات المُسمّاة + نافذة الإعدادات السريعة
// ============================================================================
const VH_HTML_V81 = String.raw`  const VH_HTML = [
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

  document.body.insertAdjacentHTML("beforeend", VH_HTML);`;

// ============================================================================
// 3. منطق الميزات الجديدة + إعادة ضبط طول الصفحة لمنع تغطية آخر سطر + زر التسميع من الآية
// ============================================================================
const VH_PRO_FEATURES_LOGIC_V81 = String.raw`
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

  // حقن زر «🎙️ ابدأ التسميع الصوتي من هذه الآية» في قائمة الضغط المطوّل على الآية
  function mountStartVoiceFromAyahBtn() {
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
`;

patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  // 1) حقن CSS اللوحة المطوّرة وحماية آخر سطر في المصحف
  if (!code.includes("tilawatVoiceHifzProDockStyles")) {
    code = code.replace(
      "  document.head.appendChild(styleEl);",
      "  document.head.appendChild(styleEl);\n" + VH_PRO_DOCK_CSS_V81
    );
  }

  // 2) استبدال كتلة VH_HTML بالكامل بالنسخة المطوّرة ذات التبويبات المُسمّاة
  const hStart = code.indexOf("  const VH_HTML = [");
  const hEnd = code.indexOf('  document.body.insertAdjacentHTML("beforeend", VH_HTML);');
  if (hStart === -1 || hEnd === -1 || hEnd <= hStart) {
    throw new Error("لم يتم العثور على VH_HTML في mushaf-voice-hifz.js");
  }
  code = code.slice(0, hStart) + VH_HTML_V81 + code.slice(hEnd + '  document.body.insertAdjacentHTML("beforeend", VH_HTML);'.length);

  // 3) تحديث الإحصائيات وشريط التقدم تلقائياً في syncDockHeaderUI
  if (!code.includes("updateVhLiveStatsAndProgress();")) {
    code = code.replace(
      "    if (curWord?.dataset.vkey) {",
      "    if (typeof updateVhLiveStatsAndProgress === \"function\") updateVhLiveStatsAndProgress();\n    if (curWord?.dataset.vkey) {"
    );
  }

  // 4) إعادة ضبط طول الصفحة فور بدء وإنهاء جلسة التسميع حتى لا يُغطّى آخر سطر أبداً
  if (!code.includes("refitMushafForVhDock();")) {
    code = code.replace(
      '    appEl.classList.add("vh-active", "controls-hidden");',
      '    appEl.classList.remove("vh-dock-mini", "vh-peek-on");\n    appEl.classList.add("vh-active", "controls-hidden");\n    vhLiveDock.classList.remove("is-mini");\n    const colBtn = document.getElementById("vhDockCollapseBtn"); if (colBtn) colBtn.textContent = "⌄";\n    document.getElementById("vhKeepFirstToggleBtn")?.classList.remove("is-on");\n    if (typeof refitMushafForVhDock === "function") refitMushafForVhDock();'
    );
    code = code.replace(
      '    appEl.classList.remove("vh-active", "vh-keep-first", "vh-drill-only", "controls-hidden");',
      '    clearTimeout(vhPeekTimer);\n    appEl.classList.remove("vh-active", "vh-keep-first", "vh-drill-only", "vh-dock-mini", "vh-peek-on", "controls-hidden");\n    vhLiveDock.classList.remove("is-mini");\n    document.getElementById("vhSettingsSheetModal")?.classList.add("hidden");\n    if (typeof refitMushafForVhDock === "function") refitMushafForVhDock();'
    );
  }

  // 5) حفظ وعرض سجل الجلسات التراكمي داخل التقرير النهائي
  if (!code.includes("saveAndRenderVhHistory(")) {
    code = code.replace(
      '    vhReportModal.classList.remove("hidden");',
      '    if (typeof saveAndRenderVhHistory === "function") saveAndRenderVhHistory(vhSessionStats.correctWords, vhSessionStats.mistakes.length, pct, durTxt);\n    vhReportModal.classList.remove("hidden");'
    );
  }

  // 6) حقن منطق الميزات الجديدة قبل زر إعادة المراجعة
  if (!code.includes("V81 PRO VOICE DOCK FEATURES")) {
    code = code.replace(
      '  document.getElementById("vhRestartAgainBtn")?.addEventListener("click", () => {',
      VH_PRO_FEATURES_LOGIC_V81 + '\n  document.getElementById("vhRestartAgainBtn")?.addEventListener("click", () => {'
    );
  }

  return code;
});

// ============================================================================
// 4. رفع الإصدار إلى v81 (يصل تلقائياً للويب والـ APK عبر OTA)
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v81"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v81";
  vj.notes = "إعادة تصميم لوحة المايك والتسميع بتبويبات عربية واضحة + إظهار آخر سطر في المصحف بالكامل + ميزات سماع الآية واللمحة وأول كلمة والتخطي وسجل الجلسات والتسميع من أي آية";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ تطوير لوحة المايك والميزات الجديدة (v81) بنجاح 100%!");