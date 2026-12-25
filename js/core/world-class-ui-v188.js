// js/core/world-class-ui-v188.js — التطوير العالمي للواجهة v188:
// 1) بطاقة الصلوات السماوية الحية (تدرج حسب الوقت + قوس الشمس + حالة الصلوات الماضية/القادمة)
// 2) إخفاء مضمون للأزرار العائمة (تواصل واقترح + اسأل فقيهاً) خارج الرئيسية أو عند فتح المشغّل الكامل والريلز
// 3) منقّي العناوين الذكي لإزالة علامات الاستفهام المشوّهة (??????) والأرقام المكررة والنصوص الإنجليزية الزائدة
// 4) شبكة Bento متناسقة لمختارات الخشوع + ختماتك الجارية مع حلقة تقدّم دائرية
(function () {
  "use strict";
  if (window.__TILAWAT_WORLD_CLASS_V188__) return;
  window.__TILAWAT_WORLD_CLASS_V188__ = true;

  // ================= 1. منقّي عناوين التلاوات الذكي (Smart Title Sanitizer) =================
  function sanitizeRecitationTitle(raw) {
    let s = String(raw || "").trim();
    if (!s || s === "—" || s === "-") return s;
    const hasArabic = /[\u0600-\u06FF]/.test(s);
    if (!hasArabic) return s;

    // إزالة علامات الاستفهام المشوّهة المتكررة ورموز الترميز التالفة
    s = s.replace(/[\uFFFD]+/g, " ").replace(/[?؟]{2,}/g, " ");
    // إزالة أرقام الترتيب المكررة في البداية مثل "046s 46 " أو "046 46 " أو "001 - "
    s = s.replace(/^\s*0*\d{1,3}[a-zA-Z]?\s+0*\d{1,3}[a-zA-Z]?\s+/, "");
    s = s.replace(/^\s*0*\d{1,3}[a-zA-Z]?\s*[-_.|\s]+(?=[\u0600-\u06FF])/, "");
    // إزالة النصوص الإنجليزية الطويلة الملحقة بعنوان عربي (مثل | mustafa ismaeil أو Surah Al ahqaf)
    s = s.replace(/\s*\|\s*[A-Za-z0-9\s._'-]{3,}$/g, "");
    s = s.replace(/\b(?:Surah|Surat|Sura|Recitation|Tilawat|Quran|MP3|HD|HQ)\b[\sA-Za-z0-9'._-]*/gi, " ");
    s = s.replace(/\s+[A-Za-z][A-Za-z\s'._-]{4,}(?=\s|$)/g, " ");
    // تنظيف الفواصل المعلّقة والأقواس الفارغة
    s = s.replace(/\(\s*\)|\[\s*\]/g, " ");
    s = s.replace(/\s*[|_]+\s*/g, " • ");
    s = s.replace(/(?:^[\s•\-–]+|[\s•\-–]+$)/g, "");
    s = s.replace(/\s{2,}/g, " ").trim();
    return s || String(raw || "").trim();
  }

  window.tilawatSanitizeTitle = sanitizeRecitationTitle;

  function cleanElementText(el) {
    if (!el) return;
    const cur = el.textContent || "";
    const cleaned = sanitizeRecitationTitle(cur);
    if (cleaned && cleaned !== cur) {
      el.textContent = cleaned;
    }
  }

  function sanitizeAllVisibleTitles() {
    [
      "#fullPlayerTitle",
      "#playerTitle",
      "#miniTitle",
      "#amwTitle",
      "#driveTrackTitle",
      "#optionsTrackTitle"
    ].forEach((sel) => cleanElementText(document.querySelector(sel)));

    document.querySelectorAll("#twsDailyKhashiaGrid .tws-kh-title, .khashia-card-title").forEach(cleanElementText);
  }

  // ================= 2. حارس إخفاء الأزرار العائمة خارج الرئيسية وفوق النوافذ الكاملة =================
  const FULLSCREEN_OVERLAY_IDS = [
    "fullPlayerModal",
    "reelsViewerModal",
    "driveModeModal",
    "ui85LauncherBackdrop",
    "ui85SearchBackdrop",
    "settingsModal",
    "readerModal"
  ];

  function syncFloatingFabsGuard() {
    const homeTab = document.getElementById("tab-home");
    const onHome = Boolean(homeTab && homeTab.classList.contains("active"));
    const anyOverlayOpen = FULLSCREEN_OVERLAY_IDS.some((id) => {
      const el = document.getElementById(id);
      return Boolean(el && !el.classList.contains("hidden"));
    });

    document.body.classList.toggle("wc88-fullscreen-open", anyOverlayOpen);
    const shouldHide = !onHome || anyOverlayOpen;

    ["fbFabBtn", "fproFabBtn"].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.toggle("wc88-fab-hidden", shouldHide);
      if (id === "fbFabBtn") btn.classList.toggle("fb-home-hidden", shouldHide);
      if (id === "fproFabBtn") btn.classList.toggle("fpro-home-hidden", shouldHide);
    });
  }

  function bindFloatingFabsGuard() {
    syncFloatingFabsGuard();
    ["tab-home"].concat(FULLSCREEN_OVERLAY_IDS).forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.__wc88Observed) {
        el.__wc88Observed = true;
        new MutationObserver(() => {
          syncFloatingFabsGuard();
          window.dispatchEvent(new Event("wc88-overlay-changed"));
        }).observe(el, { attributes: true, attributeFilter: ["class", "style"] });
      }
    });
    document.addEventListener("click", () => setTimeout(syncFloatingFabsGuard, 40));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setTimeout(syncFloatingFabsGuard, 40); });
  }

  // ================= 3. ترقية بطاقة مواقيت الصلاة السماوية الحية =================
  const ORDER_KEYS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

  function getSkyFromNextKey(nextKey) {
    // إذا كانت الصلاة القادمة الظهر فنحن في ضحى/نهار، وإن كانت العصر فنحن في وقت الظهر، وهكذا
    const map = {
      Fajr: "isha",
      Sunrise: "fajr",
      Dhuhr: "dhuhr",
      Asr: "asr",
      Maghrib: "maghrib",
      Isha: "isha"
    };
    return map[nextKey] || "dhuhr";
  }

  function enhancePrayerCard() {
    const card = document.getElementById("tilawatHomePrayerCard");
    if (!card) return;

    // 1) طبقة النقشة الهندسية الخفيفة
    if (!card.querySelector(".wc88-prayer-lattice")) {
      const lat = document.createElement("div");
      lat.className = "wc88-prayer-lattice";
      lat.setAttribute("aria-hidden", "true");
      card.insertBefore(lat, card.firstChild);
    }

    // 2) إضافة قوس الشمس السماوي + تغليف العدّاد في حاوية مصقولة داخل .tp-hero-row
    const heroRow = card.querySelector(".tp-hero-row");
    const cdBox = card.querySelector(".tp-countdown-box");
    if (heroRow && cdBox && !document.getElementById("wc88SolarArcWrap")) {
      const arcWrap = document.createElement("div");
      arcWrap.id = "wc88SolarArcWrap";
      arcWrap.className = "wc88-solar-arc-wrap";
      arcWrap.innerHTML =
        '<svg class="wc88-solar-svg" viewBox="0 0 220 68" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="wc88ArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
              '<stop offset="0%" stop-color="#34d399" stop-opacity="0.75"/>' +
              '<stop offset="100%" stop-color="#f3d58d" stop-opacity="0.95"/>' +
            '</linearGradient>' +
            '<filter id="wc88OrbGlow" x="-50%" y="-50%" width="200%" height="200%">' +
              '<feGaussianBlur stdDeviation="3.2" result="b"/>' +
              '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
            '</filter>' +
          '</defs>' +
          '<path d="M 16 56 Q 110 -4 204 56" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2" stroke-dasharray="3 4"/>' +
          '<path id="wc88SolarArcActive" d="M 16 56 Q 110 -4 204 56" fill="none" stroke="url(#wc88ArcGrad)" stroke-width="2.6" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="50"/>' +
          '<circle cx="16" cy="56" r="2.6" fill="rgba(255,255,255,0.35)"/>' +
          '<circle cx="204" cy="56" r="2.6" fill="rgba(243,213,141,0.75)"/>' +
          '<circle id="wc88SolarOrb" cx="110" cy="26" r="5.5" fill="#fce7a8" filter="url(#wc88OrbGlow)"/>' +
        '</svg>' +
        '<span class="wc88-solar-caption" id="wc88SolarCaption">مسار الوقت نحو الصلاة القادمة</span>';
      heroRow.insertBefore(arcWrap, cdBox);

      if (!cdBox.querySelector(".wc88-radial-clock")) {
        const inner = document.createElement("div");
        inner.className = "wc88-radial-clock";
        while (cdBox.firstChild) inner.appendChild(cdBox.firstChild);
        cdBox.appendChild(inner);
      }
    }

    // 3) إضافة زري «القبلة» و«أقرب مسجد» مباشرة في الشريط السفلي لبطاقة الصلاة لوصول فوري مريح (v189)
    const footerBar = card.querySelector(".tp-footer-bar");
    if (footerBar && !document.getElementById("wc88QuickQiblaBtn")) {
      const openIslamicSub = (sub) => {
        if (window.__TILAWAT_UI_BRIDGE__?.switchTab) {
          window.__TILAWAT_UI_BRIDGE__.switchTab(sub);
        } else {
          document.querySelector('[data-qh-islamic="' + sub + '"]')?.click();
        }
      };
      const qiblaBtn = document.createElement("button");
      qiblaBtn.type = "button";
      qiblaBtn.id = "wc88QuickQiblaBtn";
      qiblaBtn.className = "tp-action-chip";
      qiblaBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg><span>القبلة</span>';
      qiblaBtn.addEventListener("click", () => openIslamicSub("qibla"));

      const mosqueBtn = document.createElement("button");
      mosqueBtn.type = "button";
      mosqueBtn.id = "wc88QuickMosqueBtn";
      mosqueBtn.className = "tp-action-chip";
      mosqueBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3c2 2.2 4 3.8 4 6.2V12H8V9.2C8 6.8 10 5.2 12 3z"/><path d="M4 21v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7"/><path d="M9 21v-4a3 3 0 0 1 6 0v4"/></svg><span>أقرب مسجد</span>';
      mosqueBtn.addEventListener("click", () => openIslamicSub("mosque"));

      const remBtn = document.getElementById("tpOpenRemindersQuickBtn");
      if (remBtn && remBtn.parentNode === footerBar) {
        footerBar.insertBefore(qiblaBtn, remBtn);
        footerBar.insertBefore(mosqueBtn, remBtn);
      } else {
        footerBar.appendChild(qiblaBtn);
        footerBar.appendChild(mosqueBtn);
      }
    }

    syncPrayerVisualState();
  }

  function syncPrayerVisualState() {
    const card = document.getElementById("tilawatHomePrayerCard");
    if (!card) return;
    const grid = document.getElementById("tpTimesGrid");
    if (!grid) return;

    const tiles = Array.from(grid.querySelectorAll(".tp-tile[data-toggle-prayer]"));
    const nextTile = tiles.find((t) => t.classList.contains("is-next"));
    const nextKey = nextTile ? nextTile.dataset.togglePrayer : "Dhuhr";
    const nextIdx = ORDER_KEYS.indexOf(nextKey);

    // 1) تحديث السماء الحية تلقائياً حسب وقت الصلاة
    card.setAttribute("data-prayer-sky", getSkyFromNextKey(nextKey));

    // 2) وسم الصلوات التي مضت اليوم بحالة بصرية هادئة (wc88-passed)
    tiles.forEach((tile) => {
      const idx = ORDER_KEYS.indexOf(tile.dataset.togglePrayer);
      const passed = nextIdx > 0 && idx >= 0 && idx < nextIdx;
      tile.classList.toggle("wc88-passed", passed);
    });

    // 3) تحديث موضع جرم الشمس/القمر على القوس السماوي بناءً على شريط التقدم الحقيقي
    const fill = document.getElementById("tpPrayerProgressFill");
    const pctRaw = fill ? parseFloat(fill.style.width) : 45;
    const pct = Math.max(6, Math.min(96, isFinite(pctRaw) ? pctRaw : 45));
    const t = pct / 100;

    // نقطة على منحنى بيزييه التربيعي P0(16,56), P1(110,-4), P2(204,56)
    const bx = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 110 + t * t * 204;
    const by = (1 - t) * (1 - t) * 56 + 2 * (1 - t) * t * (-4) + t * t * 56;

    const activeArc = document.getElementById("wc88SolarArcActive");
    const orb = document.getElementById("wc88SolarOrb");
    const cap = document.getElementById("wc88SolarCaption");
    if (activeArc) activeArc.setAttribute("stroke-dashoffset", String((100 - pct).toFixed(1)));
    if (orb) {
      orb.setAttribute("cx", bx.toFixed(1));
      orb.setAttribute("cy", by.toFixed(1));
    }
    if (cap) {
      const labelMap = { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
      const prevKey = nextIdx > 0 ? ORDER_KEYS[nextIdx - 1] : "Isha";
      cap.textContent = "من " + (labelMap[prevKey] || "") + " إلى " + (labelMap[nextKey] || "") + " • " + Math.round(pct) + "%";
    }
  }

  // ================= 4. تنظيم شبكة Bento (مختارات الخشوع + ختماتك الجارية + حلقة تقدّم دائرية) =================
  function enhanceKhatmahRings() {
    const strip = document.getElementById("kpHomeStrip");
    if (!strip) return;
    strip.querySelectorAll(".kp-home-pill").forEach((pill) => {
      const pctEl = pill.querySelector(".kp-badge, .kp-home-pct");
      if (!pctEl || pill.querySelector(".wc88-kp-ring")) return;
      const num = Math.max(0, Math.min(100, parseInt(pctEl.textContent || "0", 10) || 0));
      const r = 17;
      const circ = 2 * Math.PI * r;
      const offset = circ * (1 - num / 100);
      const ring = document.createElement("div");
      ring.className = "wc88-kp-ring";
      ring.innerHTML =
        '<svg viewBox="0 0 44 44" aria-hidden="true">' +
          '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="rgba(212,175,100,0.18)" stroke-width="3.5"/>' +
          '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="var(--gold, #d4af64)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>' +
        '</svg>' +
        '<span class="wc88-kp-ring-txt">' + num + '%</span>';
      pctEl.replaceWith(ring);
    });
  }

  function arrangeHomeBentoGrid() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome) return;
    const khashia = document.getElementById("twsDailyKhashiaWrap");
    const khatmah = document.getElementById("kpHomeStrip");
    const prayerCard = document.getElementById("tilawatHomePrayerCard");
    if (!khashia && !khatmah) return;

    let row = document.getElementById("wc88HomeBentoRow");
    if (!row) {
      row = document.createElement("div");
      row.id = "wc88HomeBentoRow";
      row.className = "wc88-bento-row";
      if (prayerCard && prayerCard.parentNode === tabHome) {
        prayerCard.insertAdjacentElement("afterend", row);
      } else {
        tabHome.insertBefore(row, tabHome.firstChild);
      }
    }

    if (khashia && khashia.parentNode !== row) row.appendChild(khashia);
    if (khatmah && khatmah.parentNode !== row) row.appendChild(khatmah);

    const visibleCount = Array.from(row.children).filter((c) => !c.classList.contains("hidden")).length;
    row.classList.toggle("wc88-single-child", visibleCount <= 1);
    row.style.display = visibleCount === 0 ? "none" : "";

    enhanceKhatmahRings();
  }

  function observeDynamicNodes() {
    // مراقبة عناوين المشغّل ومختارات الخشوع لتنظيفها لحظياً
    ["fullPlayerTitle", "playerTitle", "miniTitle", "amwTitle", "driveTrackTitle", "twsDailyKhashiaGrid"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.__wc88SanObs) {
        el.__wc88SanObs = true;
        new MutationObserver(() => sanitizeAllVisibleTitles()).observe(el, { childList: true, subtree: true, characterData: true });
      }
    });

    // مراقبة بطاقة الصلاة والعدّاد لتحديث القوس والسماء كل ثانية بدون عبء
    const clk = document.getElementById("tpCountdownClock");
    if (clk && !clk.__wc88ClkObs) {
      clk.__wc88ClkObs = true;
      new MutationObserver(() => syncPrayerVisualState()).observe(clk, { childList: true, characterData: true, subtree: true });
    }

    const kp = document.getElementById("kpHomeStrip");
    if (kp && !kp.__wc88KpObs) {
      kp.__wc88KpObs = true;
      new MutationObserver(() => {
        enhanceKhatmahRings();
        arrangeHomeBentoGrid();
      }).observe(kp, { childList: true, subtree: true });
    }
  }

  function runFullPass() {
    enhancePrayerCard();
    arrangeHomeBentoGrid();
    sanitizeAllVisibleTitles();
    bindFloatingFabsGuard();
    observeDynamicNodes();
  }

  function boot() {
    runFullPass();
    setTimeout(runFullPass, 350);
    setTimeout(runFullPass, 1100);
    setTimeout(runFullPass, 2400);
    window.addEventListener("tilawat-khashia-ready", () => setTimeout(runFullPass, 60));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
