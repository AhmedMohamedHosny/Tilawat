// js/core/ui-overhaul-v185.js — تطوير الواجهة وتجربة المستخدم الملكية (App Launcher + بحث Ctrl+K + يومي الإيماني + مبدل ثيمات + صوت طبيعة للمشغل)
(function () {
  "use strict";
  if (window.__TILAWAT_UI_OVERHAUL_V185__) return;
  window.__TILAWAT_UI_OVERHAUL_V185__ = true;

  const PRIMARY_DESKTOP_TABS = new Set(["home", "quran", "reciters", "dashboard"]);
  const PRIMARY_DESKTOP_HREFS = ["mushaf.html", "reels-pro-studio.html", "audio-studio.html"];
  const PRIMARY_MOBILE_TABS = new Set(["home", "quran", "reciters"]);
  const PRIMARY_MOBILE_HREFS = ["mushaf.html"];

  const THEMES_META = [
    { id: "dark", label: "الزمردي الملكي", swatch: "linear-gradient(135deg,#0d1d17,#10b981)" },
    { id: "amoled", label: "أسود AMOLED", swatch: "linear-gradient(135deg,#000000,#e0be74)" },
    { id: "midnight", label: "كحلي الحرم", swatch: "linear-gradient(135deg,#08101e,#deb866)" },
    { id: "sepia", label: "الورقي الدافئ", swatch: "linear-gradient(135deg,#f3ead8,#a66f24)" },
    { id: "light", label: "نهاري ناصع", swatch: "linear-gradient(135deg,#ffffff,#0f4c3a)" },
    { id: "auto", label: "تلقائي", swatch: "linear-gradient(135deg,#0f4c3a 50%,#f8f5ee 50%)" }
  ];

  const LAUNCHER_CATEGORIES = [
    {
      title: "القرآن الكريم والحفظ",
      color: "#10b981",
      items: [
        { title: "المصحف الورقي", sub: "604 صفحة بالرسم العثماني", icon: "📖", href: "mushaf.html", kw: "مصحف قراءة صفحات ختمة" },
        { title: "القرآن الكريم", sub: "114 سورة بالصوت والتفسير", icon: "🎧", tab: "quran", kw: "سور استماع تلاوة" },
        { title: "القراء", sub: "نخبة القراء والمصاحف المرتلة", icon: "🎙️", tab: "reciters", kw: "قارئ شيخ منشاوي حصري دوسري" },
        { title: "خطة الختمة", sub: "ختمة القراءة والسماع والحفظ", icon: "🏁", tab: "library", subTab: "khatmah", kw: "ختمه ورد يومي" },
        { title: "أكاديمية التجويد", sub: "الأحكام والأمثلة الصوتية", icon: "🎓", tab: "tajweed", kw: "تجويد مخارج غنة مدود" },
        { title: "المتشابهات", sub: "ضبط الآيات المتشابهة للحفاظ", icon: "🧠", tab: "mutashabihat", kw: "متشابهات حفظ مراجعة" },
        { title: "مكتبتي", sub: "المفضلة والقوائم والأوفلاين", icon: "🔖", tab: "library", kw: "مفضلة قوائم تحميلات احصائيات" }
      ]
    },
    {
      title: "الموسوعات والعلم الشرعي",
      color: "#38bdf8",
      items: [
        { title: "اسأل فقيهاً", sub: "الذكي + 763 فتوى أوفلاين", icon: "⚖️", action: "faqih", kw: "فتوى فتوي سؤال شرعي فقه حكم" },
        { title: "المكتبة والحديث", sub: "الكتب التسعة و37 كتاباً", icon: "📚", href: "hadith.html", kw: "حديث بخاري مسلم كتب وقفية" },
        { title: "معرفة الرسول ﷺ", sub: "السيرة النبوية والشمائل", icon: "🌿", tab: "seerah", kw: "سيرة رسول نبي محمد" },
        { title: "قصص الأنبياء", sub: "موسوعة قصص الرسل بالدروس", icon: "📜", tab: "prophets", kw: "انبياء قصص يوسف موسى ابراهيم" },
        { title: "المسابقات والأسئلة", sub: "اختبر معلوماتك الإسلامية", icon: "🎯", tab: "quiz", kw: "مسابقة اسئلة اختبار ثقافة" },
        { title: "العمرة والحج", sub: "دليل المناسك والأدعية", icon: "🕋", tab: "hajj", kw: "حج عمرة طواف سعي مكة" }
      ]
    },
    {
      title: "الاستوديوهات والصوتيات",
      color: "#c084fc",
      items: [
        { title: "صانع الريلز الحر", sub: "مونتاج وتصدير HD بالآيات", icon: "🎬", href: "reels-pro-studio.html", kw: "استوديو ريلز تصميم فيديو مونتاج" },
        { title: "استوديو الهندسة الصوتية", sub: "تسجيل وتضخيم وصدى وعزل موسيقى", icon: "🎙️", href: "audio-studio.html", kw: "تسجيل مايك صوت هندسة صدى موسيقى تضخيم" },
        { title: "ريلز تلاوات", sub: "مقاطع قرآنية قصيرة متجددة", icon: "📱", tab: "reels", kw: "مقاطع قصيرة تيك توك" },
        { title: "الأناشيد والابتهالات", sub: "16 منشداً ومبتهلاً عالمياً", icon: "🎶", tab: "anasheed", kw: "اناشيد ابتهالات نقشبندي طوبار عفاسي" },
        { title: "قناة تلاوات المباشرة", sub: "بث قرآني متواصل 24 ساعة", icon: "🔴", href: "channel.html", kw: "قناة بث مباشر تلفزيون" },
        { title: "بودكاستات إسلامية", sub: "حلقات وعي وتدبر مختارة", icon: "🎙️", tab: "podcasts", kw: "بودكاست يوتيوب دروس محاضرات" },
        { title: "بطاقات دعوية", sub: "26 قالباً للتصميم والمشاركة", icon: "🎨", tab: "cards", kw: "بطاقة تصميم صورة تغريدة" },
        { title: "التحميل والقص", sub: "تنزيل وقص التلاوات الصوتية", icon: "⬇️", tab: "downloader", kw: "تحميل تنزيل قص mp3" }
      ]
    },
    {
      title: "العبادات واليومي",
      color: "#e0be74",
      items: [
        { title: "الأذكار والمسبحة", sub: "أذكار الصباح والمساء و69 ذكراً", icon: "🤲", tab: "adhkar", kw: "اذكار صباح مساء نوم تسبيح مسبحة" },
        { title: "الصلاة والقبلة", sub: "المواقيت والبوصلة وأقرب مسجد", icon: "🧭", tab: "prayer", kw: "صلاة اذان قبلة مسجد مواقيت" },
        { title: "الإذاعات المباشرة", sub: "إذاعة القرآن الكريم والحرمين", icon: "📻", tab: "radio", kw: "راديو اذاعة مكة القاهرة" },
        { title: "الرقية الشرعية", sub: "آيات وأدعية الرقية بالصوت", icon: "🛡️", tab: "ruqyah", kw: "رقية شرعية شفاء عين حسد" },
        { title: "جدولي الإيماني", sub: "متابعة الصلوات والصيام والمهام", icon: "🗓️", tab: "schedule", kw: "جدول مهام صيام عادات" },
        { title: "حاسبة الزكاة", sub: "حساب زكاة المال والذهب والفضة", icon: "💰", tab: "zakah", kw: "زكاة مال ذهب نصاب" },
        { title: "التقويم والمواسم", sub: "التاريخ الهجري والأيام الفاضلة", icon: "📅", tab: "hijri", kw: "هجري تقويم مواسم رمضان" },
        { title: "رمضانيات", sub: "ختمات وبرامج وتراويح رمضانية", icon: "🌙", tab: "ramadaniyat", kw: "رمضان تراويح قيام ليلة القدر" },
        { title: "الراحلون", sub: "غرف الصدقة الجارية والدعاء", icon: "🕊️", tab: "memorials", kw: "صدقة جارية متوفي دعاء راحلون" }
      ]
    }
  ];

  function normAr(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .trim();
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function goToDestination(item) {
    if (!item) return;
    if (item.href) {
      window.location.href = item.href;
      return;
    }
    if (item.action === "faqih") {
      if (typeof window.openTilawatAiFatwa === "function") {
        window.openTilawatAiFatwa();
        return;
      }
      const btn = document.querySelector("[data-open-faqih], #homeFaqihFab, #fproFabBtn");
      if (btn) btn.click();
      return;
    }
    if (item.action === "sleep") {
      document.getElementById("fullSleepBtn")?.click();
      return;
    }
    if (item.surahId) {
      if (window.__TILAWAT_UI_BRIDGE__?.openSurahDetail) {
        window.__TILAWAT_UI_BRIDGE__.openSurahDetail(item.surahId);
      } else {
        window.location.href = "mushaf.html?surah=" + item.surahId;
      }
      return;
    }
    if (item.reciterId) {
      if (window.__TILAWAT_UI_BRIDGE__?.openReciterProfile) {
        window.__TILAWAT_UI_BRIDGE__.openReciterProfile(item.reciterId);
      } else {
        document.querySelector('.nav-btn[data-tab="reciters"]')?.click();
      }
      return;
    }
    if (item.tab) {
      if (window.__TILAWAT_UI_BRIDGE__?.switchTab) {
        window.__TILAWAT_UI_BRIDGE__.switchTab(item.tab, item.subTab || null);
      } else {
        const navBtn = document.querySelector('.nav-btn[data-tab="' + item.tab + '"]');
        if (navBtn) navBtn.click();
        else document.querySelector('.bottom-nav-item[data-tab="' + item.tab + '"]')?.click();
      }
    }
  }

  function setAppTheme(mode) {
    if (window.__TILAWAT_UI_BRIDGE__?.applyTheme) {
      window.__TILAWAT_UI_BRIDGE__.applyTheme(mode);
    } else {
      document.documentElement.setAttribute("data-theme", mode);
      localStorage.setItem("site_theme", mode);
      document.querySelectorAll("[data-theme-pick]").forEach((b) => b.classList.toggle("active", b.dataset.themePick === mode));
    }
    document.querySelectorAll("[data-ui85-theme]").forEach((b) => b.classList.toggle("active", b.dataset.ui85Theme === mode));
    const found = THEMES_META.find((t) => t.id === mode);
    if (found && typeof window.showToast === "function") window.showToast("🎨 تم تفعيل مظهر: " + found.label);
  }

  function injectStyles() {
    if (document.getElementById("tilawatUiOverhaulV185Styles")) return;
    const st = document.createElement("style");
    st.id = "tilawatUiOverhaulV185Styles";
    st.textContent = [
      /* 1. ترقية الهيدر وشريط التنقل بدون Scrollbar مزعج */
      ".header { backdrop-filter: blur(18px) saturate(140%) !important; -webkit-backdrop-filter: blur(18px) saturate(140%) !important; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }",
      ".header-inner { flex-wrap: nowrap !important; gap: 12px !important; }",
      "#mainNav { overflow: visible !important; flex-wrap: nowrap !important; gap: 6px !important; padding: 4px 0 !important; }",
      "#mainNav .ui85-nav-hidden { display: none !important; }",
      "#mainNav .nav-btn { font-weight: 600 !important; font-size: 0.86rem !important; padding: 7px 13px !important; border-radius: 999px !important; transition: all 0.18s ease !important; }",
      "#mainNav .ui85-launcher-nav-btn { background: linear-gradient(135deg, color-mix(in srgb, var(--gold) 22%, transparent), color-mix(in srgb, var(--accent) 14%, transparent)) !important; border: 1px solid color-mix(in srgb, var(--gold) 52%, transparent) !important; color: var(--gold) !important; display: inline-flex !important; align-items: center; gap: 6px; font-weight: 800 !important; }",
      "#mainNav .ui85-launcher-nav-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 16px color-mix(in srgb, var(--gold) 24%, transparent); }",
      "[data-theme='light'] #mainNav .ui85-launcher-nav-btn, [data-theme='sepia'] #mainNav .ui85-launcher-nav-btn { color: var(--accent) !important; }",

      /* أزرار الهيدر السريعة (بحث + ثيمات) */
      ".ui85-hdr-btn { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 11px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-family: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer; transition: all 0.18s ease; white-space: nowrap; }",
      ".ui85-hdr-btn:hover { border-color: var(--gold); background: var(--surface-hover); transform: translateY(-1px); }",
      ".ui85-hdr-btn svg { width: 16px; height: 16px; color: var(--gold); flex-shrink: 0; }",
      ".ui85-kbd { font-size: 0.68rem; font-weight: 800; padding: 2px 6px; border-radius: 6px; background: color-mix(in srgb, var(--text) 9%, transparent); color: var(--muted); direction: ltr; }",
      "@media (max-width: 960px) { .ui85-kbd, .ui85-hdr-txt { display: none !important; } .ui85-hdr-btn { width: 36px; height: 36px; padding: 0; justify-content: center; } }",

      /* قائمة الثيمات المنبثقة السريعة */
      ".ui85-theme-pop { position: fixed; top: 68px; left: 16px; z-index: 9996; width: min(290px, 92vw); padding: 12px; border-radius: 18px; background: var(--surface); border: 1px solid color-mix(in srgb, var(--gold) 45%, var(--border)); box-shadow: 0 18px 46px rgba(0,0,0,0.42); display: flex; flex-direction: column; gap: 9px; animation: ui85PopIn 0.18s ease; }",
      ".ui85-theme-pop.hidden { display: none !important; }",
      ".ui85-theme-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px; }",
      ".ui85-theme-chip { display: flex; align-items: center; gap: 8px; padding: 8px 9px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 55%, transparent); color: var(--text); font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer; transition: all 0.16s ease; text-align: right; }",
      ".ui85-theme-chip:hover { border-color: var(--gold); }",
      ".ui85-theme-chip.active { border-color: var(--gold); background: var(--gold-soft); box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--gold) 40%, transparent); }",
      ".ui85-swatch { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,0.35); flex-shrink: 0; }",

      /* 2. الشريط السفلي للهواتف (5 أيقونات عائمة منظمة بدل 14 زر متزاحم) */
      "@media (max-width: 768px) {",
      "  #bottomNav { display: flex !important; justify-content: space-around !important; align-items: center !important; overflow: visible !important; gap: 2px !important; padding: 7px 10px calc(7px + env(safe-area-inset-bottom, 0px)) !important; border-top: 1px solid color-mix(in srgb, var(--gold) 24%, var(--border)) !important; }",
      "  #bottomNav .ui85-bnav-hidden { display: none !important; }",
      "  #bottomNav .bottom-nav-item { flex: 1 1 0 !important; min-width: 0 !important; padding: 5px 2px !important; border-radius: 12px !important; position: relative; }",
      "  #bottomNav .bottom-nav-item.active { background: color-mix(in srgb, var(--gold) 13%, transparent) !important; color: var(--gold) !important; }",
      "  #bottomNav .bottom-nav-item span { font-size: 0.69rem !important; font-weight: 700 !important; }",
      "}",

      /* 3. بوابة الأقسام المنظّمة (App Launcher) + البحث الشامل (Spotlight Ctrl+K) */
      ".ui85-backdrop { position: fixed; inset: 0; z-index: 9998; background: rgba(2, 10, 8, 0.76); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: ui85Fade 0.16s ease; }",
      ".ui85-backdrop.hidden { display: none !important; }",
      ".ui85-modal { width: min(860px, 100%); max-height: min(86vh, 760px); background: var(--surface); border: 1px solid color-mix(in srgb, var(--gold) 38%, var(--border)); border-radius: 22px; box-shadow: 0 24px 64px rgba(0,0,0,0.52); display: flex; flex-direction: column; overflow: hidden; animation: ui85PopIn 0.2s cubic-bezier(0.2,0.8,0.2,1); }",
      ".ui85-search-modal { width: min(640px, 100%); max-height: min(82vh, 640px); }",
      "@media (max-width: 680px) { .ui85-backdrop { align-items: flex-end; padding: 0; } .ui85-modal, .ui85-search-modal { width: 100%; max-height: 88vh; border-radius: 24px 24px 0 0; border-bottom: none; } }",
      ".ui85-mhead { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 18px; border-bottom: 1px solid var(--border); background: linear-gradient(135deg, color-mix(in srgb, var(--gold) 9%, var(--surface)), var(--surface)); }",
      ".ui85-mhead h3 { margin: 0; font-size: 1.02rem; font-weight: 800; color: var(--text); display: flex; align-items: center; gap: 8px; }",
      ".ui85-close { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 60%, transparent); color: var(--text); font-size: 1rem; cursor: pointer; display: grid; place-items: center; }",
      ".ui85-close:hover { border-color: var(--gold); color: var(--gold); }",
      ".ui85-mbody { padding: 14px 18px 18px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; }",
      ".ui85-cat-title { display: flex; align-items: center; gap: 8px; font-size: 0.84rem; font-weight: 800; margin-bottom: 9px; }",
      ".ui85-cat-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }",
      ".ui85-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 9px; }",
      "@media (max-width: 520px) { .ui85-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } }",
      ".ui85-tile { display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 14px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text); text-align: right; cursor: pointer; font-family: inherit; transition: all 0.16s ease; }",
      ".ui85-tile:hover { border-color: var(--gold); background: var(--surface-hover); transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.16); }",
      ".ui85-tile:active { transform: scale(0.97); }",
      ".ui85-tile-ico { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; font-size: 1.2rem; background: color-mix(in srgb, var(--tile-c, var(--gold)) 15%, transparent); border: 1px solid color-mix(in srgb, var(--tile-c, var(--gold)) 32%, transparent); flex-shrink: 0; }",
      ".ui85-tile-meta { min-width: 0; display: flex; flex-direction: column; gap: 2px; }",
      ".ui85-tile-meta strong { font-size: 0.84rem; font-weight: 800; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".ui85-tile-meta small { font-size: 0.7rem; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",

      /* البحث الشامل */
      ".ui85-search-bar { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border); }",
      ".ui85-search-bar input { flex: 1; border: none; outline: none; background: transparent; color: var(--text); font-family: inherit; font-size: 0.96rem; font-weight: 600; }",
      ".ui85-search-list { padding: 10px 14px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }",
      ".ui85-sr-group { font-size: 0.74rem; font-weight: 800; color: var(--gold); padding: 6px 6px 2px; }",
      ".ui85-sr-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 11px; border-radius: 12px; border: 1px solid transparent; background: color-mix(in srgb, var(--bg) 42%, transparent); color: var(--text); text-align: right; font-family: inherit; cursor: pointer; transition: all 0.14s ease; }",
      ".ui85-sr-item:hover, .ui85-sr-item.focused { border-color: var(--gold); background: var(--gold-soft); }",
      ".ui85-sr-badge { margin-right: auto; font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--text) 8%, transparent); color: var(--muted); white-space: nowrap; }",

      /* 4. بطاقة يومي الإيماني الذكية */
      ".ui85-daily-card { margin: 14px 0 16px; padding: 15px 18px; border-radius: 20px; border: 1px solid color-mix(in srgb, var(--gold) 40%, var(--border)); background: linear-gradient(135deg, color-mix(in srgb, var(--gold) 12%, var(--surface)), color-mix(in srgb, var(--accent) 8%, var(--surface))); box-shadow: 0 12px 32px rgba(0,0,0,0.14); display: flex; flex-direction: column; gap: 11px; position: relative; overflow: hidden; }",
      ".ui85-daily-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".ui85-daily-title-wrap { display: flex; align-items: center; gap: 11px; }",
      ".ui85-daily-ico { width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; font-size: 1.35rem; background: color-mix(in srgb, var(--gold) 18%, transparent); border: 1px solid color-mix(in srgb, var(--gold) 45%, transparent); flex-shrink: 0; }",
      ".ui85-daily-title-wrap h3 { margin: 0; font-family: 'Amiri', serif; font-size: 1.25rem; color: var(--gold); line-height: 1.25; }",
      "[data-theme='light'] .ui85-daily-title-wrap h3, [data-theme='sepia'] .ui85-daily-title-wrap h3 { color: var(--accent); }",
      ".ui85-daily-sub { font-size: 0.78rem; color: var(--muted); }",
      ".ui85-daily-pills { display: flex; gap: 8px; flex-wrap: wrap; }",
      ".ui85-daily-pill { display: inline-flex; align-items: center; gap: 7px; padding: 8px 13px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--gold) 36%, var(--border)); background: color-mix(in srgb, var(--surface) 88%, transparent); color: var(--text); font-family: inherit; font-size: 0.8rem; font-weight: 700; cursor: pointer; transition: all 0.16s ease; }",
      ".ui85-daily-pill:hover { border-color: var(--gold); background: var(--gold-soft); transform: translateY(-1px); }",
      ".ui85-daily-pill.primary { background: linear-gradient(135deg, #e0be74, #b88b3a); color: #071510; border-color: transparent; font-weight: 800; }",

      /* 5. لوحة صوت الطبيعة داخل خيارات المشغّل */
      ".ui85-amb-box { margin: 6px 0; padding: 11px 12px; border-radius: 14px; border: 1px solid color-mix(in srgb, var(--gold) 32%, var(--border)); background: color-mix(in srgb, var(--bg) 50%, transparent); display: flex; flex-direction: column; gap: 9px; }",
      ".ui85-amb-head { display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; font-weight: 800; color: var(--gold); }",
      ".ui85-amb-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }",
      ".ui85-amb-btn { padding: 7px 4px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-family: inherit; font-size: 0.74rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease; }",
      ".ui85-amb-btn.active { border-color: var(--gold); background: var(--gold-soft); color: var(--gold); }",

      /* 6. لمسات فخامة عامة + AMOLED */
      "[data-theme='amoled'] .card, [data-theme='amoled'] .ui85-daily-card, [data-theme='amoled'] .ui85-modal { background: #070809 !important; border-color: rgba(224,190,116,0.22) !important; }",
      ".home-hero { border-radius: 22px !important; }",
      "@keyframes ui85Fade { from { opacity: 0; } to { opacity: 1; } }",
      "@keyframes ui85PopIn { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function streamlineNavigation() {
    const mainNav = document.getElementById("mainNav");
    if (mainNav) {
      Array.from(mainNav.children).forEach((el) => {
        if (el.id === "ui85OpenLauncherNavBtn") return;
        const tab = el.getAttribute("data-tab") || "";
        const href = el.getAttribute("href") || "";
        const keep = PRIMARY_DESKTOP_TABS.has(tab) || PRIMARY_DESKTOP_HREFS.some((h) => href.includes(h));
        el.classList.toggle("ui85-nav-hidden", !keep);
      });
      if (!document.getElementById("ui85OpenLauncherNavBtn")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "ui85OpenLauncherNavBtn";
        btn.className = "nav-btn ui85-launcher-nav-btn";
        btn.innerHTML = '<span>الأقسام</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
        btn.addEventListener("click", openLauncherModal);
        const adminBtn = document.getElementById("adminNavBtn");
        if (adminBtn && adminBtn.parentNode === mainNav) mainNav.insertBefore(btn, adminBtn);
        else mainNav.appendChild(btn);
      }
    }

    const bottomNav = document.getElementById("bottomNav");
    if (bottomNav) {
      Array.from(bottomNav.children).forEach((el) => {
        if (el.id === "ui85OpenLauncherBottomBtn") return;
        const tab = el.getAttribute("data-tab") || "";
        const href = el.getAttribute("href") || "";
        const keep = PRIMARY_MOBILE_TABS.has(tab) || PRIMARY_MOBILE_HREFS.some((h) => href.includes(h));
        el.classList.toggle("ui85-bnav-hidden", !keep);
        if (tab === "quran") {
          const sp = el.querySelector("span");
          if (sp) sp.textContent = "القرآن";
        }
      });
      if (!document.getElementById("ui85OpenLauncherBottomBtn")) {
        const mBtn = document.createElement("button");
        mBtn.type = "button";
        mBtn.id = "ui85OpenLauncherBottomBtn";
        mBtn.className = "bottom-nav-item";
        mBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg><span>الأقسام</span>';
        mBtn.addEventListener("click", openLauncherModal);
        bottomNav.appendChild(mBtn);
      }
    }

    const actions = document.querySelector(".header-actions");
    if (actions && !document.getElementById("ui85GlobalSearchBtn")) {
      const sBtn = document.createElement("button");
      sBtn.type = "button";
      sBtn.id = "ui85GlobalSearchBtn";
      sBtn.className = "ui85-hdr-btn";
      sBtn.title = "بحث شامل في القراء والسور والفتاوى والأقسام (Ctrl + K)";
      sBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><span class="ui85-hdr-txt">بحث</span><span class="ui85-kbd">Ctrl K</span>';
      sBtn.addEventListener("click", openSpotlightSearch);

      const tBtn = document.createElement("button");
      tBtn.type = "button";
      tBtn.id = "ui85QuickThemeBtn";
      tBtn.className = "ui85-hdr-btn";
      tBtn.title = "تغيير مظهر وألوان المنصة";
      tBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>';
      tBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleThemePopover();
      });

      const settingsBtn = document.getElementById("openSettingsBtn");
      if (settingsBtn && settingsBtn.parentNode === actions) {
        actions.insertBefore(sBtn, settingsBtn);
        actions.insertBefore(tBtn, settingsBtn);
      } else {
        actions.prepend(tBtn);
        actions.prepend(sBtn);
      }
    }
  }

  function ensureThemePopover() {
    let pop = document.getElementById("ui85ThemePopover");
    if (pop) return pop;
    pop = document.createElement("div");
    pop.id = "ui85ThemePopover";
    pop.className = "ui85-theme-pop hidden";
    const cur = document.documentElement.getAttribute("data-theme") || localStorage.getItem("site_theme") || "auto";
    pop.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;font-size:0.82rem;font-weight:800;color:var(--gold);"><span>🎨 اختر مظهر المنصة</span><button type="button" id="ui85CloseThemePop" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:1rem;">✕</button></div>' +
      '<div class="ui85-theme-grid">' +
      THEMES_META.map((t) => '<button type="button" class="ui85-theme-chip ' + (t.id === cur ? "active" : "") + '" data-ui85-theme="' + t.id + '"><span class="ui85-swatch" style="background:' + t.swatch + '"></span><span>' + t.label + '</span></button>').join("") +
      '</div>';
    document.body.appendChild(pop);
    pop.querySelector("#ui85CloseThemePop")?.addEventListener("click", () => pop.classList.add("hidden"));
    pop.querySelectorAll("[data-ui85-theme]").forEach((b) => {
      b.addEventListener("click", () => {
        setAppTheme(b.dataset.ui85Theme);
        pop.classList.add("hidden");
      });
    });
    document.addEventListener("click", (e) => {
      if (!pop.classList.contains("hidden") && !pop.contains(e.target) && !e.target.closest("#ui85QuickThemeBtn")) {
        pop.classList.add("hidden");
      }
    });
    return pop;
  }

  function toggleThemePopover() {
    const pop = ensureThemePopover();
    const cur = document.documentElement.getAttribute("data-theme") || localStorage.getItem("site_theme") || "auto";
    pop.querySelectorAll("[data-ui85-theme]").forEach((b) => b.classList.toggle("active", b.dataset.ui85Theme === cur));
    pop.classList.toggle("hidden");
  }

  function ensureLauncherModal() {
    let bg = document.getElementById("ui85LauncherBackdrop");
    if (bg) return bg;
    bg = document.createElement("div");
    bg.id = "ui85LauncherBackdrop";
    bg.className = "ui85-backdrop hidden";
    bg.innerHTML =
      '<div class="ui85-modal" role="dialog" aria-label="أقسام منصة تلاوات">' +
      '  <div class="ui85-mhead">' +
      '    <h3>⊞ بوابة أقسام منصة تلاوات</h3>' +
      '    <div style="display:flex;align-items:center;gap:7px;">' +
      '      <button type="button" class="ui85-hdr-btn" id="ui85LauncherOpenSearch" style="height:34px;font-size:0.78rem;">🔍 بحث شامل</button>' +
      '      <button type="button" class="ui85-close" id="ui85CloseLauncherBtn" aria-label="إغلاق">✕</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="ui85-mbody" id="ui85LauncherBody"></div>' +
      '</div>';
    document.body.appendChild(bg);

    const body = bg.querySelector("#ui85LauncherBody");
    const curTheme = document.documentElement.getAttribute("data-theme") || localStorage.getItem("site_theme") || "auto";
    let html = "";
    LAUNCHER_CATEGORIES.forEach((cat, ci) => {
      html += '<div><div class="ui85-cat-title" style="color:' + cat.color + '"><span class="ui85-cat-dot" style="background:' + cat.color + '"></span><span>' + cat.title + '</span></div><div class="ui85-grid">';
      cat.items.forEach((it, ii) => {
        html += '<button type="button" class="ui85-tile" data-cat-i="' + ci + '" data-item-i="' + ii + '" style="--tile-c:' + cat.color + '"><span class="ui85-tile-ico">' + it.icon + '</span><span class="ui85-tile-meta"><strong>' + esc(it.title) + '</strong><small>' + esc(it.sub) + '</small></span></button>';
      });
      html += '</div></div>';
    });
    html += '<div style="padding-top:10px;border-top:1px solid var(--border);"><div class="ui85-cat-title" style="color:var(--gold)"><span class="ui85-cat-dot" style="background:var(--gold)"></span><span>🎨 مظهر وألوان المنصة</span></div><div style="display:flex;gap:7px;flex-wrap:wrap;">' +
      THEMES_META.map((t) => '<button type="button" class="ui85-theme-chip ' + (t.id === curTheme ? "active" : "") + '" data-ui85-theme="' + t.id + '" style="flex:1;min-width:115px;"><span class="ui85-swatch" style="background:' + t.swatch + '"></span><span>' + t.label + '</span></button>').join("") +
      '</div></div>';
    body.innerHTML = html;

    body.querySelectorAll(".ui85-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = LAUNCHER_CATEGORIES[Number(btn.dataset.catI)]?.items?.[Number(btn.dataset.itemI)];
        bg.classList.add("hidden");
        goToDestination(item);
      });
    });
    body.querySelectorAll("[data-ui85-theme]").forEach((btn) => {
      btn.addEventListener("click", () => setAppTheme(btn.dataset.ui85Theme));
    });
    bg.querySelector("#ui85CloseLauncherBtn")?.addEventListener("click", () => bg.classList.add("hidden"));
    bg.querySelector("#ui85LauncherOpenSearch")?.addEventListener("click", () => {
      bg.classList.add("hidden");
      openSpotlightSearch();
    });
    bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    return bg;
  }

  function openLauncherModal() {
    const bg = ensureLauncherModal();
    const cur = document.documentElement.getAttribute("data-theme") || localStorage.getItem("site_theme") || "auto";
    bg.querySelectorAll("[data-ui85-theme]").forEach((b) => b.classList.toggle("active", b.dataset.ui85Theme === cur));
    bg.classList.remove("hidden");
  }

  let srActiveIdx = -1;
  let srFlatActions = [];

  function ensureSpotlightModal() {
    let bg = document.getElementById("ui85SearchBackdrop");
    if (bg) return bg;
    bg = document.createElement("div");
    bg.id = "ui85SearchBackdrop";
    bg.className = "ui85-backdrop hidden";
    bg.innerHTML =
      '<div class="ui85-modal ui85-search-modal" role="dialog" aria-label="البحث الشامل">' +
      '  <div class="ui85-search-bar">' +
      '    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
      '    <input type="search" id="ui85SpotlightInput" placeholder="ابحث عن قارئ، سورة، فتوى، أو قسم (مثال: الكهف، المنشاوي، سجود السهو، ريلز)..." autocomplete="off" />' +
      '    <button type="button" class="ui85-close" id="ui85CloseSearchBtn" aria-label="إغلاق">✕</button>' +
      '  </div>' +
      '  <div class="ui85-search-list" id="ui85SpotlightResults"></div>' +
      '</div>';
    document.body.appendChild(bg);

    const inp = bg.querySelector("#ui85SpotlightInput");
    inp.addEventListener("input", () => renderSpotlightResults(inp.value));
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (srFlatActions.length) setSpotlightFocus((srActiveIdx + 1) % srFlatActions.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (srFlatActions.length) setSpotlightFocus((srActiveIdx - 1 + srFlatActions.length) % srFlatActions.length);
      } else if (e.key === "Enter" && srActiveIdx >= 0 && srFlatActions[srActiveIdx]) {
        e.preventDefault();
        bg.classList.add("hidden");
        srFlatActions[srActiveIdx]();
      }
    });
    bg.querySelector("#ui85CloseSearchBtn")?.addEventListener("click", () => bg.classList.add("hidden"));
    bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    return bg;
  }

  function setSpotlightFocus(idx) {
    srActiveIdx = idx;
    const list = document.getElementById("ui85SpotlightResults");
    if (!list) return;
    list.querySelectorAll(".ui85-sr-item").forEach((el, i) => {
      const on = i === idx;
      el.classList.toggle("focused", on);
      if (on) el.scrollIntoView({ block: "nearest" });
    });
  }

  function renderSpotlightResults(rawQuery) {
    const box = document.getElementById("ui85SpotlightResults");
    const bg = document.getElementById("ui85SearchBackdrop");
    if (!box) return;
    const q = normAr(rawQuery);
    srFlatActions = [];
    srActiveIdx = -1;

    const groups = [];
    const allSections = LAUNCHER_CATEGORIES.flatMap((c) => c.items);

    if (!q) {
      groups.push({
        label: "⚡ وصول سريع",
        rows: [
          { ico: "📖", title: "المصحف الورقي (604 صفحة)", badge: "قراءة", run: () => goToDestination({ href: "mushaf.html" }) },
          { ico: "⚖️", title: "اسأل فقيهاً (الذكي + 763 فتوى)", badge: "فتاوى", run: () => goToDestination({ action: "faqih" }) },
          { ico: "🎬", title: "استوديو صانع الريلز الاحترافي", badge: "مونتاج", run: () => goToDestination({ href: "reels-pro-studio.html" }) },
          { ico: "🤲", title: "الأذكار والمسبحة الإلكترونية", badge: "يومي", run: () => goToDestination({ tab: "adhkar" }) },
          { ico: "🎶", title: "مكتبة الأناشيد والابتهالات العالمية", badge: "صوتيات", run: () => goToDestination({ tab: "anasheed" }) }
        ]
      });
    } else {
      const secHits = allSections.filter((it) => normAr(it.title + " " + it.sub + " " + (it.kw || "")).includes(q)).slice(0, 6);
      if (secHits.length) {
        groups.push({
          label: "🧭 أقسام وخدمات المنصة",
          rows: secHits.map((it) => ({ ico: it.icon, title: it.title, sub: it.sub, badge: "قسم", run: () => goToDestination(it) }))
        });
      }

      const reciters = Array.isArray(window.TILAWAT_RECITERS) ? window.TILAWAT_RECITERS : [];
      const recHits = reciters.filter((r) => normAr((r.name || "") + " " + (r.short || "") + " " + (r.country || "")).includes(q)).slice(0, 6);
      if (recHits.length) {
        groups.push({
          label: "🎙️ القراء",
          rows: recHits.map((r) => ({ ico: "🎙️", title: r.name, sub: r.style || r.country || "مصحف مرتل", badge: "قارئ", run: () => goToDestination({ reciterId: r.id }) }))
        });
      }

      const surahs = Array.isArray(window.TILAWAT_SURAHS) ? window.TILAWAT_SURAHS : [];
      const surahHits = surahs.filter((s) => {
        const sName = s.name || s[1] || "";
        const sId = String(s.id || s[0] || "");
        return normAr("سورة " + sName).includes(q) || sId === q;
      }).slice(0, 6);
      if (surahHits.length) {
        groups.push({
          label: "📖 سور القرآن الكريم",
          rows: surahHits.map((s) => {
            const sId = s.id || s[0];
            const sName = s.name || s[1];
            const sAyahs = s.ayahs || s[2] || "";
            return { ico: "📖", title: "سورة " + sName, sub: (sAyahs ? sAyahs + " آية • " : "") + "رقم " + sId, badge: "سورة", run: () => goToDestination({ surahId: sId }) };
          })
        });
      }

      const fatwas = []
        .concat(Array.isArray(window.TILAWAT_FATWA_BANK_100) ? window.TILAWAT_FATWA_BANK_100 : [])
        .concat(Array.isArray(window.TILAWAT_FATWA_BANK_EXTRA) ? window.TILAWAT_FATWA_BANK_EXTRA : []);
      if (fatwas.length) {
        const fHits = fatwas.filter((f) => normAr((f.q || "") + " " + (Array.isArray(f.tags) ? f.tags.join(" ") : "")).includes(q)).slice(0, 5);
        if (fHits.length) {
          groups.push({
            label: "⚖️ من موسوعة الفتاوى (763 فتوى)",
            rows: fHits.map((f) => ({
              ico: "⚖️",
              title: f.q,
              badge: "فتوى",
              run: () => {
                goToDestination({ action: "faqih" });
                setTimeout(() => {
                  const fInp = document.getElementById("fproInput");
                  if (fInp) {
                    fInp.value = f.q;
                    fInp.dispatchEvent(new Event("input", { bubbles: true }));
                    document.getElementById("fproSendBtn")?.click();
                  }
                }, 180);
              }
            }))
          });
        }
      }
    }

    if (!groups.length) {
      box.innerHTML = '<div style="text-align:center;padding:28px 12px;color:var(--muted);font-size:0.88rem;">لا توجد نتائج مطابقة لـ «' + esc(rawQuery) + '» — جرّب البحث باسم سورة أو قارئ أو حكم شرعي.</div>';
      return;
    }

    let outHtml = "";
    groups.forEach((g) => {
      outHtml += '<div class="ui85-sr-group">' + g.label + '</div>';
      g.rows.forEach((r) => {
        const idx = srFlatActions.length;
        srFlatActions.push(r.run);
        outHtml += '<button type="button" class="ui85-sr-item" data-sr-i="' + idx + '">' +
          '<span style="font-size:1.1rem;flex-shrink:0;">' + r.ico + '</span>' +
          '<span style="min-width:0;display:flex;flex-direction:column;gap:1px;">' +
            '<strong style="font-size:0.85rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(r.title) + '</strong>' +
            (r.sub ? '<small style="font-size:0.71rem;color:var(--muted);">' + esc(r.sub) + '</small>' : '') +
          '</span>' +
          '<span class="ui85-sr-badge">' + esc(r.badge) + '</span>' +
        '</button>';
      });
    });
    box.innerHTML = outHtml;
    box.querySelectorAll(".ui85-sr-item").forEach((el) => {
      el.addEventListener("click", () => {
        const fn = srFlatActions[Number(el.dataset.srI)];
        bg?.classList.add("hidden");
        if (fn) fn();
      });
    });
    if (srFlatActions.length) setSpotlightFocus(0);
  }

  function openSpotlightSearch() {
    const bg = ensureSpotlightModal();
    bg.classList.remove("hidden");
    const inp = bg.querySelector("#ui85SpotlightInput");
    if (inp) {
      inp.value = "";
      renderSpotlightResults("");
      setTimeout(() => inp.focus(), 40);
    }
  }

  function getHijriDateStr() {
    try {
      return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
    } catch {
      return new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });
    }
  }

  function mountSmartDailyCard() {
    const tabHome = document.getElementById("tab-home");
    const hero = tabHome?.querySelector(".home-hero");
    if (!tabHome || !hero || document.getElementById("ui85DailyFaithCard")) return;

    const now = new Date();
    const h = now.getHours();
    const isFriday = now.getDay() === 5;
    let cfg;

    if (isFriday) {
      cfg = {
        ico: "🕌",
        title: "جمعة مباركة • نور ما بين الجمعتين",
        sub: "لا تنسَ سورة الكهف، والإكثار من الصلاة على النبي ﷺ، وتحرّي ساعة الإجابة.",
        actions: [
          { label: "📖 سورة الكهف", primary: true, dest: { surahId: 18 } },
          { label: "🤲 الأذكار والمسبحة", dest: { tab: "adhkar" } },
          { label: "🏁 ورد الختمة", dest: { tab: "library", subTab: "khatmah" } },
          { label: "⚖️ اسأل فقيهاً", dest: { action: "faqih" } }
        ]
      };
    } else if (h >= 4 && h < 11) {
      cfg = {
        ico: "🌅",
        title: "يومي الإيماني • صباح الطمأنينة والبركة",
        sub: "ابدأ يومك بأذكار الصباح ووردك اليومي من القرآن الكريم ليبارك الله في وقتك.",
        actions: [
          { label: "🤲 أذكار الصباح", primary: true, dest: { tab: "adhkar" } },
          { label: "🏁 ورد الختمة اليومي", dest: { tab: "library", subTab: "khatmah" } },
          { label: "📖 متابعة المصحف", dest: { href: "mushaf.html" } },
          { label: "🧭 مواقيت الصلاة", dest: { tab: "prayer" } }
        ]
      };
    } else if (h >= 11 && h < 17) {
      cfg = {
        ico: "☀️",
        title: "يومي الإيماني • استراحة القلب بذكر الله",
        sub: "دقائق قليلة مع القرآن أو مسألة فقهية نافعة تجدّد نشاطك وخشوعك.",
        actions: [
          { label: "📖 متابعة المصحف", primary: true, dest: { href: "mushaf.html" } },
          { label: "⚖️ اسأل فقيهاً", dest: { action: "faqih" } },
          { label: "🎓 أكاديمية التجويد", dest: { tab: "tajweed" } },
          { label: "🎶 أناشيد وابتهالات", dest: { tab: "anasheed" } }
        ]
      };
    } else if (h >= 17 && h < 21) {
      cfg = {
        ico: "🌇",
        title: "يومي الإيماني • مساء السكينة والذكر",
        sub: "حصّن نفسك بأذكار المساء واستمع لتلاوة خاشعة تريح القلب بعد تعب اليوم.",
        actions: [
          { label: "🤲 أذكار المساء", primary: true, dest: { tab: "adhkar" } },
          { label: "🏁 ورد الختمة", dest: { tab: "library", subTab: "khatmah" } },
          { label: "📻 الإذاعات المباشرة", dest: { tab: "radio" } },
          { label: "🎬 صانع الريلز", dest: { href: "reels-pro-studio.html" } }
        ]
      };
    } else {
      cfg = {
        ico: "🌙",
        title: "يومي الإيماني • سكينة الليل وسورة الملك",
        sub: "اختم يومك بسورة الملك (المنجية) وأذكار النوم ومؤقت إيقاف التلاوة التلقائي.",
        actions: [
          { label: "📖 سورة الملك", primary: true, dest: { surahId: 67 } },
          { label: "🤲 أذكار النوم", dest: { tab: "adhkar" } },
          { label: "⏰ مؤقت النوم", dest: { action: "sleep" } },
          { label: "🎙️ تلاوة هادئة", dest: { tab: "reciters" } }
        ]
      };
    }

    const collapsed = localStorage.getItem("ui85_daily_collapsed") === "1";
    const card = document.createElement("div");
    card.id = "ui85DailyFaithCard";
    card.className = "ui85-daily-card";
    card.innerHTML =
      '<div class="ui85-daily-top">' +
      '  <div class="ui85-daily-title-wrap">' +
      '    <span class="ui85-daily-ico">' + cfg.ico + '</span>' +
      '    <div>' +
      '      <h3>' + esc(cfg.title) + '</h3>' +
      '      <div class="ui85-daily-sub">' + esc(getHijriDateStr()) + '</div>' +
      '    </div>' +
      '  </div>' +
      '  <button type="button" class="chip-btn" id="ui85DailyToggleBtn" style="font-size:0.74rem;">' + (collapsed ? "إظهار ▾" : "تصغير ▴") + '</button>' +
      '</div>' +
      '<div id="ui85DailyCardBody" style="display:' + (collapsed ? "none" : "flex") + ';flex-direction:column;gap:10px;">' +
      '  <div style="font-size:0.83rem;color:var(--text);opacity:0.88;line-height:1.55;">' + esc(cfg.sub) + '</div>' +
      '  <div class="ui85-daily-pills">' +
      cfg.actions.map((a, i) => '<button type="button" class="ui85-daily-pill ' + (a.primary ? "primary" : "") + '" data-ui85-da="' + i + '">' + esc(a.label) + '</button>').join("") +
      '  </div>' +
      '</div>';

    hero.insertAdjacentElement("afterend", card);

    card.querySelectorAll("[data-ui85-da]").forEach((b) => {
      b.addEventListener("click", () => goToDestination(cfg.actions[Number(b.dataset.ui85Da)]?.dest));
    });
    card.querySelector("#ui85DailyToggleBtn")?.addEventListener("click", (e) => {
      const body = document.getElementById("ui85DailyCardBody");
      const isHidden = body.style.display === "none";
      body.style.display = isHidden ? "flex" : "none";
      e.currentTarget.textContent = isHidden ? "تصغير ▴" : "إظهار ▾";
      localStorage.setItem("ui85_daily_collapsed", isHidden ? "0" : "1");
    });
  }

  /* 5. محرك صوت الطبيعة الهادئ أوفلاين (مطر / نسيم / بحر) داخل قائمة خيارات المشغّل */
  let ambCtx = null;
  let ambSrc = null;
  let ambGain = null;
  let ambMode = "off";
  let ambVol = 0.14;

  function stopAmbientNoise() {
    if (ambSrc) { try { ambSrc.stop(); ambSrc.disconnect(); } catch {} ambSrc = null; }
  }

  function startAmbientNoise(type) {
    stopAmbientNoise();
    if (!type || type === "off") return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ambCtx) ambCtx = new AC();
      if (ambCtx.state === "suspended") ambCtx.resume();
      const sr = ambCtx.sampleRate;
      const len = sr * 4;
      const buf = ambCtx.createBuffer(2, len, sr);
      for (let c = 0; c < 2; c++) {
        const out = buf.getChannelData(c);
        let b0 = 0, b1 = 0, b2 = 0, last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (type === "rain") {
            b0 = 0.996 * b0 + w * 0.03;
            b1 = 0.982 * b1 + w * 0.032;
            b2 = 0.945 * b2 + w * 0.042;
            out[i] = (b0 + b1 + b2 + w * 0.025) * 0.34;
          } else if (type === "ocean") {
            last = (last + 0.018 * w) / 1.018;
            const env = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin((i / sr) * Math.PI * 0.5 + c * 0.4), 1.5);
            out[i] = last * 2.3 * env;
          } else {
            last = (last + 0.012 * w) / 1.012;
            out[i] = last * 1.9 * (0.55 + 0.45 * Math.sin((i / sr) * Math.PI * 0.5 + c * 0.6));
          }
        }
      }
      const src = ambCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = ambCtx.createGain();
      g.gain.value = ambVol;
      src.connect(g);
      g.connect(ambCtx.destination);
      src.start();
      ambSrc = src;
      ambGain = g;
    } catch {}
  }

  function mountPlayerAmbientMixer() {
    const list = document.querySelector("#playerOptionsModal .action-sheet-list");
    if (!list || document.getElementById("ui85PlayerAmbientBox")) return;
    const box = document.createElement("div");
    box.id = "ui85PlayerAmbientBox";
    box.className = "ui85-amb-box";
    box.innerHTML =
      '<div class="ui85-amb-head"><span>🌧️ صوت طبيعة هادئ مع التلاوة (أوفلاين)</span><span id="ui85AmbVolLbl">14%</span></div>' +
      '<div class="ui85-amb-row">' +
      '  <button type="button" class="ui85-amb-btn active" data-amb="off">إيقاف</button>' +
      '  <button type="button" class="ui85-amb-btn" data-amb="rain">🌧️ مطر</button>' +
      '  <button type="button" class="ui85-amb-btn" data-amb="breeze">🍃 نسيم</button>' +
      '  <button type="button" class="ui85-amb-btn" data-amb="ocean">🌊 بحر</button>' +
      '</div>' +
      '<input type="range" id="ui85AmbVolSlider" min="0.04" max="0.35" step="0.01" value="0.14" style="width:100%;accent-color:var(--gold);" />';
    list.prepend(box);

    box.querySelectorAll("[data-amb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ambMode = btn.dataset.amb || "off";
        box.querySelectorAll("[data-amb]").forEach((b) => b.classList.toggle("active", b === btn));
        if (ambMode === "off") {
          stopAmbientNoise();
          if (typeof window.showToast === "function") window.showToast("تم إيقاف صوت الطبيعة");
        } else {
          startAmbientNoise(ambMode);
          if (typeof window.showToast === "function") window.showToast("🌧️ تم تفعيل صوت الطبيعة الهادئ مع التلاوة ✓");
        }
      });
    });

    box.querySelector("#ui85AmbVolSlider")?.addEventListener("input", (e) => {
      ambVol = Number(e.target.value) || 0.14;
      const lbl = document.getElementById("ui85AmbVolLbl");
      if (lbl) lbl.textContent = Math.round(ambVol * 100) + "%";
      if (ambGain) ambGain.gain.value = ambVol;
    });

    const audioEl = document.getElementById("audioElement");
    if (audioEl && !audioEl.__ui85AmbBound) {
      audioEl.__ui85AmbBound = true;
      audioEl.addEventListener("pause", () => { if (ambGain) ambGain.gain.value = 0.0001; });
      audioEl.addEventListener("play", () => {
        if (ambMode !== "off") {
          if (!ambSrc) startAmbientNoise(ambMode);
          if (ambGain) ambGain.gain.value = ambVol;
        }
      });
    }
  }

  function wireShortcuts() {
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "k" || e.code === "KeyK")) {
        e.preventDefault();
        openSpotlightSearch();
      } else if (e.key === "Escape") {
        document.getElementById("ui85SearchBackdrop")?.classList.add("hidden");
        document.getElementById("ui85LauncherBackdrop")?.classList.add("hidden");
        document.getElementById("ui85ThemePopover")?.classList.add("hidden");
      }
    });
  }

  function boot() {
    injectStyles();
    streamlineNavigation();
    mountSmartDailyCard();
    mountPlayerAmbientMixer();
    wireShortcuts();
    // إعادة التأكيد بعد تحميل الإضافات الأخرى التي تحقن أزراراً في الهيدر
    setTimeout(streamlineNavigation, 600);
    setTimeout(streamlineNavigation, 1800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
