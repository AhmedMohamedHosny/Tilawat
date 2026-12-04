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

      .tv-adhan-overlay {
        position: fixed;
        inset: 0;
        z-index: 85;
        background: radial-gradient(circle at 50% 35%, rgba(12, 62, 46, 0.96), rgba(3, 15, 11, 0.98));
        backdrop-filter: blur(16px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 24px;
        gap: 16px;
        animation: bpFadeIn 0.7s ease;
      }
      .adhan-crescent-ring {
        width: clamp(78px, 10vh, 110px);
        height: clamp(78px, 10vh, 110px);
        border-radius: 50%;
        border: 2px solid #e0be74;
        display: grid;
        place-items: center;
        color: #f5d78e;
        box-shadow: 0 0 40px rgba(224, 190, 116, 0.35), inset 0 0 24px rgba(224, 190, 116, 0.2);
        animation: bpPulseSoon 2.2s ease-in-out infinite alternate;
      }
      .adhan-title {
        font-family: "Amiri", serif;
        font-size: clamp(32px, 5vw, 64px);
        font-weight: 700;
        color: #f5d78e;
        text-shadow: 0 4px 24px rgba(0, 0, 0, 0.55);
      }
      .adhan-sub {
        font-size: clamp(15px, 1.8vw, 24px);
        color: #f7f3e8;
        font-weight: 600;
      }
      .adhan-dua-box {
        max-width: 740px;
        font-family: "Amiri", serif;
        font-size: clamp(20px, 2.3vw, 32px);
        line-height: 1.9;
        color: #fefbf2;
        background: rgba(0, 0, 0, 0.32);
        border: 1.5px solid rgba(224, 190, 116, 0.45);
        border-radius: 18px;
        padding: 18px 26px;
      }
      .adhan-skip-btn {
        margin-top: 8px;
        border: 1px solid rgba(224, 190, 116, 0.55);
        background: rgba(0, 0, 0, 0.35);
        color: #f5d78e;
        padding: 8px 20px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }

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
      const ov = document.createElement("div");
      ov.id = "tvAdhanOverlay";
      ov.className = "tv-adhan-overlay hidden";
      ov.innerHTML = `
        <div class="adhan-crescent-ring">
          <svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </div>
        <div class="adhan-title" id="adhanOverlayTitle">حان الآن موعد الأذان</div>
        <div class="adhan-sub" id="adhanOverlaySub">حسب التوقيت المحلي</div>
        <div class="adhan-dua-box hidden" id="adhanDuaBox">
          ردّد مع المؤذن ثم صلِّ على النبي ﷺ وادعُ الله ما تشاء — الدعاء بين الأذان والإقامة لا يُردّ.
        </div>
        <button type="button" class="adhan-skip-btn" id="btnSkipAdhan">تخطي والعودة للتلاوة ✕</button>
      `;
      document.body.appendChild(ov);
      document.getElementById("btnSkipAdhan").addEventListener("click", stopAdhanAndResume);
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
        tvAudio.volume = 1;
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
    const startVol = tvAudio.volume || 1;
    let step = 0;
    const fade = setInterval(() => {
      step++;
      tvAudio.volume = Math.max(0, startVol * (1 - step / 15));
      if (step >= 15) {
        clearInterval(fade);
        tvAudio.pause();
        tvAudio.volume = 1;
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

  let adhanDuaTimer = null;
  let wasPlayingBeforeAdhan = false;

  async function triggerAdhanSequence(prayerName = "الصلاة") {
    if (isAdhanPlaying) return;
    isAdhanPlaying = true;

    const ov = document.getElementById("tvAdhanOverlay");
    const title = document.getElementById("adhanOverlayTitle");
    const sub = document.getElementById("adhanOverlaySub");
    const duaBox = document.getElementById("adhanDuaBox");
    const muezzinKey = cfg.adhanMuezzin || "makkah";
    const mInfo = ADHAN_PRESETS[muezzinKey] || ADHAN_PRESETS.makkah;
    const customAdhanUrl = String(cfg.customAdhanUrl || "").trim();

    title.textContent = `حان الآن موعد أذان ${prayerName}`;
    sub.textContent = `بتوقيت ${cfg.prayerCityLabel || "القاهرة"} • ${customAdhanUrl ? "أذان مخصص" : mInfo.name}`;
    duaBox.classList.add("hidden");
    ov.classList.remove("hidden");

    wasPlayingBeforeAdhan = !tvAudio.paused;
    const origVol = tvAudio.volume || 1;
    if (wasPlayingBeforeAdhan) {
      for (let i = 1; i <= 10; i++) {
        tvAudio.volume = Math.max(0, origVol * (1 - i / 10));
        await new Promise((r) => setTimeout(r, 110));
      }
      tvAudio.pause();
      tvAudio.volume = origVol;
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

    const showDuaThenResume = () => {
      if (!isAdhanPlaying) return;
      title.textContent = "ما بعد الأذان";
      sub.textContent = "تقبّل الله طاعتكم";
      duaBox.classList.remove("hidden");
      clearTimeout(adhanDuaTimer);
      adhanDuaTimer = setTimeout(stopAdhanAndResume, 12000);
    };

    if (played) {
      adhanAudio.onended = showDuaThenResume;
      adhanAudio.onerror = showDuaThenResume;
    } else {
      clearTimeout(adhanDuaTimer);
      adhanDuaTimer = setTimeout(showDuaThenResume, 9000);
    }
  }

  function stopAdhanAndResume() {
    if (!isAdhanPlaying) return;
    isAdhanPlaying = false;
    clearTimeout(adhanDuaTimer);
    if (adhanAudio) {
      adhanAudio.onended = null;
      adhanAudio.onerror = null;
      adhanAudio.pause();
      adhanAudio.removeAttribute("src");
    }
    document.getElementById("tvAdhanOverlay")?.classList.add("hidden");

    if (wasPlayingBeforeAdhan) {
      tvAudio.volume = 0.05;
      tvAudio.play().catch(() => {});
      let step = 0;
      const up = setInterval(() => {
        step++;
        tvAudio.volume = Math.min(1, step / 12);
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