// js/core/editorial-craft-v186.js — طبقة الصقل التحريري واستبدال الإيموجي بأيقونات SVG معمارية موحّدة + تنظيم بوابة الرئيسية
(function () {
  "use strict";
  if (window.__TILAWAT_EDITORIAL_CRAFT_V186__) return;
  window.__TILAWAT_EDITORIAL_CRAFT_V186__ = true;

  function svg(paths) {
    return '<svg class="ec-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  const ICONS = {
    mushaf: svg('<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>'),
    quran: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h6M9 11h4"/>'),
    mic: svg('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>'),
    compass: svg('<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>'),
    mosque: svg('<path d="M12 3c2 2.2 4 3.8 4 6.2V12H8V9.2C8 6.8 10 5.2 12 3z"/><path d="M4 21v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7"/><path d="M9 21v-4a3 3 0 0 1 6 0v4"/><line x1="2" y1="21" x2="22" y2="21"/>'),
    kaaba: svg('<path d="M12 2 3 6.5v11L12 22l9-4.5v-11L12 2z"/><path d="M3 10.5 12 15l9-4.5"/><path d="M12 15v7"/>'),
    dhikr: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.3" fill="currentColor"/><circle cx="18.9" cy="8" r="1.3" fill="currentColor"/><circle cx="18.9" cy="16" r="1.3" fill="currentColor"/><circle cx="12" cy="20" r="1.3" fill="currentColor"/><circle cx="5.1" cy="16" r="1.3" fill="currentColor"/><circle cx="5.1" cy="8" r="1.3" fill="currentColor"/>'),
    library: svg('<path d="M4 19.5V5a2 2 0 0 1 2-2h3v16.5"/><path d="M9 3h5v16.5"/><path d="M14 5l5-1 1 15.5-5 1"/><line x1="2" y1="20" x2="22" y2="20"/>'),
    scales: svg('<line x1="12" y1="3" x2="12" y2="21"/><line x1="5" y1="7" x2="19" y2="7"/><path d="M5 7 3 13h4L5 7z"/><path d="M19 7l-2 6h4l-2-6z"/><line x1="8" y1="21" x2="16" y2="21"/>'),
    reel: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><polygon points="10 9 15 12 10 15 10 9"/>'),
    music: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    radio: svg('<circle cx="12" cy="12" r="2"/><path d="M8.5 15.5a5 5 0 0 1 0-7"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M5.6 18.4a9 9 0 0 1 0-12.8"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/>'),
    shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2.5"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
    moon: svg('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    grad: svg('<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
    scroll: svg('<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/>'),
    spark: svg('<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z"/>'),
    download: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),
    card: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-6 6"/>'),
    heart: svg('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'),
    coins: svg('<circle cx="9" cy="11" r="6"/><path d="M15.4 7.2a6 6 0 1 1-2.2 10.6"/>'),
    quiz: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.8.8c0 1.7-2.3 2.1-2.3 3.7"/><circle cx="12" cy="17.2" r="0.7" fill="currentColor"/>'),
    bookmark: svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'),
    brain: svg('<path d="M9.5 4a3.5 3.5 0 0 0-3.5 3.5V9a3 3 0 0 0 0 6v1.5A3.5 3.5 0 0 0 9.5 20H12V4H9.5z"/><path d="M14.5 4H12v16h2.5a3.5 3.5 0 0 0 3.5-3.5V15a3 3 0 0 0 0-6V7.5A3.5 3.5 0 0 0 14.5 4z"/>')
  };

  function pickIconForText(text) {
    const t = String(text || "");
    if (t.includes("مصحف") || t.includes("المصحف")) return ICONS.mushaf;
    if (t.includes("قرآن") || t.includes("القرآن") || t.includes("السور") || t.includes("ختم")) return ICONS.quran;
    if (t.includes("قارئ") || t.includes("قراء") || t.includes("القراء") || t.includes("بودكاست")) return ICONS.mic;
    if (t.includes("قبل") || t.includes("القبلة")) return ICONS.compass;
    if (t.includes("مسجد") || t.includes("صلاة") || t.includes("الصلاة") || t.includes("جمعة")) return ICONS.mosque;
    if (t.includes("حرم") || t.includes("حج") || t.includes("عمرة") || t.includes("كعبة")) return ICONS.kaaba;
    if (t.includes("أذكار") || t.includes("اذكار") || t.includes("مسبح") || t.includes("أسماء الله") || t.includes("اسماء")) return ICONS.dhikr;
    if (t.includes("مكتبة") || t.includes("حديث")) return ICONS.library;
    if (t.includes("فقيه") || t.includes("فتو")) return ICONS.scales;
    if (t.includes("ريلز") || t.includes("قناة") || t.includes("بث")) return ICONS.reel;
    if (t.includes("أناشيد") || t.includes("اناشيد") || t.includes("ابتهال")) return ICONS.music;
    if (t.includes("إذاع") || t.includes("اذاع")) return ICONS.radio;
    if (t.includes("رقية") || t.includes("الرقية")) return ICONS.shield;
    if (t.includes("جدول") || t.includes("تقويم") || t.includes("مواسم")) return ICONS.calendar;
    if (t.includes("رمضان") || t.includes("ليل") || t.includes("نوم")) return ICONS.moon;
    if (t.includes("صباح") || t.includes("ظهر") || t.includes("مساء")) return ICONS.sun;
    if (t.includes("تجويد")) return ICONS.grad;
    if (t.includes("أنبياء") || t.includes("انبياء") || t.includes("رسول") || t.includes("سيرة")) return ICONS.scroll;
    if (t.includes("تحميل") || t.includes("قص")) return ICONS.download;
    if (t.includes("بطاق")) return ICONS.card;
    if (t.includes("راحل") || t.includes("صدقة")) return ICONS.heart;
    if (t.includes("زكاة")) return ICONS.coins;
    if (t.includes("أسئلة") || t.includes("اسئلة") || t.includes("مسابق")) return ICONS.quiz;
    if (t.includes("متشابه")) return ICONS.brain;
    if (t.includes("مكتبتي") || t.includes("مفضل")) return ICONS.bookmark;
    return ICONS.spark;
  }

  function stripLeadingEmoji(str) {
    return String(str || "")
      .replace(/^[\s\uFE0F\u200D]*(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+)/gu, "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?/gu, "")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function refineQuickHub() {
    const hub = document.getElementById("homeQuickHub");
    if (!hub) return;

    const tiles = Array.from(hub.querySelectorAll(".qh-tile"));
    tiles.forEach((tile) => {
      if (tile.dataset.ecCrafted === "1") return;
      tile.dataset.ecCrafted = "1";
      const label = (tile.querySelector("strong")?.textContent || "") + " " + (tile.querySelector("small")?.textContent || "");
      const ico = tile.querySelector(".qh-ico");
      if (ico) ico.innerHTML = pickIconForText(label);

      const strong = tile.querySelector("strong");
      const small = tile.querySelector("small");
      if (strong && !tile.querySelector(".ec-qh-copy")) {
        const wrap = document.createElement("span");
        wrap.className = "ec-qh-copy";
        strong.textContent = stripLeadingEmoji(strong.textContent) || strong.textContent;
        wrap.appendChild(strong);
        if (small) {
          small.textContent = stripLeadingEmoji(small.textContent) || small.textContent;
          wrap.appendChild(small);
        }
        tile.appendChild(wrap);
      }
    });

    // تقليص زحمة الـ 24 بطاقة إلى 8 بطاقات متناسقة قابلة للتوسيع بضغطة زر
    const expanded = localStorage.getItem("ec_hub_expanded") === "1";
    const applyCollapse = (isExp) => {
      const searchVal = (document.querySelector(".tsh-hub-search")?.value || "").trim();
      const activeCat = document.querySelector(".tsh-fpill.active")?.dataset?.tshFilter || "all";
      const forceAll = isExp || Boolean(searchVal) || activeCat !== "all";
      const allTiles = Array.from(hub.querySelectorAll(".qh-tile"));
      let visibleIdx = 0;
      allTiles.forEach((t) => {
        if (t.classList.contains("tsh-hidden")) {
          t.classList.remove("ec-collapsed-extra");
          return;
        }
        visibleIdx++;
        t.classList.toggle("ec-collapsed-extra", !forceAll && visibleIdx > 8);
      });
      const btn = document.getElementById("ecHubToggleBtn");
      if (btn) {
        btn.style.display = (Boolean(searchVal) || activeCat !== "all" || allTiles.length <= 8) ? "none" : "inline-flex";
        btn.textContent = isExp ? "عرض المختصر فقط ▴" : ("عرض جميع الأقسام (" + allTiles.length + ") ▾");
      }
    };

    if (!document.getElementById("ecHubToggleRow") && tiles.length > 8) {
      const row = document.createElement("div");
      row.id = "ecHubToggleRow";
      row.className = "ec-hub-toggle-row";
      row.innerHTML = '<button type="button" class="ec-hub-toggle-btn" id="ecHubToggleBtn"></button>';
      hub.insertAdjacentElement("afterend", row);
      row.querySelector("#ecHubToggleBtn").addEventListener("click", () => {
        const next = localStorage.getItem("ec_hub_expanded") !== "1";
        localStorage.setItem("ec_hub_expanded", next ? "1" : "0");
        applyCollapse(next);
      });
      document.querySelector(".tsh-hub-search")?.addEventListener("input", () => applyCollapse(localStorage.getItem("ec_hub_expanded") === "1"));
      document.querySelectorAll(".tsh-fpill").forEach((p) => {
        p.addEventListener("click", () => setTimeout(() => applyCollapse(localStorage.getItem("ec_hub_expanded") === "1"), 20));
      });
    }
    applyCollapse(expanded);
  }

  function refineEditorialChrome() {
    // 1) تنقية أزرار الشريط العلوي من الإيموجي العشوائية
    document.querySelectorAll("#mainNav .nav-btn").forEach((btn) => {
      if (btn.id === "ui85OpenLauncherNavBtn" || btn.dataset.ecCleanNav === "1") return;
      btn.dataset.ecCleanNav = "1";
      const clean = stripLeadingEmoji(btn.textContent);
      if (clean) btn.textContent = clean;
    });

    // 2) ترقية أيقونة بطاقة آية وهداية اليوم
    const dasBadge = document.querySelector("#homeDailyAyahCard .das-badge");
    if (dasBadge && dasBadge.dataset.ecCrafted !== "1") {
      dasBadge.dataset.ecCrafted = "1";
      dasBadge.innerHTML = ICONS.spark + '<span>آية وهداية اليوم</span>';
    }

    // 3) ترقية أيقونة بطاقة يومي الإيماني الذكية
    const dailyIco = document.querySelector("#ui85DailyFaithCard .ui85-daily-ico");
    const dailyTitle = document.querySelector("#ui85DailyFaithCard h3")?.textContent || "";
    if (dailyIco && dailyIco.dataset.ecCrafted !== "1") {
      dailyIco.dataset.ecCrafted = "1";
      dailyIco.innerHTML = pickIconForText(dailyTitle);
    }

    // 4) ترقية أيقونات بوابة الأقسام المنبثقة (App Launcher)
    document.querySelectorAll("#ui85LauncherBody .ui85-tile").forEach((tile) => {
      if (tile.dataset.ecCrafted === "1") return;
      tile.dataset.ecCrafted = "1";
      const ico = tile.querySelector(".ui85-tile-ico");
      const title = tile.querySelector("strong")?.textContent || "";
      if (ico) ico.innerHTML = pickIconForText(title);
    });

    // 5) تنقية عنوان شريط بوابة الأقسام
    const tshTitle = document.querySelector(".tsh-hub-title");
    if (tshTitle && tshTitle.dataset.ecCrafted !== "1") {
      tshTitle.dataset.ecCrafted = "1";
      tshTitle.textContent = "أقسام المنصة";
    }
  }

  function runPass() {
    refineQuickHub();
    refineEditorialChrome();
  }

  function boot() {
    runPass();
    setTimeout(runPass, 350);
    setTimeout(runPass, 1200);
    setTimeout(runPass, 2600);
    // مراقبة فتح بوابة الأقسام لترقية أيقوناتها فور إنشائها
    document.addEventListener("click", (e) => {
      if (e.target.closest("#ui85OpenLauncherNavBtn, #ui85OpenLauncherBottomBtn")) {
        setTimeout(refineEditorialChrome, 30);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
