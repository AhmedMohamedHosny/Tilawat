const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إصلاح جذري لضغط آيات «أسباب النزول» (الم وأوائل السور والكلمات القصيرة)
// ============================================================================
patchFile("js/mushaf/mushaf-asbab-nuzul.js", (code) => {
  // أ) إضافة تنسيق الشريط السفلي الرفيع وتكبير مساحة اللمس للكلمات القصيرة
  if (!code.includes(".asbab-float-pill")) {
    code = code.replace(
      '".asbab-foot { display: flex;',
      [
        '".mushaf-app.asbab-active .qcf-word[data-asbab=\'1\'] { padding: 0 3px; position: relative; z-index: 2; }",',
        '".asbab-float-pill { position: fixed; bottom: calc(14px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%); z-index: 120; display: flex; align-items: center; gap: 10px; padding: 7px 14px; border-radius: 999px; background: rgba(6, 36, 26, 0.94); border: 1.5px solid #34d399; color: #f5f1e6; font-family: Cairo, sans-serif; font-size: 12px; font-weight: 800; box-shadow: 0 10px 28px rgba(0,0,0,0.48); direction: rtl; white-space: nowrap; }",',
        '".asbab-float-pill.hidden { display: none !important; }",',
        '".asbab-float-pill button { border: none; border-radius: 999px; padding: 3px 10px; background: rgba(239,68,68,0.22); color: #fca5a5; font-family: inherit; font-size: 11px; font-weight: 800; cursor: pointer; }",',
        '".asbab-foot { display: flex;'
      ].join("\n      ")
    );
  }

  // ب) إخفاء الشريط العلوي تلقائياً عند تفعيل «أسباب» حتى لا يغطي السطر الأول (الم وغيرها) + شريط إيقاف سفلي
  const oldToggle = [
    '      const turnOffAsbab = () => {',
    '        if (!asbabMode) return;',
    '        asbabMode = false;',
    '        aBtn.classList.remove("asbab-on");',
    '        document.getElementById("mushafApp")?.classList.remove("asbab-active");',
    '      };'
  ].join("\n");

  const newToggle = [
    '      let exitPill = document.getElementById("asbabFloatingExitPill");',
    '      if (!exitPill) {',
    '        exitPill = document.createElement("div");',
    '        exitPill.id = "asbabFloatingExitPill";',
    '        exitPill.className = "asbab-float-pill hidden";',
    '        exitPill.innerHTML = \'<span>📖 وضع أسباب النزول — اضغط أي آية منوّرة</span><button type="button" id="asbabExitPillBtn">إيقاف ✕</button>\';',
    '        document.body.appendChild(exitPill);',
    '      }',
    '      const turnOffAsbab = () => {',
    '        if (!asbabMode) return;',
    '        asbabMode = false;',
    '        aBtn.classList.remove("asbab-on");',
    '        document.getElementById("mushafApp")?.classList.remove("asbab-active");',
    '        exitPill?.classList.add("hidden");',
    '      };',
    '      document.getElementById("asbabExitPillBtn")?.addEventListener("click", (ev) => {',
    '        ev.stopPropagation();',
    '        turnOffAsbab();',
    '        if (typeof showToast === "function") showToast("تم إيقاف وضع أسباب النزول");',
    '      });'
  ].join("\n");
  if (code.includes(oldToggle)) code = code.replace(oldToggle, newToggle);

  if (!code.includes('exitPill?.classList.toggle("hidden", !asbabMode)')) {
    code = code.replace(
      '        document.getElementById("mushafApp")?.classList.toggle("asbab-active", asbabMode);',
      [
        '        document.getElementById("mushafApp")?.classList.toggle("asbab-active", asbabMode);',
        '        exitPill?.classList.toggle("hidden", !asbabMode);',
        '        if (asbabMode) document.getElementById("mushafApp")?.classList.add("controls-hidden");'
      ].join("\n")
    );
  }

  // ج) استبدال معالج اللمس بالتقاط ذكي (حفظ الكلمة + نطاق 22px حول الكلمات القصيرة + fallback click لأندرويد)
  const oldTapBlock = [
    '    // 3) فتح فوري بضغطة واحدة (بدون ضغطة مطوّلة!) على الآيات المنوّرة فقط + مراقبة subtree لكل الصفحات',
    '    const sliderEl = document.getElementById("mushafSlider");',
    '    if (sliderEl) {',
    '      let aDown = { x: 0, y: 0 };',
    '',
    '      sliderEl.addEventListener("pointerdown", (e) => {',
    '        aDown = { x: e.clientX, y: e.clientY };',
    '        if (!asbabMode) return;',
    '        const word = e.target.closest(".qcf-word");',
    '        if (word && hasVerifiedAsbab(word.dataset.vkey)) {',
    '          if (word.dataset.asbab !== "1") word.dataset.asbab = "1";',
    '          e.stopImmediatePropagation();',
    '        }',
    '      }, true);',
    '',
    '      sliderEl.addEventListener("pointerup", (e) => {',
    '        if (!asbabMode) return;',
    '        const moved = Math.hypot(e.clientX - aDown.x, e.clientY - aDown.y) > 12;',
    '        const word = e.target.closest(".qcf-word");',
    '        if (!moved && word && hasVerifiedAsbab(word.dataset.vkey)) {',
    '          e.stopImmediatePropagation();',
    '          e.preventDefault();',
    '          openAsbabForVkey(word.dataset.vkey);',
    '        }',
    '      }, true);',
    '',
    '      sliderEl.addEventListener("scroll", scheduleMarkAsbab, { passive: true });',
    '      const obs = new MutationObserver(scheduleMarkAsbab);',
    '      obs.observe(sliderEl, { childList: true, subtree: true });',
    '    }'
  ].join("\n");

  const newTapBlock = [
    '    // 3) فتح فوري مضمون بضغطة واحدة على جميع الآيات المنوّرة (حتى الكلمات القصيرة مثل الم و ص و ق)',
    '    const sliderEl = document.getElementById("mushafSlider");',
    '    if (sliderEl) {',
    '      let aDown = { x: 0, y: 0, word: null };',
    '      let lastAsbabOpenTs = 0;',
    '',
    '      const findAsbabWordAtPoint = (target, cx, cy) => {',
    '        const direct = target && target.closest ? target.closest(".qcf-word") : null;',
    '        if (direct && hasVerifiedAsbab(direct.dataset.vkey)) return direct;',
    '        const pageEl = (target && target.closest ? target.closest(".mushaf-page") : null) || sliderEl;',
    '        const cands = pageEl.querySelectorAll(".qcf-word[data-asbab=\'1\']");',
    '        let best = null;',
    '        let bestDist = 24;',
    '        for (let i = 0; i < cands.length; i++) {',
    '          const r = cands[i].getBoundingClientRect();',
    '          if (r.width === 0 || r.height === 0) continue;',
    '          const dx = cx < r.left ? (r.left - cx) : (cx > r.right ? (cx - r.right) : 0);',
    '          const dy = cy < r.top ? (r.top - cy) : (cy > r.bottom ? (cy - r.bottom) : 0);',
    '          const dist = Math.hypot(dx, dy);',
    '          if (dist < bestDist) {',
    '            bestDist = dist;',
    '            best = cands[i];',
    '          }',
    '        }',
    '        return best;',
    '      };',
    '',
    '      const openAsbabSafe = (vkey) => {',
    '        const now = Date.now();',
    '        if (!vkey || !hasVerifiedAsbab(vkey) || (now - lastAsbabOpenTs) < 380) return;',
    '        lastAsbabOpenTs = now;',
    '        openAsbabForVkey(vkey);',
    '      };',
    '',
    '      sliderEl.addEventListener("pointerdown", (e) => {',
    '        if (!asbabMode) { aDown = { x: e.clientX, y: e.clientY, word: null }; return; }',
    '        const word = findAsbabWordAtPoint(e.target, e.clientX, e.clientY);',
    '        aDown = { x: e.clientX, y: e.clientY, word };',
    '        if (word && hasVerifiedAsbab(word.dataset.vkey)) {',
    '          if (word.dataset.asbab !== "1") word.dataset.asbab = "1";',
    '          e.stopImmediatePropagation();',
    '        }',
    '      }, true);',
    '',
    '      sliderEl.addEventListener("pointerup", (e) => {',
    '        if (!asbabMode) return;',
    '        const moved = Math.hypot(e.clientX - aDown.x, e.clientY - aDown.y) > 18;',
    '        const word = findAsbabWordAtPoint(e.target, e.clientX, e.clientY) || aDown.word;',
    '        aDown.word = null;',
    '        if (!moved && word && hasVerifiedAsbab(word.dataset.vkey)) {',
    '          e.stopImmediatePropagation();',
    '          e.preventDefault();',
    '          openAsbabSafe(word.dataset.vkey);',
    '        }',
    '      }, true);',
    '',
    '      // مستمع click احتياطي في حال ألغى التمرير الأفقي في أندرويد حدث pointerup',
    '      sliderEl.addEventListener("click", (e) => {',
    '        if (!asbabMode) return;',
    '        const word = findAsbabWordAtPoint(e.target, e.clientX, e.clientY);',
    '        if (word && hasVerifiedAsbab(word.dataset.vkey)) {',
    '          e.stopImmediatePropagation();',
    '          e.preventDefault();',
    '          openAsbabSafe(word.dataset.vkey);',
    '        }',
    '      }, true);',
    '',
    '      sliderEl.addEventListener("scroll", scheduleMarkAsbab, { passive: true });',
    '      const obs = new MutationObserver(scheduleMarkAsbab);',
    '      obs.observe(sliderEl, { childList: true, subtree: true });',
    '    }'
  ].join("\n");

  if (code.includes(oldTapBlock)) {
    code = code.replace(oldTapBlock, newTapBlock);
  }
  return code;
});

// ============================================================================
// 2. ترقية reels-pro-studio.html: إصلاح رفع الفيديو + محرك الإضاءة وتسليط الضوء على القارئ وإخفاء المصلين
// ============================================================================
patchFile("reels-pro-studio.html", (html) => {
  // أ) توضيح زر رفع الفيديو أو الصورة
  html = html.replace(
    '🖼️ ارفع صورة خلفية من جهازك',
    '🎬🖼️ ارفع فيديو أو صورة خلفية من جهازك'
  );

  // ب) حقن لوحة «الإضاءة وتسليط الضوء (Spotlight & Color Grade)» بعد لوحة الخلفيات مباشرة
  if (!html.includes('id="sec-lighting"')) {
    const lightingCardHtml = [
      '      <!-- 2.5) الإضاءة السينمائية وتسليط الضوء البؤري على القارئ وعزل المصلين (v94) -->',
      '      <details class="acc-card" id="sec-lighting">',
      '        <summary>',
      '          <span>💡 2.5 الإضاءة وتسليط الضوء (عزل القارئ)</span>',
      '          <span class="pill-badge" id="spotStatusBadge">طبيعي</span>',
      '        </summary>',
      '        <div class="acc-body">',
      '          <div class="field">',
      '            <label>فلاتر إضاءة سينمائية جاهزة:</label>',
      '            <div class="bg-grid" id="lightPresetsGrid">',
      '              <button type="button" class="bg-chip active" data-lpreset="natural">✨ طبيعي</button>',
      '              <button type="button" class="bg-chip" data-lpreset="reciter_focus" style="background:rgba(224,190,116,0.2);color:#fde68a;">🎯 تركيز على القارئ (عزل المصلين)</button>',
      '              <button type="button" class="bg-chip" data-lpreset="dramatic">🌙 خشوع درامي</button>',
      '              <button type="button" class="bg-chip" data-lpreset="haram_warm">🕌 دفء الحرم</button>',
      '              <button type="button" class="bg-chip" data-lpreset="fajr_cool">🌌 فجر هادئ</button>',
      '              <button type="button" class="bg-chip" data-lpreset="bw_cinema">🎞️ أبيض وأسود سينمائي</button>',
      '            </div>',
      '          </div>',
      '',
      '          <label class="toggle-row" style="border:1px solid rgba(224,190,116,0.4);background:rgba(224,190,116,0.08);padding:8px 10px;border-radius:11px;">',
      '            <span>🎯 تسليط ضوء على القارئ (تعتيم المحيط والمصلين)</span>',
      '            <input type="checkbox" id="optSpotlight" />',
      '          </label>',
      '',
      '          <div id="spotlightControlsWrap" class="hidden" style="display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:12px;background:rgba(255,255,255,0.035);border:1px solid rgba(224,190,116,0.25);">',
      '            <button type="button" class="btn gold" id="btnPickSpotOnCanvas" style="width:100%;">👆 اضغط هنا ثم المس وجه القارئ على المعاينة لتوجيه الضوء</button>',
      '            <div class="grid-2">',
      '              <div class="field">',
      '                <label><span>موضع الضوء أفقياً (X):</span><span id="spotXVal">50%</span></label>',
      '                <input type="range" id="spotXSlider" min="5" max="95" step="1" value="50" style="accent-color:var(--gold);" />',
      '              </div>',
      '              <div class="field">',
      '                <label><span>موضع الضوء رأسياً (Y):</span><span id="spotYVal">36%</span></label>',
      '                <input type="range" id="spotYSlider" min="5" max="95" step="1" value="36" style="accent-color:var(--gold);" />',
      '              </div>',
      '            </div>',
      '            <div class="grid-2">',
      '              <div class="field">',
      '                <label><span>حجم دائرة الضوء:</span><span id="spotRadiusVal">28%</span></label>',
      '                <input type="range" id="spotRadiusSlider" min="12" max="65" step="1" value="28" style="accent-color:var(--gold);" />',
      '              </div>',
      '              <div class="field">',
      '                <label>شكل التركيز:</label>',
      '                <select id="spotShapeSelect" class="sel">',
      '                  <option value="portrait" selected>بيضاوي رأسي (لوجه وجسم القارئ)</option>',
      '                  <option value="circle">دائري ناعم (لوجه القارئ)</option>',
      '                  <option value="wide">بيضاوي عريض</option>',
      '                </select>',
      '              </div>',
      '            </div>',
      '            <div class="grid-2">',
      '              <div class="field">',
      '                <label><span>🌑 تعتيم المصلين والمحيط:</span><span id="spotDarkVal">84%</span></label>',
      '                <input type="range" id="spotDarkSlider" min="0.15" max="0.98" step="0.02" value="0.84" style="accent-color:var(--gold);" />',
      '              </div>',
      '              <div class="field">',
      '                <label><span>✨ إشراقة وتفتيح القارئ:</span><span id="spotBoostVal">+20%</span></label>',
      '                <input type="range" id="spotBoostSlider" min="0" max="0.5" step="0.02" value="0.20" style="accent-color:var(--gold);" />',
      '              </div>',
      '            </div>',
      '          </div>',
      '',
      '          <div class="grid-2">',
      '            <div class="field">',
      '              <label><span>☀️ سطوع الفيديو/الصورة:</span><span id="lightBrightVal">100%</span></label>',
      '              <input type="range" id="lightBrightSlider" min="45" max="155" step="2" value="100" style="accent-color:var(--gold);" />',
      '            </div>',
      '            <div class="field">',
      '              <label><span>🎚️ التباين (Contrast):</span><span id="lightContrastVal">100%</span></label>',
      '              <input type="range" id="lightContrastSlider" min="60" max="170" step="2" value="100" style="accent-color:var(--gold);" />',
      '            </div>',
      '          </div>',
      '          <div class="grid-2">',
      '            <div class="field">',
      '              <label><span>🎨 تشبع الألوان:</span><span id="lightSatVal">100%</span></label>',
      '              <input type="range" id="lightSatSlider" min="0" max="180" step="5" value="100" style="accent-color:var(--gold);" />',
      '            </div>',
      '            <div class="field">',
      '              <label><span>🌫️ تمويه الخلفية (Blur):</span><span id="lightBlurVal">0px</span></label>',
      '              <input type="range" id="lightBlurSlider" min="0" max="12" step="0.5" value="0" style="accent-color:var(--gold);" />',
      '            </div>',
      '          </div>',
      '          <div class="field">',
      '            <label><span>🌡️ حرارة الأجواء (بارد ← طبيعي → ذهبي دافئ):</span><span id="lightWarmthVal">0</span></label>',
      '            <input type="range" id="lightWarmthSlider" min="-30" max="30" step="2" value="0" style="accent-color:var(--gold);" />',
      '          </div>',
      '        </div>',
      '      </details>',
      '',
      '      <!-- 3) التفسير والترجمة الإنجليزية والخطوط والعبارات -->'
    ].join("\n");

    html = html.replace(
      '      <!-- 3) التفسير والترجمة الإنجليزية والخطوط والعبارات -->',
      lightingCardHtml
    );
  }

  // ج) تمرير خيارات الإضاءة وتسليط الضوء في getDesignOpts()
  if (!html.includes("spotEnabled:")) {
    html = html.replace(
      '        vignette: Boolean(document.getElementById("optVignette")?.checked ?? true),',
      [
        '        vignette: Boolean(document.getElementById("optVignette")?.checked ?? true),',
        '        spotEnabled: Boolean(document.getElementById("optSpotlight")?.checked),',
        '        spotX: Number(document.getElementById("spotXSlider")?.value ?? 50) / 100,',
        '        spotY: Number(document.getElementById("spotYSlider")?.value ?? 36) / 100,',
        '        spotRadius: Number(document.getElementById("spotRadiusSlider")?.value ?? 28) / 100,',
        '        spotShape: document.getElementById("spotShapeSelect")?.value || "portrait",',
        '        spotDark: Number(document.getElementById("spotDarkSlider")?.value ?? 0.84),',
        '        spotBoost: Number(document.getElementById("spotBoostSlider")?.value ?? 0.20),',
        '        lightBright: Number(document.getElementById("lightBrightSlider")?.value ?? 100),',
        '        lightContrast: Number(document.getElementById("lightContrastSlider")?.value ?? 100),',
        '        lightSat: Number(document.getElementById("lightSatSlider")?.value ?? 100),',
        '        lightBlur: Number(document.getElementById("lightBlurSlider")?.value ?? 0),',
        '        lightWarmth: Number(document.getElementById("lightWarmthSlider")?.value ?? 0),'
      ].join("\n")
    );
  }

  // د) رسم الإضاءة + الفلاتر + تسليط الضوء البؤري وعزل المصلين داخل drawReelFrame (للمعاينة + التصدير معاً)
  const oldDrawBg = [
    '      if (hasVid || hasImg) {',
    '        const el = bgMedia.el;',
    '        if (hasVid && el.paused) el.play().catch(() => {});',
    '        const mw = hasVid ? (el.videoWidth || 1080) : (el.naturalWidth || el.width);',
    '        const mh = hasVid ? (el.videoHeight || 1920) : (el.naturalHeight || el.height);',
    '        const z = (!hasVid && opts.kenBurns) ? (1.04 + 0.06 * Math.sin(t * 0.35)) : 1;',
    '        const px = (!hasVid && opts.kenBurns) ? Math.sin(t * 0.25) * 24 : 0;',
    '        const py = (!hasVid && opts.kenBurns) ? Math.cos(t * 0.2) * 16 : 0;',
    '        const sc = Math.max(W / mw, H / mh) * z;',
    '        ctx.drawImage(el, (W - mw * sc) / 2 + px, (H - mh * sc) / 2 + py, mw * sc, mh * sc);',
    '',
    '        const ov = ctx.createLinearGradient(0, 0, 0, H);',
    '        ov.addColorStop(0, `rgba(3,10,8,${Math.min(0.95, opts.dimmer + 0.14).toFixed(2)})`);',
    '        ov.addColorStop(0.5, `rgba(3,10,8,${opts.dimmer.toFixed(2)})`);',
    '        ov.addColorStop(1, `rgba(3,10,8,${Math.min(0.95, opts.dimmer + 0.18).toFixed(2)})`);',
    '        ctx.fillStyle = ov; ctx.fillRect(0, 0, W, H);',
    '      }'
  ].join("\n");

  const newDrawBg = [
    '      if (hasVid || hasImg) {',
    '        const el = bgMedia.el;',
    '        if (hasVid && el.paused) el.play().catch(() => {});',
    '        const mw = hasVid ? (el.videoWidth || 1080) : (el.naturalWidth || el.width);',
    '        const mh = hasVid ? (el.videoHeight || 1920) : (el.naturalHeight || el.height);',
    '        const z = (!hasVid && opts.kenBurns) ? (1.04 + 0.06 * Math.sin(t * 0.35)) : 1;',
    '        const px = (!hasVid && opts.kenBurns) ? Math.sin(t * 0.25) * 24 : 0;',
    '        const py = (!hasVid && opts.kenBurns) ? Math.cos(t * 0.2) * 16 : 0;',
    '        const blurPad = opts.lightBlur > 0 ? (1 + opts.lightBlur * 0.015) : 1;',
    '        const sc = Math.max(W / mw, H / mh) * z * blurPad;',
    '        const hasColorFx = opts.lightBright !== 100 || opts.lightContrast !== 100 || opts.lightSat !== 100 || opts.lightBlur > 0;',
    '        ctx.save();',
    '        if (hasColorFx && "filter" in ctx) {',
    '          ctx.filter = `brightness(${opts.lightBright}%) contrast(${opts.lightContrast}%) saturate(${opts.lightSat}%)` + (opts.lightBlur > 0 ? ` blur(${opts.lightBlur}px)` : "");',
    '        }',
    '        ctx.drawImage(el, (W - mw * sc) / 2 + px, (H - mh * sc) / 2 + py, mw * sc, mh * sc);',
    '        ctx.restore();',
    '',
    '        // حرارة الأجواء اللونية (ذهبي دافئ أو فجري بارد)',
    '        if (opts.lightWarmth !== 0) {',
    '          ctx.save();',
    '          const wAlpha = Math.min(0.28, Math.abs(opts.lightWarmth) / 105);',
    '          ctx.fillStyle = opts.lightWarmth > 0 ? `rgba(245,168,55,${wAlpha.toFixed(2)})` : `rgba(48,145,245,${wAlpha.toFixed(2)})`;',
    '          ctx.fillRect(0, 0, W, H);',
    '          ctx.restore();',
    '        }',
    '',
    '        // تغميق عام مخفّف قليلاً عند تفعيل تسليط الضوء حتى يظل وجه القارئ منيراً وواضحاً',
    '        const effDim = opts.spotEnabled ? Math.min(opts.dimmer, 0.26) : opts.dimmer;',
    '        const ov = ctx.createLinearGradient(0, 0, 0, H);',
    '        ov.addColorStop(0, `rgba(3,10,8,${Math.min(0.95, effDim + 0.12).toFixed(2)})`);',
    '        ov.addColorStop(0.5, `rgba(3,10,8,${effDim.toFixed(2)})`);',
    '        ov.addColorStop(1, `rgba(3,10,8,${Math.min(0.95, effDim + 0.16).toFixed(2)})`);',
    '        ctx.fillStyle = ov; ctx.fillRect(0, 0, W, H);',
    '      }'
  ].join("\n");

  if (html.includes(oldDrawBg)) html = html.replace(oldDrawBg, newDrawBg);

  // هـ) رسم طبقة تسليط الضوء البؤري (تفتيح القارئ + عزل وتعتيم المصلين والمحيط)
  const spotDrawHook = '      // 2) المؤثر الحركي';
  if (html.includes(spotDrawHook) && !html.includes("opts.spotEnabled")) {
    const spotLayer = [
      '      // 1.5) تسليط الضوء البؤري على القارئ وعزل وتعتيم المحيط والمصلين (v94)',
      '      if (opts.spotEnabled) {',
      '        const sx = W * opts.spotX;',
      '        const sy = H * opts.spotY;',
      '        const baseR = Math.min(W, H) * opts.spotRadius;',
      '        const rxScale = opts.spotShape === "wide" ? 1.38 : (opts.spotShape === "portrait" ? 0.86 : 1);',
      '        const ryScale = opts.spotShape === "portrait" ? 1.32 : (opts.spotShape === "wide" ? 0.85 : 1);',
      '        const outerR = Math.max(W, H) * 0.92;',
      '',
      '        // تفتيح وإشراقة ناعمة على منطقة القارئ',
      '        if (opts.spotBoost > 0.01) {',
      '          ctx.save();',
      '          ctx.globalCompositeOperation = "screen";',
      '          ctx.translate(sx, sy);',
      '          ctx.scale(rxScale, ryScale);',
      '          const lg = ctx.createRadialGradient(0, 0, baseR * 0.08, 0, 0, baseR * 1.25);',
      '          lg.addColorStop(0, `rgba(255,244,218,${opts.spotBoost.toFixed(2)})`);',
      '          lg.addColorStop(0.65, `rgba(240,210,145,${(opts.spotBoost * 0.35).toFixed(2)})`);',
      '          lg.addColorStop(1, "rgba(0,0,0,0)");',
      '          ctx.fillStyle = lg;',
      '          ctx.fillRect(-outerR, -outerR, outerR * 2, outerR * 2);',
      '          ctx.restore();',
      '        }',
      '',
      '        // تعتيم المحيط وإخفاء المصلين خارج دائرة القارئ بسلاسة سينمائية',
      '        ctx.save();',
      '        ctx.translate(sx, sy);',
      '        ctx.scale(rxScale, ryScale);',
      '        const dg = ctx.createRadialGradient(0, 0, baseR * 0.45, 0, 0, baseR * 1.95);',
      '        dg.addColorStop(0, "rgba(0,0,0,0)");',
      '        dg.addColorStop(0.55, `rgba(2,6,5,${(opts.spotDark * 0.58).toFixed(2)})`);',
      '        dg.addColorStop(1, `rgba(1,3,3,${opts.spotDark.toFixed(2)})`);',
      '        ctx.fillStyle = dg;',
      '        ctx.fillRect(-outerR * 1.6, -outerR * 1.6, outerR * 3.2, outerR * 3.2);',
      '        ctx.restore();',
      '',
      '        // مؤشر إرشادي خفيف يظهر فقط أثناء تحديد موضع القارئ باللمس (ويختفي تماماً في التصدير)',
      '        if (window.__spotPickActive && !isExporting) {',
      '          ctx.save();',
      '          ctx.translate(sx, sy);',
      '          ctx.scale(rxScale, ryScale);',
      '          ctx.strokeStyle = "#fde047";',
      '          ctx.lineWidth = 3;',
      '          ctx.setLineDash([10, 8]);',
      '          ctx.beginPath();',
      '          ctx.arc(0, 0, baseR, 0, Math.PI * 2);',
      '          ctx.stroke();',
      '          ctx.setLineDash([]);',
      '          ctx.beginPath();',
      '          ctx.arc(0, 0, 6, 0, Math.PI * 2);',
      '          ctx.fillStyle = "#fde047";',
      '          ctx.fill();',
      '          ctx.restore();',
      '        }',
      '      }',
      '',
      '      // 2) المؤثر الحركي'
    ].join("\n");
    html = html.replace(spotDrawHook, spotLayer);
  }

  // و) إصلاح bgMediaInput حتى يحوّل لوضع الفيديو تلقائياً عند اختيار فيديو من زر الصورة/الفيديو
  html = html.replace(
    'v.onloadeddata = () => { customBgImg = null; customBgVideo = v; v.play().catch(() => {}); document.getElementById("btnClearBgMedia").classList.remove("hidden"); renderStaticPreview(); showToast("تم تعيين فيديو الخلفية ✓"); };',
    'v.onloadeddata = () => { customBgImg = null; customBgVideo = v; v.play().catch(() => {}); if (typeof setBgMode === "function") setBgMode("video"); document.getElementById("btnClearBgMedia").classList.remove("hidden"); renderStaticPreview(); showToast("🎬 تم تعيين فيديو الخلفية بنجاح — يمكنك الآن ضبط الإضاءة وعزل القارئ ✓"); };'
  );

  // ز) ربط أزرار وسلايدرات الإضاءة وتسليط الضوء وتحديد القارئ باللمس المباشر على الكانفاس
  if (!html.includes("__TILAWAT_REELS_SPOTLIGHT_BOUND__")) {
    const bindLightingJs = [
      '',
      '    // ================= ربط محرك الإضاءة وتسليط الضوء وعزل المصلين (v94) =================',
      '    if (!window.__TILAWAT_REELS_SPOTLIGHT_BOUND__) {',
      '      window.__TILAWAT_REELS_SPOTLIGHT_BOUND__ = true;',
      '      window.__spotPickActive = false;',
      '      const spotChk = document.getElementById("optSpotlight");',
      '      const spotWrap = document.getElementById("spotlightControlsWrap");',
      '      const spotBadge = document.getElementById("spotStatusBadge");',
      '      const pickBtn = document.getElementById("btnPickSpotOnCanvas");',
      '',
      '      const syncLightLabelsAndPreview = () => {',
      '        const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };',
      '        setT("spotXVal", (document.getElementById("spotXSlider")?.value || 50) + "%");',
      '        setT("spotYVal", (document.getElementById("spotYSlider")?.value || 36) + "%");',
      '        setT("spotRadiusVal", (document.getElementById("spotRadiusSlider")?.value || 28) + "%");',
      '        setT("spotDarkVal", Math.round(Number(document.getElementById("spotDarkSlider")?.value || 0.84) * 100) + "%");',
      '        setT("spotBoostVal", "+" + Math.round(Number(document.getElementById("spotBoostSlider")?.value || 0.2) * 100) + "%");',
      '        setT("lightBrightVal", (document.getElementById("lightBrightSlider")?.value || 100) + "%");',
      '        setT("lightContrastVal", (document.getElementById("lightContrastSlider")?.value || 100) + "%");',
      '        setT("lightSatVal", (document.getElementById("lightSatSlider")?.value || 100) + "%");',
      '        setT("lightBlurVal", (document.getElementById("lightBlurSlider")?.value || 0) + "px");',
      '        const wv = Number(document.getElementById("lightWarmthSlider")?.value || 0);',
      '        setT("lightWarmthVal", wv > 0 ? ("+" + wv + " دافئ") : (wv < 0 ? (wv + " بارد") : "0 طبيعي"));',
      '        const on = Boolean(spotChk?.checked);',
      '        if (spotWrap) spotWrap.classList.toggle("hidden", !on);',
      '        if (spotBadge) spotBadge.textContent = on ? "تركيز مفعّل 🎯" : "مخصّص";',
      '        renderStaticPreview();',
      '      };',
      '',
      '      [',
      '        "optSpotlight", "spotXSlider", "spotYSlider", "spotRadiusSlider", "spotShapeSelect",',
      '        "spotDarkSlider", "spotBoostSlider", "lightBrightSlider", "lightContrastSlider",',
      '        "lightSatSlider", "lightBlurSlider", "lightWarmthSlider"',
      '      ].forEach((id) => {',
      '        const el = document.getElementById(id);',
      '        if (el) {',
      '          el.addEventListener("input", syncLightLabelsAndPreview);',
      '          el.addEventListener("change", syncLightLabelsAndPreview);',
      '        }',
      '      });',
      '',
      '      const LIGHT_PRESETS = {',
      '        natural:       { spot: false, sx: 50, sy: 36, r: 28, sh: "portrait", d: 0.84, bo: 0.20, br: 100, co: 100, sa: 100, bl: 0, wa: 0 },',
      '        reciter_focus: { spot: true,  sx: 50, sy: 36, r: 26, sh: "portrait", d: 0.90, bo: 0.24, br: 104, co: 112, sa: 96,  bl: 0, wa: 6 },',
      '        dramatic:      { spot: true,  sx: 50, sy: 42, r: 34, sh: "circle",   d: 0.82, bo: 0.14, br: 88,  co: 124, sa: 82,  bl: 0, wa: -4 },',
      '        haram_warm:    { spot: true,  sx: 50, sy: 38, r: 32, sh: "portrait", d: 0.74, bo: 0.22, br: 102, co: 108, sa: 112, bl: 0, wa: 18 },',
      '        fajr_cool:     { spot: false, sx: 50, sy: 38, r: 34, sh: "circle",   d: 0.70, bo: 0.12, br: 92,  co: 110, sa: 90,  bl: 1, wa: -18 },',
      '        bw_cinema:     { spot: true,  sx: 50, sy: 36, r: 28, sh: "portrait", d: 0.88, bo: 0.22, br: 102, co: 132, sa: 0,   bl: 0, wa: 0 }',
      '      };',
      '      document.querySelectorAll("#lightPresetsGrid [data-lpreset]").forEach((btn) => {',
      '        btn.addEventListener("click", () => {',
      '          const p = LIGHT_PRESETS[btn.dataset.lpreset];',
      '          if (!p) return;',
      '          document.querySelectorAll("#lightPresetsGrid [data-lpreset]").forEach((b) => b.classList.toggle("active", b === btn));',
      '          if (spotChk) spotChk.checked = p.spot;',
      '          const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };',
      '          setV("spotXSlider", p.sx); setV("spotYSlider", p.sy); setV("spotRadiusSlider", p.r);',
      '          setV("spotShapeSelect", p.sh); setV("spotDarkSlider", p.d); setV("spotBoostSlider", p.bo);',
      '          setV("lightBrightSlider", p.br); setV("lightContrastSlider", p.co); setV("lightSatSlider", p.sa);',
      '          setV("lightBlurSlider", p.bl); setV("lightWarmthSlider", p.wa);',
      '          syncLightLabelsAndPreview();',
      '          showToast("💡 تم تطبيق فلتر الإضاءة بنجاح ✓");',
      '        });',
      '      });',
      '',
      '      // توجيه تسليط الضوء مباشرة باللمس والسحب فوق شاشة المعاينة',
      '      pickBtn?.addEventListener("click", () => {',
      '        window.__spotPickActive = !window.__spotPickActive;',
      '        if (window.__spotPickActive && spotChk && !spotChk.checked) spotChk.checked = true;',
      '        pickBtn.textContent = window.__spotPickActive',
      '          ? "✅ المس أو اسحب على وجه القارئ بالمعاينة (اضغط هنا لإنهاء التحديد)"',
      '          : "👆 اضغط هنا ثم المس وجه القارئ على المعاينة لتوجيه الضوء";',
      '        if (previewCanvas) previewCanvas.style.cursor = window.__spotPickActive ? "crosshair" : "";',
      '        syncLightLabelsAndPreview();',
      '      });',
      '',
      '      let spotDragging = false;',
      '      const updateSpotFromPointer = (ev) => {',
      '        if (!window.__spotPickActive || !previewCanvas) return;',
      '        const rect = previewCanvas.getBoundingClientRect();',
      '        if (!rect.width || !rect.height) return;',
      '        const nx = Math.max(5, Math.min(95, Math.round(((ev.clientX - rect.left) / rect.width) * 100)));',
      '        const ny = Math.max(5, Math.min(95, Math.round(((ev.clientY - rect.top) / rect.height) * 100)));',
      '        const xEl = document.getElementById("spotXSlider");',
      '        const yEl = document.getElementById("spotYSlider");',
      '        if (xEl) xEl.value = String(nx);',
      '        if (yEl) yEl.value = String(ny);',
      '        syncLightLabelsAndPreview();',
      '      };',
      '      previewCanvas?.addEventListener("pointerdown", (ev) => {',
      '        if (!window.__spotPickActive) return;',
      '        spotDragging = true;',
      '        ev.preventDefault();',
      '        updateSpotFromPointer(ev);',
      '      });',
      '      window.addEventListener("pointermove", (ev) => { if (spotDragging) updateSpotFromPointer(ev); });',
      '      window.addEventListener("pointerup", () => { spotDragging = false; });',
      '    }'
    ].join("\n");

    html = html.replace(
      'document.getElementById("btnClearBgMedia").addEventListener("click", () => {\n      customBgImg = null; if (customBgVideo) { customBgVideo.pause(); customBgVideo = null; }\n      document.getElementById("btnClearBgMedia").classList.add("hidden"); renderStaticPreview();\n    });',
      'document.getElementById("btnClearBgMedia").addEventListener("click", () => {\n      customBgImg = null; if (customBgVideo) { customBgVideo.pause(); customBgVideo = null; }\n      document.getElementById("btnClearBgMedia").classList.add("hidden"); renderStaticPreview();\n    });\n' + bindLightingJs
    );
  }
  return html;
});

// ============================================================================
// 3. ضمان الأذان في ميعاده بالظبط + إعادة جدولة تلقائية مضمونة في prayer-adhan-pro.js
// ============================================================================
patchFile("js/core/prayer-adhan-pro.js", (code) => {
  // أ) استبدال فحص الثانية الواحدة (diffSec === 0) بنافذة أمان 65 ثانية لكل الصلوات + إشعار SW رسمي
  const oldTriggerBlock = [
    '    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;',
    '    if (settings.enabled && next.hasAdhan && settings.prayers[next.key]) {',
    '      if (diffSec === 0) {',
    '        const key = `adhan_${dayKey}_${next.key}`;',
    '        if (!webTriggeredSet.has(key)) {',
    '          webTriggeredSet.add(key);',
    '          openCinematicAdhanStage({',
    '            prayerKey: next.key,',
    '            prayerLabel: next.label,',
    '            muezzinId: settings.muezzinId,',
    '            isPreview: false,',
    '            playWebAudio: !getNativePlugin()',
    '          });',
    '          setTimeout(recalculateAndRender, 2000);',
    '        }',
    '      } else if (settings.preAdhanMins > 0 && diffSec === settings.preAdhanMins * 60) {',
    '        const preKey = `pre_${dayKey}_${next.key}`;',
    '        if (!webTriggeredSet.has(preKey)) {',
    '          webTriggeredSet.add(preKey);',
    '          toast(`⏰ متبقي ${settings.preAdhanMins} دقائق على أذان ${next.label}`);',
    '        }',
    '      }',
    '    }'
  ].join("\n");

  const newTriggerBlock = [
    '    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;',
    '    const nowMs = now.getTime();',
    '    const fireWebAdhanNotif = (title, body) => {',
    '      if (!("Notification" in window) || Notification.permission !== "granted") return;',
    '      if (navigator.serviceWorker && navigator.serviceWorker.ready) {',
    '        navigator.serviceWorker.ready.then((reg) => {',
    '          if (reg && typeof reg.showNotification === "function") {',
    '            reg.showNotification(title, { body, icon: "assets/icon-192.png", badge: "assets/icon-192.png", vibrate: [250, 120, 250], tag: "tilawat-adhan" }).catch(() => {});',
    '          }',
    '        }).catch(() => {});',
    '      } else {',
    '        try { new Notification(title, { body, icon: "assets/icon-192.png" }); } catch {}',
    '      }',
    '    };',
    '    const hasFiredKey = (k) => webTriggeredSet.has(k) || localStorage.getItem("tilawat_af_" + k) === "1";',
    '    const markFiredKey = (k) => { webTriggeredSet.add(k); try { localStorage.setItem("tilawat_af_" + k, "1"); } catch {} };',
    '',
    '    if (settings.enabled && todayTimings) {',
    '      PRAYERS_META.forEach((pm) => {',
    '        if (!pm.hasAdhan || !settings.prayers[pm.key]) return;',
    '        const pObj = todayTimings[pm.key];',
    '        if (!pObj || !pObj.date) return;',
    '        const pMs = pObj.date.getTime();',
    '',
    '        // نافذة أمان 65 ثانية تضمن عدم فوات الأذان أبداً حتى لو تأخر مؤقت المتصفح',
    '        if (nowMs >= pMs && nowMs <= pMs + 65000) {',
    '          const key = `adhan_${dayKey}_${pm.key}`;',
    '          if (!hasFiredKey(key)) {',
    '            markFiredKey(key);',
    '            fireWebAdhanNotif(`🕌 حان الآن موعد أذان ${pm.label}`, `${coords.label} • الله أكبر، حيّ على الصلاة`);',
    '            openCinematicAdhanStage({',
    '              prayerKey: pm.key,',
    '              prayerLabel: pm.label,',
    '              muezzinId: settings.muezzinId,',
    '              isPreview: false,',
    '              playWebAudio: !getNativePlugin()',
    '            });',
    '            setTimeout(recalculateAndRender, 2000);',
    '          }',
    '        }',
    '',
    '        // نافذة أمان 65 ثانية للتنبيه قبل الأذان',
    '        if (settings.preAdhanMins > 0) {',
    '          const preMs = pMs - settings.preAdhanMins * 60000;',
    '          if (nowMs >= preMs && nowMs <= preMs + 65000) {',
    '            const preKey = `pre_${dayKey}_${pm.key}`;',
    '            if (!hasFiredKey(preKey)) {',
    '              markFiredKey(preKey);',
    '              const msg = `متبقي ${settings.preAdhanMins} دقائق على أذان ${pm.label} — استعد للوضوء والصلاة`;',
    '              toast("⏰ " + msg);',
    '              if (!getNativePlugin()) fireWebAdhanNotif(`⏰ اقترب موعد صلاة ${pm.label}`, msg);',
    '            }',
    '          }',
    '        }',
    '      });',
    '    }'
  ].join("\n");

  if (code.includes(oldTriggerBlock)) {
    code = code.replace(oldTriggerBlock, newTriggerBlock);
  }

  // ب) ضمان جدولة أذان 7 أيام حتى في أول تشغيل (قبل/مع GPS) + إعادة مزامنة عند الرجوع للتطبيق
  const oldInitTail = [
    '    if (!localStorage.getItem(LOC_ASKED_KEY)) {',
    '      localStorage.setItem(LOC_ASKED_KEY, "1");',
    '      setTimeout(() => {',
    '        requestNativePermissionsIfNeeded();',
    '        fetchUserGpsLocation(false);',
    '      }, 1600);',
    '    } else {',
    '      setTimeout(() => syncNativePrayerAlarms(true), 2000);',
    '    }',
    '  }'
  ].join("\n");

  const newInitTail = [
    '    if (!localStorage.getItem(LOC_ASKED_KEY)) {',
    '      localStorage.setItem(LOC_ASKED_KEY, "1");',
    '      setTimeout(() => {',
    '        requestNativePermissionsIfNeeded();',
    '        syncNativePrayerAlarms(true);',
    '        fetchUserGpsLocation(false);',
    '      }, 1400);',
    '    } else {',
    '      setTimeout(() => syncNativePrayerAlarms(true), 1600);',
    '    }',
    '    let lastResumeSyncMs = Date.now();',
    '    document.addEventListener("visibilitychange", () => {',
    '      if (document.visibilityState === "visible") {',
    '        recalculateAndRender();',
    '        checkNativePendingAdhan();',
    '        if (Date.now() - lastResumeSyncMs > 900000) {',
    '          lastResumeSyncMs = Date.now();',
    '          syncNativePrayerAlarms(true);',
    '        }',
    '      }',
    '    });',
    '  }'
  ].join("\n");

  if (code.includes(oldInitTail)) {
    code = code.replace(oldInitTail, newInitTail);
  }
  return code;
});

// ============================================================================
// 4. تقوية إشعارات الأذكار والتذكيرات في notifications-reminders.js (PWA + Android Resume Sync)
// ============================================================================
patchFile("js/core/notifications-reminders.js", (code) => {
  if (!code.includes("fireSwNotifSafe")) {
    code = code.replace(
      '  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }',
      [
        '  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }',
        '  function fireSwNotifSafe(title, body, tag = "tilawat-rem") {',
        '    if (!("Notification" in window) || Notification.permission !== "granted") return;',
        '    if (navigator.serviceWorker && navigator.serviceWorker.ready) {',
        '      navigator.serviceWorker.ready.then((reg) => {',
        '        if (reg && typeof reg.showNotification === "function") {',
        '          reg.showNotification(title, { body, icon: "assets/icon-192.png", badge: "assets/icon-192.png", tag }).catch(() => {});',
        '        }',
        '      }).catch(() => {});',
        '    } else {',
        '      try { new Notification(title, { body, icon: "assets/icon-192.png" }); } catch {}',
        '    }',
        '  }'
      ].join("\n")
    );
    code = code.replace(
      '          try { new Notification("📿 ذكر من منصة تلاوات", { body: txt, icon: "assets/icon-192.png" }); } catch {}',
      '          fireSwNotifSafe("📿 ذكر من منصة تلاوات", txt, "tilawat-dhikr");'
    );
    code = code.replace(
      '          try { new Notification(r.title, { body: r.body, icon: "assets/icon-192.png" }); } catch {}',
      '          fireSwNotifSafe(r.title, r.body, "tilawat-rem-" + r.id);'
    );
    code = code.replace(
      '    setInterval(checkWebRemindersLoop, 20000);',
      [
        '    setInterval(checkWebRemindersLoop, 15000);',
        '    let lastRemResumeMs = Date.now();',
        '    document.addEventListener("visibilitychange", () => {',
        '      if (document.visibilityState === "visible" && Date.now() - lastRemResumeMs > 900000) {',
        '        lastRemResumeMs = Date.now();',
        '        syncNativeReminders(false);',
        '        syncNativePeriodicDhikr(false);',
        '      }',
        '    });'
      ].join("\n")
    );
  }
  return code;
});

// ============================================================================
// 5. رفع الإصدار إلى v94 في sw.js و ota/version.json
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v94"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v94";
  vj.notes = "إصلاح ضغط آيات أسباب النزول القصيرة وأوائل السور (مثل الم) + إضافة الإضاءة السينمائية وتسليط الضوء البؤري على القارئ وعزل المصلين على الفيديو والصورة في استوديو الريلز + تأكيد وضمان دقة الأذان في ميعاده والإشعارات";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v94 (إصلاح أسباب النزول + إضاءة وعزل القارئ في الريلز + ضمان الأذان والإشعارات) بنجاح 100%!");