/* =========================================================================
 * reels-addons.js — إضافات احترافية لاستوديو الريلز (المصحف + استوديو الريلز الحر)
 * 1) وضع السكينة التامة (Minimal Aesthetic Mode)
 * 2) سحب وتعديل مكان النص وصورة الشيخ بالإصبع على المعاينة (Touch Drag)
 * 3) شاشة خاتمة تلقائية (Outro / Call to Action) في آخر ثانيتين من الفيديو
 * ========================================================================= */
(function () {
  "use strict";

  const isProStudio = Boolean(document.getElementById("previewCanvas") && !document.getElementById("studioPreviewCanvas"));
  const canvas = document.getElementById(isProStudio ? "previewCanvas" : "studioPreviewCanvas");
  if (!canvas) return;

  const STORAGE_KEY = isProStudio ? "tilawat_reels_addons_pro_v1" : "tilawat_reels_addons_mushaf_v1";
  const escAttr = (s) => String(s || "").replaceAll('"', "&quot;");

  const OUTRO_PRESETS = [
    "صدقة جارية — شاركها تؤجر 🤍",
    "صلِّ على النبي ﷺ",
    "لا تنسَ الدعاء لوالديك 🤍",
    "الدال على الخير كفاعله ✨",
    "اللهم اجعل القرآن ربيع قلوبنا 🤍",
    "أستغفر الله العظيم وأتوب إليه 🌿"
  ];

  const state = {
    minimalMode: false,
    prevBeforeMinimal: null,
    avatarDX: 0,
    avatarDY: 0,
    textDY: 0,
    lastAvatarBox: null,
    draggingTarget: null, // "avatar" | "text" | null
    outroEnabled: true,
    outroText: OUTRO_PRESETS[0],
    outroSub: "شاركها لغيرك لتنال الأجر",
    outroDuration: 2.0,
    outroPreviewUntil: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved) {
      if (typeof saved.outroEnabled === "boolean") state.outroEnabled = saved.outroEnabled;
      if (typeof saved.outroText === "string" && saved.outroText.trim()) state.outroText = saved.outroText;
      if (typeof saved.outroSub === "string") state.outroSub = saved.outroSub;
    }
  } catch {}

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        outroEnabled: state.outroEnabled,
        outroText: state.outroText,
        outroSub: state.outroSub
      }));
    } catch {}
  }

  function triggerRedraw() {
    if (isProStudio) {
      if (typeof window.renderStaticPreview === "function") window.renderStaticPreview();
    } else {
      if (typeof window.syncStudioPreviewLoop === "function") window.syncStudioPreviewLoop();
      else if (typeof window.renderStudioCard === "function") window.renderStudioCard();
    }
  }

  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }

  function injectStyles() {
    if (document.getElementById("reelsAddonsStyles")) return;
    const style = document.createElement("style");
    style.id = "reelsAddonsStyles";
    style.textContent = `
      .ra-top-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        padding: 6px 8px;
        border-radius: 13px;
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.10), rgba(224, 190, 116, 0.08));
        border: 1px solid rgba(224, 190, 116, 0.30);
      }
      .ra-minimal-btn {
        flex: 1;
        min-width: 170px;
        border: 1px solid rgba(224, 190, 116, 0.45);
        border-radius: 10px;
        padding: 8px 10px;
        background: rgba(255, 255, 255, 0.06);
        color: #f7f3e8;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: all 0.16s ease;
      }
      .ra-minimal-btn.active {
        background: linear-gradient(135deg, #a7f3d0, #10b981);
        color: #052016;
        border-color: transparent;
        box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);
      }
      .ra-mini-btn {
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 10px;
        padding: 8px 10px;
        background: rgba(0, 0, 0, 0.28);
        color: #e0be74;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ra-mini-btn:hover { border-color: #e0be74; background: rgba(224, 190, 116, 0.14); }
      .ra-drag-strip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 5px 10px;
        border-radius: 10px;
        background: rgba(0, 0, 0, 0.28);
        border: 1px dashed rgba(224, 190, 116, 0.28);
        font-size: 11px;
        color: rgba(247, 243, 232, 0.8);
      }
      .ra-canvas-draggable {
        cursor: grab;
        touch-action: none !important;
      }
      .ra-canvas-draggable:active { cursor: grabbing; }
      .ra-outro-box {
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid rgba(224, 190, 116, 0.32);
        border-radius: 14px;
        padding: 10px 11px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ra-outro-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
        font-weight: 700;
        color: #e0be74;
        cursor: pointer;
      }
      .ra-outro-row input[type="checkbox"] {
        width: 17px;
        height: 17px;
        accent-color: #e0be74;
      }
      .ra-inp {
        width: 100%;
        background: rgba(0, 0, 0, 0.34);
        border: 1px solid rgba(224, 190, 116, 0.28);
        color: #f7f3e8;
        border-radius: 10px;
        padding: 7px 10px;
        font-family: inherit;
        font-size: 12px;
        outline: none;
      }
      .ra-outro-presets {
        display: flex;
        gap: 5px;
        overflow-x: auto;
        scrollbar-width: none;
        padding-bottom: 2px;
      }
      .ra-outro-presets::-webkit-scrollbar { display: none; }
      .ra-chip {
        flex-shrink: 0;
        border: 1px solid rgba(224, 190, 116, 0.28);
        background: rgba(255, 255, 255, 0.05);
        color: #f7f3e8;
        border-radius: 999px;
        padding: 4px 10px;
        font-family: inherit;
        font-size: 11px;
        cursor: pointer;
      }
      .ra-chip.active {
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #071510;
        border-color: transparent;
        font-weight: 700;
      }
    `;
    document.head.appendChild(style);
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) {
      el.value = String(val);
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
  function setChk(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) {
      el.checked = Boolean(val);
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
  function getVal(id) { return document.getElementById(id)?.value; }
  function getChk(id) { return document.getElementById(id)?.checked; }

  // ================= 1) وضع السكينة التامة (Minimal Aesthetic) =================
  function toggleMinimalAestheticMode() {
    state.minimalMode = !state.minimalMode;
    const btn = document.getElementById("raMinimalToggleBtn");
    btn?.classList.toggle("active", state.minimalMode);

    if (state.minimalMode) {
      if (btn) btn.innerHTML = "🕊️ وضع السكينة التامة: مفعّل ✓";

      if (isProStudio) {
        state.prevBeforeMinimal = {
          layout: getVal("layoutStyleSelect"),
          motion: getVal("motionFxSelect"),
          eq: getVal("eqStyleSelect"),
          font: getVal("fontFamilySelect"),
          karaoke: getVal("karaokeStyleSelect"),
          tafsir: getChk("optTafsir"),
          avatar: getChk("optAvatar"),
          progress: getChk("optProgress")
        };
        setVal("layoutStyleSelect", "cinema");
        setVal("motionFxSelect", "none");
        setVal("eqStyleSelect", "wave");
        setVal("fontFamilySelect", "amiri_quran");
        setVal("karaokeStyleSelect", "progressive");
        setChk("optTafsir", false);
        setChk("optAvatar", false);
        setChk("optProgress", false);
      } else {
        state.prevBeforeMinimal = {
          layout: getVal("studioLayoutSelect"),
          motion: getVal("studioMotionFxSelect"),
          eq: getVal("studioEqStyleSelect"),
          font: getVal("studioFontFamilySelect"),
          frame: getChk("optShowFrame"),
          header: getChk("optShowHeader"),
          counter: getChk("optShowCounter"),
          particles: getChk("studioParticlesToggle"),
          roamer: getChk("optMovingStar"),
          timedBadge: getChk("optTimedBadgeToggle"),
          tafsir: getChk("studioShowTafsir"),
          avatar: getChk("optShowAvatar"),
          eqToggle: getChk("studioEqualizerToggle"),
          progress: getChk("optShowProgress")
        };
        setVal("studioLayoutSelect", "cinema");
        setVal("studioMotionFxSelect", "none");
        setVal("studioEqStyleSelect", "wave");
        setVal("studioFontFamilySelect", "amiri_quran");
        setChk("optShowFrame", false);
        setChk("optShowHeader", false);
        setChk("optShowCounter", false);
        setChk("studioParticlesToggle", false);
        setChk("optMovingStar", false);
        setChk("optTimedBadgeToggle", false);
        setChk("studioShowTafsir", false);
        setChk("optShowAvatar", false);
        setChk("studioEqualizerToggle", true);
        setChk("optShowProgress", false);
      }
      toast("🕊️ تم تفعيل وضع السكينة التامة — تصميم هادئ ومثالي للريلز!");
    } else {
      if (btn) btn.innerHTML = "🕊️ وضع السكينة التامة (Minimal)";
      const p = state.prevBeforeMinimal;
      if (p) {
        if (isProStudio) {
          setVal("layoutStyleSelect", p.layout);
          setVal("motionFxSelect", p.motion);
          setVal("eqStyleSelect", p.eq);
          setVal("fontFamilySelect", p.font);
          setVal("karaokeStyleSelect", p.karaoke);
          setChk("optTafsir", p.tafsir);
          setChk("optAvatar", p.avatar);
          setChk("optProgress", p.progress);
        } else {
          setVal("studioLayoutSelect", p.layout);
          setVal("studioMotionFxSelect", p.motion);
          setVal("studioEqStyleSelect", p.eq);
          setVal("studioFontFamilySelect", p.font);
          setChk("optShowFrame", p.frame);
          setChk("optShowHeader", p.header);
          setChk("optShowCounter", p.counter);
          setChk("studioParticlesToggle", p.particles);
          setChk("optMovingStar", p.roamer);
          setChk("optTimedBadgeToggle", p.timedBadge);
          setChk("studioShowTafsir", p.tafsir);
          setChk("optShowAvatar", p.avatar);
          setChk("studioEqualizerToggle", p.eqToggle);
          setChk("optShowProgress", p.progress);
        }
      }
      toast("تمت استعادة الإعدادات السابقة ✓");
    }
    triggerRedraw();
  }

  // ================= 2) السحب بالإصبع على المعاينة (Touch Drag) =================
  function getLogicalSize() {
    const ratioStr = isProStudio
      ? (document.querySelector("[data-ratio].active")?.dataset.ratio || "story")
      : (document.querySelector("#studioRatioRow [data-sratio].active")?.dataset.sratio || "story");
    return {
      W: ratioStr === "wide" ? 1920 : 1080,
      H: ratioStr === "story" ? 1920 : 1080
    };
  }

  function updateResetBtnVisibility() {
    const btn = document.getElementById("raResetPosBtn");
    const moved = state.avatarDX !== 0 || state.avatarDY !== 0 || state.textDY !== 0;
    if (btn) btn.style.opacity = moved ? "1" : "0.45";
  }

  function resetPositions() {
    state.avatarDX = 0;
    state.avatarDY = 0;
    state.textDY = 0;
    updateResetBtnVisibility();
    triggerRedraw();
    toast("↺ تم إرجاع النص وصورة الشيخ للمكان الافتراضي ✓");
  }

  function setupCanvasTouchDrag() {
    canvas.classList.add("ra-canvas-draggable");
    let startClientX = 0, startClientY = 0;
    let origAvDX = 0, origAvDY = 0, origTextDY = 0;
    let activePointerId = null;

    const toLogicalPoint = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const { W, H } = getLogicalSize();
      return {
        x: ((clientX - rect.left) / Math.max(1, rect.width)) * W,
        y: ((clientY - rect.top) / Math.max(1, rect.height)) * H,
        W, H
      };
    };

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const pt = toLogicalPoint(e.clientX, e.clientY);
      const av = state.lastAvatarBox;
      const avatarOn = getChk(isProStudio ? "optAvatar" : "optShowAvatar");

      if (avatarOn && av && av.r > 0) {
        const dist = Math.hypot(pt.x - av.x, pt.y - av.y);
        state.draggingTarget = dist <= av.r * 1.45 ? "avatar" : "text";
      } else {
        state.draggingTarget = "text";
      }

      activePointerId = e.pointerId;
      startClientX = e.clientX;
      startClientY = e.clientY;
      origAvDX = state.avatarDX;
      origAvDY = state.avatarDY;
      origTextDY = state.textDY;

      canvas.setPointerCapture?.(e.pointerId);
      const hint = document.getElementById("raDragHintTxt");
      if (hint) {
        hint.textContent = state.draggingTarget === "avatar"
          ? "👤 جاري تحريك صورة الشيخ بحرية..."
          : "📖 جاري تحريك موضع النص للأعلى/الأسفل...";
      }
      triggerRedraw();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!state.draggingTarget || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const { W, H } = getLogicalSize();
      const dx = ((e.clientX - startClientX) / Math.max(1, rect.width)) * W;
      const dy = ((e.clientY - startClientY) / Math.max(1, rect.height)) * H;

      if (state.draggingTarget === "avatar") {
        state.avatarDX = Math.max(-W * 0.44, Math.min(W * 0.44, Math.round(origAvDX + dx)));
        state.avatarDY = Math.max(-H * 0.44, Math.min(H * 0.44, Math.round(origAvDY + dy)));
      } else {
        state.textDY = Math.max(-H * 0.36, Math.min(H * 0.36, Math.round(origTextDY + dy)));
      }
      updateResetBtnVisibility();
      triggerRedraw();
    });

    const endDrag = () => {
      if (!state.draggingTarget) return;
      if (activePointerId !== null) {
        try { canvas.releasePointerCapture?.(activePointerId); } catch {}
      }
      state.draggingTarget = null;
      activePointerId = null;
      const hint = document.getElementById("raDragHintTxt");
      if (hint) hint.textContent = "👆 اسحب النص أو صورة الشيخ على المعاينة لتعديل مكانهما";
      triggerRedraw();
    };

    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
  }

  // ================= 3) شاشة الخاتمة التلقائية (Outro / CTA) =================
  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawOutroOverlay(ctx, W, H, progress, accent = "#e0be74", customBrand = "") {
    if (!state.outroEnabled) return;
    const p = Math.max(0, Math.min(1, progress));
    const fadeIn = Math.min(1, p / 0.28);
    const fadeOut = p > 0.86 ? Math.max(0.15, (1 - p) / 0.14) : 1;
    const alpha = Math.min(fadeIn, fadeOut);
    const slideY = (1 - fadeIn) * 28;
    const isStory = H > W;

    ctx.save();
    ctx.fillStyle = `rgba(4, 12, 9, ${(0.86 * fadeIn).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, Math.min(W, H) * 0.45);
    glow.addColorStop(0, accent);
    glow.addColorStop(1, "transparent");
    ctx.globalAlpha = 0.16 * alpha;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = 0.72 * alpha;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    const lineW = Math.min(220, W * 0.26);
    ctx.beginPath();
    ctx.moveTo(W / 2 - lineW / 2, H / 2 - (isStory ? 130 : 95) + slideY);
    ctx.lineTo(W / 2 + lineW / 2, H / 2 - (isStory ? 130 : 95) + slideY);
    ctx.stroke();

    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    ctx.fillStyle = "#fcf8ee";
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;

    const mainFont = isStory ? 54 : 44;
    ctx.font = `bold ${mainFont}px 'Amiri', 'IBM Plex Sans Arabic', serif`;
    const mainText = (state.outroText || OUTRO_PRESETS[0]).trim();
    const lines = wrapLines(ctx, mainText, W - 180);
    const lh = Math.round(mainFont * 1.6);
    let y = H / 2 - ((lines.length - 1) * lh) / 2 - 12 + slideY;
    lines.forEach((ln) => {
      ctx.fillText(ln, W / 2, y);
      y += lh;
    });

    ctx.shadowBlur = 0;
    const subTxt = (state.outroSub || "").trim();
    if (subTxt) {
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.9 * alpha;
      ctx.font = `600 ${isStory ? 26 : 22}px 'IBM Plex Sans Arabic', sans-serif`;
      ctx.fillText(subTxt, W / 2, y + 26);
    }

    const brand = (customBrand || "").trim() || "منصة تلاوات • القرآن الكريم";
    ctx.fillStyle = "rgba(247, 243, 232, 0.7)";
    ctx.globalAlpha = 0.75 * alpha;
    ctx.font = `500 ${isStory ? 22 : 18}px 'IBM Plex Sans Arabic', sans-serif`;
    ctx.fillText(brand, W / 2, H - (isStory ? 110 : 75));
    ctx.restore();
  }

  function triggerOutroPreview() {
    state.outroEnabled = true;
    const chk = document.getElementById("raOutroToggle");
    if (chk) chk.checked = true;
    savePrefs();

    const startMs = performance.now();
    state.outroPreviewUntil = startMs + 2200;
    const step = (now) => {
      triggerRedraw();
      if (now < state.outroPreviewUntil) requestAnimationFrame(step);
      else {
        state.outroPreviewUntil = 0;
        triggerRedraw();
      }
    };
    requestAnimationFrame(step);
    toast("👁️ معاينة شاشة الخاتمة (تظهر في آخر ثانيتين من الفيديو)");
  }

  // ================= 4) حقن الواجهة في الصفحة تلقائياً =================
  function mountUI() {
    injectStyles();

    const stage = canvas.closest(".studio-preview-stage, .preview-stage");
    if (stage && !document.getElementById("raTopBarWrap")) {
      const wrap = document.createElement("div");
      wrap.id = "raTopBarWrap";
      wrap.style.cssText = "display:flex; flex-direction:column; gap:6px;";
      wrap.innerHTML = `
        <div class="ra-top-bar">
          <button type="button" class="ra-minimal-btn" id="raMinimalToggleBtn">🕊️ وضع السكينة التامة (Minimal)</button>
          <button type="button" class="ra-mini-btn" id="raPreviewOutroTopBtn" title="معاينة شاشة الخاتمة">🏁 معاينة الخاتمة</button>
        </div>
        <div class="ra-drag-strip">
          <span id="raDragHintTxt">👆 اسحب النص أو صورة الشيخ على المعاينة لتعديل مكانهما</span>
          <button type="button" class="ra-mini-btn" id="raResetPosBtn" style="padding:4px 8px; font-size:10.5px; opacity:0.45;">↺ توسيط</button>
        </div>
      `;
      stage.after(wrap);

      document.getElementById("raMinimalToggleBtn")?.addEventListener("click", toggleMinimalAestheticMode);
      document.getElementById("raResetPosBtn")?.addEventListener("click", resetPositions);
      document.getElementById("raPreviewOutroTopBtn")?.addEventListener("click", triggerOutroPreview);
    }

    if (!document.getElementById("raOutroSection")) {
      const chipsHtml = OUTRO_PRESETS.map((txt) => {
        const act = txt === state.outroText ? " active" : "";
        return `<button type="button" class="ra-chip${act}" data-outro-txt="${escAttr(txt)}">${txt}</button>`;
      }).join("");

      const box = document.createElement("div");
      box.id = "raOutroSection";
      box.className = "ra-outro-box";
      box.innerHTML = `
        <label class="ra-outro-row">
          <span>🏁 شاشة خاتمة تلقائية (آخر ثانيتين من الفيديو)</span>
          <input type="checkbox" id="raOutroToggle" ${state.outroEnabled ? "checked" : ""} />
        </label>
        <div class="ra-outro-presets" id="raOutroPresetsRow">${chipsHtml}</div>
        <input type="text" id="raOutroTextInput" class="ra-inp" maxlength="70" value="${escAttr(state.outroText)}" placeholder="اكتب عبارة الخاتمة..." />
        <div style="display:flex; gap:6px; align-items:center;">
          <input type="text" id="raOutroSubInput" class="ra-inp" maxlength="55" value="${escAttr(state.outroSub)}" placeholder="سطر فرعي اختياري..." style="flex:1;" />
          <button type="button" class="ra-mini-btn" id="raPreviewOutroBtn">👁️ معاينة</button>
        </div>
      `;

      if (isProStudio) {
        const styleBody = document.querySelector("#sec-style .acc-body");
        if (styleBody) styleBody.appendChild(box);
      } else {
        const grid = document.querySelector(".studio-controls-grid");
        if (grid) {
          if (document.getElementById("studioNavTabsBar")) {
            box.dataset.stpanel = "extras";
            const activeTab = document.querySelector("#studioNavTabsBar .studio-nav-tab.active")?.dataset.stpanel;
            if (activeTab && activeTab !== "extras") box.classList.add("studio-tab-hidden");
          }
          grid.appendChild(box);
        }
      }

      document.getElementById("raOutroToggle")?.addEventListener("change", (e) => {
        state.outroEnabled = Boolean(e.target.checked);
        savePrefs();
        toast(state.outroEnabled ? "🏁 تم تفعيل شاشة الخاتمة (آخر ثانيتين)" : "تم إيقاف شاشة الخاتمة");
      });
      document.getElementById("raOutroTextInput")?.addEventListener("input", (e) => {
        state.outroText = e.target.value;
        savePrefs();
        document.querySelectorAll("#raOutroPresetsRow [data-outro-txt]").forEach((c) => {
          c.classList.toggle("active", c.dataset.outroTxt === state.outroText);
        });
      });
      document.getElementById("raOutroSubInput")?.addEventListener("input", (e) => {
        state.outroSub = e.target.value;
        savePrefs();
      });
      document.querySelectorAll("#raOutroPresetsRow [data-outro-txt]").forEach((chip) => {
        chip.addEventListener("click", () => {
          state.outroText = chip.dataset.outroTxt;
          const inp = document.getElementById("raOutroTextInput");
          if (inp) inp.value = state.outroText;
          document.querySelectorAll("#raOutroPresetsRow [data-outro-txt]").forEach((c) => c.classList.toggle("active", c === chip));
          savePrefs();
          triggerOutroPreview();
        });
      });
      document.getElementById("raPreviewOutroBtn")?.addEventListener("click", triggerOutroPreview);
    }

    setupCanvasTouchDrag();
  }

  // ================= 5) واجهة الربط العامة =================
  window.ReelsAddons = {
    state,
    applyAvatarPos(avX, avY, avR, W, H) {
      const nx = avX + state.avatarDX;
      const ny = avY + state.avatarDY;
      state.lastAvatarBox = { x: nx, y: ny, r: avR, W, H };
      return { x: nx, y: ny };
    },
    clearAvatarBox() {
      state.lastAvatarBox = null;
    },
    getTextOffsetY() {
      return state.textDY;
    },
    getOutroDuration() {
      return state.outroEnabled ? state.outroDuration : 0;
    },
    drawOutroOverlay,
    drawPreviewOverlay(ctx, W, H, accent = "#e0be74", customBrand = "") {
      if (state.draggingTarget) {
        ctx.save();
        ctx.strokeStyle = accent;
        ctx.setLineDash([10, 8]);
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(W / 2, 40);
        ctx.lineTo(W / 2, H - 40);
        ctx.stroke();
        if (state.draggingTarget === "avatar" && state.lastAvatarBox) {
          const { x, y, r } = state.lastAvatarBox;
          ctx.beginPath();
          ctx.arc(x, y, r + 14, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (state.outroPreviewUntil > 0) {
        const rem = state.outroPreviewUntil - performance.now();
        if (rem > 0) {
          const prog = Math.max(0, Math.min(1, 1 - rem / 2200));
          drawOutroOverlay(ctx, W, H, prog, accent, customBrand);
        }
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }
})();