/* ============================================================================
 *  js/core/prayer-adhan-pro.js — محرك مواقيت الصلاة الأوفلاين والأذان في الخلفية
 *  1) حساب فلكي دقيق 100% بدون إنترنت (هيئة المساحة المصرية، أم القرى، رابطة العالم الإسلامي...)
 *  2) بطاقة رئيسية فاخرة في واجهة التطبيق (الموقع + الهجري + العد التنازلي + الصلوات الخمس)
 *  3) 6 مؤذنين مدمجين أوفلاين + تنبيه قبل الأذان (5 إلى 30 دقيقة) + تحكم بكل صلاة
 *  4) ربط مباشر بنظام أندرويد (AlarmManager + ForegroundService) ليعمل الأذان حتى والتطبيق مغلق
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__TILAWAT_PRAYER_PRO_LOADED__) return;
  window.__TILAWAT_PRAYER_PRO_LOADED__ = true;

  const SETTINGS_KEY = "tilawat_prayer_pro_settings_v2";
  const COORDS_KEY = "user_coords_v1";
  const LOC_ASKED_KEY = "tilawat_loc_prompted_v2";

  // ================= 1. قائمة المؤذنين (مدمجة أوفلاين في APK + احتياطي أونلاين) =================
  const CLOUD_ADHAN_CACHE_KEY = "tilawat_cloud_adhan_overrides_v1";
  const DEFAULT_MUEZZINS = [
    {
      id: "adhan_afasy",
      name: "الشيخ مشاري راشد العفاسي",
      short: "مشاري العفاسي",
      local: "assets/adhan/adhan_afasy.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a9.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a9.mp3"]
    },
    {
      id: "adhan_egypt",
      name: "الأذان المصري الخاشع",
      short: "الأذان المصري",
      local: "assets/adhan/adhan_egypt.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a1.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a1.mp3"]
    },
    {
      id: "adhan_makkah",
      name: "أذان المسجد الحرام (مكة المكرمة)",
      short: "المسجد الحرام • مكة",
      local: "assets/adhan/adhan_makkah.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a2.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a2.mp3"]
    },
    {
      id: "adhan_madinah",
      name: "أذان المسجد النبوي الشريف",
      short: "المسجد النبوي",
      local: "assets/adhan/adhan_madinah.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a3.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a3.mp3"]
    },
    {
      id: "adhan_aqsa",
      name: "أذان المسجد الأقصى المبارك",
      short: "المسجد الأقصى",
      local: "assets/adhan/adhan_aqsa.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a7.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a7.mp3"]
    },
    {
      id: "adhan_qatami",
      name: "الشيخ ناصر القطامي",
      short: "ناصر القطامي",
      local: "assets/adhan/adhan_afasy.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a4.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a4.mp3"]
    },
    {
      id: "adhan_custom",
      name: "📁 صوت أذان خاص من جهازك (MP3)",
      short: "أذانك المخصص",
      isCustomLocal: true,
      local: "assets/adhan/adhan_afasy.mp3",
      urls: []
    }
  ];

  let cloudAdhanConfig = { overrides: {}, extra: [], stageConfig: {} };
  const DEFAULT_STAGE_CONFIG = {
    videoUrl: "",
    videoOpacity: 0.78,
    showVideo: true,
    showMotes: false,
    showCelestial: false,
    showLanterns: false,
    showMosque: false,
    showStarsClouds: false,
    showEmblem: true,
    showPostDua: true
  };
  function getStageConfig() {
    return { ...DEFAULT_STAGE_CONFIG, ...(cloudAdhanConfig.stageConfig || {}) };
  }
  try {
    const cached = JSON.parse(localStorage.getItem(CLOUD_ADHAN_CACHE_KEY) || "null");
    if (cached && typeof cached === "object") cloudAdhanConfig = { overrides: cached.overrides || {}, extra: Array.isArray(cached.extra) ? cached.extra : [], stageConfig: cached.stageConfig || {} };
  } catch {}

  let MUEZZINS = [];
  function rebuildMuezzinsList() {
    const overrides = cloudAdhanConfig.overrides || {};
    const extra = Array.isArray(cloudAdhanConfig.extra) ? cloudAdhanConfig.extra : [];
    const base = DEFAULT_MUEZZINS.map((m) => {
      const ov = overrides[m.id];
      if (ov && ov.url) {
        return { ...m, name: ov.name || m.name, online: ov.url, urls: [ov.url, ...(m.urls || [])], hasCloudCustom: true };
      }
      return { ...m };
    });
    const customRow = base.pop();
    const extrasMapped = extra
      .filter((x) => x && x.id && x.url)
      .map((x) => ({
        id: x.id,
        name: x.name || "مؤذن إضافي",
        short: x.short || x.name || "مؤذن",
        local: "assets/adhan/adhan_afasy.mp3",
        online: x.url,
        urls: [x.url],
        isAdminExtra: true,
        hasCloudCustom: true
      }));
    MUEZZINS = [...base, ...extrasMapped, customRow];
  }
  rebuildMuezzinsList();

  let cloudAdhanUnsub = null;
  function applyCloudAdhanSnapshot(data) {
    if (!data || typeof data !== "object") return;
    if (data.overrides || data.extra || data.stageConfig) {
      cloudAdhanConfig = {
        overrides: data.overrides || {},
        extra: Array.isArray(data.extra) ? data.extra : [],
        stageConfig: data.stageConfig || {}
      };
      try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}
      rebuildMuezzinsList();
      if (typeof syncModalState === "function") syncModalState();
      if (typeof applyHomeCardBgFromCloud === "function") applyHomeCardBgFromCloud();
    }
  }
  async function syncCloudAdhanFromFirestore() {
    const api = window.__TILAWAT_CLOUD_ADHAN__;
    if (!api) return;
    if (typeof api.subscribe === "function" && !cloudAdhanUnsub) {
      try {
        cloudAdhanUnsub = api.subscribe((data) => applyCloudAdhanSnapshot(data));
      } catch {}
    }
    if (typeof api.load !== "function") return;
    try {
      const data = await api.load();
      applyCloudAdhanSnapshot(data);
    } catch {}
  }

  function isCurrentUserAdhanAdmin() {
    return Boolean(window.__TILAWAT_IS_ADMIN__);
  }

  function triggerAdminUploadForMuezzin(targetId, isNewExtra = false) {
    const api = window.__TILAWAT_CLOUD_ADHAN__;
    if (!api || !isCurrentUserAdhanAdmin()) {
      toast("هذه الميزة متاحة لحساب المشرف فقط.");
      return;
    }
    let newName = "";
    if (isNewExtra) {
      newName = (prompt("اكتب اسم المؤذن الجديد (مثال: الشيخ علي ملا - الحرم المكي):") || "").trim();
      if (!newName) return;
    }
    let inp = document.getElementById("tpAdminAdhanAudioFileInp");
    if (!inp) {
      inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "audio/*";
      inp.id = "tpAdminAdhanAudioFileInp";
      inp.style.display = "none";
      document.body.appendChild(inp);
    }
    inp.onchange = async (ev) => {
      const file = ev.target.files?.[0];
      ev.target.value = "";
      if (!file) return;
      const progEl = document.getElementById("tpAdminAdhanUploadStatus");
      if (progEl) { progEl.style.display = "block"; progEl.textContent = "⏳ جاري رفع صوت الأذان للسحابة 0%..."; }
      toast("⏳ جاري رفع ملف الأذان للسحابة...");
      try {
        const cloudUrl = await api.uploadAudio(file, (pct) => {
          if (progEl) progEl.textContent = "⏳ جاري رفع صوت الأذان للسحابة " + pct + "%...";
        });
        if (isNewExtra) {
          const newId = "adhan_admin_" + Date.now();
          cloudAdhanConfig.extra = [...(cloudAdhanConfig.extra || []), { id: newId, name: newName, short: newName, url: cloudUrl }];
          await api.save(cloudAdhanConfig);
          try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}
          rebuildMuezzinsList();
          settings.muezzinId = newId;
          saveSettings();
          syncModalState();
          toast("✅ تم رفع وإضافة «" + newName + "» لجميع المستخدمين بنجاح!");
          playMuezzinAudio(newId, true);
        } else {
          cloudAdhanConfig.overrides = { ...(cloudAdhanConfig.overrides || {}), [targetId]: { url: cloudUrl } };
          await api.save(cloudAdhanConfig);
          try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}
          rebuildMuezzinsList();
          syncModalState();
          toast("✅ تم تحديث صوت المؤذن لجميع المستخدمين بنجاح!");
          playMuezzinAudio(targetId, true);
        }
      } catch (err) {
        toast("❌ تعذر الرفع: " + (err?.message || "تأكد من الإنترنت"));
      } finally {
        if (progEl) progEl.style.display = "none";
      }
    };
    inp.click();
  }

  const CALC_METHODS = {
    egypt: { name: "الهيئة المصرية العامة للمساحة", fajr: 19.5, isha: 17.5, ishaMin: null },
    makkah: { name: "أم القرى (السعودية)", fajr: 18.5, isha: 0, ishaMin: 90 },
    mwl: { name: "رابطة العالم الإسلامي", fajr: 18.0, isha: 17.0, ishaMin: null },
    karachi: { name: "جامعة العلوم الإسلامية (كراتشي)", fajr: 18.0, isha: 18.0, ishaMin: null },
    isna: { name: "أمريكا الشمالية (ISNA)", fajr: 15.0, isha: 15.0, ishaMin: null }
  };

  const PRESET_CITIES = [
    { name: "القاهرة، مصر", lat: 30.0444, lng: 31.2357, method: "egypt" },
    { name: "الإسكندرية، مصر", lat: 31.2001, lng: 29.9187, method: "egypt" },
    { name: "الجيزة، مصر", lat: 30.0131, lng: 31.2089, method: "egypt" },
    { name: "المنصورة، مصر", lat: 31.0409, lng: 31.3785, method: "egypt" },
    { name: "طنطا، مصر", lat: 30.7865, lng: 31.0004, method: "egypt" },
    { name: "أسيوط، مصر", lat: 27.1809, lng: 31.1837, method: "egypt" },
    { name: "أسوان، مصر", lat: 24.0889, lng: 32.8998, method: "egypt" },
    { name: "مكة المكرمة، السعودية", lat: 21.4225, lng: 39.8262, method: "makkah" },
    { name: "المدينة المنورة، السعودية", lat: 24.4672, lng: 39.6111, method: "makkah" },
    { name: "الرياض، السعودية", lat: 24.7136, lng: 46.6753, method: "makkah" },
    { name: "جدة، السعودية", lat: 21.4858, lng: 39.1925, method: "makkah" },
    { name: "القدس الشريف، فلسطين", lat: 31.7683, lng: 35.2137, method: "mwl" },
    { name: "عمّان، الأردن", lat: 31.9454, lng: 35.9284, method: "mwl" },
    { name: "دبي، الإمارات", lat: 25.2048, lng: 55.2708, method: "makkah" },
    { name: "الكويت", lat: 29.3759, lng: 47.9774, method: "makkah" },
    { name: "الدوحة، قطر", lat: 25.2854, lng: 51.5310, method: "makkah" },
    { name: "الرباط، المغرب", lat: 34.0209, lng: -6.8416, method: "mwl" },
    { name: "الجزائر", lat: 36.7538, lng: 3.0588, method: "mwl" }
  ];

  const TP_SVG = {
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    dome: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c-3.2 2.2-5 4.8-5 8v8h10v-8c0-3.2-1.8-5.8-5-8Z"/><path d="M3 20h18"/><path d="M12 2v2"/></svg>',
    bellOn: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    bellOff: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
    play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5L8 5.5Z"/></svg>',
    stop: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
    hide: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    sliders: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/></svg>',
    fajr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    sunrise: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v3m-7.07 4.93 1.41 1.41M2 18h20m-2.93-7.07-1.41 1.41M16 18a4 4 0 0 0-8 0"/></svg>',
    dhuhr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    asr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="3.5"/><path d="M12 4v1.5M5.8 7.2l1.1 1.1M18.2 7.2l-1.1 1.1M3 17h18M7 20.5h10"/></svg>',
    maghrib: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10V4m4 10 1.4-1.4M8 14l-1.4-1.4M2 18h20M16 18a4 4 0 0 0-8 0M6 21h12"/></svg>',
    isha: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v3.5M20.75 4.75h-3.5"/></svg>'
  };

  const PRAYERS_META = [
    { key: "Fajr", label: "الفجر", icon: TP_SVG.fajr, hasAdhan: true },
    { key: "Sunrise", label: "الشروق", icon: TP_SVG.sunrise, hasAdhan: false },
    { key: "Dhuhr", label: "الظهر", icon: TP_SVG.dhuhr, hasAdhan: true },
    { key: "Asr", label: "العصر", icon: TP_SVG.asr, hasAdhan: true },
    { key: "Maghrib", label: "المغرب", icon: TP_SVG.maghrib, hasAdhan: true },
    { key: "Isha", label: "العشاء", icon: TP_SVG.isha, hasAdhan: true }
  ];

  // ================= 2. المحرك الفلكي لحساب مواقيت الصلاة أوفلاين 100% =================
  const dtr = (d) => (d * Math.PI) / 180;
  const rtd = (r) => (r * 180) / Math.PI;
  const fixAngle = (a) => a - 360 * Math.floor(a / 360);
  const fixHour = (a) => a - 24 * Math.floor(a / 24);

  function julianDate(year, month, day) {
    if (month <= 2) { year -= 1; month += 12; }
    const A = Math.floor(year / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
  }

  function sunPosition(jd) {
    const D = jd - 2451545.0;
    const g = fixAngle(357.529 + 0.98560028 * D);
    const q = fixAngle(280.459 + 0.98564736 * D);
    const L = fixAngle(q + 1.915 * Math.sin(dtr(g)) + 0.020 * Math.sin(dtr(2 * g)));
    const e = 23.439 - 0.00000036 * D;
    const RA = rtd(Math.atan2(Math.cos(dtr(e)) * Math.sin(dtr(L)), Math.cos(dtr(L)))) / 15;
    const eqt = q / 15 - fixHour(RA);
    const decl = rtd(Math.asin(Math.sin(dtr(e)) * Math.sin(dtr(L))));
    return { decl, eqt };
  }

  function midDay(jd, t) {
    return fixHour(12 - sunPosition(jd + t).eqt);
  }

  function sunAngleTime(jd, angle, t, lat, ccw) {
    const decl = sunPosition(jd + t).decl;
    const noon = midDay(jd, t);
    let cosVal = (-Math.sin(dtr(angle)) - Math.sin(dtr(decl)) * Math.sin(dtr(lat))) /
                 (Math.cos(dtr(decl)) * Math.cos(dtr(lat)));
    cosVal = Math.max(-1, Math.min(1, cosVal));
    const diff = rtd(Math.acos(cosVal)) / 15;
    return noon + (ccw ? -diff : diff);
  }

  function asrTime(jd, factor, t, lat) {
    const decl = sunPosition(jd + t).decl;
    const angle = -rtd(Math.atan(1 / (factor + Math.tan(dtr(Math.abs(lat - decl))))));
    return sunAngleTime(jd, angle, t, lat, false);
  }

  function computeOfflinePrayerTimes(dateObj, lat, lng, methodKey = "egypt", asrHanafi = false) {
    const m = CALC_METHODS[methodKey] || CALC_METHODS.egypt;
    const tz = -dateObj.getTimezoneOffset() / 60;
    const jd = julianDate(dateObj.getFullYear(), dateObj.getMonth() + 1, dateObj.getDate()) - lng / (15 * 24);
    const asrFactor = asrHanafi ? 2 : 1;

    const t = { Fajr: 5 / 24, Sunrise: 6 / 24, Dhuhr: 12 / 24, Asr: 13 / 24, Maghrib: 18 / 24, Isha: 18 / 24 };
    for (let iter = 0; iter < 2; iter++) {
      t.Fajr = sunAngleTime(jd, m.fajr, t.Fajr, lat, true) / 24;
      t.Sunrise = sunAngleTime(jd, 0.833, t.Sunrise, lat, true) / 24;
      t.Dhuhr = midDay(jd, t.Dhuhr) / 24;
      t.Asr = asrTime(jd, asrFactor, t.Asr, lat) / 24;
      t.Maghrib = sunAngleTime(jd, 0.833, t.Maghrib, lat, false) / 24;
      t.Isha = m.ishaMin != null
        ? t.Maghrib + m.ishaMin / (60 * 24)
        : sunAngleTime(jd, m.isha, t.Isha, lat, false) / 24;
    }

    const result = {};
    for (const k of Object.keys(t)) {
      const hFloat = fixHour(t[k] * 24 + tz - lng / 15);
      const totalMins = Math.round(hFloat * 60);
      const hh = Math.floor(totalMins / 60) % 24;
      const mm = totalMins % 60;
      const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), hh, mm, 0, 0);
      result[k] = {
        hhmm: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
        date: d,
        time12: formatTime12Ar(hh, mm)
      };
    }
    return result;
  }

  function formatTime12Ar(h, m) {
    const period = h >= 12 ? "م" : "ص";
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${period}`;
  }

  function getOfflineHijriDate(dateObj) {
    try {
      return new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      }).format(dateObj);
    } catch {
      return dateObj.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });
    }
  }

  // ================= 3. الإعدادات والموقع وجسر الأندرويد =================
  function loadSettings() {
    const def = {
      enabled: true,
      muezzinId: "adhan_makkah",
      method: "egypt",
      preAdhanMins: 10,
      prayers: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true }
    };
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (saved) return { ...def, ...saved, prayers: { ...def.prayers, ...(saved.prayers || {}) } };
    } catch {}
    return def;
  }

  function loadCoords() {
    try {
      const saved = JSON.parse(localStorage.getItem(COORDS_KEY) || "null");
      if (saved && isFinite(saved.lat) && isFinite(saved.lng)) return saved;
    } catch {}
    return { lat: 30.0444, lng: 31.2357, label: "القاهرة، مصر" };
  }

  let settings = loadSettings();
  let coords = loadCoords();
  let todayTimings = null;
  let tomorrowTimings = null;
  let previewAudio = new Audio();
  let isPreviewingId = null;
  let webTriggeredSet = new Set();

  function saveSettings() { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
  function saveCoords() { localStorage.setItem(COORDS_KEY, JSON.stringify(coords)); }
  function getNativePlugin() { return window.Capacitor?.Plugins?.TilawatAdhan || null; }
  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }

  function detectBestMethod(lat, lng) {
    if (lat >= 22 && lat <= 32 && lng >= 24 && lng <= 37) return "egypt";
    if (lat >= 16 && lat <= 33 && lng >= 34 && lng <= 56) return "makkah";
    return "mwl";
  }

  function findNearestPresetName(lat, lng) {
    let best = null, minD = 999;
    for (const c of PRESET_CITIES) {
      const d = Math.hypot(c.lat - lat, c.lng - lng);
      if (d < minD) { minD = d; best = c; }
    }
    return (best && minD < 1.2) ? best.name : `موقعك الحالي (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
  }

  // ================= 4. جدولة الأذان والتنبيهات في أندرويد لـ 7 أيام قادمة =================
  async function syncNativePrayerAlarms(silent = true) {
    const plugin = getNativePlugin();
    if (!plugin) return;

    const alarms = [];
    const nowMs = Date.now();

    if (settings.enabled) {
      for (let dayOff = 0; dayOff < 7; dayOff++) {
        const d = new Date();
        d.setDate(d.getDate() + dayOff);
        const dayTimes = computeOfflinePrayerTimes(d, coords.lat, coords.lng, settings.method);

        PRAYERS_META.forEach((pm, idx) => {
          if (!pm.hasAdhan || !settings.prayers[pm.key]) return;
          const targetMs = dayTimes[pm.key].date.getTime();
          const baseId = 10000 + dayOff * 20 + idx * 2;

          if (targetMs > nowMs + 5000) {
            alarms.push({
              id: baseId,
              triggerAtMs: targetMs,
              type: "adhan",
              prayerKey: pm.key,
              prayerLabel: pm.label,
              title: `حان الآن موعد أذان ${pm.label}`,
              body: `${coords.label} • الله أكبر، حيّ على الصلاة`,
              soundKey: settings.muezzinId,
              repeatDaily: false
            });
          }

          if (settings.preAdhanMins > 0) {
            const preMs = targetMs - settings.preAdhanMins * 60 * 1000;
            if (preMs > nowMs + 5000) {
              alarms.push({
                id: baseId + 1,
                triggerAtMs: preMs,
                type: "pre_adhan",
                title: `اقترب موعد صلاة ${pm.label}`,
                body: `متبقي ${settings.preAdhanMins} دقائق على أذان ${pm.label} — استعد للوضوء والصلاة`,
                soundKey: "",
                repeatDaily: false
              });
            }
          }
        });
      }
    }

    try {
      await plugin.scheduleAlarms({ namespace: "prayers", alarms });
      if (!silent) toast(`✅ تم جدولة أذان الـ 7 أيام القادمة في الخلفية (${alarms.length} تنبيه)`);
    } catch {}
  }

  async function requestNativePermissionsIfNeeded() {
    const plugin = getNativePlugin();
    if (!plugin) return;
    try { await plugin.requestPermissions(); } catch {}
  }

  // ================= 5. تشغيل صوت المؤذن (أوفلاين أولاً ثم أونلاين) =================
  function stopPreviewAdhan() {
    previewAudio.pause();
    previewAudio.currentTime = 0;
    isPreviewingId = null;
    const plugin = getNativePlugin();
    if (plugin) plugin.stopAdhan().catch(() => {});
    const qBtn = document.getElementById("tpQuickTestAdhanBtn");
    if (qBtn) {
      qBtn.innerHTML = TP_SVG.play + "<span>تجربة الأذان</span>";
      qBtn.classList.remove("is-playing");
    }
    document.querySelectorAll("[data-preview-muezzin]").forEach((b) => {
      b.textContent = "▶ استماع";
      b.classList.remove("is-playing");
    });
  }

  // مسح الكاش القديم للأذان من الإصدارات السابقة
  try { localStorage.removeItem("tilawat_archive_adhan_v1"); } catch {}
  let archiveAdhanUrlCache = {};
  try { archiveAdhanUrlCache = JSON.parse(localStorage.getItem("tilawat_archive_adhan_v2") || "{}"); } catch {}

  const CUSTOM_ADHAN_DB = "TilawatCustomAdhanDB";
  let activeCustomAdhanUrl = null;

  function openCustomAdhanDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(CUSTOM_ADHAN_DB, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("audio")) req.result.createObjectStore("audio"); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function saveCustomAdhanBlob(file) {
    const db = await openCustomAdhanDB();
    return new Promise((res, rej) => {
      const tx = db.transaction("audio", "readwrite");
      tx.objectStore("audio").put({ blob: file, name: file.name }, "custom_adhan");
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  }
  async function loadCustomAdhanBlob() {
    try {
      const db = await openCustomAdhanDB();
      return new Promise((res) => {
        const req = db.transaction("audio", "readonly").objectStore("audio").get("custom_adhan");
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      });
    } catch { return null; }
  }

  async function resolveNamedArchiveAdhan(m) {
    if (!m || !m.archiveQuery) return null;
    if (archiveAdhanUrlCache[m.id]) return archiveAdhanUrlCache[m.id];
    try {
      const api = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(m.archiveQuery + " AND mediatype:audio") + "&fl[]=identifier&fl[]=title&rows=6&output=json";
      const r = await fetch(api);
      if (!r.ok) return null;
      const j = await r.json();
      const docs = j?.response?.docs || [];
      for (const d of docs) {
        const mr = await fetch("https://archive.org/metadata/" + encodeURIComponent(d.identifier) + "/files");
        if (!mr.ok) continue;
        const mj = await mr.json();
        // التأكد أن الملف MP3 قصير (أذان فعلي أقل من 6 دقائق وليس محاضرة طويلة!)
        const mp3 = (mj.result || []).find((f) => {
          if (!f.name || !f.name.toLowerCase().endsWith(".mp3")) return false;
          const sz = Number(f.size || 0);
          const dur = Number(f.length || 0);
          if (sz < 20000 || sz > 9 * 1024 * 1024) return false;
          if (dur > 360) return false;
          return true;
        });
        if (mp3) {
          const url = "https://archive.org/download/" + encodeURIComponent(d.identifier) + "/" + encodeURIComponent(mp3.name);
          archiveAdhanUrlCache[m.id] = url;
          try { localStorage.setItem("tilawat_archive_adhan_v2", JSON.stringify(archiveAdhanUrlCache)); } catch {}
          return url;
        }
      }
    } catch {}
    return null;
  }

  let previewLoadTimeout = null;
  async function playMuezzinAudio(muezzinId, isTestBtn = false) {
    const m = MUEZZINS.find((x) => x.id === muezzinId) || MUEZZINS[0];
    if (isTestBtn && isPreviewingId === m.id && !previewAudio.paused) {
      clearTimeout(previewLoadTimeout);
      stopPreviewAdhan();
      return;
    }
    clearTimeout(previewLoadTimeout);
    stopPreviewAdhan();
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();

    isPreviewingId = m.id;
    const activeBtn = document.querySelector('[data-preview-muezzin="' + m.id + '"]');
    if (activeBtn) {
      activeBtn.textContent = "⏹ إيقاف";
      activeBtn.classList.add("is-playing");
    }
    const qBtn = document.getElementById("tpQuickTestAdhanBtn");
    if (qBtn && isTestBtn) {
      qBtn.innerHTML = TP_SVG.stop + "<span>إيقاف الأذان</span>";
      qBtn.classList.add("is-playing");
    }

    const sources = [];
    if (m.isCustomLocal) {
      const rec = await loadCustomAdhanBlob();
      if (rec?.blob) {
        if (activeCustomAdhanUrl) URL.revokeObjectURL(activeCustomAdhanUrl);
        activeCustomAdhanUrl = URL.createObjectURL(rec.blob);
        sources.push(activeCustomAdhanUrl);
      } else {
        stopPreviewAdhan();
        let inp = document.getElementById("tpCustomAdhanInput");
        if (!inp) {
          inp = document.createElement("input");
          inp.type = "file";
          inp.accept = "audio/*";
          inp.id = "tpCustomAdhanInput";
          inp.style.display = "none";
          document.body.appendChild(inp);
          inp.addEventListener("change", async (ev) => {
            const f = ev.target.files?.[0];
            ev.target.value = "";
            if (!f) return;
            await saveCustomAdhanBlob(f);
            settings.muezzinId = "adhan_custom";
            saveSettings();
            toast("✅ تم حفظ صوت الأذان الخاص بك أوفلاين: " + f.name);
            playMuezzinAudio("adhan_custom", true);
          });
        }
        inp.click();
        return;
      }
    } else {
      if (Array.isArray(m.urls) && m.urls.length) sources.push(...m.urls);
      else if (m.online) sources.push(m.online);
      if (m.archiveQuery) {
        const resolvedUrl = await resolveNamedArchiveAdhan(m);
        if (isPreviewingId !== m.id) return;
        if (resolvedUrl) sources.push(resolvedUrl);
      }
      if (m.local) sources.push(m.local);
      if (navigator.onLine === false && m.local) sources.unshift(m.local);
    }

    let idx = 0;
    const tryNext = () => {
      clearTimeout(previewLoadTimeout);
      if (isPreviewingId !== m.id) return;
      if (idx >= sources.length) {
        stopPreviewAdhan();
        toast("تعذر تشغيل صوت الأذان — تأكد من الاتصال بالإنترنت أو اختر مؤذناً آخر.");
        return;
      }
      const nextUrl = sources[idx++];
      previewAudio.src = nextUrl;
      previewAudio.load();
      // مؤقت أمان 4.5 ثانية حتى لا يعلق أي سيرفر بطيء
      previewLoadTimeout = setTimeout(() => {
        if (isPreviewingId === m.id && previewAudio.paused && previewAudio.readyState < 2) {
          tryNext();
        }
      }, 4500);
      previewAudio.onplaying = () => clearTimeout(previewLoadTimeout);
      previewAudio.play().catch(() => tryNext());
    };
    previewAudio.onerror = () => tryNext();
    tryNext();
  }

  previewAudio.addEventListener("ended", stopPreviewAdhan);

  // ================= 6. طلب موقع GPS تلقائياً عند أول فتح =================
  function fetchUserGpsLocation(isManual = false) {
    if (!navigator.geolocation) {
      if (isManual) toast("المتصفح لا يدعم GPS — اختر مدينتك من القائمة.");
      return;
    }
    if (isManual) toast("📍 جاري تحديد موقعك الجغرافي...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        coords = { lat, lng, label: findNearestPresetName(lat, lng) };
        settings.method = detectBestMethod(lat, lng);
        saveCoords();
        saveSettings();
        recalculateAndRender();
        syncNativePrayerAlarms(true);
        if (isManual) toast(`📍 تم تحديث مواقيت الصلاة لموقعك: ${coords.label}`);
      },
      () => {
        if (isManual) toast("لم يتم منح إذن الموقع — يمكنك اختيار مدينتك من القائمة أوفلاين.");
      },
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 600000 }
    );
  }

  // ================= 7. تنسيق CSS عصري للبطاقة الرئيسية ومودال الإعدادات =================
  function injectPrayerProStyles() {
    if (document.getElementById("tilawatPrayerProStyles")) return;
    const style = document.createElement("style");
    style.id = "tilawatPrayerProStyles";
    style.textContent = `
      .tp-home-card {
        position: relative;
        overflow: hidden;
        background: linear-gradient(145deg, rgba(13, 42, 32, 0.96) 0%, rgba(7, 21, 16, 0.98) 100%);
        border: 1px solid rgba(224, 190, 116, 0.34);
        border-radius: 22px;
        padding: 18px 16px 16px;
        margin-bottom: 18px;
        color: #f7f3e8;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.22);
      }
      .tp-mosque-bg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; transition: opacity 0.35s ease; }
      .tp-custom-bg-img { position: absolute; inset: 0; z-index: 0; background-size: cover; background-position: center; opacity: 0; pointer-events: none; transition: opacity 0.4s ease; }
      .tp-custom-bg-img.has-img { opacity: 0.48; }
      .tp-home-card.has-custom-bg .tp-mosque-bg { opacity: 0.08; }
      .tp-home-card > *:not(.tp-mosque-bg):not(.tp-custom-bg-img) { position: relative; z-index: 2; }
      .tp-home-card::before {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 12% 15%, rgba(224, 190, 116, 0.16), transparent 50%),
                    radial-gradient(circle at 88% 85%, rgba(16, 185, 129, 0.14), transparent 50%);
        pointer-events: none;
      }
      .tp-top-bar {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .tp-loc-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(224, 190, 116, 0.28);
        color: #f7f3e8;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .tp-loc-pill:hover { border-color: #e0be74; color: #e0be74; }
      .tp-hijri-txt { font-size: 12px; color: #e0be74; font-weight: 600; }
      .tp-hero-row {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 12px 14px;
        border-radius: 16px;
        background: rgba(0, 0, 0, 0.28);
        border: 1px solid rgba(224, 190, 116, 0.2);
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .tp-next-block { display: flex; flex-direction: column; gap: 2px; }
      .tp-next-eyebrow { font-size: 11px; color: rgba(247, 243, 232, 0.68); }
      .tp-next-name { font-family: "Amiri", serif; font-size: 24px; font-weight: 700; color: #e0be74; line-height: 1.2; }
      .tp-countdown-box { text-align: left; direction: ltr; display: flex; flex-direction: column; align-items: flex-end; }
      .tp-countdown-digits {
        font-family: monospace;
        font-variant-numeric: tabular-nums;
        font-size: 26px;
        font-weight: 700;
        color: #6ee7b7;
        letter-spacing: 1px;
        line-height: 1.1;
      }
      .tp-countdown-sub { font-size: 11px; color: rgba(247, 243, 232, 0.65); direction: rtl; }

      .tp-grid-6 {
        position: relative;
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 7px;
        margin-bottom: 12px;
      }
      @media (max-width: 640px) { .tp-grid-6 { grid-template-columns: repeat(3, 1fr); } }
      .tp-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        padding: 9px 6px;
        border-radius: 13px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .tp-tile.is-next {
        background: linear-gradient(145deg, rgba(224, 190, 116, 0.24), rgba(16, 185, 129, 0.18));
        border-color: #e0be74;
        box-shadow: 0 4px 16px rgba(224, 190, 116, 0.2);
      }
      .tp-tile.is-muted { opacity: 0.48; }
      .tp-tile-name { font-size: 11.5px; color: rgba(247, 243, 232, 0.85); font-weight: 600; }
      .tp-tile-time { font-size: 13px; font-weight: 700; color: #fff; font-variant-numeric: tabular-nums; }
      .tp-tile.is-next .tp-tile-time { color: #fde68a; }
      .tp-tile-bell { font-size: 10px; color: #6ee7b7; }
      .tp-tile.is-muted .tp-tile-bell { color: #fca5a5; }

      .tp-footer-bar {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .tp-action-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        border-radius: 12px;
        border: 1px solid rgba(224, 190, 116, 0.3);
        background: rgba(255, 255, 255, 0.06);
        color: #f7f3e8;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .tp-action-chip:hover { background: rgba(224, 190, 116, 0.16); border-color: #e0be74; color: #e0be74; }
      .tp-action-chip.gold {
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #081913;
        border-color: transparent;
        font-weight: 700;
      }

      .tp-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 950;
        background: rgba(4, 12, 9, 0.78);
        backdrop-filter: blur(10px);
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }
      .tp-modal-sheet {
        width: 100%;
        max-width: 540px;
        max-height: 88vh;
        background: linear-gradient(165deg, #0f2920 0%, #071510 100%);
        border: 1px solid rgba(224, 190, 116, 0.32);
        border-bottom: none;
        border-radius: 26px 26px 0 0;
        padding: 16px 16px calc(22px + env(safe-area-inset-bottom, 0px));
        color: #f7f3e8;
        display: flex;
        flex-direction: column;
        gap: 12px;
        overflow-y: auto;
      }
      .tp-modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .tp-modal-head h3 { font-family: "Amiri", serif; font-size: 20px; color: #e0be74; margin: 0; }
      .tp-muezzin-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 13px;
        background: rgba(255, 255, 255, 0.045);
        border: 1.5px solid rgba(255, 255, 255, 0.08);
        cursor: pointer;
      }
      .tp-muezzin-row.selected { background: rgba(224, 190, 116, 0.14); border-color: #e0be74; }
      .tp-mini-btn {
        border: 1px solid rgba(224, 190, 116, 0.4);
        background: rgba(224, 190, 116, 0.14);
        color: #e0be74;
        border-radius: 999px;
        padding: 5px 11px;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .tp-mini-btn.is-playing { background: #ef4444; border-color: #ef4444; color: #fff; }
      .tp-pre-pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .tp-pre-pill {
        padding: 8px 6px;
        border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.05);
        color: #f7f3e8;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .tp-pre-pill.active {
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #081913;
        border-color: transparent;
        font-weight: 700;
      }
    `;
    document.head.appendChild(style);
  }

  // ================= 8. بناء بطاقة الواجهة الرئيسية + مودال التحكم =================

  function applyHomeCardBgFromCloud() {
    const card = document.getElementById("tilawatHomePrayerCard");
    const bgDiv = document.getElementById("tpHomeCustomBg");
    const admBtn = document.getElementById("tpAdminCardBgBtn");
    const rstBtn = document.getElementById("tpAdminCardBgResetBtn");
    const url = String(cloudAdhanConfig?.stageConfig?.homeBgImageUrl || "").trim();
    if (bgDiv && card) {
      if (url) { bgDiv.style.backgroundImage = "url('" + url + "')"; bgDiv.classList.add("has-img"); card.classList.add("has-custom-bg"); }
      else { bgDiv.style.backgroundImage = ""; bgDiv.classList.remove("has-img"); card.classList.remove("has-custom-bg"); }
    }
    const adm = isCurrentUserAdhanAdmin();
    if (admBtn) admBtn.style.display = adm ? "inline-flex" : "none";
    if (rstBtn) rstBtn.style.display = (adm && url) ? "inline-flex" : "none";
  }
  function triggerAdminUploadHomeCardBg() {
    if (!isCurrentUserAdhanAdmin()) return toast("متاح للمشرف فقط.");
    let inp = document.getElementById("tpAdminHomeBgFileInp");
    if (!inp) { inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.id = "tpAdminHomeBgFileInp"; inp.style.display = "none"; document.body.appendChild(inp); }
    inp.onchange = async (ev) => {
      const file = ev.target.files?.[0]; inp.value = ""; if (!file) return;
      toast("⏳ جاري رفع صورة خلفية البطاقة للسحابة...");
      try {
        const fd = new FormData(); fd.append("file", file); fd.append("upload_preset", "tilawat");
        const r = await fetch("https://api.cloudinary.com/v1_1/ng39glhi/image/upload", { method: "POST", body: fd });
        const j = await r.json(); if (!r.ok || !j.secure_url) throw new Error(j?.error?.message || "فشل الرفع");
        const optUrl = j.secure_url.replace("/image/upload/", "/image/upload/w_1200,q_auto,f_auto/");
        cloudAdhanConfig.stageConfig = { ...(cloudAdhanConfig.stageConfig || {}), homeBgImageUrl: optUrl };
        try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}
        if (window.__TILAWAT_CLOUD_ADHAN__?.save) await window.__TILAWAT_CLOUD_ADHAN__.save(cloudAdhanConfig);
        applyHomeCardBgFromCloud();
        toast("✅ تم تحديث خلفية بطاقة الصلاة للجميع بنجاح ✓");
      } catch (err) { toast("❌ تعذر الرفع: " + (err?.message || "تأكد من الإنترنت")); }
    };
    inp.click();
  }
  function mountHomePrayerCard() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome || document.getElementById("tilawatHomePrayerCard")) return;

    const card = document.createElement("section");
    card.id = "tilawatHomePrayerCard";
    card.className = "tp-home-card";
    card.innerHTML = `
      <div class="tp-custom-bg-img" id="tpHomeCustomBg"></div>
      <svg class="tp-mosque-bg" viewBox="0 0 800 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <radialGradient id="tpMoonGlow" cx="18%" cy="20%" r="38%">
            <stop offset="0%" stop-color="#e7c980" stop-opacity="0.30"/>
            <stop offset="60%" stop-color="#e0be74" stop-opacity="0.06"/>
            <stop offset="100%" stop-color="#e0be74" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="tpDomeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0be74" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="#05140f" stop-opacity="0.05"/>
          </linearGradient>
        </defs>
        <rect width="800" height="320" fill="url(#tpMoonGlow)"/>
        <g fill="#f3d999" opacity="0.48">
          <circle cx="90" cy="48" r="1.4"/><circle cx="170" cy="30" r="1.1"/><circle cx="245" cy="64" r="1.3"/>
          <circle cx="660" cy="40" r="1.2"/><circle cx="725" cy="72" r="1.5"/><circle cx="540" cy="36" r="1"/>
          <path d="M126 32a18 18 0 1 0 17 24 14 14 0 1 1-17-24Z" opacity="0.7"/>
        </g>
        <g fill="url(#tpDomeGrad)" stroke="#e0be74" stroke-opacity="0.18" stroke-width="1">
          <rect x="64" y="128" width="16" height="192"/><path d="M61 128 L72 92 L83 128 Z"/><line x1="72" y1="80" x2="72" y2="92"/>
          <path d="M110 220 C110 142, 168 112, 200 84 C232 112, 290 142, 290 220 Z"/>
          <line x1="200" y1="68" x2="200" y2="85"/><circle cx="200" cy="65" r="3.5" fill="#e0be74" fill-opacity="0.4"/>
          <path d="M295 235 C295 190, 330 170, 355 156 C380 170, 415 190, 415 235 Z"/>
          <path d="M18 242 C18 205, 42 190, 62 180 C82 190, 106 205, 106 242 Z"/>
          <rect x="438" y="156" width="12" height="164" opacity="0.7"/><path d="M435 156 L444 128 L453 156 Z" opacity="0.7"/>
          <rect x="0" y="220" width="800" height="100" fill="#04110c" fill-opacity="0.48" stroke="none"/>
        </g>
      </svg>

      <div class="tp-top-bar">
        <button type="button" class="tp-loc-pill" id="tpOpenLocBtn" title="تحديث الموقع أو اختيار المدينة">
          ${TP_SVG.pin}
          <span id="tpLocLabel">${coords.label}</span>
          <span style="opacity:0.65; font-size:10px;">▾</span>
        </button>
        <span class="tp-hijri-txt" id="tpHijriLabel">—</span>
      </div>

      <div class="tp-hero-row">
        <div class="tp-next-block">
          <span class="tp-next-eyebrow" id="tpNextEyebrow">الصلاة القادمة</span>
          <div class="tp-next-name" id="tpNextPrayerName">—</div>
          <span class="tp-muezzin-chip" id="tpMuezzinSummary">${TP_SVG.dome}<span>المؤذن: —</span></span>
        </div>
        <div class="tp-countdown-box">
          <div class="tp-countdown-digits" id="tpCountdownClock">--:--:--</div>
          <span class="tp-countdown-sub" id="tpPreAlertBadge">متبقي على الأذان</span>
          <div class="tp-progress-wrap"><div class="tp-progress-fill" id="tpPrayerProgressFill"></div></div>
        </div>
      </div>

      <div class="tp-grid-6" id="tpTimesGrid"></div>

      <div class="tp-footer-bar">
        <button type="button" class="tp-action-chip gold" id="tpOpenAdhanSettingsBtn">${TP_SVG.sliders}<span>المؤذن وإعدادات الأذان</span></button>
        <button type="button" class="tp-action-chip" id="tpQuickTestAdhanBtn">${TP_SVG.play}<span>تجربة الأذان</span></button>
        <button type="button" class="tp-action-chip" id="tpOpenRemindersQuickBtn">${TP_SVG.bellOn}<span>التذكيرات</span></button>
        <button type="button" class="tp-action-chip" id="tpAdminCardBgBtn" style="display:none;border-color:rgba(224,190,116,0.55);color:#f4d88c;">🖼️ تغيير خلفية البطاقة</button>
        <button type="button" class="tp-action-chip" id="tpAdminCardBgResetBtn" style="display:none;color:#fca5a5;border-color:rgba(239,68,68,0.4);">↺ افتراضي</button>
      </div>
    `;

    tabHome.insertBefore(card, tabHome.firstChild);

    document.getElementById("tpOpenLocBtn")?.addEventListener("click", openPrayerSettingsModal);
    document.getElementById("tpAdminCardBgBtn")?.addEventListener("click", triggerAdminUploadHomeCardBg);
    document.getElementById("tpAdminCardBgResetBtn")?.addEventListener("click", async () => {
      if (!isCurrentUserAdhanAdmin()) return;
      cloudAdhanConfig.stageConfig = { ...(cloudAdhanConfig.stageConfig || {}), homeBgImageUrl: "" };
      try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}
      try { if (window.__TILAWAT_CLOUD_ADHAN__?.save) await window.__TILAWAT_CLOUD_ADHAN__.save(cloudAdhanConfig); } catch {}
      applyHomeCardBgFromCloud();
      toast("↺ تمت استعادة الخلفية الافتراضية للجميع ✓");
    });
    applyHomeCardBgFromCloud();
    document.getElementById("tpOpenAdhanSettingsBtn")?.addEventListener("click", openPrayerSettingsModal);
    document.getElementById("tpOpenRemindersQuickBtn")?.addEventListener("click", () => {
      if (typeof window.openTilawatRemindersModal === "function") window.openTilawatRemindersModal();
    });
    document.getElementById("tpQuickTestAdhanBtn")?.addEventListener("click", () => {
      const next = getNextPrayer();
      const pKey = next && next.hasAdhan ? next.key : "Isha";
      const pLabel = next && next.hasAdhan ? next.label : "العشاء";
      openCinematicAdhanStage({
        prayerKey: pKey,
        prayerLabel: pLabel,
        muezzinId: settings.muezzinId,
        isPreview: true,
        playWebAudio: true
      });
    });
  }

  function openPrayerSettingsModal() {
    let modal = document.getElementById("tpSettingsModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "tpSettingsModal";
      modal.className = "tp-modal-backdrop hidden";
      modal.innerHTML = `
        <div class="tp-modal-sheet">
          <div class="tp-modal-head">
            <h3>🕌 إعدادات الأذان والمؤذنين</h3>
            <button type="button" class="tp-mini-btn" id="tpCloseModalBtn">✕ إغلاق</button>
          </div>

          <label style="display:flex; align-items:center; justify-content:space-between; padding:11px 13px; border-radius:14px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.38); cursor:pointer;">
            <div>
              <strong style="font-size:13.5px; color:#6ee7b7;">تفعيل الأذان التلقائي في الخلفية</strong>
              <div style="font-size:11px; color:rgba(247,243,232,0.72);">يؤذن بدقة حتى عند إغلاق التطبيق وقفل الشاشة</div>
            </div>
            <input type="checkbox" id="tpMasterEnableChk" style="width:19px; height:19px; accent-color:#10b981;" />
          </label>

          <div style="display:flex; flex-direction:column; gap:7px; padding:11px 12px; border-radius:14px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong style="font-size:12.5px; color:#e0be74;">📍 موقعك الجغرافي (يعمل أوفلاين)</strong>
              <button type="button" class="tp-mini-btn" id="tpGpsNowBtn">تحديد تلقائي GPS</button>
            </div>
            <select id="tpCitySelect" class="input-select" style="width:100%;">
              <option value="">— اختر مدينتك يدوياً (أوفلاين) —</option>
              ${PRESET_CITIES.map((c, i) => `<option value="${i}">${c.name}</option>`).join("")}
            </select>
            <select id="tpMethodSelect" class="input-select" style="width:100%;">
              ${Object.entries(CALC_METHODS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}
            </select>
          </div>

          <div style="display:flex; flex-direction:column; gap:7px;">
            <strong style="font-size:12.5px; color:#e0be74;">⏰ تنبيه تذكيري قبل الأذان:</strong>
            <div class="tp-pre-pills" id="tpPreAdhanRow">
              ${[0, 5, 10, 15, 20, 30].map((m) => `<button type="button" class="tp-pre-pill" data-pre-min="${m}">${m === 0 ? "إيقاف" : `قبل ${m} د`}</button>`).join("")}
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:7px;">
            <strong style="font-size:12.5px; color:#e0be74;">🎙️ اختر صوت المؤذن (مدمج أوفلاين):</strong>
            <div id="tpMuezzinsList" style="display:flex; flex-direction:column; gap:7px;"></div>
          </div>

          <div id="tpAdminStageBox" style="display:none; flex-direction:column; gap:10px; padding:13px; border-radius:15px; background:linear-gradient(155deg, rgba(224,190,116,0.12), rgba(7,24,18,0.85)); border:1px solid rgba(224,190,116,0.42);">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:13px; color:#f4d88c; display:inline-flex; align-items:center; gap:6px;">
                ${TP_SVG.sliders}<span>تحكم المشرف في مظهر وفيديو الأذان (للجميع)</span>
              </strong>
              <button type="button" class="tp-mini-btn" id="tpAdminPreviewStageBtn" style="border-color:rgba(16,185,129,0.5); color:#6ee7b7;">▶ معاينة الشاشة</button>
            </div>
            <div style="font-size:11px; color:rgba(247,243,232,0.72); line-height:1.55;">
              اختر فيديو طويل لخلفية الأذان وتحكم في إظهار أو إخفاء كل عنصر (الفقاعات، الهلال، الفوانيس، المسجد، النجوم) — يُحفظ في السحابة ويُطبّق فوراً لجميع المستخدمين:
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <input type="url" id="tpAdminStageVideoInp" class="input-select" placeholder="رابط فيديو طويل MP4 للخلفية (اختياري)..." style="flex:1; min-width:170px; direction:ltr; font-size:11.5px;" />
              <button type="button" class="tp-mini-btn" id="tpAdminUploadVideoBtn" style="border-color:rgba(224,190,116,0.55); color:#f4d88c;">☁️ رفع فيديو طويل</button>
              <button type="button" class="tp-mini-btn" id="tpAdminClearVideoBtn" style="color:#fca5a5; border-color:rgba(239,68,68,0.4);">✕ إزالة الفيديو</button>
              <input type="file" id="tpAdminStageVideoFileInp" accept="video/*" style="display:none;" />
            </div>
            <div id="tpAdminStageVideoProg" style="display:none; font-size:11.5px; color:#6ee7b7; font-weight:700;">جاري رفع الفيديو 0%...</div>

            <div style="display:flex; align-items:center; gap:8px; font-size:11.5px; color:#f4d88c;">
              <span>وضوح الفيديو الخلفي:</span>
              <input type="range" id="tpAdminVideoOpacityRng" min="0.35" max="1" step="0.05" value="0.78" style="flex:1; accent-color:#e0be74;" />
              <span id="tpAdminVideoOpacityVal" style="min-width:34px; text-align:center; font-weight:800;">78%</span>
            </div>

            <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:7px; font-size:11.5px;">
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowVideoChk" style="accent-color:#e0be74;" /><span>تشغيل الفيديو الخلفي</span>
              </label>
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowMotesChk" style="accent-color:#e0be74;" /><span>الفقاعات الصاعدة</span>
              </label>
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowCelestialChk" style="accent-color:#e0be74;" /><span>الهلال والشمس</span>
              </label>
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowLanternsChk" style="accent-color:#e0be74;" /><span>الفوانيس المعلقة</span>
              </label>
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowMosqueChk" style="accent-color:#e0be74;" /><span>رسم المسجد والقباب</span>
              </label>
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowStarsChk" style="accent-color:#e0be74;" /><span>النجوم والغيوم</span>
              </label>
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowEmblemChk" style="accent-color:#e0be74;" /><span>الأيقونة المركزية</span>
              </label>
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border-radius:10px; background:rgba(255,255,255,0.04); cursor:pointer;">
                <input type="checkbox" id="tpAdmShowPostDuaChk" style="accent-color:#e0be74;" /><span>دعاء ما بعد الأذان</span>
              </label>
            </div>
            <button type="button" class="tp-mini-btn" id="tpAdminSaveStageCfgBtn" style="width:100%; padding:10px; border-radius:11px; background:linear-gradient(135deg, #eccd82, #c19442); color:#061b14; border:none; font-weight:900; font-size:12.5px;">✓ حفظ ونشر مظهر الأذان لجميع المستخدمين</button>
          </div>

          <div id="tpAndroidPermsBox" style="display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:14px; background:linear-gradient(145deg, rgba(224,190,116,0.11), rgba(6,22,17,0.85)); border:1px solid rgba(224,190,116,0.38);">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <strong style="font-size:12.5px; color:#f4d88c; display:inline-flex; align-items:center; gap:6px;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                <span>صلاحيات ظهور الأذان فوق شاشة القفل</span>
              </strong>
              <span id="tpPermsSummaryBadge" style="font-size:10.5px; padding:3px 9px; border-radius:999px; background:rgba(255,255,255,0.08); color:#e7c980; font-weight:800;">جاري الفحص...</span>
            </div>
            <div style="font-size:11px; color:rgba(247,243,232,0.75); line-height:1.55;">
              لضمان فتح شاشة الأذان السينمائية تلقائياً فوق القفل ودقة التوقيت في أندرويد، تأكد من تفعيل الصلاحيات التالية بضغطة واحدة:
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              <button type="button" class="tp-mini-btn" data-open-perm="fullscreen" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">
                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M3 9h18"/></svg>
                  <span>الشاشة الكاملة فوق القفل</span>
                </span>
                <span id="tpPermStatusFullscreen" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>
              </button>
              <button type="button" class="tp-mini-btn" data-open-perm="exact_alarm" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">
                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M5 3 2 6M22 6l-3-3"/></svg>
                  <span>المنبهات والتذكيرات الدقيقة</span>
                </span>
                <span id="tpPermStatusExact" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>
              </button>
              <button type="button" class="tp-mini-btn" data-open-perm="battery" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">
                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="18" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/><path d="m11 10-2 2h4l-2 2"/></svg>
                  <span>استثناء تحسين البطارية بالخلفية</span>
                </span>
                <span id="tpPermStatusBattery" style="font-size:11px; font-weight:800; color:#f4d88c;">فتح الإعداد ↗</span>
              </button>
              <button type="button" class="tp-mini-btn" data-open-perm="microphone" style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:9px 11px; border-radius:11px; text-align:right;">
                <span style="display:inline-flex; align-items:center; gap:7px; font-weight:700;">🎙️ <span>صلاحية المايكروفون (للتسميع الصوتي)</span></span>
                <span id="tpPermStatusMic" style="font-size:11px; font-weight:800; color:#f4d88c;">تفعيل الآن ↗</span>
              </button>
              <button type="button" class="tp-mini-btn" id="tpNativeAdhanSoundTestBtn" style="display:flex; align-items:center; justify-content:center; gap:7px; width:100%; padding:9px 11px; border-radius:11px; background:rgba(16,185,129,0.2); border-color:rgba(16,185,129,0.5); color:#6ee7b7; font-weight:800;">🔊 تجربة صوت الأذان الأصلي بالخلفية الآن</button>
            </div>
          </div>

          <button type="button" class="tp-action-chip gold" id="tpSaveScheduleBtn" style="justify-content:center; padding:12px; font-size:14px;">
            ✓ حفظ وجدولة مواعيد الأذان
          </button>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById("tpCloseModalBtn")?.addEventListener("click", () => {
        stopPreviewAdhan();
        modal.classList.add("hidden");
      });
      modal.addEventListener("click", (e) => {
        if (e.target === modal) { stopPreviewAdhan(); modal.classList.add("hidden"); }
      });

      document.getElementById("tpGpsNowBtn")?.addEventListener("click", () => {
        requestNativePermissionsIfNeeded();
        fetchUserGpsLocation(true);
      });

      document.getElementById("tpCitySelect")?.addEventListener("change", (e) => {
        const idx = e.target.value;
        if (idx === "") return;
        const c = PRESET_CITIES[Number(idx)];
        if (!c) return;
        coords = { lat: c.lat, lng: c.lng, label: c.name };
        settings.method = c.method;
        saveCoords();
        saveSettings();
        document.getElementById("tpMethodSelect").value = c.method;
        recalculateAndRender();
        syncNativePrayerAlarms(true);
        toast(`تم ضبط المواقيت على ${c.name} ✓`);
      });

      document.getElementById("tpMethodSelect")?.addEventListener("change", (e) => {
        settings.method = e.target.value;
        saveSettings();
        recalculateAndRender();
        syncNativePrayerAlarms(true);
      });

      document.getElementById("tpMasterEnableChk")?.addEventListener("change", (e) => {
        settings.enabled = e.target.checked;
        saveSettings();
        if (settings.enabled) requestNativePermissionsIfNeeded();
        syncNativePrayerAlarms(true);
        recalculateAndRender();
      });

      modal.querySelectorAll("[data-pre-min]").forEach((btn) => {
        btn.addEventListener("click", () => {
          settings.preAdhanMins = Number(btn.dataset.preMin);
          saveSettings();
          syncModalState();
          recalculateAndRender();
          syncNativePrayerAlarms(true);
        });
      });

      modal.querySelectorAll("[data-open-perm]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const target = btn.dataset.openPerm;
          const plugin = getNativePlugin();
          if (plugin && typeof plugin.openPermissionSettings === "function") {
            try {
              await plugin.openPermissionSettings({ target });
              setTimeout(refreshNativePermsStatusUI, 1200);
            } catch {
              toast("افتح إعدادات التطبيق في الموبايل لتفعيل هذه الصلاحية.");
            }
          } else {
            toast("هذه الصلاحية خاصة بتطبيق أندرويد (APK) وتُفعّل منه تلقائياً.");
          }
        });
      });

      document.getElementById("tpNativeAdhanSoundTestBtn")?.addEventListener("click", async () => {
        const plugin = getNativePlugin();
        if (plugin && typeof plugin.playTestAdhan === "function") {
          try {
            await plugin.playTestAdhan({ soundKey: settings.muezzinId, prayerKey: "Maghrib", prayerLabel: "تجربة الأذان" });
            toast("🔊 جاري تشغيل الأذان الأصلي من خدمة أندرويد — يمكنك إيقافه من الإشعار ✓");
          } catch { playMuezzinAudio(settings.muezzinId, true); }
        } else {
          playMuezzinAudio(settings.muezzinId, true);
        }
      });

      const collectAdminStageForm = () => ({
        videoUrl: (document.getElementById("tpAdminStageVideoInp")?.value || "").trim(),
        videoOpacity: Number(document.getElementById("tpAdminVideoOpacityRng")?.value || 0.78),
        showVideo: Boolean(document.getElementById("tpAdmShowVideoChk")?.checked),
        showMotes: Boolean(document.getElementById("tpAdmShowMotesChk")?.checked),
        showCelestial: Boolean(document.getElementById("tpAdmShowCelestialChk")?.checked),
        showLanterns: Boolean(document.getElementById("tpAdmShowLanternsChk")?.checked),
        showMosque: Boolean(document.getElementById("tpAdmShowMosqueChk")?.checked),
        showStarsClouds: Boolean(document.getElementById("tpAdmShowStarsChk")?.checked),
        showEmblem: Boolean(document.getElementById("tpAdmShowEmblemChk")?.checked),
        showPostDua: Boolean(document.getElementById("tpAdmShowPostDuaChk")?.checked)
      });

      const persistAdminStageCfg = async (msg) => {
        if (!isCurrentUserAdhanAdmin()) return toast("هذا التحكم متاح لحساب المشرف فقط.");
        cloudAdhanConfig.stageConfig = collectAdminStageForm();
        try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}
        try {
          if (window.__TILAWAT_CLOUD_ADHAN__?.save) {
            await window.__TILAWAT_CLOUD_ADHAN__.save(cloudAdhanConfig);
          }
          const openOv = document.getElementById("tilawatCinematicAdhanOverlay");
          if (openOv && !openOv.classList.contains("hidden")) {
            applyAdhanStageTheme(adhanStageActiveKey);
          }
          toast(msg || "✓ تم حفظ ونشر مظهر وفيديو الأذان للجميع");
        } catch {
          toast("تم الحفظ محلياً — تأكد من الاتصال بالسحابة للنشر للجميع.");
        }
      };

      document.getElementById("tpAdminVideoOpacityRng")?.addEventListener("input", (e) => {
        const vEl = document.getElementById("tpAdminVideoOpacityVal");
        if (vEl) vEl.textContent = Math.round(Number(e.target.value || 0.78) * 100) + "%";
      });
      document.getElementById("tpAdminSaveStageCfgBtn")?.addEventListener("click", () => persistAdminStageCfg());
      document.getElementById("tpAdminClearVideoBtn")?.addEventListener("click", async () => {
        const inp = document.getElementById("tpAdminStageVideoInp");
        if (inp) inp.value = "";
        await persistAdminStageCfg("✓ تم إزالة فيديو الخلفية للجميع");
      });
      document.getElementById("tpAdminPreviewStageBtn")?.addEventListener("click", () => {
        cloudAdhanConfig.stageConfig = collectAdminStageForm();
        try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}
        modal.classList.add("hidden");
        openCinematicAdhanStage({ prayerKey: getNextPrayer()?.key || "Maghrib", muezzinId: settings.muezzinId, isPreview: true, playWebAudio: true });
      });
      document.getElementById("tpAdminUploadVideoBtn")?.addEventListener("click", () => {
        if (!isCurrentUserAdhanAdmin()) return toast("هذا التحكم للمشرف فقط.");
        document.getElementById("tpAdminStageVideoFileInp")?.click();
      });
      document.getElementById("tpAdminStageVideoFileInp")?.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        const prog = document.getElementById("tpAdminStageVideoProg");
        const btn = document.getElementById("tpAdminUploadVideoBtn");
        if (prog) { prog.style.display = "block"; prog.textContent = "⏳ جاري رفع الفيديو الطويل للسحابة 0%..."; }
        if (btn) btn.disabled = true;
        try {
          const uploadFn = window.__TILAWAT_CLOUD_ADHAN__?.uploadAudio;
          let rawUrl = "";
          if (typeof uploadFn === "function") {
            rawUrl = await uploadFn(file, (pct) => {
              if (prog) prog.textContent = "⏳ جاري رفع الفيديو الطويل للسحابة " + pct + "%...";
            });
          } else {
            throw new Error("خدمة الرفع غير جاهزة");
          }
          const optUrl = rawUrl
            .replace("/video/upload/", "/video/upload/w_720,q_auto:good,ac_none,f_mp4/")
            .replace(/\.(mov|webm|mkv|avi)$/i, ".mp4");
          const inp = document.getElementById("tpAdminStageVideoInp");
          if (inp) inp.value = optUrl;
          const chk = document.getElementById("tpAdmShowVideoChk");
          if (chk) chk.checked = true;
          await persistAdminStageCfg("🎬 تم رفع الفيديو الطويل وتعيينه لخلفية الأذان للجميع ✓");
        } catch (err) {
          toast("تعذر رفع الفيديو: " + (err?.message || "تأكد من الاتصال بالإنترنت"));
        } finally {
          if (btn) btn.disabled = false;
          if (prog) prog.style.display = "none";
        }
      });

      document.getElementById("tpSaveScheduleBtn")?.addEventListener("click", async () => {
        stopPreviewAdhan();
        await requestNativePermissionsIfNeeded();
        await syncNativePrayerAlarms(false);
        modal.classList.add("hidden");
        if (!getNativePlugin()) toast("تم حفظ إعدادات الأذان بنجاح ✓");
      });
    }

    syncModalState();
    modal.classList.remove("hidden");
  }

  async function refreshNativePermsStatusUI() {
    const sumEl = document.getElementById("tpPermsSummaryBadge");
    const fsEl = document.getElementById("tpPermStatusFullscreen");
    const exEl = document.getElementById("tpPermStatusExact");
    const btEl = document.getElementById("tpPermStatusBattery");
    const micEl = document.getElementById("tpPermStatusMic");
    if (!sumEl) return;

    const plugin = getNativePlugin();
    if (!plugin || typeof plugin.getPermissionsStatus !== "function") {
      sumEl.textContent = "متاحة في نسخة APK";
      sumEl.style.color = "#a7c0b5";
      return;
    }

    try {
      const st = await plugin.getPermissionsStatus();
      const setTag = (el, ok) => {
        if (!el) return;
        el.textContent = ok ? "مفعّلة ✓" : "تفعيل الآن ↗";
        el.style.color = ok ? "#6ee7b7" : "#fbbf24";
      };
      setTag(fsEl, Boolean(st.fullScreenIntent));
      setTag(exEl, Boolean(st.exactAlarm));
      setTag(btEl, Boolean(st.batteryUnrestricted));
      setTag(micEl, Boolean(st.microphone));

      const allOk = st.fullScreenIntent && st.exactAlarm && st.batteryUnrestricted && st.microphone;
      sumEl.textContent = allOk ? "كل الصلاحيات جاهزة ✓" : "تحتاج تفعيل";
      sumEl.style.background = allOk ? "rgba(16,185,129,0.22)" : "rgba(245,158,11,0.22)";
      sumEl.style.color = allOk ? "#6ee7b7" : "#fcd34d";
    } catch {
      sumEl.textContent = "اضغط للتحقق";
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !document.getElementById("tpSettingsModal")?.classList.contains("hidden")) {
      refreshNativePermsStatusUI();
    }
  });

  function syncModalState() {
    const chk = document.getElementById("tpMasterEnableChk");
    if (chk) chk.checked = settings.enabled;
    const vChk = document.getElementById("tpAdhanVideoEnableChk");
    if (vChk) vChk.checked = settings.adhanVideoEnabled !== false;
    const vInp = document.getElementById("tpCustomAdhanVideoInp");
    if (vInp) vInp.value = settings.customAdhanVideoUrl || "";
    const mSel = document.getElementById("tpMethodSelect");
    if (mSel) mSel.value = settings.method;
    document.querySelectorAll("[data-pre-min]").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.preMin) === settings.preAdhanMins);
    });

    refreshNativePermsStatusUI();
    const admStageBox = document.getElementById("tpAdminStageBox");
    if (admStageBox) {
      const isAdm = isCurrentUserAdhanAdmin();
      admStageBox.style.display = isAdm ? "flex" : "none";
      if (isAdm) {
        const sc = getStageConfig();
        const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };
        const vInp = document.getElementById("tpAdminStageVideoInp");
        if (vInp) vInp.value = sc.videoUrl || "";
        const rng = document.getElementById("tpAdminVideoOpacityRng");
        if (rng) rng.value = String(sc.videoOpacity ?? 0.78);
        const val = document.getElementById("tpAdminVideoOpacityVal");
        if (val) val.textContent = Math.round((sc.videoOpacity ?? 0.78) * 100) + "%";
        setChk("tpAdmShowVideoChk", sc.showVideo);
        setChk("tpAdmShowMotesChk", sc.showMotes);
        setChk("tpAdmShowCelestialChk", sc.showCelestial);
        setChk("tpAdmShowLanternsChk", sc.showLanterns);
        setChk("tpAdmShowMosqueChk", sc.showMosque);
        setChk("tpAdmShowStarsChk", sc.showStarsClouds);
        setChk("tpAdmShowEmblemChk", sc.showEmblem);
        setChk("tpAdmShowPostDuaChk", sc.showPostDua);
      }
    }
    const list = document.getElementById("tpMuezzinsList");
    if (list) {
      const adminOn = isCurrentUserAdhanAdmin();
      list.innerHTML =
        '<div id="tpAdminAdhanUploadStatus" style="display:none; padding:8px 10px; border-radius:10px; background:rgba(16,185,129,0.16); border:1px solid rgba(52,211,153,0.45); color:#6ee7b7; font-size:11.5px; font-weight:800; text-align:center;"></div>' +
        MUEZZINS.map((m) =>
          '<div class="tp-muezzin-row ' + (settings.muezzinId === m.id ? "selected" : "") + '" data-pick-muezzin="' + m.id + '">' +
            '<div style="display:flex; align-items:center; gap:7px; min-width:0; flex:1;">' +
              '<span style="color:' + (settings.muezzinId === m.id ? "#e0be74" : "rgba(255,255,255,0.35)") + ';">' + (settings.muezzinId === m.id ? "●" : "○") + '</span>' +
              '<strong style="font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + m.name + (m.hasCloudCustom ? ' <span style="color:#6ee7b7; font-size:10px;">✓ مرفوع</span>' : '') + '</strong>' +
            '</div>' +
            '<div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">' +
              (adminOn && !m.isCustomLocal
                ? '<button type="button" class="tp-mini-btn" data-admin-upload-muezzin="' + m.id + '" style="border-color:rgba(224,190,116,0.55); color:#f4d88c;" title="رفع ملف صوتي جديد لهذا المؤذن (يظهر للجميع)">☁️ رفع صوت</button>'
                : '') +
              (adminOn && m.isAdminExtra
                ? '<button type="button" class="tp-mini-btn" data-admin-del-muezzin="' + m.id + '" style="color:#fca5a5; border-color:rgba(239,68,68,0.4);" title="حذف المؤذن">🗑️</button>'
                : '') +
              '<button type="button" class="tp-mini-btn ' + (isPreviewingId === m.id ? "is-playing" : "") + '" data-preview-muezzin="' + m.id + '">' +
                (isPreviewingId === m.id ? "⏹ إيقاف" : "▶ استماع") +
              '</button>' +
            '</div>' +
          '</div>'
        ).join("") +
        (adminOn
          ? '<button type="button" class="tp-mini-btn" id="tpAdminAddNewMuezzinBtn" style="width:100%; padding:10px; border-radius:12px; background:linear-gradient(135deg, rgba(224,190,116,0.2), rgba(16,185,129,0.14)); border-color:rgba(224,190,116,0.55); color:#f4d88c; font-weight:800; font-size:12.5px; margin-top:4px;">➕ إضافة مؤذن جديد (رفع صوت MP3 للمشرف)</button>'
          : '');

      list.querySelectorAll("[data-pick-muezzin]").forEach((row) => {
        row.addEventListener("click", (e) => {
          if (e.target.closest("[data-preview-muezzin]") || e.target.closest("[data-admin-upload-muezzin]") || e.target.closest("[data-admin-del-muezzin]")) return;
          settings.muezzinId = row.dataset.pickMuezzin;
          saveSettings();
          syncModalState();
          recalculateAndRender();
          syncNativePrayerAlarms(true);
        });
      });

      list.querySelectorAll("[data-preview-muezzin]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          playMuezzinAudio(btn.dataset.previewMuezzin, true);
        });
      });

      list.querySelectorAll("[data-admin-upload-muezzin]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          triggerAdminUploadForMuezzin(btn.dataset.adminUploadMuezzin, false);
        });
      });

      list.querySelectorAll("[data-admin-del-muezzin]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const delId = btn.dataset.adminDelMuezzin;
          if (!confirm("هل تريد حذف هذا المؤذن من التطبيق للجميع؟")) return;
          cloudAdhanConfig.extra = (cloudAdhanConfig.extra || []).filter((x) => x.id !== delId);
          try {
            await window.__TILAWAT_CLOUD_ADHAN__?.save?.(cloudAdhanConfig);
            localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig));
            if (settings.muezzinId === delId) { settings.muezzinId = "adhan_afasy"; saveSettings(); }
            rebuildMuezzinsList();
            syncModalState();
            toast("تم حذف المؤذن ✓");
          } catch { toast("تعذر الحذف."); }
        });
      });

      document.getElementById("tpAdminAddNewMuezzinBtn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerAdminUploadForMuezzin(null, true);
      });
    }
  }

  // ================= 9. الحساب والعرض والعدّاد الحي =================
  function getNextPrayer() {
    if (!todayTimings) return null;
    const now = new Date();
    for (const pm of PRAYERS_META) {
      if (todayTimings[pm.key].date > now) return { ...pm, ...todayTimings[pm.key] };
    }
    return { ...PRAYERS_META[0], ...tomorrowTimings.Fajr };
  }

  function recalculateAndRender() {
    const now = new Date();
    const tom = new Date(now);
    tom.setDate(tom.getDate() + 1);
    todayTimings = computeOfflinePrayerTimes(now, coords.lat, coords.lng, settings.method);
    tomorrowTimings = computeOfflinePrayerTimes(tom, coords.lat, coords.lng, settings.method);

    const locEl = document.getElementById("tpLocLabel");
    if (locEl) locEl.textContent = coords.label;
    const hijriEl = document.getElementById("tpHijriLabel");
    if (hijriEl) hijriEl.textContent = getOfflineHijriDate(now);

    const mObj = MUEZZINS.find((x) => x.id === settings.muezzinId) || MUEZZINS[0];
    const mSum = document.getElementById("tpMuezzinSummary");
    if (mSum) mSum.innerHTML = settings.enabled ? `${TP_SVG.dome}<span>${mObj.short}</span>` : `${TP_SVG.bellOff}<span>الأذان متوقف</span>`;

    const preBadge = document.getElementById("tpPreAlertBadge");
    if (preBadge) {
      preBadge.textContent = settings.preAdhanMins > 0
        ? `تنبيه قبل الصلاة بـ ${settings.preAdhanMins} د`
        : "متبقي على الأذان";
    }

    const next = getNextPrayer();
    const grid = document.getElementById("tpTimesGrid");
    if (grid) {
      grid.innerHTML = PRAYERS_META.map((pm) => {
        const info = todayTimings[pm.key];
        const isNext = next && next.key === pm.key;
        const isOn = pm.hasAdhan ? Boolean(settings.enabled && settings.prayers[pm.key]) : true;
        return `
          <div class="tp-tile ${isNext ? "is-next" : ""} ${pm.hasAdhan && !isOn ? "is-muted" : ""}" data-toggle-prayer="${pm.key}" title="${pm.hasAdhan ? "اضغط لتفعيل أو كتم أذان " + pm.label : "وقت الشروق"}">
            <span class="tp-tile-head">${pm.icon}<span>${pm.label}</span></span><span class="tp-tile-time">${info.time12}</span><span class="tp-tile-bell">${pm.hasAdhan ? (isOn ? TP_SVG.bellOn + "<span>مفعّل</span>" : TP_SVG.bellOff + "<span>صامت</span>") : "شروق"}</span>
          </div>`;
      }).join("");

      grid.querySelectorAll("[data-toggle-prayer]").forEach((tile) => {
        tile.addEventListener("click", () => {
          const k = tile.dataset.togglePrayer;
          if (k === "Sunrise") return;
          settings.prayers[k] = !settings.prayers[k];
          if (settings.prayers[k] && !settings.enabled) settings.enabled = true;
          saveSettings();
          recalculateAndRender();
          syncNativePrayerAlarms(true);
          const pName = PRAYERS_META.find((x) => x.key === k)?.label || k;
          toast(settings.prayers[k] ? `🔔 تم تفعيل أذان ${pName}` : `🔕 تم كتم أذان ${pName}`);
        });
      });
    }

    const oldGrid = document.getElementById("prayerTimesGrid");
    if (oldGrid && todayTimings) {
      oldGrid.innerHTML = PRAYERS_META.map((pm) => `
        <div class="prayer-time-tile ${next?.key === pm.key ? "next-up" : ""}">
          <span class="muted">${pm.label}</span>
          <strong class="time-mono">${todayTimings[pm.key].time12}</strong>
        </div>`).join("");
    }
    const oldLoc = document.getElementById("prayerLocationName");
    if (oldLoc) oldLoc.textContent = coords.label;
    const oldHijri = document.getElementById("prayerHijriDate");
    if (oldHijri) oldHijri.textContent = getOfflineHijriDate(now);

    updateLiveCountdown();
  }

  function updateLiveCountdown() {
    if (!todayTimings) return;
    const now = new Date();
    if (now.getDate() !== todayTimings.Fajr.date.getDate()) {
      recalculateAndRender();
      syncNativePrayerAlarms(true);
      return;
    }

    const next = getNextPrayer();
    if (!next) return;
    const diffSec = Math.max(0, Math.floor((next.date.getTime() - now.getTime()) / 1000));
    const hh = String(Math.floor(diffSec / 3600)).padStart(2, "0");
    const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
    const ss = String(diffSec % 60).padStart(2, "0");

    const nameEl = document.getElementById("tpNextPrayerName");
    const clkEl = document.getElementById("tpCountdownClock");
    if (nameEl) nameEl.textContent = next.key === "Sunrise" ? "شروق الشمس" : `صلاة ${next.label}`;
    if (clkEl) clkEl.textContent = `${hh}:${mm}:${ss}`;
    const progEl = document.getElementById("tpPrayerProgressFill");
    if (progEl) progEl.style.width = Math.max(8, Math.min(98, 100 - Math.round((diffSec / 14400) * 100))) + "%";

    const oldName = document.getElementById("nextPrayerName");
    const oldClk = document.getElementById("nextPrayerCountdown");
    if (oldName) oldName.textContent = `صلاة ${next.label}`;
    if (oldClk) oldClk.textContent = `${hh}:${mm}:${ss}`;

    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const nowMs = now.getTime();
    const fireWebAdhanNotif = (title, body) => {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then((reg) => {
          if (reg && typeof reg.showNotification === "function") {
            reg.showNotification(title, { body, icon: "assets/icon-192.png", badge: "assets/icon-192.png", vibrate: [250, 120, 250], tag: "tilawat-adhan" }).catch(() => {});
          }
        }).catch(() => {});
      } else {
        try { new Notification(title, { body, icon: "assets/icon-192.png" }); } catch {}
      }
    };
    const hasFiredKey = (k) => webTriggeredSet.has(k) || localStorage.getItem("tilawat_af_" + k) === "1";
    const markFiredKey = (k) => { webTriggeredSet.add(k); try { localStorage.setItem("tilawat_af_" + k, "1"); } catch {} };

    if (settings.enabled && todayTimings) {
      PRAYERS_META.forEach((pm) => {
        if (!pm.hasAdhan || !settings.prayers[pm.key]) return;
        const pObj = todayTimings[pm.key];
        if (!pObj || !pObj.date) return;
        const pMs = pObj.date.getTime();

        // نافذة أمان 65 ثانية تضمن عدم فوات الأذان أبداً حتى لو تأخر مؤقت المتصفح
        if (nowMs >= pMs && nowMs <= pMs + 65000) {
          const key = `adhan_${dayKey}_${pm.key}`;
          if (!hasFiredKey(key)) {
            markFiredKey(key);
            fireWebAdhanNotif(`🕌 حان الآن موعد أذان ${pm.label}`, `${coords.label} • الله أكبر، حيّ على الصلاة`);
            openCinematicAdhanStage({
              prayerKey: pm.key,
              prayerLabel: pm.label,
              muezzinId: settings.muezzinId,
              isPreview: false,
              playWebAudio: !getNativePlugin()
            });
            setTimeout(recalculateAndRender, 2000);
          }
        }

        // نافذة أمان 65 ثانية للتنبيه قبل الأذان
        if (settings.preAdhanMins > 0) {
          const preMs = pMs - settings.preAdhanMins * 60000;
          if (nowMs >= preMs && nowMs <= preMs + 65000) {
            const preKey = `pre_${dayKey}_${pm.key}`;
            if (!hasFiredKey(preKey)) {
              markFiredKey(preKey);
              const msg = `متبقي ${settings.preAdhanMins} دقائق على أذان ${pm.label} — استعد للوضوء والصلاة`;
              toast("⏰ " + msg);
              if (!getNativePlugin()) fireWebAdhanNotif(`⏰ اقترب موعد صلاة ${pm.label}`, msg);
            }
          }
        }
      });
    }
  }


  // ================= 10. TILAWAT_CINEMATIC_ADHAN_STAGE (v95: مظهر مهذّب فاخر + تحكم المشرف الكامل + دعاء ما بعد الأذان كاملاً بعد انتهاء الأذان) =================
  const ADHAN_THEMES = {
    Fajr: {
      label: "الفجر",
      eyebrow: "الصلاة خير من النوم",
      skyTop: "#060e1f",
      skyMid: "#132340",
      skyHorizon: "#5e3e3d",
      accent: "#f3d58e",
      mosqueFill: "#06111a",
      mosqueStroke: "#f3d58e",
      stars: 70,
      clouds: 3,
      celestial: "dawn",
      lanterns: true,
      motesColor: "rgba(255, 224, 155, 0.72)",
      videoUrl: ""
    },
    Dhuhr: {
      label: "الظهر",
      eyebrow: "حيّ على الصلاة • حيّ على الفلاح",
      skyTop: "#072630",
      skyMid: "#0e4952",
      skyHorizon: "#8f794d",
      accent: "#f7dfa0",
      mosqueFill: "#061c1a",
      mosqueStroke: "#f3d58e",
      stars: 0,
      clouds: 4,
      celestial: "sunHigh",
      lanterns: false,
      motesColor: "rgba(255, 245, 205, 0.75)",
      videoUrl: ""
    },
    Asr: {
      label: "العصر",
      eyebrow: "حافظوا على الصلوات والصلاة الوسطى",
      skyTop: "#141928",
      skyMid: "#47322a",
      skyHorizon: "#9c6d3b",
      accent: "#f4ce82",
      mosqueFill: "#101419",
      mosqueStroke: "#efc272",
      stars: 12,
      clouds: 4,
      celestial: "sunLow",
      lanterns: false,
      motesColor: "rgba(255, 210, 130, 0.75)",
      videoUrl: ""
    },
    Maghrib: {
      label: "المغرب",
      eyebrow: "غروب شمس النهار • أذان المغرب",
      skyTop: "#100b1f",
      skyMid: "#421d33",
      skyHorizon: "#9e4933",
      accent: "#f6b77b",
      mosqueFill: "#0c0a14",
      mosqueStroke: "#f4b072",
      stars: 40,
      clouds: 4,
      celestial: "sunset",
      lanterns: true,
      motesColor: "rgba(255, 195, 135, 0.75)",
      videoUrl: ""
    },
    Isha: {
      label: "العشاء",
      eyebrow: "سكينة الليل • حان وقت صلاة العشاء",
      skyTop: "#030b09",
      skyMid: "#071f19",
      skyHorizon: "#0f3a2f",
      accent: "#e7c980",
      mosqueFill: "#03100c",
      mosqueStroke: "#e7c980",
      stars: 90,
      clouds: 3,
      celestial: "moon",
      lanterns: true,
      motesColor: "rgba(242, 216, 145, 0.75)",
      videoUrl: ""
    }
  };

  const MUEZZIN_EST_DURATION = {
    adhan_makkah: 195,
    adhan_afasy: 175,
    adhan_qatami: 185,
    adhan_madinah: 205,
    adhan_egypt: 215,
    adhan_aqsa: 190
  };

  let adhanStageRaf = null;
  let adhanStageClockTimer = null;
  let adhanStageNativeEndTimer = null;
  let adhanStageActiveKey = "Isha";
  let adhanStageMuezzinId = "adhan_makkah";
  let adhanStageUseWebAudio = true;
  let adhanStageIsPostDua = false;

  function injectCinematicAdhanStyles() {
    document.getElementById("tilawatCinematicAdhanStyles")?.remove();
    const st = document.createElement("style");
    st.id = "tilawatCinematicAdhanStyles";
    st.textContent = [
      ".tca-backdrop {",
      "  position: fixed; inset: 0; z-index: 99999; direction: rtl; color: #fffaf0;",
      "  overflow: hidden; display: flex; flex-direction: column; justify-content: space-between;",
      "  background: #04100b; animation: tcaFadeIn 0.42s cubic-bezier(0.22, 1, 0.36, 1);",
      "}",
      ".tca-backdrop.hidden { display: none !important; }",
      "@keyframes tcaFadeIn { from { opacity: 0; } to { opacity: 1; } }",
      ".tca-sky-bg { position: absolute; inset: 0; z-index: 0; transition: background 0.7s ease; }",
      ".tca-bg-video {",
      "  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;",
      "  z-index: 1; opacity: 0; transition: opacity 0.85s ease; pointer-events: none;",
      "}",
      ".tca-bg-video.ready { opacity: var(--tca-vid-opacity, 0.78); }",
      ".tca-video-scrim {",
      "  position: absolute; inset: 0; z-index: 1; pointer-events: none;",
      "  background: linear-gradient(180deg, rgba(4,12,10,0.62) 0%, rgba(4,12,10,0.34) 48%, rgba(4,12,10,0.84) 100%);",
      "}",
      ".tca-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; }",
      ".tca-mosque-layer { position: absolute; inset: 0; z-index: 3; pointer-events: none; opacity: 0.86; }",
      ".tca-mosque-layer svg { width: 100%; height: 100%; display: block; }",
      ".tca-lantern-sway { transform-origin: top center; animation: tcaSway 4.2s ease-in-out infinite alternate; }",
      ".tca-lantern-sway.l2 { animation-duration: 5.1s; animation-delay: 0.6s; }",
      "@keyframes tcaSway { 0% { transform: rotate(-2.6deg); } 100% { transform: rotate(2.6deg); } }",
      ".tca-sunrays { transform-origin: 50% 42%; animation: tcaSpinRays 40s linear infinite; }",
      "@keyframes tcaSpinRays { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }",
      "",
      ".tca-content {",
      "  position: relative; z-index: 5; height: 100%;",
      "  display: flex; flex-direction: column; justify-content: space-between; align-items: center;",
      "  padding: max(20px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom));",
      "  text-align: center; overflow-y: auto;",
      "}",
      ".tca-top-strip {",
      "  width: 100%; max-width: 520px; display: flex; align-items: center; justify-content: space-between; gap: 8px;",
      "}",
      ".tca-pill {",
      "  display: inline-flex; align-items: center; gap: 6px; padding: 6px 13px; border-radius: 999px;",
      "  background: rgba(6,18,14,0.52); border: 1px solid rgba(231,201,128,0.28);",
      "  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);",
      "  font-size: 11.5px; font-weight: 700; color: rgba(247,235,198,0.92);",
      "}",
      ".tca-top-btns { display: inline-flex; align-items: center; gap: 7px; }",
      ".tca-icon-btn {",
      "  width: 36px; height: 36px; border-radius: 50%;",
      "  border: 1px solid rgba(255,255,255,0.2); background: rgba(6,18,14,0.52);",
      "  color: rgba(255,250,240,0.9); display: inline-flex; align-items: center; justify-content: center;",
      "  cursor: pointer; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);",
      "  transition: transform 0.15s ease, border-color 0.15s ease;",
      "}",
      ".tca-icon-btn:active { transform: scale(0.92); }",
      ".tca-icon-btn.adm { border-color: rgba(231,201,128,0.48); color: #f3d58e; }",
      "",
      ".tca-center {",
      "  width: 100%; max-width: 500px; display: flex; flex-direction: column;",
      "  align-items: center; gap: 12px; margin: auto 0; padding: 12px 0;",
      "}",
      ".tca-emblem-wrap {",
      "  position: relative; width: 84px; height: 84px; display: grid; place-items: center; margin-bottom: 4px;",
      "}",
      ".tca-emblem-wrap.hidden { display: none !important; }",
      ".tca-ring {",
      "  position: absolute; inset: 0; border-radius: 50%;",
      "  border: 1px solid rgba(231,201,128,0.34); animation: tcaPulseRing 3.2s ease-out infinite;",
      "}",
      "@keyframes tcaPulseRing { 0% { transform: scale(0.9); opacity: 0.7; } 100% { transform: scale(1.42); opacity: 0; } }",
      ".tca-emblem-core {",
      "  width: 68px; height: 68px; border-radius: 50%;",
      "  background: radial-gradient(circle at 30% 25%, rgba(242,214,140,0.22), rgba(5,18,14,0.72));",
      "  border: 1.4px solid rgba(231,201,128,0.62); box-shadow: 0 8px 28px rgba(0,0,0,0.38);",
      "  display: grid; place-items: center; backdrop-filter: blur(10px);",
      "}",
      ".tca-clock {",
      "  font-size: clamp(40px, 9.5vw, 60px); font-weight: 800; letter-spacing: 1px; line-height: 1;",
      "  font-variant-numeric: tabular-nums; color: #fffcf4;",
      "  text-shadow: 0 6px 26px rgba(0,0,0,0.52);",
      "}",
      ".tca-eyebrow { font-size: 12.5px; font-weight: 700; color: rgba(244,216,140,0.92); letter-spacing: 0.2px; }",
      ".tca-title {",
      "  font-family: 'Amiri', serif; font-size: clamp(32px, 7vw, 48px); line-height: 1.25; margin: 0;",
      "  background: linear-gradient(180deg, #ffffff 0%, #f1d38a 100%);",
      "  -webkit-background-clip: text; -webkit-text-fill-color: transparent;",
      "  filter: drop-shadow(0 6px 20px rgba(0,0,0,0.5));",
      "}",
      ".tca-muezzin {",
      "  display: inline-flex; align-items: center; gap: 8px; padding: 6px 15px; border-radius: 999px;",
      "  background: rgba(6,20,16,0.56); border: 1px solid rgba(231,201,128,0.28);",
      "  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);",
      "  font-size: 12.5px; font-weight: 700; color: #d1fae5;",
      "}",
      ".tca-eq { display: inline-flex; align-items: flex-end; gap: 2.5px; height: 13px; }",
      ".tca-eq i { width: 2.5px; border-radius: 3px; background: #6ee7b7; animation: tcaEq 0.78s ease-in-out infinite alternate; }",
      ".tca-eq i:nth-child(2) { animation-delay: 0.22s; }",
      ".tca-eq i:nth-child(3) { animation-delay: 0.44s; }",
      "@keyframes tcaEq { 0% { height: 4px; } 100% { height: 13px; } }",
      "",
      "/* === شاشة دعاء ما بعد الأذان كاملاً (تظهر تلقائياً فور انتهاء الأذان) === */",
      ".tca-post-dua-wrap {",
      "  width: 100%; max-width: 490px; display: flex; flex-direction: column; gap: 11px;",
      "  padding: 18px 16px; border-radius: 22px; text-align: right;",
      "  background: rgba(6,20,16,0.78); border: 1px solid rgba(231,201,128,0.4);",
      "  backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);",
      "  box-shadow: 0 20px 48px rgba(0,0,0,0.55); animation: tcaFadeIn 0.45s ease;",
      "}",
      ".tca-post-dua-wrap.hidden { display: none !important; }",
      ".tca-post-dua-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid rgba(231,201,128,0.2); }",
      ".tca-post-dua-hd h3 { margin: 0; font-size: 15px; color: #f3d58e; font-weight: 800; }",
      ".tca-post-dua-hd span { font-size: 11px; color: #6ee7b7; font-weight: 700; }",
      ".tca-dua-step { padding: 10px 12px; border-radius: 13px; background: rgba(255,255,255,0.045); border-right: 3px solid rgba(231,201,128,0.65); }",
      ".tca-dua-step small { display: block; font-size: 11px; font-weight: 800; color: #e7c980; margin-bottom: 4px; }",
      ".tca-dua-step p { margin: 0; font-family: 'Amiri', serif; font-size: 16.5px; line-height: 1.85; color: #fbf8f1; }",
      ".tca-dua-tip { font-size: 11.5px; color: rgba(209,250,229,0.88); text-align: center; padding-top: 2px; }",
      "",
      "/* === كبسولة الأزرار السفلية المهذّبة والأنيقة === */",
      ".tca-bottom { width: 100%; max-width: 380px; display: flex; flex-direction: column; align-items: center; gap: 8px; }",
      ".tca-dock {",
      "  width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 6px;",
      "  padding: 5px; border-radius: 999px;",
      "  background: rgba(6,18,14,0.66); border: 1px solid rgba(231,201,128,0.28);",
      "  backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);",
      "  box-shadow: 0 12px 32px rgba(0,0,0,0.42);",
      "}",
      ".tca-dock-btn {",
      "  height: 42px; padding: 0 12px; border-radius: 999px; border: 1px solid transparent;",
      "  font-family: inherit; font-size: 12.5px; font-weight: 800; cursor: pointer;",
      "  display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "  transition: transform 0.14s ease, background 0.18s ease; white-space: nowrap;",
      "}",
      ".tca-dock-btn:active { transform: scale(0.95); }",
      ".tca-dock-btn.stop {",
      "  background: rgba(231,201,128,0.18); border-color: rgba(231,201,128,0.38); color: #f8e3ab;",
      "}",
      ".tca-dock-btn.hide {",
      "  background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.12); color: rgba(245,241,230,0.88);",
      "}",
      ".tca-dock-btn.amen {",
      "  grid-column: 1 / -1; background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border: none;",
      "}",
      ".tca-dua-link-btn {",
      "  border: none; background: transparent; color: rgba(243,213,142,0.78);",
      "  font-family: inherit; font-size: 11.5px; font-weight: 700; cursor: pointer; padding: 4px 10px;",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function buildCinematicMosqueSvg(theme, cfg) {
    const showCel = Boolean(cfg.showCelestial);
    const showLan = Boolean(cfg.showLanterns);
    const showMsq = Boolean(cfg.showMosque);
    if (!showCel && !showLan && !showMsq) return "";

    const isSun = theme.celestial === "sunHigh" || theme.celestial === "sunLow" || theme.celestial === "sunset";
    const sunY = theme.celestial === "sunHigh" ? 185 : (theme.celestial === "sunLow" ? 310 : 410);
    const sunR = theme.celestial === "sunset" ? 95 : 70;
    const celestialSvg = !showCel ? "" : (isSun
      ? '<g><g class="tca-sunrays" opacity="0.2" stroke="' + theme.accent + '" stroke-width="2">' +
          '<line x1="450" y1="' + (sunY - 170) + '" x2="450" y2="' + (sunY + 170) + '"/>' +
          '<line x1="280" y1="' + sunY + '" x2="620" y2="' + sunY + '"/>' +
        '</g><circle cx="450" cy="' + sunY + '" r="' + (sunR * 1.8) + '" fill="url(#tcaOrbGlow)"/><circle cx="450" cy="' + sunY + '" r="' + sunR + '" fill="' + theme.accent + '" opacity="0.42"/></g>'
      : '<g><circle cx="195" cy="145" r="110" fill="url(#tcaOrbGlow)"/><path d="M182 96 A44 44 0 1 0 226 154 A34 34 0 1 1 182 96 Z" fill="' + theme.accent + '" opacity="0.86"/></g>');

    const lanternsSvg = !showLan ? "" : (
      '<g stroke="' + theme.accent + '" stroke-width="1.3" opacity="0.8">' +
        '<g class="tca-lantern-sway" style="transform-origin: 120px 0px;"><line x1="120" y1="0" x2="120" y2="92"/><path d="M108 92 h24 l7 18 -7 24 h-24 l-7-24 7-18 Z" fill="' + theme.accent + '" fill-opacity="0.22"/><circle cx="120" cy="112" r="4.5" fill="#fff4c4" stroke="none"/></g>' +
        '<g class="tca-lantern-sway l2" style="transform-origin: 780px 0px;"><line x1="780" y1="0" x2="780" y2="74"/><path d="M770 74 h20 l6 15 -6 20 h-20 l-6-20 6-15 Z" fill="' + theme.accent + '" fill-opacity="0.2"/><circle cx="780" cy="91" r="4" fill="#fff4c4" stroke="none"/></g>' +
      '</g>');

    const mosqueSvg = !showMsq ? "" : (
      '<g fill="url(#tcaDomeFill)" stroke="' + theme.mosqueStroke + '" stroke-opacity="0.32" stroke-width="1.3">' +
        '<rect x="64" y="340" width="26" height="420"/><path d="M56 340 L77 272 L98 340 Z"/>' +
        '<rect x="810" y="340" width="26" height="420"/><path d="M802 340 L823 272 L844 340 Z"/>' +
        '<path d="M115 620 C115 520, 185 480, 238 455 C290 480, 360 520, 360 620 Z" opacity="0.9"/>' +
        '<path d="M540 620 C540 520, 610 480, 662 455 C715 480, 785 520, 785 620 Z" opacity="0.9"/>' +
        '<path d="M250 620 C250 455, 370 392, 450 330 C530 392, 650 455, 650 620 Z"/>' +
        '<rect x="0" y="616" width="900" height="144" fill="' + theme.mosqueFill + '" stroke="none"/>' +
      '</g>');

    return '<svg viewBox="0 0 900 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="tcaOrbGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="' + theme.accent + '" stop-opacity="0.54"/><stop offset="55%" stop-color="' + theme.accent + '" stop-opacity="0.12"/><stop offset="100%" stop-color="' + theme.accent + '" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="tcaDomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + theme.mosqueStroke + '" stop-opacity="0.22"/><stop offset="35%" stop-color="' + theme.mosqueFill + '" stop-opacity="0.84"/><stop offset="100%" stop-color="' + theme.mosqueFill + '" stop-opacity="0.98"/></linearGradient>' +
      '</defs>' + celestialSvg + lanternsSvg + mosqueSvg + '</svg>';
  }

  function startCinematicCanvas(canvas, theme, cfg) {
    if (adhanStageRaf) { cancelAnimationFrame(adhanStageRaf); adhanStageRaf = null; }
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const showStars = Boolean(cfg.showStarsClouds);
    const showMotes = Boolean(cfg.showMotes);
    if (!showStars && !showMotes) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    const stars = showStars ? Array.from({ length: theme.stars }, () => ({
      x: Math.random() * W(), y: Math.random() * H() * 0.62,
      r: Math.random() * 1.5 + 0.4, phase: Math.random() * Math.PI * 2, speed: 0.015 + Math.random() * 0.03
    })) : [];

    const clouds = showStars ? Array.from({ length: theme.clouds }, (_, i) => ({
      x: (i / Math.max(1, theme.clouds)) * W(), y: H() * (0.14 + Math.random() * 0.34),
      rx: 110 + Math.random() * 120, ry: 22 + Math.random() * 22, vx: 0.14 + Math.random() * 0.2, alpha: 0.038 + Math.random() * 0.04
    })) : [];

    const motes = showMotes ? Array.from({ length: 28 }, () => ({
      x: Math.random() * W(), y: H() * (0.45 + Math.random() * 0.55),
      r: Math.random() * 2 + 0.7, vy: -(0.18 + Math.random() * 0.38), vx: (Math.random() - 0.5) * 0.22, alpha: Math.random() * 0.6 + 0.2
    })) : [];

    let tick = 0;
    const draw = () => {
      tick++;
      const w = W(), h = H();
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
        ctx.fillStyle = "rgba(255, 245, 214, " + a.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      for (const c of clouds) {
        c.x += c.vx;
        if (c.x - c.rx > w) c.x = -c.rx;
        const grad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.rx);
        grad.addColorStop(0, "rgba(255, 240, 210, " + c.alpha + ")");
        grad.addColorStop(1, "rgba(255, 240, 210, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2); ctx.fill();
      }
      for (const m of motes) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(tick * 0.02 + m.y * 0.01) * 0.16;
        if (m.y < h * 0.15) { m.y = h + 10; m.x = Math.random() * w; }
        ctx.fillStyle = theme.motesColor;
        ctx.globalAlpha = m.alpha * (0.6 + 0.4 * Math.sin(tick * 0.04 + m.x));
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      adhanStageRaf = requestAnimationFrame(draw);
    };
    draw();
  }

  function applyStageBackgroundVideo(overlay, cfg) {
    const vid = overlay.querySelector("#tcaBgVideo");
    if (!vid) return;
    const url = cfg.showVideo ? String(cfg.videoUrl || "").trim() : "";
    vid.style.setProperty("--tca-vid-opacity", String(cfg.videoOpacity ?? 0.78));

    vid.classList.remove("ready");
    if (!url) {
      try { vid.pause(); } catch {}
      vid.dataset.activeUrl = "";
      vid.removeAttribute("src");
      vid.load();
      return;
    }

    if (vid.dataset.activeUrl !== url) {
      vid.dataset.activeUrl = url;
      vid.src = url;
      vid.load();
    }
    vid.oncanplay = () => vid.classList.add("ready");
    vid.onerror = () => vid.classList.remove("ready");
    vid.play().then(() => {
      if (vid.readyState >= 2) vid.classList.add("ready");
    }).catch(() => {});
  }

  function showPostAdhanDuaView(overlay) {
    if (!overlay || overlay.classList.contains("hidden")) return;
    adhanStageIsPostDua = true;
    overlay.querySelector("#tcaLiveView")?.classList.add("hidden");
    overlay.querySelector("#tcaPostDuaView")?.classList.remove("hidden");
    const dock = overlay.querySelector("#tcaDock");
    if (dock) {
      dock.innerHTML = '<button type="button" class="tca-dock-btn amen" id="tcaAmenCloseBtn">آمين • إغلاق</button>';
      dock.querySelector("#tcaAmenCloseBtn")?.addEventListener("click", () => closeCinematicAdhanStage(true));
    }
    const duaLink = overlay.querySelector("#tcaShowDuaQuickBtn");
    if (duaLink) duaLink.classList.add("hidden");
  }

  function restoreLiveAdhanDock(overlay) {
    adhanStageIsPostDua = false;
    overlay.querySelector("#tcaLiveView")?.classList.remove("hidden");
    overlay.querySelector("#tcaPostDuaView")?.classList.add("hidden");
    const dock = overlay.querySelector("#tcaDock");
    if (dock) {
      dock.innerHTML =
        '<button type="button" class="tca-dock-btn stop" id="tcaStopBtn">' + TP_SVG.stop + '<span>إيقاف الأذان</span></button>' +
        '<button type="button" class="tca-dock-btn hide" id="tcaSilentCloseBtn">' + TP_SVG.hide + '<span>إخفاء بالخلفية</span></button>';
      dock.querySelector("#tcaStopBtn")?.addEventListener("click", () => closeCinematicAdhanStage(true));
      dock.querySelector("#tcaSilentCloseBtn")?.addEventListener("click", () => closeCinematicAdhanStage(false));
    }
    const duaLink = overlay.querySelector("#tcaShowDuaQuickBtn");
    if (duaLink) duaLink.classList.remove("hidden");
  }

  function closeCinematicAdhanStage(stopSound = true) {
    if (adhanStageRaf) { cancelAnimationFrame(adhanStageRaf); adhanStageRaf = null; }
    if (adhanStageClockTimer) { clearInterval(adhanStageClockTimer); adhanStageClockTimer = null; }
    if (adhanStageNativeEndTimer) { clearTimeout(adhanStageNativeEndTimer); adhanStageNativeEndTimer = null; }
    if (stopSound) stopPreviewAdhan();
    const el = document.getElementById("tilawatCinematicAdhanOverlay");
    if (el) {
      const vid = el.querySelector("#tcaBgVideo");
      if (vid) { try { vid.pause(); } catch {} }
      el.classList.add("hidden");
    }
  }

  function applyAdhanStageTheme(prayerKey, customLabel) {
    const theme = ADHAN_THEMES[prayerKey] || ADHAN_THEMES.Isha;
    adhanStageActiveKey = ADHAN_THEMES[prayerKey] ? prayerKey : "Isha";
    const overlay = document.getElementById("tilawatCinematicAdhanOverlay");
    if (!overlay) return;
    const cfg = getStageConfig();

    const sky = overlay.querySelector(".tca-sky-bg");
    if (sky) sky.style.background = "linear-gradient(180deg, " + theme.skyTop + " 0%, " + theme.skyMid + " 54%, " + theme.skyHorizon + " 100%)";

    const mLayer = overlay.querySelector(".tca-mosque-layer");
    if (mLayer) mLayer.innerHTML = buildCinematicMosqueSvg(theme, cfg);

    const emblem = overlay.querySelector("#tcaEmblemWrap");
    if (emblem) emblem.classList.toggle("hidden", !cfg.showEmblem);

    const admBtn = overlay.querySelector("#tcaAdminEditBtn");
    if (admBtn) admBtn.classList.toggle("hidden", !isCurrentUserAdhanAdmin());

    const ey = overlay.querySelector("#tcaEyebrow");
    if (ey) ey.textContent = theme.eyebrow;

    const ttl = overlay.querySelector("#tcaTitle");
    if (ttl) ttl.textContent = "أذان " + (customLabel || theme.label);

    applyStageBackgroundVideo(overlay, cfg);
    startCinematicCanvas(overlay.querySelector("#tcaCanvas"), theme, cfg);
  }

  function openCinematicAdhanStage(opts = {}) {
    injectCinematicAdhanStyles();
    const prayerKey = opts.prayerKey || "Isha";
    const theme = ADHAN_THEMES[prayerKey] || ADHAN_THEMES.Isha;
    const prayerLabel = opts.prayerLabel || theme.label;
    const m = MUEZZINS.find((x) => x.id === (opts.muezzinId || settings.muezzinId)) || MUEZZINS[0];

    adhanStageMuezzinId = m.id;
    adhanStageUseWebAudio = opts.playWebAudio !== false;

    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();

    let overlay = document.getElementById("tilawatCinematicAdhanOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "tilawatCinematicAdhanOverlay";
      overlay.className = "tca-backdrop hidden";
      overlay.innerHTML = [
        '<div class="tca-sky-bg"></div>',
        '<video id="tcaBgVideo" class="tca-bg-video" autoplay muted loop playsinline preload="auto"></video>',
        '<div class="tca-video-scrim"></div>',
        '<canvas class="tca-canvas" id="tcaCanvas"></canvas>',
        '<div class="tca-mosque-layer"></div>',
        '<div class="tca-content">',
        '  <div class="tca-top-strip">',
        '    <span class="tca-pill" id="tcaLocHijri"></span>',
        '    <div class="tca-top-btns">',
        '      <button type="button" class="tca-icon-btn adm hidden" id="tcaAdminEditBtn" title="تخصيص مظهر وفيديو الأذان (للمشرف)">' + TP_SVG.sliders + '</button>',
        '      <button type="button" class="tca-icon-btn" id="tcaCloseTopBtn" aria-label="إغلاق">',
        '        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        '      </button>',
        '    </div>',
        '  </div>',
        '',
        '  <div class="tca-center" id="tcaLiveView">',
        '    <div class="tca-emblem-wrap" id="tcaEmblemWrap">',
        '      <span class="tca-ring"></span>',
        '      <div class="tca-emblem-core">',
        '        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f5dfa0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
        '          <path d="M12 4c-3.4 2.4-5.2 5.2-5.2 8.5V19h10.4v-6.5C17.2 9.2 15.4 6.4 12 4Z" fill="rgba(243,213,142,0.16)"/>',
        '          <path d="M4 19h16"/><path d="M12 2v2"/>',
        '        </svg>',
        '      </div>',
        '    </div>',
        '    <div class="tca-clock" id="tcaClock">--:--</div>',
        '    <div class="tca-eyebrow" id="tcaEyebrow"></div>',
        '    <h2 class="tca-title" id="tcaTitle"></h2>',
        '    <div class="tca-muezzin" id="tcaMuezzinPill">',
        '      <span class="tca-eq"><i></i><i></i><i></i></span>',
        '      <span id="tcaMuezzinName"></span>',
        '    </div>',
        '  </div>',
        '',
        '  <div class="tca-post-dua-wrap hidden" id="tcaPostDuaView">',
        '    <div class="tca-post-dua-hd">',
        '      <h3>دعاء ما بعد الأذان كاملاً</h3>',
        '      <span>سنة نبوية ثابتة</span>',
        '    </div>',
        '    <div class="tca-dua-step">',
        '      <small>1) الصلاة على النبي ﷺ</small>',
        '      <p>اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ.</p>',
        '    </div>',
        '    <div class="tca-dua-step">',
        '      <small>2) الدعاء المأثور بعد الأذان</small>',
        '      <p>اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.</p>',
        '    </div>',
        '    <div class="tca-dua-step">',
        '      <small>3) ذكر الرضا (تُغفر به الذنوب)</small>',
        '      <p>رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ رَسُولًا.</p>',
        '    </div>',
        '    <div class="tca-dua-tip">الدعاء بين الأذان والإقامة لا يُرد — اغتنم هذه اللحظات المباركة</div>',
        '  </div>',
        '',
        '  <div class="tca-bottom">',
        '    <div class="tca-dock" id="tcaDock"></div>',
        '    <button type="button" class="tca-dua-link-btn" id="tcaShowDuaQuickBtn">انتهى الأذان؟ عرض دعاء ما بعد الأذان ←</button>',
        '  </div>',
        '</div>'
      ].join("\n");
      document.body.appendChild(overlay);

      overlay.querySelector("#tcaCloseTopBtn")?.addEventListener("click", () => closeCinematicAdhanStage(true));
      overlay.querySelector("#tcaShowDuaQuickBtn")?.addEventListener("click", () => {
        stopPreviewAdhan();
        showPostAdhanDuaView(overlay);
      });
      overlay.querySelector("#tcaAdminEditBtn")?.addEventListener("click", () => {
        openPrayerSettingsModal();
        setTimeout(() => document.getElementById("tpAdminStageBox")?.scrollIntoView({ behavior: "smooth", block: "center" }), 180);
      });
    }

    restoreLiveAdhanDock(overlay);

    const now = new Date();
    const locEl = overlay.querySelector("#tcaLocHijri");
    if (locEl) locEl.textContent = coords.label + " • " + getOfflineHijriDate(now);
    const mEl = overlay.querySelector("#tcaMuezzinName");
    if (mEl) mEl.textContent = m.short || m.name;

    const updateStageClock = () => {
      const d = new Date();
      const clk = overlay.querySelector("#tcaClock");
      if (clk) clk.textContent = formatTime12Ar(d.getHours(), d.getMinutes());
    };
    updateStageClock();
    if (adhanStageClockTimer) clearInterval(adhanStageClockTimer);
    adhanStageClockTimer = setInterval(updateStageClock, 1000);

    overlay.classList.remove("hidden");
    applyAdhanStageTheme(prayerKey, prayerLabel);

    if (adhanStageNativeEndTimer) { clearTimeout(adhanStageNativeEndTimer); adhanStageNativeEndTimer = null; }
    if (opts.playWebAudio !== false) {
      playMuezzinAudio(m.id, false);
    } else if (getStageConfig().showPostDua !== false) {
      // عند التشغيل من خدمة أندرويد بالخلفية: نعرض دعاء ما بعد الأذان تلقائياً بعد انتهاء مدة الأذان
      const estMs = (MUEZZIN_EST_DURATION[m.id] || 185) * 1000;
      adhanStageNativeEndTimer = setTimeout(() => {
        const ov = document.getElementById("tilawatCinematicAdhanOverlay");
        if (ov && !ov.classList.contains("hidden") && !adhanStageIsPostDua) {
          showPostAdhanDuaView(ov);
        }
      }, estMs);
    }
  }

  // عند انتهاء صوت الأذان تماماً -> الانتقال التلقائي الهادئ إلى دعاء ما بعد الأذان كاملاً!
  previewAudio.addEventListener("ended", () => {
    const ov = document.getElementById("tilawatCinematicAdhanOverlay");
    if (ov && !ov.classList.contains("hidden") && !adhanStageIsPostDua && getStageConfig().showPostDua !== false) {
      showPostAdhanDuaView(ov);
    }
  });

  async function checkNativePendingAdhan() {
    if (window.__TILAWAT_PENDING_ADHAN__) {
      const d = window.__TILAWAT_PENDING_ADHAN__;
      window.__TILAWAT_PENDING_ADHAN__ = null;
      openCinematicAdhanStage({ prayerKey: d.prayerKey, prayerLabel: d.prayerLabel, muezzinId: d.soundKey, playWebAudio: false });
      return;
    }
    const plugin = getNativePlugin();
    if (!plugin || typeof plugin.getPendingAdhan !== "function") return;
    try {
      const res = await plugin.getPendingAdhan();
      if (res && res.active) {
        openCinematicAdhanStage({
          prayerKey: res.prayerKey || "Isha",
          prayerLabel: res.prayerLabel || "",
          muezzinId: res.soundKey || settings.muezzinId,
          playWebAudio: false
        });
      }
    } catch {}
  }

  window.addEventListener("tilawat-native-adhan", (ev) => {
    const d = ev?.detail || {};
    openCinematicAdhanStage({
      prayerKey: d.prayerKey || "Isha",
      prayerLabel: d.prayerLabel || "",
      muezzinId: d.soundKey || settings.muezzinId,
      playWebAudio: false
    });
  });

  window.openTilawatAdhanStage = openCinematicAdhanStage;
  window.closeTilawatAdhanStage = closeCinematicAdhanStage;

  function initPrayerAdhanPro() {
    injectPrayerProStyles();
    mountHomePrayerCard();
    recalculateAndRender();
    setInterval(updateLiveCountdown, 1000);
    setTimeout(checkNativePendingAdhan, 550);

    if (!localStorage.getItem(LOC_ASKED_KEY)) {
      localStorage.setItem(LOC_ASKED_KEY, "1");
      setTimeout(() => {
        requestNativePermissionsIfNeeded();
        syncNativePrayerAlarms(true);
        fetchUserGpsLocation(false);
      }, 1400);
    } else {
      setTimeout(() => syncNativePrayerAlarms(true), 1600);
    }
    let lastResumeSyncMs = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        recalculateAndRender();
        checkNativePendingAdhan();
        if (Date.now() - lastResumeSyncMs > 900000) {
          lastResumeSyncMs = Date.now();
          syncNativePrayerAlarms(true);
        }
      }
    });
  }

  window.addEventListener("tilawat-admin-changed", () => { if (typeof applyHomeCardBgFromCloud === "function") applyHomeCardBgFromCloud();  syncCloudAdhanFromFirestore(); if (typeof syncModalState === "function") syncModalState(); });
  setTimeout(syncCloudAdhanFromFirestore, 1200);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPrayerAdhanPro);
  } else {
    initPrayerAdhanPro();
  }

  window.openPrayerAdhanSettings = openPrayerSettingsModal;
  window.syncTilawatPrayerAlarms = syncNativePrayerAlarms;
})();