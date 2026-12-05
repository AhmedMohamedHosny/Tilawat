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
  const MUEZZINS = [
    {
      id: "adhan_makkah",
      name: "مؤذن قناة تلاوات (الحرم المكي)",
      short: "قناة تلاوات • الحرم المكي",
      local: "assets/adhan/adhan_makkah.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a1.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a1.mp3", "https://www.islamcan.com/audio/adhan/azan1.mp3"]
    },
    {
      id: "adhan_afasy",
      name: "الشيخ مشاري راشد العفاسي",
      short: "مشاري العفاسي",
      local: "assets/adhan/adhan_afasy.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a9.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a9.mp3", "https://www.islamcan.com/audio/adhan/azan19.mp3", "https://cdn.aladhan.com/audio/adhans/a3.mp3"]
    },
    {
      id: "adhan_tilawat_calm",
      name: "مؤذن قناة تلاوات الخاشع",
      short: "قناة تلاوات الخاشع",
      local: "assets/adhan/adhan_tilawat_calm.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a3.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a3.mp3", "https://cdn.aladhan.com/audio/adhans/a1.mp3"]
    },
    {
      id: "adhan_madinah",
      name: "أذان المسجد النبوي الشريف",
      short: "المسجد النبوي",
      local: "assets/adhan/adhan_madinah.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a2.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a2.mp3", "https://www.islamcan.com/audio/adhan/azan2.mp3"]
    },
    {
      id: "adhan_egypt",
      name: "الأذان المصري الخاشع",
      short: "الأذان المصري",
      local: "assets/adhan/adhan_egypt.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a4.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a4.mp3", "https://www.islamcan.com/audio/adhan/azan3.mp3"]
    },
    {
      id: "adhan_aqsa",
      name: "أذان المسجد الأقصى المبارك",
      short: "المسجد الأقصى",
      local: "assets/adhan/adhan_aqsa.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a7.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a7.mp3", "https://www.islamcan.com/audio/adhan/azan6.mp3"]
    }
  ];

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
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    dome: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3c-2.8 2.4-5 4.8-5 8v9h10v-9c0-3.2-2.2-5.6-5-8Z"/><path d="M3 20h18"/><path d="M5 20v-7l1-2 1 2v7"/><path d="M17 20v-7l1-2 1 2v7"/></svg>',
    bellOn: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    bellOff: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
    play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.5v13l11-6.5-11-6.5Z"/></svg>',
    stop: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    sliders: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/></svg>',
    fajr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    sunrise: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2v4m-7.07 4.93 1.41 1.41M2 18h20m-2.93-7.07-1.41 1.41M16 18a4 4 0 0 0-8 0"/></svg>',
    dhuhr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    asr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="10" r="3.5"/><path d="M12 3v1.5M5.5 6.5l1.2 1.2M18.5 6.5l-1.2 1.2M3 16h18M6 20h12"/></svg>',
    maghrib: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 10V4m4 10 1.5-1.5M8 14l-1.5-1.5M2 18h20M16 18a4 4 0 0 0-8 0M6 21h12"/></svg>',
    isha: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/></svg>'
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

  function playMuezzinAudio(muezzinId, isTestBtn = false) {
    const m = MUEZZINS.find((x) => x.id === muezzinId) || MUEZZINS[0];
    if (isTestBtn && isPreviewingId === m.id && !previewAudio.paused) {
      stopPreviewAdhan();
      return;
    }
    stopPreviewAdhan();
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) mainAudio.pause();

    isPreviewingId = m.id;
    const activeBtn = document.querySelector(`[data-preview-muezzin="${m.id}"]`);
    if (activeBtn) {
      activeBtn.textContent = "⏹ إيقاف";
      activeBtn.classList.add("is-playing");
    }
    const qBtn = document.getElementById("tpQuickTestAdhanBtn");
    if (qBtn && isTestBtn) {
      qBtn.innerHTML = TP_SVG.stop + "<span>إيقاف الأذان</span>";
      qBtn.classList.add("is-playing");
    }

    const isNative = Boolean(window.Capacitor?.isNativePlatform?.());
    const sources = isNative
      ? [m.local, ...(m.urls || [m.online])]
      : [...(m.urls || [m.online]), m.local];

    let idx = 0;
    const tryNext = () => {
      if (isPreviewingId !== m.id) return;
      if (idx >= sources.length) {
        stopPreviewAdhan();
        toast("تعذر تشغيل صوت الأذان — تأكد من الاتصال بالإنترنت.");
        return;
      }
      previewAudio.src = sources[idx++];
      previewAudio.load();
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
  function mountHomePrayerCard() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome || document.getElementById("tilawatHomePrayerCard")) return;

    const card = document.createElement("section");
    card.id = "tilawatHomePrayerCard";
    card.className = "tp-home-card";
    card.innerHTML = `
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
      </div>
    `;

    tabHome.insertBefore(card, tabHome.firstChild);

    document.getElementById("tpOpenLocBtn")?.addEventListener("click", openPrayerSettingsModal);
    document.getElementById("tpOpenAdhanSettingsBtn")?.addEventListener("click", openPrayerSettingsModal);
    document.getElementById("tpOpenRemindersQuickBtn")?.addEventListener("click", () => {
      if (typeof window.openTilawatRemindersModal === "function") window.openTilawatRemindersModal();
    });
    document.getElementById("tpQuickTestAdhanBtn")?.addEventListener("click", () => {
      if (isPreviewingId && !previewAudio.paused) stopPreviewAdhan();
      else playMuezzinAudio(settings.muezzinId, true);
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

  function syncModalState() {
    const chk = document.getElementById("tpMasterEnableChk");
    if (chk) chk.checked = settings.enabled;
    const mSel = document.getElementById("tpMethodSelect");
    if (mSel) mSel.value = settings.method;
    document.querySelectorAll("[data-pre-min]").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.preMin) === settings.preAdhanMins);
    });

    const list = document.getElementById("tpMuezzinsList");
    if (list) {
      list.innerHTML = MUEZZINS.map((m) => `
        <div class="tp-muezzin-row ${settings.muezzinId === m.id ? "selected" : ""}" data-pick-muezzin="${m.id}">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="color:${settings.muezzinId === m.id ? "#e0be74" : "rgba(255,255,255,0.35)"};">${settings.muezzinId === m.id ? "●" : "○"}</span>
            <strong style="font-size:13px;">${m.name}</strong>
          </div>
          <button type="button" class="tp-mini-btn ${isPreviewingId === m.id ? "is-playing" : ""}" data-preview-muezzin="${m.id}">
            ${isPreviewingId === m.id ? "⏹ إيقاف" : "▶ استماع"}
          </button>
        </div>
      `).join("");

      list.querySelectorAll("[data-pick-muezzin]").forEach((row) => {
        row.addEventListener("click", (e) => {
          if (e.target.closest("[data-preview-muezzin]")) return;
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
    if (settings.enabled && next.hasAdhan && settings.prayers[next.key]) {
      if (diffSec === 0) {
        const key = `adhan_${dayKey}_${next.key}`;
        if (!webTriggeredSet.has(key)) {
          webTriggeredSet.add(key);
          if (!getNativePlugin()) {
            const mainAudio = document.getElementById("audioElement");
            if (mainAudio) mainAudio.pause();
            playMuezzinAudio(settings.muezzinId, false);
          }
          toast(`🕌 حان الآن موعد أذان ${next.label}`);
          setTimeout(recalculateAndRender, 2000);
        }
      } else if (settings.preAdhanMins > 0 && diffSec === settings.preAdhanMins * 60) {
        const preKey = `pre_${dayKey}_${next.key}`;
        if (!webTriggeredSet.has(preKey)) {
          webTriggeredSet.add(preKey);
          toast(`⏰ متبقي ${settings.preAdhanMins} دقائق على أذان ${next.label}`);
        }
      }
    }
  }

  function initPrayerAdhanPro() {
    injectPrayerProStyles();
    mountHomePrayerCard();
    recalculateAndRender();
    setInterval(updateLiveCountdown, 1000);

    if (!localStorage.getItem(LOC_ASKED_KEY)) {
      localStorage.setItem(LOC_ASKED_KEY, "1");
      setTimeout(() => {
        requestNativePermissionsIfNeeded();
        fetchUserGpsLocation(false);
      }, 1600);
    } else {
      setTimeout(() => syncNativePrayerAlarms(true), 2000);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPrayerAdhanPro);
  } else {
    initPrayerAdhanPro();
  }

  window.openPrayerAdhanSettings = openPrayerSettingsModal;
  window.syncTilawatPrayerAlarms = syncNativePrayerAlarms;
})();