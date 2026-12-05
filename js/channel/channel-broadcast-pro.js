// channel-broadcast-pro.js — حزمة البث الفضائي المتكاملة لقناة منصة تلاوات (Tilawat TV Pro)
// 1) الأذان التلقائي بقطع البث + شاشة الأذان الكاملة + تجربة الأذان من غرفة المشرف
// 2) بطاقة العد التنازلي للصلاة القادمة (بالثواني + تنبيه آخر 10 دقائق)
// 3) شارة المناسبات والمواسم الإسلامية (جمعة مباركة / رمضان / عشر ذي الحجة / نص مخصص)
// 4) تنبيه آيات السجدة الـ 15 تلقائياً (۩ موضع سجدة تلاوة)
// 5) بطاقة الأذكار والتذكيرات العائمة الدورية (صباح / مساء / جمعة / مخصص من المشرف)
// 6) شارة «بعد قليل» قبل انتهاء السورة
// 7) شريط تقدم السورة الذهبي الرقيق
// 8) مؤقت النوم التلفزيوني للمشاهد (15 / 30 / 60 / 120 دقيقة أو نهاية السورة)

(function () {
  "use strict";

  const tvStage = document.getElementById("tvStage");
  const tvAudio = document.getElementById("tvAudio");
  const getActiveTvAudio = () => (typeof window.__TILAWAT_GET_ACTIVE_AUDIO__ === "function" ? window.__TILAWAT_GET_ACTIVE_AUDIO__() : tvAudio) || tvAudio;
  const hud = document.getElementById("viewerHud");
  if (!tvStage || !tvAudio) return;

  // ================= 1. الثوابت الأساسية =================
  const ADHAN_PRESETS = {
    makkah:  { name: "أذان المسجد الحرام", url: "https://cdn.aladhan.com/audio/adhans/a1.mp3" },
    madinah: { name: "أذان المسجد النبوي", url: "https://cdn.aladhan.com/audio/adhans/a2.mp3" },
    afasy:   { name: "أذان مشاري العفاسي", url: "https://cdn.aladhan.com/audio/adhans/a3.mp3" },
    egypt:   { name: "الأذان المصري", url: "https://cdn.aladhan.com/audio/adhans/a4.mp3" },
    aqsa:    { name: "أذان المسجد الأقصى", url: "https://cdn.aladhan.com/audio/adhans/a7.mp3" }
  };

  const PRAYER_LIST = [
    ["Fajr", "الفجر"],
    ["Dhuhr", "الظهر"],
    ["Asr", "العصر"],
    ["Maghrib", "المغرب"],
    ["Isha", "العشاء"]
  ];

  // مواضع السجود الـ 15 في المصحف الشريف
  const SAJDAH_AYAHS = new Set([
    "7:206", "13:15", "16:50", "17:109", "19:58",
    "22:18", "22:77", "25:60", "27:26", "32:15",
    "38:24", "41:38", "53:62", "84:21", "96:19"
  ]);

  const DEFAULT_MORNING = [
    "وقت أذكار الصباح — ابدأ يومك بذكر الله وطمأنينة القلب.",
    "سبحان الله وبحمده، سبحان الله العظيم.",
    "لا حول ولا قوة إلا بالله العلي العظيم.",
    "اللهم بارك لنا في يومنا واجعل القرآن ربيع قلوبنا."
  ];

  const DEFAULT_EVENING = [
    "وقت أذكار المساء — حصّن نفسك وأهلك بذكر الله.",
    "أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه.",
    "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.",
    "اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار."
  ];

  const DEFAULT_FRIDAY = [
    "جمعة مباركة — أكثروا من الصلاة والسلام على رسول الله ﷺ.",
    "تذكير الجمعة: لا تنسَ قراءة سورة الكهف وتحرّي ساعة الإجابة."
  ];

  const DEFAULT_REMINDERS = [
    { tag: "تذكير قرآني", text: "القرآن شفيع لأصحابه يوم القيامة — خصّص ورداً يومياً لا تتركه." },
    { tag: "ذكر وطمأنينة", text: "سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر." },
    { tag: "الصلاة على النبي ﷺ", text: "اللهم صلِّ وسلم وبارك على نبينا محمد وعلى آله وصحبه أجمعين." },
    { tag: "دعاء", text: "اللهم اجعل القرآن العظيم نور صدورنا وجلاء أحزاننا وذهاب همومنا." }
  ];

  // ================= 2. الحالة الداخلية =================
  let cfg = {};
  let prayerInfo = null;
  let adhanAudio = null;
  let isAdhanPlaying = false;
  let lastTriggeredPrayerKey = "";
  let lastTestAdhanTs = 0;
  let cardCycleTimer = null;
  let cardHideTimer = null;
  let cardIndex = 0;

  let sleepEndTimeMs = 0;
  let sleepEndOfSurah = false;
  let sleepCheckInterval = null;

  // ================= 3. حقن التنسيقات والعناصر =================
  function injectStyles() {
    if (document.getElementById("tvBroadcastProCss")) return;
    const st = document.createElement("style");
    st.id = "tvBroadcastProCss";
    st.textContent = `
      .tv-right-corner-stack {
        position: fixed;
        top: calc(74px + env(safe-area-inset-top, 0px));
        right: clamp(14px, 3vw, 34px);
        z-index: 16;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;
        pointer-events: none;
      }

      .tv-seasonal-ribbon {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 13px;
        border-radius: 8px;
        background: var(--pill-bg);
        color: var(--pill-text);
        font-size: clamp(10.5px, 0.95vw, 13.5px);
        font-weight: 800;
        box-shadow: 0 5px 16px rgba(0, 0, 0, 0.32);
        animation: bpFadeIn 0.5s ease;
      }

      .tv-prayer-countdown {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 4px 12px;
        border-radius: 8px;
        background: var(--bar-bg);
        border: 1px solid var(--bar-border);
        color: var(--ayah-color);
        font-size: clamp(10.5px, 0.92vw, 13px);
        font-weight: 700;
        backdrop-filter: blur(8px);
        box-shadow: 0 5px 16px rgba(0, 0, 0, 0.28);
      }
      .tv-prayer-countdown b {
        font-family: monospace;
        color: var(--word-key);
        font-size: 1.08em;
        direction: ltr;
        display: inline-block;
      }
      .tv-prayer-countdown.is-soon {
        border-color: #fde047;
        box-shadow: 0 0 18px rgba(253, 224, 71, 0.42);
        animation: bpPulseSoon 1.4s ease-in-out infinite alternate;
      }
      @keyframes bpPulseSoon {
        from { transform: scale(1); }
        to   { transform: scale(1.04); }
      }

      .tv-sajdah-badge {
        position: fixed;
        top: calc(82px + env(safe-area-inset-top, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 18;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 5px 18px;
        border-radius: 999px;
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #061811;
        font-size: clamp(12px, 1.15vw, 16px);
        font-weight: 800;
        box-shadow: 0 6px 24px rgba(224, 190, 116, 0.45);
        pointer-events: none;
        animation: bpFadeIn 0.45s ease;
      }

      .tv-floating-card {
        position: fixed;
        top: calc(74px + env(safe-area-inset-top, 0px));
        left: clamp(14px, 3vw, 34px);
        z-index: 16;
        width: min(350px, 42vw);
        background: var(--bar-bg);
        border: 1px solid var(--banner-border);
        border-right: 4px solid var(--banner-border);
        border-radius: 12px;
        padding: 10px 14px;
        backdrop-filter: blur(12px);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.38);
        pointer-events: none;
        opacity: 0;
        transform: translateX(-24px);
        transition: opacity 0.55s ease, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .tv-floating-card.is-visible {
        opacity: 1;
        transform: translateX(0);
      }
      .tv-floating-card-tag {
        font-size: 10.5px;
        font-weight: 800;
        color: var(--word-key);
        margin-bottom: 4px;
      }
      .tv-floating-card-txt {
        font-family: "Amiri", "IBM Plex Sans Arabic", serif;
        font-size: clamp(13px, 1.25vw, 17.5px);
        line-height: 1.65;
        color: var(--word-val);
      }

      .tv-upnext-pill {
        position: fixed;
        bottom: calc(122px + env(safe-area-inset-bottom, 0px));
        left: clamp(14px, 3vw, 34px);
        z-index: 18;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 7px 14px;
        border-radius: 10px;
        background: var(--banner-bg);
        border: 1.5px solid var(--banner-border);
        color: var(--banner-text);
        font-size: clamp(11px, 1.05vw, 14.5px);
        font-weight: 700;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
        pointer-events: none;
        animation: bpFadeIn 0.5s ease;
      }
      .tv-upnext-pill .tag {
        background: var(--pill-bg);
        color: var(--pill-text);
        padding: 2px 8px;
        border-radius: 6px;
        font-size: 0.88em;
        font-weight: 800;
      }

      .tv-surah-progress-rail {
        position: fixed;
        left: 0;
        right: 0;
        bottom: clamp(29px, 3.8vh, 38px);
        height: 2.8px;
        background: rgba(255, 255, 255, 0.10);
        z-index: 24;
        pointer-events: none;
      }
      .tv-surah-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, var(--banner-border), #ffffff);
        box-shadow: 0 0 10px var(--banner-border);
        transition: width 0.5s linear;
      }

/* ================= شاشة الأذان السينمائية (فيديو + أشعة نور + كلمات متزامنة) ================= */
      .tv-adhan-overlay {
        position: fixed;
        inset: 0;
        z-index: 85;
        background: #030e0a;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        text-align: center;
        padding: clamp(18px, 3vh, 36px) clamp(18px, 4vw, 48px);
        overflow: hidden;
        animation: bpFadeIn 0.85s ease;
      }
      .adhan-bg-layer {
        position: absolute;
        inset: 0;
        z-index: 0;
        overflow: hidden;
        pointer-events: none;
      }
      .adhan-bg-vid {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0;
        transform: scale(1.04);
        transition: opacity 1.8s ease;
        filter: saturate(1.1) contrast(1.06) brightness(0.68);
      }
      .adhan-bg-vid.is-active {
        opacity: 0.82;
        animation: adhanSlowZoom 28s ease-in-out infinite alternate;
      }
      @keyframes adhanSlowZoom {
        from { transform: scale(1.03); }
        to   { transform: scale(1.13); }
      }
      .adhan-vignette {
        position: absolute;
        inset: 0;
        background: radial-gradient(ellipse at 50% 26%, rgba(224, 190, 116, 0.24) 0%, rgba(4, 20, 15, 0.56) 52%, rgba(2, 9, 7, 0.90) 100%);
      }
      .adhan-god-rays {
        position: absolute;
        top: -20%;
        left: 50%;
        width: 150vmax;
        height: 120vmax;
        transform: translateX(-50%);
        background: repeating-conic-gradient(
          from 0deg at 50% 0%,
          rgba(245, 215, 142, 0.0) 0deg,
          rgba(245, 215, 142, 0.12) 6deg,
          rgba(245, 215, 142, 0.0) 14deg
        );
        filter: blur(18px);
        opacity: 0.72;
        animation: adhanRaysSway 14s ease-in-out infinite alternate;
      }
      @keyframes adhanRaysSway {
        0%   { transform: translateX(-50%) rotate(-7deg); opacity: 0.55; }
        100% { transform: translateX(-50%) rotate(7deg);  opacity: 0.88; }
      }
      .adhan-light-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      .adhan-ornate-frame {
        position: absolute;
        inset: clamp(12px, 2vw, 24px);
        border: 1.5px solid rgba(224, 190, 116, 0.44);
        border-radius: 22px;
        box-shadow: inset 0 0 60px rgba(224, 190, 116, 0.12);
        pointer-events: none;
        z-index: 1;
      }
      .adhan-ornate-frame::before {
        content: "";
        position: absolute;
        inset: 8px;
        border: 1px dashed rgba(224, 190, 116, 0.26);
        border-radius: 16px;
      }

      .adhan-top-bar {
        position: relative;
        z-index: 3;
        width: 100%;
        max-width: 1060px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .adhan-pill-tag {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 15px;
        border-radius: 999px;
        background: rgba(6, 28, 21, 0.74);
        border: 1px solid rgba(224, 190, 116, 0.55);
        color: #f5d78e;
        font-size: clamp(11.5px, 1.1vw, 15px);
        font-weight: 700;
        backdrop-filter: blur(10px);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
      }
      .adhan-live-glow-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #fde047;
        box-shadow: 0 0 14px #fde047;
        animation: bpPulseSoon 1.2s ease-in-out infinite alternate;
      }

      .adhan-center-stage {
        position: relative;
        z-index: 3;
        flex: 1;
        width: 100%;
        max-width: 1020px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(10px, 1.8vh, 20px);
      }
      .adhan-crescent-ring {
        position: relative;
        width: clamp(74px, 9.5vh, 108px);
        height: clamp(74px, 9.5vh, 108px);
        display: grid;
        place-items: center;
        color: #fde68a;
        filter: drop-shadow(0 0 28px rgba(245, 215, 142, 0.58));
      }
      .adhan-ring-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        animation: adhanSpinSlow 26s linear infinite;
      }
      @keyframes adhanSpinSlow { to { transform: rotate(360deg); } }

      .adhan-title {
        font-family: "Amiri", serif;
        font-size: clamp(24px, 3.2vw, 44px);
        font-weight: 700;
        color: #f5d78e;
        text-shadow: 0 4px 26px rgba(0, 0, 0, 0.72), 0 0 22px rgba(245, 215, 142, 0.32);
        line-height: 1.25;
      }
      .adhan-sub {
        font-size: clamp(13px, 1.3vw, 18px);
        color: rgba(247, 243, 232, 0.9);
        font-weight: 600;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
      }

      .adhan-phrase-card {
        position: relative;
        width: 100%;
        max-width: 880px;
        padding: clamp(18px, 3.2vh, 36px) clamp(20px, 4vw, 48px);
        border-radius: 24px;
        background: linear-gradient(155deg, rgba(8, 34, 25, 0.68), rgba(3, 14, 10, 0.80));
        border: 1.5px solid rgba(224, 190, 116, 0.54);
        backdrop-filter: blur(12px);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.52), 0 0 44px rgba(224, 190, 116, 0.20);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        overflow: hidden;
      }
      .adhan-phrase-card::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(110deg, transparent 28%, rgba(255, 244, 204, 0.14) 50%, transparent 72%);
        transform: translateX(130%);
        animation: adhanSheen 6s ease-in-out infinite;
        pointer-events: none;
      }
      @keyframes adhanSheen {
        0%, 62% { transform: translateX(130%); }
        100%    { transform: translateX(-130%); }
      }
      .adhan-live-phrase {
        font-family: "Amiri Quran", "Amiri", serif;
        font-size: clamp(30px, 5vw, 70px);
        line-height: 1.65;
        color: #fffdf5;
        text-shadow: 0 0 32px rgba(245, 215, 142, 0.62), 0 5px 22px rgba(0, 0, 0, 0.75);
        min-height: 1.7em;
        transition: opacity 0.3s ease, transform 0.3s ease;
      }
      .adhan-live-phrase.is-switching {
        opacity: 0;
        transform: translateY(10px) scale(0.97);
      }
      .adhan-phrase-word {
        display: inline-block;
        margin: 0 0.12em;
        transition: color 0.35s ease, text-shadow 0.35s ease, opacity 0.35s ease;
      }
      .adhan-phrase-word.is-lit {
        color: #fde68a;
        text-shadow: 0 0 28px rgba(253, 224, 71, 0.88), 0 4px 16px rgba(0, 0, 0, 0.7);
      }
      .adhan-phrase-word.is-dim {
        opacity: 0.42;
      }
      .adhan-echo-hint {
        font-size: clamp(12px, 1.2vw, 16.5px);
        color: #a7f3d0;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(52, 211, 153, 0.38);
        padding: 4px 16px;
        border-radius: 999px;
        font-weight: 700;
      }
      .adhan-eq-wave {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 24px;
        margin-top: 2px;
      }
      .adhan-eq-wave span {
        width: 3.5px;
        height: 6px;
        border-radius: 99px;
        background: linear-gradient(180deg, #fde68a, #c59843);
        animation: adhanEqPulse 1.1s ease-in-out infinite alternate;
      }
      @keyframes adhanEqPulse {
        0%   { height: 5px;  opacity: 0.42; }
        100% { height: 22px; opacity: 1; }
      }

      .adhan-dua-box {
        max-width: 820px;
        font-family: "Amiri", serif;
        font-size: clamp(20px, 2.4vw, 34px);
        line-height: 1.95;
        color: #fefbf2;
        background: rgba(5, 22, 16, 0.78);
        border: 1.5px solid rgba(224, 190, 116, 0.58);
        border-radius: 20px;
        padding: 20px 28px;
        backdrop-filter: blur(12px);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.52);
      }

      .adhan-bottom-bar {
        position: relative;
        z-index: 3;
        width: 100%;
        max-width: 880px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .adhan-prog-row {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 10px;
        direction: ltr;
        font-family: monospace;
        font-size: 12.5px;
        color: #f5d78e;
      }
      .adhan-prog-track {
        flex: 1;
        height: 5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        overflow: hidden;
      }
      .adhan-prog-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #c59843, #fde68a, #ffffff);
        box-shadow: 0 0 14px rgba(253, 230, 138, 0.8);
        transition: width 0.25s linear;
      }
      .adhan-actions-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .adhan-skip-btn {
        border: 1px solid rgba(224, 190, 116, 0.55);
        background: rgba(6, 26, 20, 0.72);
        color: #f5d78e;
        padding: 7px 18px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: background 0.16s ease, transform 0.12s ease;
      }
      .adhan-skip-btn:hover { background: rgba(224, 190, 116, 0.22); }
      .adhan-skip-btn:active { transform: scale(0.96); }

      .tv-sleep-done-overlay {
        position: fixed;
        inset: 0;
        z-index: 88;
        background: rgba(2, 10, 8, 0.94);
        backdrop-filter: blur(12px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        text-align: center;
        padding: 20px;
      }

      @keyframes bpFadeIn {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      @media (max-width: 720px) {
        .tv-right-corner-stack { top: calc(56px + env(safe-area-inset-top, 0px)); right: 10px; }
        .tv-floating-card { width: min(290px, 84vw); left: 50%; top: calc(108px + env(safe-area-inset-top, 0px)); transform: translate(-50%, -10px); }
        .tv-floating-card.is-visible { transform: translate(-50%, 0); }
        .tv-upnext-pill { bottom: 96px; left: 10px; font-size: 11px; }
      }
    `;
    document.head.appendChild(st);
  }

  function mountDOM() {
    injectStyles();

    if (!document.getElementById("tvRightCornerStack")) {
      const stack = document.createElement("div");
      stack.id = "tvRightCornerStack";
      stack.className = "tv-right-corner-stack";
      stack.innerHTML = `
        <div id="tvSeasonalRibbon" class="tv-seasonal-ribbon hidden"></div>
        <div id="tvPrayerCountdown" class="tv-prayer-countdown hidden">
          <span id="tvNextPrayerName">الصلاة القادمة</span>
          <b id="tvNextPrayerClock">00:00:00</b>
        </div>
      `;
      tvStage.appendChild(stack);
    }

    if (!document.getElementById("tvSajdahBadge")) {
      const sb = document.createElement("div");
      sb.id = "tvSajdahBadge";
      sb.className = "tv-sajdah-badge hidden";
      sb.innerHTML = `<span>۩</span><span>موضع سجدة تلاوة</span>`;
      tvStage.appendChild(sb);
    }

    if (!document.getElementById("tvFloatingCard")) {
      const fc = document.createElement("div");
      fc.id = "tvFloatingCard";
      fc.className = "tv-floating-card";
      fc.innerHTML = `
        <div class="tv-floating-card-tag" id="tvFloatingCardTag">أذكار</div>
        <div class="tv-floating-card-txt" id="tvFloatingCardTxt"></div>
      `;
      tvStage.appendChild(fc);
    }

    if (!document.getElementById("tvUpNextPill")) {
      const up = document.createElement("div");
      up.id = "tvUpNextPill";
      up.className = "tv-upnext-pill hidden";
      up.innerHTML = `<span class="tag">بعد قليل</span><span id="tvUpNextText"></span>`;
      tvStage.appendChild(up);
    }

    if (!document.getElementById("tvSurahProgressRail")) {
      const rail = document.createElement("div");
      rail.id = "tvSurahProgressRail";
      rail.className = "tv-surah-progress-rail hidden";
      rail.innerHTML = `<div class="tv-surah-progress-fill" id="tvSurahProgressFill"></div>`;
      tvStage.appendChild(rail);
    }

if (!document.getElementById("tvAdhanOverlay")) {
      const eqSpans = Array.from({ length: 18 }, (_, i) => {
        const d = ((i * 0.11) % 1.0).toFixed(2);
        const dur = (0.72 + (i % 5) * 0.16).toFixed(2);
        return `<span style="animation-delay:${d}s; animation-duration:${dur}s;"></span>`;
      }).join("");

      const ov = document.createElement("div");
      ov.id = "tvAdhanOverlay";
      ov.className = "tv-adhan-overlay hidden";
      ov.innerHTML = `
        <div class="adhan-bg-layer">
          <video id="adhanBgVidA" class="adhan-bg-vid" muted loop playsinline crossorigin="anonymous"></video>
          <video id="adhanBgVidB" class="adhan-bg-vid" muted loop playsinline crossorigin="anonymous"></video>
          <div class="adhan-vignette"></div>
          <div class="adhan-god-rays"></div>
          <canvas id="adhanLightCanvas" class="adhan-light-canvas"></canvas>
        </div>
        <div class="adhan-ornate-frame"></div>

        <div class="adhan-top-bar">
          <div class="adhan-pill-tag">
            <span class="adhan-live-glow-dot"></span>
            <span>منصة تلاوات • رفع الأذان المباشر</span>
          </div>
          <div class="adhan-pill-tag" id="adhanSceneTag">🎬 أجواء هادئة</div>
        </div>

        <div class="adhan-center-stage">
          <div class="adhan-crescent-ring">
            <svg class="adhan-ring-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <rect x="20" y="20" width="60" height="60" rx="5" stroke="currentColor" stroke-width="1.8" opacity="0.85" />
              <rect x="20" y="20" width="60" height="60" rx="5" transform="rotate(45 50 50)" stroke="currentColor" stroke-width="1.8" opacity="0.85" />
              <circle cx="50" cy="50" r="44" stroke="currentColor" stroke-width="1" stroke-dasharray="4 4" opacity="0.55" />
            </svg>
            <svg viewBox="0 0 24 24" width="38" height="38" fill="currentColor" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </div>

          <div>
            <div class="adhan-title" id="adhanOverlayTitle">حان الآن موعد الأذان</div>
            <div class="adhan-sub" id="adhanOverlaySub">حسب التوقيت المحلي</div>
          </div>

          <div class="adhan-phrase-card" id="adhanPhraseCard">
            <div class="adhan-live-phrase" id="adhanLivePhrase">اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ</div>
            <div class="adhan-echo-hint" id="adhanEchoHint">ردِّد مع المؤذن</div>
            <div class="adhan-eq-wave">${eqSpans}</div>
          </div>

          <div class="adhan-dua-box hidden" id="adhanDuaBox">
            اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.
          </div>
        </div>

        <div class="adhan-bottom-bar">
          <div class="adhan-prog-row">
            <span id="adhanTimeCur">00:00</span>
            <div class="adhan-prog-track"><div class="adhan-prog-fill" id="adhanProgFill"></div></div>
            <span id="adhanTimeTot">--:--</span>
          </div>
          <div class="adhan-actions-row">
            <button type="button" class="adhan-skip-btn" id="btnSwitchAdhanScene">🎬 تغيير مشهد الفيديو</button>
            <button type="button" class="adhan-skip-btn" id="btnSkipAdhan">تخطي والعودة للتلاوة ✕</button>
          </div>
        </div>
      `;
      document.body.appendChild(ov);
      document.getElementById("btnSkipAdhan").addEventListener("click", stopAdhanAndResume);
      document.getElementById("btnSwitchAdhanScene").addEventListener("click", () => nextAdhanScene());
    }

    if (!document.getElementById("tvSleepDoneOverlay")) {
      const sd = document.createElement("div");
      sd.id = "tvSleepDoneOverlay";
      sd.className = "tv-sleep-done-overlay hidden";
      sd.innerHTML = `
        <div style="font-family:'Amiri',serif; font-size:34px; color:#f5d78e;">تصبح على خير 🌙</div>
        <div style="font-size:14px; color:rgba(247,243,232,0.75);">تم إيقاف البث تلقائياً حسب مؤقت النوم.</div>
        <button type="button" class="start-play-btn" id="btnResumeAfterSleep" style="max-width:260px; padding:11px; font-size:14px;">▶ استئناف المشاهدة</button>
      `;
      document.body.appendChild(sd);
      document.getElementById("btnResumeAfterSleep").addEventListener("click", () => {
        sd.classList.add("hidden");
        getActiveTvAudio().volume = 1;
        window.TilawatChannelBridge?.togglePlay?.();
      });
    }

    mountSleepTimerUI();
  }

  // ================= 4. مؤقت النوم التلفزيوني =================
  function mountSleepTimerUI() {
    if (!hud || document.getElementById("hudSleepBtn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "hudSleepBtn";
    btn.className = "hud-btn";
    btn.title = "مؤقت النوم التلفزيوني";
    btn.innerHTML = `<svg class="hud-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span id="hudSleepLabel">مؤقت</span>`;
    hud.appendChild(btn);

    const modal = document.createElement("div");
    modal.id = "tvSleepModal";
    modal.className = "personal-modal hidden";
    modal.innerHTML = `
      <div class="personal-card" style="max-width:400px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>🌙 مؤقت النوم التلفزيوني</h3>
          <button type="button" class="hud-btn" id="closeTvSleepBtn">✕</button>
        </div>
        <p style="font-size:12px; color:rgba(247,243,232,0.75);">يُخفّض الصوت تدريجياً ويوقف البث تلقائياً عند انتهاء الوقت.</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
          <button type="button" class="hud-btn" data-sleep-min="15" style="justify-content:center; padding:10px;">15 دقيقة</button>
          <button type="button" class="hud-btn" data-sleep-min="30" style="justify-content:center; padding:10px;">30 دقيقة</button>
          <button type="button" class="hud-btn" data-sleep-min="60" style="justify-content:center; padding:10px;">60 دقيقة</button>
          <button type="button" class="hud-btn" data-sleep-min="120" style="justify-content:center; padding:10px;">ساعتان (120 د)</button>
        </div>
        <button type="button" class="hud-btn" id="btnSleepEndSurah" style="justify-content:center; padding:10px; border-color:#e0be74; color:#f3d27a;">📖 عند انتهاء السورة الحالية</button>
        <button type="button" class="hud-btn" id="btnSleepCancel" style="justify-content:center; padding:9px; color:#fca5a5; border-color:rgba(248,113,113,0.4);">✕ إلغاء المؤقت</button>
      </div>
    `;
    document.body.appendChild(modal);

    btn.addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("closeTvSleepBtn").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

    modal.querySelectorAll("[data-sleep-min]").forEach((b) => {
      b.addEventListener("click", () => {
        const mins = Number(b.dataset.sleepMin);
        sleepEndOfSurah = false;
        sleepEndTimeMs = Date.now() + mins * 60 * 1000;
        startSleepTicker();
        modal.classList.add("hidden");
        window.TilawatChannelBridge?.notify(`🌙 تم ضبط مؤقت النوم على ${mins} دقيقة`);
      });
    });

    document.getElementById("btnSleepEndSurah").addEventListener("click", () => {
      sleepEndTimeMs = 0;
      sleepEndOfSurah = true;
      updateSleepHudLabel();
      modal.classList.add("hidden");
      window.TilawatChannelBridge?.notify("🌙 سيتوقف البث تلقائياً عند انتهاء السورة الحالية");
    });

    document.getElementById("btnSleepCancel").addEventListener("click", () => {
      cancelSleepTimer();
      modal.classList.add("hidden");
      window.TilawatChannelBridge?.notify("تم إلغاء مؤقت النوم");
    });
  }

  function updateSleepHudLabel() {
    const lbl = document.getElementById("hudSleepLabel");
    const btn = document.getElementById("hudSleepBtn");
    if (!lbl || !btn) return;
    if (sleepEndOfSurah) {
      lbl.textContent = "نهاية السورة";
      btn.style.borderColor = "#fde047";
      btn.style.color = "#fde047";
    } else if (sleepEndTimeMs > Date.now()) {
      const remSec = Math.ceil((sleepEndTimeMs - Date.now()) / 1000);
      const m = Math.floor(remSec / 60);
      const s = remSec % 60;
      lbl.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      btn.style.borderColor = "#fde047";
      btn.style.color = "#fde047";
    } else {
      lbl.textContent = "مؤقت";
      btn.style.borderColor = "";
      btn.style.color = "";
    }
  }

  function cancelSleepTimer() {
    sleepEndTimeMs = 0;
    sleepEndOfSurah = false;
    clearInterval(sleepCheckInterval);
    sleepCheckInterval = null;
    updateSleepHudLabel();
  }

  function executeSleepShutdown() {
    cancelSleepTimer();
    const startVol = getActiveTvAudio().volume || 1;
    let step = 0;
    const fade = setInterval(() => {
      step++;
      getActiveTvAudio().volume = Math.max(0, startVol * (1 - step / 15));
      if (step >= 15) {
        clearInterval(fade);
        getActiveTvAudio().pause();
        getActiveTvAudio().volume = 1;
        document.getElementById("tvSleepDoneOverlay")?.classList.remove("hidden");
      }
    }, 160);
  }

  function startSleepTicker() {
    clearInterval(sleepCheckInterval);
    updateSleepHudLabel();
    sleepCheckInterval = setInterval(() => {
      if (sleepEndTimeMs > 0 && Date.now() >= sleepEndTimeMs) executeSleepShutdown();
      else updateSleepHudLabel();
    }, 1000);
  }

  // ================= 5. العد التنازلي للصلاة + الأذان التلقائي بقطع البث =================
  function computeNextPrayer() {
    const timings = prayerInfo?.timings;
    if (!timings) return null;
    const now = new Date();
    const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    for (const [key, arName] of PRAYER_LIST) {
      const str = timings[key];
      if (!str) continue;
      const [hh, mm] = str.split(":").map(Number);
      if (!isFinite(hh) || !isFinite(mm)) continue;
      const pSec = hh * 3600 + mm * 60;
      const diff = pSec - nowSec;
      if (diff >= -2 && diff <= 2) return { key, arName, diffSec: 0, isNow: true };
      if (diff > 0) return { key, arName, diffSec: diff, isNow: false };
    }

    const fajr = timings.Fajr;
    if (fajr) {
      const [hh, mm] = fajr.split(":").map(Number);
      if (isFinite(hh)) {
        return { key: "Fajr", arName: "الفجر", diffSec: (24 * 3600 - nowSec) + (hh * 3600 + mm * 60), isNow: false };
      }
    }
    return null;
  }

  function fmtHMS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  function tickPrayerClockAndAdhan() {
    const pill = document.getElementById("tvPrayerCountdown");
    const nameEl = document.getElementById("tvNextPrayerName");
    const clkEl = document.getElementById("tvNextPrayerClock");
    if (!pill || !prayerInfo?.timings) return;

    const showPill = cfg.showPrayerCountdown !== false && cfg.showPrayerTimes !== false;
    const next = computeNextPrayer();
    if (!next) { pill.classList.add("hidden"); return; }

    pill.classList.toggle("hidden", !showPill);
    nameEl.textContent = `${next.arName} بعد`;
    clkEl.textContent = fmtHMS(next.diffSec);
    pill.classList.toggle("is-soon", next.diffSec <= 600);

    const todayTag = `${new Date().toISOString().slice(0, 10)}_${next.key}`;
    if (next.isNow && cfg.autoAdhanEnabled !== false && !isAdhanPlaying && lastTriggeredPrayerKey !== todayTag) {
      lastTriggeredPrayerKey = todayTag;
      if (window.TilawatChannelBridge?.isStarted?.()) triggerAdhanSequence(next.arName);
    }
  }
  setInterval(tickPrayerClockAndAdhan, 1000);

// الـ 10 فيديوهات المرفوعة على Cloudinary لتشغيلها كخلفية سينمائية متبدلة أثناء الأذان
  const ADHAN_VIDEOS = [
    { label: "شلال ومياه جارية", url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373831/j1yxlwgs70cclte8mqmz.mp4" },
    { label: "بحر وغروب هادئ",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373835/xykpkyjv2tkduxp5viby.mp4" },
    { label: "مطر حقيقي وسكينة", url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373842/uuy6mmuwdhuyhe6ttcex.mp4" },
    { label: "سحاب وسماء صافية", url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373848/yfjt2ns2vavnkgcbgexq.mp4" },
    { label: "غابة وأشجار",      url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373852/ohcknmg9ety7fugvemv1.mp4" },
    { label: "ليل ونجوم",        url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373861/y0nhmdlp9wdiumtebzmc.mp4" },
    { label: "جبال وضباب",       url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373870/allr5u8dkxvfmcbaja25.mp4" },
    { label: "صحراء وغسق",       url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373875/a5kwkcpxcukcb6olvcnc.mp4" },
    { label: "خريف وأوراق",      url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373881/m9ydy4qrschjv5p66nfo.mp4" },
    { label: "أجواء هادئة",      url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373887/s2pqng8kz2gwsgvc3ax4.mp4" }
  ];

  function getAdhanVideoPlaylist(prayerName) {
    const p = String(prayerName || "");
    let order = [5, 2, 3, 6, 9, 1, 0, 7, 4, 8];
    if (p.includes("الفجر"))       order = [3, 6, 0, 9, 5, 2, 4, 1, 7, 8];
    else if (p.includes("الظهر"))  order = [0, 3, 4, 6, 9, 1, 8, 2, 7, 5];
    else if (p.includes("العصر"))  order = [8, 6, 9, 1, 7, 0, 4, 3, 2, 5];
    else if (p.includes("المغرب")) order = [1, 7, 8, 9, 5, 6, 3, 2, 0, 4];
    else if (p.includes("العشاء")) order = [5, 2, 9, 7, 6, 1, 3, 0, 4, 8];
    return order.map((idx) => ADHAN_VIDEOS[idx]);
  }

  function buildAdhanPhrases(isFajr) {
    const list = [
      { text: "اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ", weight: 1.05, hint: "ردِّد مع المؤذن: الله أكبر ، الله أكبر" },
      { text: "اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ", weight: 1.05, hint: "ردِّد مع المؤذن: الله أكبر ، الله أكبر" },
      { text: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ", weight: 1.35, hint: "ردِّد مع المؤذن: أشهد أن لا إله إلا الله" },
      { text: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ", weight: 1.35, hint: "ردِّد مع المؤذن: أشهد أن لا إله إلا الله" },
      { text: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ", weight: 1.45, hint: "ردِّد مع المؤذن: أشهد أن محمداً رسول الله" },
      { text: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ", weight: 1.45, hint: "ردِّد مع المؤذن: أشهد أن محمداً رسول الله" },
      { text: "حَيَّ عَلَى الصَّلَاةِ", weight: 1.30, hint: "السُّنَّة أن تقول: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ" },
      { text: "حَيَّ عَلَى الصَّلَاةِ", weight: 1.30, hint: "السُّنَّة أن تقول: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ" },
      { text: "حَيَّ عَلَى الْفَلَاحِ", weight: 1.30, hint: "السُّنَّة أن تقول: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ" },
      { text: "حَيَّ عَلَى الْفَلَاحِ", weight: 1.30, hint: "السُّنَّة أن تقول: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ" }
    ];
    if (isFajr) {
      list.push(
        { text: "الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ", weight: 1.25, hint: "ردِّد مع المؤذن: الصلاة خير من النوم" },
        { text: "الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ", weight: 1.25, hint: "ردِّد مع المؤذن: الصلاة خير من النوم" }
      );
    }
    list.push(
      { text: "اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ", weight: 1.0, hint: "ردِّد مع المؤذن: الله أكبر ، الله أكبر" },
      { text: "لَا إِلَٰهَ إِلَّا اللَّهُ", weight: 1.25, hint: "ردِّد مع المؤذن: لا إله إلا الله" }
    );
    const totalW = list.reduce((s, x) => s + x.weight, 0);
    let acc = 0;
    return list.map((item) => {
      const start = acc / totalW;
      acc += item.weight;
      const end = acc / totalW;
      return { ...item, start, end };
    });
  }

  let adhanDuaTimer = null;
  let adhanVidCycleTimer = null;
  let adhanSyncTimer = null;
  let adhanLightRaf = null;
  let adhanPlaylist = [];
  let adhanVidIdx = 0;
  let adhanActiveSlot = "A";
  let adhanPhrases = [];
  let lastAdhanPhraseIdx = -1;
  let adhanStartWallMs = 0;
  let wasPlayingBeforeAdhan = false;

  function fmtMS(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function startAdhanLightParticles() {
    const cvs = document.getElementById("adhanLightCanvas");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cvs.width = Math.max(320, Math.floor(window.innerWidth * dpr));
    cvs.height = Math.max(240, Math.floor(window.innerHeight * dpr));

    const motes = Array.from({ length: 42 }, (_, i) => ({
      rx: ((i * 67 + 13) % 100) / 100,
      ry: ((i * 43 + 19) % 100) / 100,
      r: 1.8 + (i % 4) * 1.4,
      sp: 0.3 + (i % 5) * 0.16,
      ph: i * 1.2
    }));

    const loop = (now) => {
      if (!isAdhanPlaying) { adhanLightRaf = null; return; }
      adhanLightRaf = requestAnimationFrame(loop);
      const W = cvs.width, H = cvs.height, t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const m of motes) {
        const x = (W * m.rx + Math.sin(t * m.sp + m.ph) * 55 + W) % W;
        const y = ((H * m.ry - t * (18 + m.sp * 26)) % H + H) % H;
        const a = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin(t * 2.4 + m.ph));
        const rad = m.r * 4.5;
        const g = ctx.createRadialGradient(x, y, 0.5, x, y, rad);
        g.addColorStop(0, "rgba(253, 230, 138, 0.95)");
        g.addColorStop(1, "rgba(253, 230, 138, 0)");
        ctx.globalAlpha = a * 0.72;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    cancelAnimationFrame(adhanLightRaf);
    adhanLightRaf = requestAnimationFrame(loop);
  }

  function showAdhanVideoAt(idx) {
    if (!adhanPlaylist.length) return;
    adhanVidIdx = ((idx % adhanPlaylist.length) + adhanPlaylist.length) % adhanPlaylist.length;
    const item = adhanPlaylist[adhanVidIdx];
    const vidA = document.getElementById("adhanBgVidA");
    const vidB = document.getElementById("adhanBgVidB");
    if (!vidA || !vidB) return;

    const nextSlot = adhanActiveSlot === "A" ? "B" : "A";
    const incoming = nextSlot === "A" ? vidA : vidB;
    const outgoing = nextSlot === "A" ? vidB : vidA;

    incoming.src = item.url;
    incoming.load();
    incoming.play().then(() => {
      incoming.classList.add("is-active");
      outgoing.classList.remove("is-active");
      adhanActiveSlot = nextSlot;
      const lbl = document.getElementById("adhanSceneTag");
      if (lbl) lbl.textContent = `🎬 ${item.label}`;
    }).catch(() => {});
  }

  function nextAdhanScene() {
    showAdhanVideoAt(adhanVidIdx + 1);
  }

  function renderAdhanPhraseByProgress(progress) {
    if (!adhanPhrases.length) return;
    const p = Math.max(0, Math.min(0.999, progress));
    let idx = adhanPhrases.findIndex((item) => p >= item.start && p < item.end);
    if (idx < 0) idx = adhanPhrases.length - 1;

    const phraseObj = adhanPhrases[idx];
    const phraseEl = document.getElementById("adhanLivePhrase");
    const hintEl = document.getElementById("adhanEchoHint");
    if (!phraseEl) return;

    const localProg = Math.max(0, Math.min(1, (p - phraseObj.start) / Math.max(0.01, phraseObj.end - phraseObj.start)));
    const words = phraseObj.text.split(/\s+/).filter(Boolean);
    const activeW = Math.min(words.length - 1, Math.floor(localProg * words.length));

    if (idx !== lastAdhanPhraseIdx) {
      lastAdhanPhraseIdx = idx;
      phraseEl.classList.add("is-switching");
      setTimeout(() => {
        if (!isAdhanPlaying) return;
        phraseEl.innerHTML = words.map((w, wi) =>
          `<span class="adhan-phrase-word ${wi <= activeW ? "is-lit" : "is-dim"}">${w}</span>`
        ).join(" ");
        if (hintEl) hintEl.textContent = phraseObj.hint;
        phraseEl.classList.remove("is-switching");
      }, 220);
    } else {
      const spans = phraseEl.querySelectorAll(".adhan-phrase-word");
      spans.forEach((sp, wi) => {
        sp.classList.toggle("is-lit", wi <= activeW);
        sp.classList.toggle("is-dim", wi > activeW);
      });
    }
  }

  async function triggerAdhanSequence(prayerName = "الصلاة") {
    if (isAdhanPlaying) return;
    isAdhanPlaying = true;

    const ov = document.getElementById("tvAdhanOverlay");
    const title = document.getElementById("adhanOverlayTitle");
    const sub = document.getElementById("adhanOverlaySub");
    const phraseCard = document.getElementById("adhanPhraseCard");
    const duaBox = document.getElementById("adhanDuaBox");
    const muezzinKey = cfg.adhanMuezzin || "makkah";
    const mInfo = ADHAN_PRESETS[muezzinKey] || ADHAN_PRESETS.makkah;
    const customAdhanUrl = String(cfg.customAdhanUrl || "").trim();

    const isFajr = String(prayerName).includes("الفجر");
    adhanPhrases = buildAdhanPhrases(isFajr);
    lastAdhanPhraseIdx = -1;
    adhanStartWallMs = Date.now();

    title.textContent = `حان الآن موعد أذان ${prayerName}`;
    sub.textContent = `بتوقيت ${cfg.prayerCityLabel || "القاهرة"} • ${customAdhanUrl ? "أذان مخصص" : mInfo.name}`;
    phraseCard?.classList.remove("hidden");
    duaBox?.classList.add("hidden");
    ov.classList.remove("hidden");

    adhanPlaylist = getAdhanVideoPlaylist(prayerName);
    adhanVidIdx = 0;
    showAdhanVideoAt(0);
    clearInterval(adhanVidCycleTimer);
    adhanVidCycleTimer = setInterval(() => showAdhanVideoAt(adhanVidIdx + 1), 24000);
    startAdhanLightParticles();
    renderAdhanPhraseByProgress(0);

    wasPlayingBeforeAdhan = !getActiveTvAudio().paused;
    const origVol = getActiveTvAudio().volume || 1;
    if (wasPlayingBeforeAdhan) {
      for (let i = 1; i <= 10; i++) {
        getActiveTvAudio().volume = Math.max(0, origVol * (1 - i / 10));
        await new Promise((r) => setTimeout(r, 110));
      }
      getActiveTvAudio().pause();
      getActiveTvAudio().volume = origVol;
    }

    if (!adhanAudio) adhanAudio = new Audio();
    adhanAudio.pause();

    const urlsToTry = [customAdhanUrl, mInfo.url].filter(Boolean);
    let played = false;
    for (const url of urlsToTry) {
      if (!isAdhanPlaying) return;
      try {
        adhanAudio.src = url;
        await adhanAudio.play();
        played = true;
        break;
      } catch {}
    }

    clearInterval(adhanSyncTimer);
    adhanSyncTimer = setInterval(() => {
      if (!isAdhanPlaying) return;
      const cur = adhanAudio?.currentTime || ((Date.now() - adhanStartWallMs) / 1000);
      const dur = (adhanAudio && isFinite(adhanAudio.duration) && adhanAudio.duration > 10) ? adhanAudio.duration : 165;
      const prog = Math.max(0, Math.min(1, cur / dur));
      renderAdhanPhraseByProgress(prog);

      const fill = document.getElementById("adhanProgFill");
      const curEl = document.getElementById("adhanTimeCur");
      const totEl = document.getElementById("adhanTimeTot");
      if (fill) fill.style.width = `${(prog * 100).toFixed(1)}%`;
      if (curEl) curEl.textContent = fmtMS(cur);
      if (totEl) totEl.textContent = isFinite(adhanAudio?.duration) && adhanAudio.duration > 10 ? fmtMS(adhanAudio.duration) : "--:--";
    }, 200);

    const showDuaThenResume = () => {
      if (!isAdhanPlaying) return;
      clearInterval(adhanSyncTimer);
      title.textContent = "دعاء ما بعد الأذان";
      sub.textContent = "تقبّل الله طاعتكم";
      phraseCard?.classList.add("hidden");
      duaBox?.classList.remove("hidden");
      clearTimeout(adhanDuaTimer);
      adhanDuaTimer = setTimeout(stopAdhanAndResume, 14000);
    };

    if (played) {
      adhanAudio.onended = showDuaThenResume;
      adhanAudio.onerror = showDuaThenResume;
    } else {
      clearTimeout(adhanDuaTimer);
      adhanDuaTimer = setTimeout(showDuaThenResume, 14000);
    }
  }

  function stopAdhanAndResume() {
    if (!isAdhanPlaying) return;
    isAdhanPlaying = false;
    clearTimeout(adhanDuaTimer);
    clearInterval(adhanVidCycleTimer);
    clearInterval(adhanSyncTimer);
    cancelAnimationFrame(adhanLightRaf);
    adhanLightRaf = null;

    ["adhanBgVidA", "adhanBgVidB"].forEach((id) => {
      const v = document.getElementById(id);
      if (v) { v.pause(); v.classList.remove("is-active"); v.removeAttribute("src"); }
    });

    if (adhanAudio) {
      adhanAudio.onended = null;
      adhanAudio.onerror = null;
      adhanAudio.pause();
      adhanAudio.removeAttribute("src");
    }
    document.getElementById("tvAdhanOverlay")?.classList.add("hidden");

    if (wasPlayingBeforeAdhan) {
      getActiveTvAudio().volume = 0.05;
      getActiveTvAudio().play().catch(() => {});
      let step = 0;
      const up = setInterval(() => {
        step++;
        getActiveTvAudio().volume = Math.min(1, step / 12);
        if (step >= 12) clearInterval(up);
      }, 110);
    }
  }

  // ================= 6. البطاقة العائمة الدورية (أذكار + تذكيرات + عبارات المشرف) =================
  function pickNextFloatingCard() {
    const showAdhkar = cfg.showAdhkarCard !== false;
    const showHadith = cfg.showHadithCard !== false;
    if (!showAdhkar && !showHadith) return null;

    const now = new Date();
    const hour = now.getHours();
    const isFriday = now.getDay() === 5;
    const pool = [];

    if (Array.isArray(cfg.customCardNotes) && cfg.customCardNotes.length) {
      cfg.customCardNotes.filter(Boolean).forEach((t) => pool.push({ tag: "✨ تذكير القناة", text: t }));
    }

    if (showAdhkar) {
      if (hour >= 4 && hour < 12) {
        DEFAULT_MORNING.forEach((t) => pool.push({ tag: "☀️ أذكار الصباح", text: t }));
      } else if (hour >= 15 && hour < 21) {
        DEFAULT_EVENING.forEach((t) => pool.push({ tag: "🌇 أذكار المساء", text: t }));
      } else {
        DEFAULT_MORNING.slice(1).concat(DEFAULT_EVENING.slice(1)).forEach((t) => pool.push({ tag: "📿 ذكر وطمأنينة", text: t }));
      }
      if (isFriday) {
        DEFAULT_FRIDAY.forEach((t) => pool.push({ tag: "🕌 نور يوم الجمعة", text: t }));
      }
    }

    if (showHadith) {
      DEFAULT_REMINDERS.forEach((h) => pool.push({ tag: `✨ ${h.tag}`, text: h.text }));
    }

    if (!pool.length) return null;
    const item = pool[cardIndex % pool.length];
    cardIndex++;
    return item;
  }

  function showFloatingCardOnce() {
    if (isAdhanPlaying) return;
    const card = document.getElementById("tvFloatingCard");
    if (!card) return;
    const item = pickNextFloatingCard();
    if (!item) { card.classList.remove("is-visible"); return; }

    document.getElementById("tvFloatingCardTag").textContent = item.tag;
    document.getElementById("tvFloatingCardTxt").textContent = item.text;
    card.classList.add("is-visible");

    clearTimeout(cardHideTimer);
    cardHideTimer = setTimeout(() => card.classList.remove("is-visible"), 12000);
  }

  function restartFloatingCardSchedule() {
    clearInterval(cardCycleTimer);
    clearTimeout(cardHideTimer);
    const card = document.getElementById("tvFloatingCard");
    if (cfg.showAdhkarCard === false && cfg.showHadithCard === false) {
      card?.classList.remove("is-visible");
      return;
    }
    const intervalMs = Math.max(25, Number(cfg.cardsIntervalSec) || 75) * 1000;
    cardCycleTimer = setInterval(showFloatingCardOnce, intervalMs);
    cardHideTimer = setTimeout(showFloatingCardOnce, 12000);
  }

  // ================= 7. شارة المناسبات والمواسم =================
  function applySeasonalRibbon() {
    const el = document.getElementById("tvSeasonalRibbon");
    if (!el) return;
    const mode = cfg.seasonalBadge || "auto_friday";
    let text = "";
    if (mode === "auto_friday") {
      if (new Date().getDay() === 5) text = "جمعة مباركة • صلِّ على النبي ﷺ";
    } else if (mode === "custom") {
      text = String(cfg.seasonalCustomText || "").trim();
    } else if (mode !== "none") {
      text = mode;
    }
    if (text) {
      el.textContent = text;
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  }

  // ================= 8. واجهة الربط العامة =================
  window.TilawatBroadcastPro = {
    updateConfig(newCfg) {
      const prevInterval = cfg.cardsIntervalSec;
      const prevAdh = cfg.showAdhkarCard;
      const prevHad = cfg.showHadithCard;
      cfg = newCfg || {};

      applySeasonalRibbon();
      document.getElementById("tvSurahProgressRail")?.classList.toggle("hidden", cfg.showSurahProgress === false);

      if (prevInterval !== cfg.cardsIntervalSec || prevAdh !== cfg.showAdhkarCard || prevHad !== cfg.showHadithCard) {
        restartFloatingCardSchedule();
      }

      const testTs = Number(cfg.testAdhanTrigger || 0);
      if (testTs > lastTestAdhanTs && Date.now() - testTs < 25000) {
        lastTestAdhanTs = testTs;
        triggerAdhanSequence("تجريبي");
      }
      tickPrayerClockAndAdhan();
    },

    updatePrayerInfo(info) {
      prayerInfo = info;
      tickPrayerClockAndAdhan();
    },

    onAyahProgress(surahNum, ayahNum, totalAyat, nextInfo = null) {
      const isSajdah = SAJDAH_AYAHS.has(`${surahNum}:${ayahNum}`);
      const showSaj = isSajdah && cfg.showSajdahAlert !== false;
      document.getElementById("tvSajdahBadge")?.classList.toggle("hidden", !showSaj);

      const fill = document.getElementById("tvSurahProgressFill");
      if (fill && totalAyat > 0) {
        fill.style.width = `${Math.min(100, (ayahNum / totalAyat) * 100).toFixed(1)}%`;
      }

      const upPill = document.getElementById("tvUpNextPill");
      const upTxt = document.getElementById("tvUpNextText");
      const nearEnd = totalAyat >= 3 && (totalAyat - ayahNum) <= 1;
      if (upPill && upTxt && nearEnd && nextInfo && cfg.showUpNextBadge !== false) {
        upTxt.textContent = `سورة ${nextInfo.surahName} • ${nextInfo.reciterName}`;
        upPill.classList.remove("hidden");
      } else {
        upPill?.classList.add("hidden");
      }
    },

    onFullSurahProgress(pct, nextInfo = null) {
      document.getElementById("tvSajdahBadge")?.classList.add("hidden");
      const fill = document.getElementById("tvSurahProgressFill");
      if (fill) fill.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(1)}%`;

      const upPill = document.getElementById("tvUpNextPill");
      const upTxt = document.getElementById("tvUpNextText");
      if (upPill && upTxt && pct >= 88 && nextInfo && cfg.showUpNextBadge !== false) {
        upTxt.textContent = `سورة ${nextInfo.surahName} • ${nextInfo.reciterName}`;
        upPill.classList.remove("hidden");
      } else {
        upPill?.classList.add("hidden");
      }
    },

    checkSleepAtSurahEnd() {
      if (sleepEndOfSurah) {
        executeSleepShutdown();
        return true;
      }
      return false;
    },

    triggerTestAdhan(prayerName = "المغرب") {
      triggerAdhanSequence(prayerName);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountDOM);
  } else {
    mountDOM();
  }
})();