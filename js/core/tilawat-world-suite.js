// js/core/tilawat-world-suite.js — v88: مختارات الخشوع اليومية + نبض الأمة + حملات الصدقة الجارية (قرآن / صلاة على النبي / استغفار / أي ذكر)
(function () {
  "use strict";
  if (window.__TILAWAT_WORLD_SUITE_V88__) return;
  window.__TILAWAT_WORLD_SUITE_V88__ = true;

  const LIVE_PUBLIC_ORIGIN = "https://tilawat-quran-eight.vercel.app";
  const PULSE_LOCAL_KEY = "tilawat_ummah_pulse_local_v1";
  const KHASHIA_PICK_KEY = "tilawat_daily_khashia_pick_v2";
  try { localStorage.removeItem("tilawat_daily_khashia_pick_v1"); } catch {}
  const SADAQAH_RECENT_KEY = "tilawat_sadaqah_campaigns_v1";
  const DAY_MS = 86400000;

  const SVG = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v16M8 8v8M16 7v10M4 11v2M20 10v4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };

  const UMMAH_GOALS = [
    { dhikr: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", title: "الصلاة على النبي ﷺ", target: 100000, virtue: "من صلى عليّ واحدة صلى الله عليه بها عشراً" },
    { dhikr: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", title: "الاستغفار الجامع", target: 100000, virtue: "فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا" },
    { dhikr: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", title: "كلمتان حبيبتان للرحمن", target: 100000, virtue: "خفيفتان على اللسان ثقيلتان في الميزان" },
    { dhikr: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", title: "كنز من كنوز الجنة", target: 100000, virtue: "كنز من كنوز الجنة ومفتاح للفرج والعون" },
    { dhikr: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ", title: "الباقيات الصالحات", target: 100000, virtue: "أحب الكلام إلى الله تعالى" }
  ];

  // أنواع حملات الصدقة الجارية (صلاة على النبي، استغفار، تسبيح، ختمة قرآن، أو أي ذكر مخصص)
  const SADAQAH_TYPES = [
    {
      key: "salawat",
      label: "صلاة على النبي ﷺ",
      titlePrefix: "حملة صلاة على النبي ﷺ صدقة جارية",
      dhikr: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
      defaultTarget: 10000
    },
    {
      key: "istighfar",
      label: "استغفار",
      titlePrefix: "حملة استغفار صدقة جارية",
      dhikr: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ",
      defaultTarget: 10000
    },
    {
      key: "tasbih",
      label: "تسبيح وتهليل",
      titlePrefix: "حملة تسبيح وذكر صدقة جارية",
      dhikr: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
      defaultTarget: 10000
    },
    {
      key: "quran",
      label: "ختمة قرآن (30 جزء)",
      titlePrefix: "ختمة قرآن صدقة جارية",
      dhikr: "ختمة القرآن الكريم الكاملة (30 جزءاً)",
      defaultTarget: 30
    },
    {
      key: "custom",
      label: "ذكر مخصص",
      titlePrefix: "حملة ذكر ودعاء صدقة جارية",
      dhikr: "",
      defaultTarget: 10000
    }
  ];

  const MEMORIAL_DUAS = [
    "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ.",
    "اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا، وَأَبْدِلْهَا دَارًا خَيْرًا مِنْ دَارِهَا، وَاجْعَلْ هَذَا الذِّكْرَ نُورًا لَهَا فِي قَبْرِهَا.",
    "اللَّهُمَّ ارْحَمْ مَوْتَانَا وَمَوْتَى الْمُسْلِمِينَ، وَاجْعَلْ هَذَا الْعَمَلَ صَدَقَةً جَارِيَةً وَرِفْعَةً لِدَرَجَاتِهِمْ فِي الْفِرْدَوْسِ الْأَعْلَى."
  ];

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  // إشعار Toast مضمون الظهور دائماً حتى لو لم يكن showToast عاماً
  function notify(msg) {
    if (typeof window.showToast === "function") {
      window.showToast(msg);
      return;
    }
    let t = document.getElementById("twsFallbackToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "twsFallbackToast";
      t.style.cssText = "position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:999;background:#0d3b2c;color:#f6e4b3;border:1px solid #d4af64;padding:10px 18px;border-radius:999px;font-weight:700;font-size:0.84rem;box-shadow:0 10px 28px rgba(0,0,0,0.5);max-width:90vw;text-align:center;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(window._twsToastT);
    window._twsToastT = setTimeout(() => { t.style.display = "none"; }, 3200);
  }

  function getPublicShareOrigin() {
    const orig = String(window.location.origin || "");
    if (!orig || orig === "null" || /localhost|127\.0\.0\.1|capacitor:/i.test(orig)) {
      return LIVE_PUBLIC_ORIGIN;
    }
    return orig.replace(/\/+$/, "");
  }

  function getTodayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function getDayIndex() {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
  }

  function encodeCompactPayload(obj) {
    try {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      let bin = "";
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } catch { return ""; }
  }
  function decodeCompactPayload(str) {
    try {
      let b64 = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch { return null; }
  }

  function loadRecentSadaqah() {
    try {
      const arr = JSON.parse(localStorage.getItem(SADAQAH_RECENT_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }
  function saveRecentSadaqah(entry) {
    const list = loadRecentSadaqah().filter((x) => x.id !== entry.id);
    list.unshift(entry);
    try { localStorage.setItem(SADAQAH_RECENT_KEY, JSON.stringify(list.slice(0, 12))); } catch {}
  }

  // ================= 1. التنسيقات النظيفة والمتجاوبة 100% على الموبايل =================
  function injectStyles() {
    document.getElementById("tilawatWorldSuiteCss")?.remove();
    const css = [
      "/* === 1) مختارات الخشوع اليومية أعلى الرئيسية === */",
      ".tws-khashia-wrap { max-width: 100%; overflow: hidden; box-sizing: border-box;",
      "  margin: 0 0 18px; padding: 15px; border-radius: 20px;",
      "  background: linear-gradient(145deg, color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.15)) 60%, var(--surface)), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 40%, var(--border));",
      "  box-shadow: var(--shadow, 0 10px 30px rgba(0,0,0,0.22));",
      "  display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".tws-sec-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".tws-sec-title { display: flex; align-items: center; gap: 9px; }",
      ".tws-ico-orb {",
      "  width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #071912;",
      "  display: grid; place-items: center;",
      "}",
      ".tws-ico-orb svg { width: 18px; height: 18px; }",
      ".tws-sec-title h3 { margin: 0; font-size: 0.98rem; color: var(--gold, #d4af64); line-height: 1.25; }",
      ".tws-sec-title small { display: block; font-size: 0.74rem; color: var(--muted); }",
      ".tws-mini-btn {",
      "  min-height: 33px; padding: 5px 12px; border-radius: 999px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 45%, var(--surface)); color: var(--text);",
      "  font-family: inherit; font-size: 0.77rem; font-weight: 700; cursor: pointer;",
      "  display: inline-flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.16s ease;",
      "}",
      ".tws-mini-btn svg { width: 14px; height: 14px; color: var(--gold, #d4af64); }",
      ".tws-mini-btn:hover, .tws-mini-btn.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border-color: transparent; }",
      ".tws-mini-btn.active svg, .tws-mini-btn:hover svg { color: #061b14; }",
      "",
      ".tws-khashia-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      "@media (max-width: 640px) { .tws-khashia-grid { grid-template-columns: minmax(0, 1fr); } }",
      ".tws-kh-card { width: 100%; max-width: 100%; min-width: 0; overflow: hidden; box-sizing: border-box;",
      "  border-radius: 16px; padding: 12px;",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface));",
      "  border: 1px solid var(--border); display: flex; align-items: center; gap: 11px;",
      "  cursor: pointer; transition: transform 0.16s ease, border-color 0.2s ease;",
      "}",
      ".tws-kh-card:hover { transform: translateY(-2px); border-color: var(--gold, #d4af64); }",
      ".tws-kh-cover {",
      "  width: 54px; height: 54px; border-radius: 13px; flex-shrink: 0; overflow: hidden;",
      "  background: linear-gradient(135deg, #0f3d2e, #071d16); border: 1px solid rgba(224,190,116,0.35);",
      "  display: grid; place-items: center; color: #e0be74;",
      "}",
      ".tws-kh-cover img { width: 100%; height: 100%; object-fit: cover; }",
      ".tws-kh-cover svg { width: 22px; height: 22px; }",
      ".tws-kh-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }",
      ".tws-kh-badge { font-size: 0.68rem; font-weight: 800; color: #34d399; }",
      "[data-theme='light'] .tws-kh-badge { color: #047857; }",
      ".tws-kh-title { font-size: 0.86rem; font-weight: 800; color: var(--text); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; white-space: normal; word-break: break-word; }",
      ".tws-kh-sub { font-size: 0.75rem; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".tws-kh-play {",
      "  width: 38px; height: 38px; border-radius: 50%; border: none; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  display: grid; place-items: center; cursor: pointer; box-shadow: 0 5px 14px rgba(212,175,100,0.32);",
      "}",
      ".tws-kh-play svg { width: 17px; height: 17px; }",
      "",
      "/* === 2) بطاقة نبض الأمة والصدقة الجارية (مريحة ونظيفة 100% على الموبايل) === */",
      ".tws-ummah-card {",
      "  margin: 0 0 18px; padding: 16px; border-radius: 20px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 34%, var(--border));",
      "  background: linear-gradient(160deg, color-mix(in srgb, var(--surface) 90%, var(--gold-soft, rgba(212,175,100,0.12))), var(--surface));",
      "  display: flex; flex-direction: column; gap: 13px; box-shadow: var(--shadow);",
      "}",
      ".tws-pulse-stage {",
      "  padding: 15px 13px; border-radius: 16px; text-align: center;",
      "  background: radial-gradient(circle at top, rgba(16,185,129,0.16), color-mix(in srgb, var(--bg) 62%, var(--surface)));",
      "  border: 1px solid rgba(16,185,129,0.32); display: flex; flex-direction: column; gap: 9px; align-items: center;",
      "}",
      ".tws-pulse-dhikr { font-family: 'Amiri Quran', 'Amiri', serif; font-size: 1.24rem; line-height: 1.9; color: var(--gold, #e0be74); font-weight: 700; }",
      ".tws-pulse-virtue { font-size: 0.76rem; color: var(--muted); }",
      ".tws-pulse-counter-row { display: flex; align-items: baseline; justify-content: center; gap: 6px; }",
      ".tws-pulse-big { font-size: 1.8rem; font-weight: 900; color: #34d399; font-variant-numeric: tabular-nums; }",
      "[data-theme='light'] .tws-pulse-big { color: #047857; }",
      ".tws-pulse-target { font-size: 0.82rem; color: var(--muted); font-weight: 700; }",
      ".tws-prog-track { width: 100%; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--border) 80%, transparent); overflow: hidden; }",
      ".tws-prog-fill { height: 100%; width: 0%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #eccd82); transition: width 0.35s ease; }",
      ".tws-pulse-tap-btn {",
      "  width: 100%; padding: 12px 16px; border-radius: 14px; border: none; cursor: pointer;",
      "  background: linear-gradient(135deg, #10b981, #047857); color: #fff;",
      "  font-family: inherit; font-size: 0.92rem; font-weight: 800;",
      "  display: inline-flex; align-items: center; justify-content: center; gap: 8px;",
      "  box-shadow: 0 8px 22px rgba(16,185,129,0.34); transition: transform 0.1s ease;",
      "}",
      ".tws-pulse-tap-btn { max-width: 380px; margin: 0 auto; }",
      ".tws-pulse-tap-btn svg { width: 18px !important; height: 18px !important; flex-shrink: 0; }",
      ".tws-pulse-tap-btn:active { transform: scale(0.96); }",
      ".tws-pulse-foot { display: flex; justify-content: space-between; width: 100%; font-size: 0.75rem; color: var(--muted); flex-wrap: wrap; gap: 6px; }",
      "",
      ".tws-memorial-strip {",
      "  padding: 13px 14px; border-radius: 15px;",
      "  background: color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.14)) 72%, transparent);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border));",
      "  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;",
      "}",
      ".tws-memorial-strip strong { display: block; font-size: 0.9rem; color: var(--gold, #d4af64); }",
      ".tws-memorial-strip span { font-size: 0.76rem; color: var(--muted); }",
      ".tws-recent-campaigns { display: flex; flex-direction: column; gap: 7px; }",
      ".tws-rc-item {",
      "  padding: 9px 12px; border-radius: 12px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg) 45%, var(--surface));",
      "  display: flex; align-items: center; justify-content: space-between; gap: 8px;",
      "}",
      ".tws-rc-item strong { font-size: 0.82rem; display: block; }",
      ".tws-rc-item small { font-size: 0.72rem; color: var(--muted); }",
      "",
      "/* === 3) نافذة إنشاء حملة الصدقة الجارية + غرفة الحملة التفاعلية === */",
      ".tws-modal-bg {",
      "  position: fixed; inset: 0; z-index: 170; background: rgba(2,10,8,0.8);",
      "  backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px);",
      "  display: grid; place-items: center; padding: 12px;",
      "}",
      ".tws-modal-bg.hidden { display: none !important; }",
      ".tws-modal {",
      "  width: min(540px, 100%); max-height: 90vh; overflow-y: auto;",
      "  background: var(--surface, #0d1d17); color: var(--text, #f5f1e6);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 50%, var(--border));",
      "  border-radius: 22px; padding: 17px; display: flex; flex-direction: column; gap: 12px;",
      "  box-shadow: 0 20px 55px rgba(0,0,0,0.62); direction: rtl;",
      "}",
      ".tws-modal-hd { display: flex; align-items: center; justify-content: space-between; gap: 10px; }",
      ".tws-modal-hd h3 { margin: 0; font-size: 1.02rem; color: var(--gold, #d4af64); }",
      ".tws-form-grid { display: flex; flex-direction: column; gap: 10px; }",
      ".tws-form-row { display: flex; gap: 7px; flex-wrap: wrap; }",
      ".tws-inp {",
      "  width: 100%; padding: 10px 12px; border-radius: 12px;",
      "  border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 65%, var(--surface));",
      "  color: var(--text); font-family: inherit; font-size: 0.88rem; outline: none;",
      "}",
      ".tws-inp:focus { border-color: var(--gold, #d4af64); }",
      ".tws-preset-chips { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".tws-mem-result {",
      "  padding: 13px; border-radius: 15px; background: rgba(16,185,129,0.12);",
      "  border: 1px solid rgba(16,185,129,0.42); display: flex; flex-direction: column; gap: 10px;",
      "}",
      ".tws-room-hero {",
      "  padding: 16px 14px; border-radius: 16px; text-align: center;",
      "  background: linear-gradient(155deg, rgba(16,185,129,0.14), rgba(224,190,116,0.1));",
      "  border: 1px solid rgba(224,190,116,0.38); display: flex; flex-direction: column; gap: 8px;",
      "}",
      ".tws-room-name { font-size: 1.25rem; font-weight: 800; color: var(--gold, #e0be74); }",
      ".tws-room-dua { font-family: 'Amiri Quran', 'Amiri', serif; font-size: 1.06rem; line-height: 1.9; color: var(--text); }",
      ".tws-quick-tap-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; width: 100%; }",
      ".tws-qtap {",
      "  padding: 10px 6px; border-radius: 12px; border: 1px solid rgba(16,185,129,0.42);",
      "  background: rgba(16,185,129,0.14); color: #34d399; font-family: inherit; font-size: 0.88rem; font-weight: 800; cursor: pointer;",
      "}",
      ".tws-qtap:active { transform: scale(0.93); background: #10b981; color: #052e16; }",
      "[data-theme='light'] .tws-qtap { color: #047857; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatWorldSuiteCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= 2. مختارات الخشوع اليومية (تلاوتان عشوائيتان يومياً أعلى الرئيسية) =================
  let currentKhashiaPair = [];

  function getKhashiaReciterKey(k) {
    return String(k?.reciterId || k?.reciter || k?.subtitle || "unknown").trim();
  }

  function pickTwoDistinctKhashia(list, forceRandom = false) {
    if (!Array.isArray(list) || !list.length) return [];
    if (list.length === 1) return [list[0]];

    // تجميع التلاوات حسب القارئ لضمان تنوّع عادل بين الشيخ محمد عبادة وبقية القراء الـ 24!
    const byReciter = new Map();
    list.forEach((k) => {
      if (!k || !k.audioUrl) return;
      const rk = getKhashiaReciterKey(k);
      if (!byReciter.has(rk)) byReciter.set(rk, []);
      byReciter.get(rk).push(k);
    });
    const recKeys = Array.from(byReciter.keys());

    const today = getTodayKey();
    if (!forceRandom) {
      try {
        const cached = JSON.parse(localStorage.getItem(KHASHIA_PICK_KEY) || "null");
        if (cached && cached.date === today && Array.isArray(cached.ids) && cached.ids.length >= 2) {
          const restored = cached.ids.map((id) => list.find((k) => String(k.id) === String(id))).filter(Boolean);
          if (restored.length >= 2) {
            const sameRec = getKhashiaReciterKey(restored[0]) === getKhashiaReciterKey(restored[1]);
            // لو كانت التلاوتان القديمتان لنفس القارئ فقط بينما أصبح لدينا الآن قراء آخرون -> نجدد الاختيار تلقائياً!
            if (!sameRec || recKeys.length < 2) return restored.slice(0, 2);
          }
        }
      } catch {}
    }

    const prevIds = new Set(currentKhashiaPair.map((x) => String(x?.id || "")));
    const seedBase = forceRandom ? Math.floor(Math.random() * 999999) : (getDayIndex() * 2654435761);
    const pickIdx = (len, salt) => forceRandom ? Math.floor(Math.random() * len) : Math.abs((seedBase + salt * 1013904223) % len);

    let pair = [];
    if (recKeys.length >= 2) {
      // خلط القراء أولاً ثم اختيار قارئين مختلفين (فتتوزع الفرص بالتساوي بين عبادة والمنشاوي والحصري وأحمد عبد الرازق نصر والبقية)
      const shufRecs = recKeys.slice();
      for (let i = shufRecs.length - 1; i > 0; i--) {
        const r = pickIdx(i + 1, i + 7);
        const tmp = shufRecs[i]; shufRecs[i] = shufRecs[r]; shufRecs[r] = tmp;
      }
      const r1List = byReciter.get(shufRecs[0]) || [];
      const r2List = byReciter.get(shufRecs[1]) || [];
      const pickFrom = (arr, salt) => {
        const fresh = forceRandom ? arr.filter((x) => !prevIds.has(String(x.id))) : arr;
        const pool = fresh.length ? fresh : arr;
        return pool[pickIdx(pool.length, salt)];
      };
      pair = [pickFrom(r1List, 19), pickFrom(r2List, 37)].filter(Boolean);
    } else {
      const shuf = list.slice();
      for (let i = shuf.length - 1; i > 0; i--) {
        const r = pickIdx(i + 1, i + 3);
        const tmp = shuf[i]; shuf[i] = shuf[r]; shuf[r] = tmp;
      }
      pair = shuf.slice(0, 2);
    }

    try { localStorage.setItem(KHASHIA_PICK_KEY, JSON.stringify({ date: today, ids: pair.map((x) => x.id) })); } catch {}
    return pair;
  }

  function renderDailyKhashiaSpotlight(forceRandom = false) {
    const box = document.getElementById("twsDailyKhashiaWrap");
    const grid = document.getElementById("twsDailyKhashiaGrid");
    if (!box || !grid) return;

    const list = Array.isArray(window.__TILAWAT_KHASHIA_LIST__) ? window.__TILAWAT_KHASHIA_LIST__ : [];
    if (!list.length) { box.classList.add("hidden"); return; }

    currentKhashiaPair = pickTwoDistinctKhashia(list, forceRandom);
    if (!currentKhashiaPair.length) { box.classList.add("hidden"); return; }

    box.classList.remove("hidden");
    grid.innerHTML = currentKhashiaPair.map((k, idx) =>
      '<article class="tws-kh-card" data-tws-kh-idx="' + idx + '">' +
        '<div class="tws-kh-cover">' + (k.coverUrl ? '<img src="' + esc(k.coverUrl) + '" onerror="this.onerror=null;this.src=\'./assets/icon-192.png\';" alt="" loading="lazy" />' : SVG.wave) + '</div>' +
        '<div class="tws-kh-info">' +
          '<span class="tws-kh-badge">تلاوة خاشعة مختارة اليوم</span>' +
          '<strong class="tws-kh-title">' + esc(k.title || "تلاوة خاشعة") + '</strong>' +
          '<span class="tws-kh-sub">' + esc(k.reciter || k.subtitle || "منصة تلاوات") + (k.duration ? (" • " + esc(k.duration)) : "") + '</span>' +
        '</div>' +
        '<button type="button" class="tws-kh-play" aria-label="تشغيل التلاوة">' + SVG.play + '</button>' +
      '</article>'
    ).join("");

    grid.querySelectorAll("[data-tws-kh-idx]").forEach((card) => {
      card.onclick = () => {
        const item = currentKhashiaPair[Number(card.dataset.twsKhIdx)];
        if (item && typeof window.__TILAWAT_PLAY_KHASHIA_ITEM__ === "function") {
          window.__TILAWAT_PLAY_KHASHIA_ITEM__(item);
        }
      };
    });
  }

  // ================= 3. نبض الأمة اليومي =================
  let ummahGlobalCount = 0;
  let ummahPendingDelta = 0;
  let ummahFlushTimer = null;
  let ummahLocalMine = 0;
  let ummahUnsub = null;

  function getTodayGoal() { return UMMAH_GOALS[getDayIndex() % UMMAH_GOALS.length]; }

  function loadLocalPulseState() {
    const today = getTodayKey();
    try {
      const saved = JSON.parse(localStorage.getItem(PULSE_LOCAL_KEY) || "null");
      if (saved && saved.date === today) {
        ummahLocalMine = Number(saved.mine || 0);
        ummahGlobalCount = Math.max(ummahGlobalCount, Number(saved.lastGlobal || 0));
      } else ummahLocalMine = 0;
    } catch {}
  }

  function saveLocalPulseState() {
    try { localStorage.setItem(PULSE_LOCAL_KEY, JSON.stringify({ date: getTodayKey(), mine: ummahLocalMine, lastGlobal: ummahGlobalCount })); } catch {}
  }

  function renderUmmahPulseUI() {
    const goal = getTodayGoal();
    const total = Math.max(ummahGlobalCount, ummahLocalMine);
    const pct = Math.min(100, (total / goal.target) * 100);
    const bigEl = document.getElementById("twsPulseGlobalNum");
    const fillEl = document.getElementById("twsPulseFill");
    const mineEl = document.getElementById("twsPulseMineTxt");
    const pctEl = document.getElementById("twsPulsePctTxt");
    if (bigEl) bigEl.textContent = total.toLocaleString("ar-EG");
    if (fillEl) fillEl.style.width = pct.toFixed(2) + "%";
    if (mineEl) mineEl.textContent = "مساهمتك الخفية اليوم: " + ummahLocalMine.toLocaleString("ar-EG");
    if (pctEl) pctEl.textContent = pct.toFixed(1) + "% من الهدف";
  }

  function bindUmmahPulseRealtime() {
    const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
    if (!bridge || typeof bridge.subscribeUmmahPulse !== "function") return;
    if (ummahUnsub) { try { ummahUnsub(); } catch {} }
    ummahUnsub = bridge.subscribeUmmahPulse(getTodayKey(), (data) => {
      if (data && typeof data.count === "number") {
        ummahGlobalCount = Math.max(data.count + ummahPendingDelta, ummahLocalMine);
        saveLocalPulseState();
        renderUmmahPulseUI();
      }
    });
  }

  function handleUmmahTap() {
    ummahLocalMine++;
    ummahGlobalCount++;
    ummahPendingDelta++;
    saveLocalPulseState();
    renderUmmahPulseUI();
    try { if (navigator.vibrate) navigator.vibrate(14); } catch {}

    clearTimeout(ummahFlushTimer);
    ummahFlushTimer = setTimeout(async () => {
      const toSend = ummahPendingDelta;
      if (toSend <= 0) return;
      ummahPendingDelta = 0;
      const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
      if (bridge && typeof bridge.incrementUmmahPulse === "function") {
        try {
          const g = getTodayGoal();
          await bridge.incrementUmmahPulse(getTodayKey(), toSend, { title: g.title, target: g.target });
        } catch { ummahPendingDelta += toSend; }
      }
    }, 1500);
  }

  // ================= 4. حملات الصدقة الجارية عن متوفى (صلاة على النبي / استغفار / تسبيح / ختمة قرآن / ذكر مخصص) =================
  let selectedSadaqahType = "salawat";
  let selectedSadaqahTarget = 10000;
  let activeSadaqahRoom = null;
  let activeSadaqahUnsub = null;
  let activeSadaqahPending = 0;
  let activeSadaqahFlushTimer = null;

  function exportSadaqahCardPng(campaign) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, "#0b281f");
      grad.addColorStop(0.55, "#061812");
      grad.addColorStop(1, "#030c09");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      ctx.strokeStyle = "rgba(224,190,116,0.62)";
      ctx.lineWidth = 4;
      ctx.strokeRect(40, 40, 1000, 1270);
      ctx.strokeStyle = "rgba(224,190,116,0.22)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(56, 56, 968, 1238);

      ctx.direction = "rtl";
      ctx.textAlign = "center";

      ctx.fillStyle = "#e0be74";
      ctx.font = "800 36px Cairo, sans-serif";
      ctx.fillText(campaign.typeLabel || "صدقة جارية", 540, 155);

      ctx.fillStyle = "rgba(247,243,232,0.78)";
      ctx.font = "600 28px Cairo, sans-serif";
      ctx.fillText("صدقةً جارية عن روح", 540, 232);

      ctx.fillStyle = "rgba(224,190,116,0.14)";
      ctx.fillRect(100, 270, 880, 125);
      ctx.fillStyle = "#f7e6b5";
      ctx.font = "800 50px Cairo, sans-serif";
      ctx.fillText(campaign.deceasedName || "فقيدنا الغالي", 540, 352);

      const wrap = (txt, maxW, maxLines) => {
        const words = String(txt || "").trim().split(/\s+/);
        const lines = [];
        let cur = "";
        for (const w of words) {
          const test = cur ? (cur + " " + w) : w;
          if (ctx.measureText(test).width > maxW && cur) {
            lines.push(cur); cur = w;
            if (lines.length >= maxLines) break;
          } else cur = test;
        }
        if (cur && lines.length < maxLines) lines.push(cur);
        return lines;
      };

      // الذكر المختار
      if (campaign.dhikrText) {
        ctx.fillStyle = "rgba(16,185,129,0.16)";
        ctx.fillRect(100, 435, 880, 165);
        ctx.fillStyle = "#34d399";
        ctx.font = "700 36px Amiri, Cairo, serif";
        let dy = 505;
        for (const ln of wrap(campaign.dhikrText, 820, 2)) { ctx.fillText(ln, 540, dy); dy += 56; }
      }

      // الدعاء
      ctx.fillStyle = "#f5f1e6";
      ctx.font = "600 34px Amiri, Cairo, serif";
      let y = 685;
      for (const ln of wrap(campaign.dua || MEMORIAL_DUAS[0], 840, 5)) { ctx.fillText(ln, 540, y); y += 60; }

      ctx.fillStyle = "#e0be74";
      ctx.font = "800 30px Cairo, sans-serif";
      ctx.fillText(campaign.kind === "quran" ? "شاركنا الأجر واحجز جزءك من الرابط" : ("الهدف: " + Number(campaign.target || 10000).toLocaleString("ar-EG") + " • شاركنا الذكر من الرابط"), 540, 1110);

      ctx.fillStyle = "rgba(247,243,232,0.7)";
      ctx.font = "600 24px Cairo, sans-serif";
      ctx.fillText("منصة تلاوات للقرآن الكريم والعبادات", 540, 1236);

      const a = document.createElement("a");
      a.download = "sadaqah-" + Date.now() + ".png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      notify("تم حفظ بطاقة الصدقة الجارية كصورة ✓");
    } catch {
      notify("تعذر إنشاء الصورة.");
    }
  }

  function renderRecentCampaignsList() {
    const box = document.getElementById("twsRecentSadaqahBox");
    if (!box) return;
    const list = loadRecentSadaqah();
    if (!list.length) { box.innerHTML = ""; return; }
    box.innerHTML = list.slice(0, 3).map((c, idx) =>
      '<div class="tws-rc-item">' +
        '<div><strong>' + esc(c.deceasedName) + '</strong><small>' + esc(c.typeLabel) + (c.kind === "dhikr" ? (" • الهدف " + Number(c.target || 10000).toLocaleString("ar-EG")) : " • 30 جزء") + '</small></div>' +
        '<button type="button" class="tws-mini-btn" data-open-recent-sad="' + idx + '">فتح</button>' +
      '</div>'
    ).join("");
    box.querySelectorAll("[data-open-recent-sad]").forEach((btn) => {
      btn.onclick = () => {
        const c = list[Number(btn.dataset.openRecentSad)];
        if (!c) return;
        if (c.kind === "quran" && c.cloudId) {
          openQuranKhatmahRoomSafe(c.cloudId);
        } else {
          openDhikrSadaqahRoom(c);
        }
      };
    });
  }

  function openQuranKhatmahRoomSafe(id) {
    document.getElementById("twsMemorialModalBg")?.classList.add("hidden");
    const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
    if (typeof window.switchTab === "function") window.switchTab("library");
    else document.querySelector('[data-tab="library"]')?.click();
    setTimeout(() => {
      document.querySelector('[data-lsub="group_khatmah"]')?.click();
      if (bridge && typeof bridge.openGroupKhatmahRoom === "function") {
        bridge.openGroupKhatmahRoom(id);
      }
    }, 150);
  }

  function getRoomLocalCountKey(campId) { return "tilawat_sad_cnt_" + campId; }

  function renderDhikrRoomUI() {
    if (!activeSadaqahRoom) return;
    const c = activeSadaqahRoom;
    const total = Number(c.count || 0);
    const target = Math.max(100, Number(c.target || 10000));
    const pct = Math.min(100, (total / target) * 100);
    const bigEl = document.getElementById("twsRoomCountBig");
    const fillEl = document.getElementById("twsRoomFill");
    const pctEl = document.getElementById("twsRoomPct");
    if (bigEl) bigEl.textContent = total.toLocaleString("ar-EG");
    if (fillEl) fillEl.style.width = pct.toFixed(2) + "%";
    if (pctEl) pctEl.textContent = pct.toFixed(1) + "% من الهدف (" + target.toLocaleString("ar-EG") + ")";
  }

  function addToActiveDhikrRoom(step) {
    if (!activeSadaqahRoom) return;
    const n = Math.max(1, Number(step) || 1);
    activeSadaqahRoom.count = (Number(activeSadaqahRoom.count) || 0) + n;
    try { localStorage.setItem(getRoomLocalCountKey(activeSadaqahRoom.id), String(activeSadaqahRoom.count)); } catch {}
    renderDhikrRoomUI();
    try { if (navigator.vibrate) navigator.vibrate(14); } catch {}

    if (activeSadaqahRoom.cloudId) {
      activeSadaqahPending += n;
      clearTimeout(activeSadaqahFlushTimer);
      activeSadaqahFlushTimer = setTimeout(async () => {
        const sendN = activeSadaqahPending;
        if (sendN <= 0 || !activeSadaqahRoom?.cloudId) return;
        activeSadaqahPending = 0;
        const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
        if (bridge && typeof bridge.incrementSadaqahCampaign === "function") {
          try { await bridge.incrementSadaqahCampaign(activeSadaqahRoom.cloudId, sendN); }
          catch { activeSadaqahPending += sendN; }
        }
      }, 1200);
    }
  }

  function openDhikrSadaqahRoom(campaign) {
    if (!campaign) return;
    document.getElementById("twsMemorialModalBg")?.classList.add("hidden");
    if (activeSadaqahUnsub) { try { activeSadaqahUnsub(); } catch {} activeSadaqahUnsub = null; }

    const localSaved = Number(localStorage.getItem(getRoomLocalCountKey(campaign.id)) || 0);
    activeSadaqahRoom = { ...campaign, count: Math.max(Number(campaign.count || 0), localSaved) };
    activeSadaqahPending = 0;

    document.getElementById("twsRoomTypeBadge").textContent = activeSadaqahRoom.typeLabel || "صدقة جارية";
    document.getElementById("twsRoomDeceasedName").textContent = activeSadaqahRoom.deceasedName || "فقيدنا الغالي";
    document.getElementById("twsRoomDhikrText").textContent = activeSadaqahRoom.dhikrText || UMMAH_GOALS[0].dhikr;
    document.getElementById("twsRoomDuaText").textContent = activeSadaqahRoom.dua || MEMORIAL_DUAS[0];
    document.getElementById("twsRoomModeHint").textContent = activeSadaqahRoom.cloudId
      ? "متزامن لحظياً مع جميع المشاركين في الرابط"
      : "عداد محلي فوري — شارك الرابط مع العائلة للمشاركة في الذكر";

    const shareUrl = activeSadaqahRoom.shareUrl || (getPublicShareOrigin() + "/?sadaqah_d=" + encodeCompactPayload({
      n: activeSadaqahRoom.deceasedName,
      t: activeSadaqahRoom.typeLabel,
      d: activeSadaqahRoom.dhikrText,
      u: activeSadaqahRoom.dua,
      g: activeSadaqahRoom.target
    }));
    const waText = "🕊️ *" + (activeSadaqahRoom.typeLabel || "صدقة جارية") + " عن روح: " + activeSadaqahRoom.deceasedName + "*\n\n" +
      "الذكر: «" + activeSadaqahRoom.dhikrText + "»\n" +
      activeSadaqahRoom.dua + "\n\nشاركنا الأجر والذكر الآن عبر الرابط:\n" + shareUrl;

    document.getElementById("twsRoomWaBtn").href = "https://wa.me/?text=" + encodeURIComponent(waText);
    document.getElementById("twsRoomCopyBtn").onclick = async () => {
      try { await navigator.clipboard.writeText(shareUrl); notify("تم نسخ رابط الحملة ✓"); } catch { notify("انسخ الرابط من الخانة."); }
    };
    document.getElementById("twsRoomPngBtn").onclick = () => exportSadaqahCardPng(activeSadaqahRoom);

    renderDhikrRoomUI();
    document.getElementById("twsSadaqahRoomBg").classList.remove("hidden");

    if (activeSadaqahRoom.cloudId) {
      const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
      if (bridge && typeof bridge.subscribeSadaqahCampaign === "function") {
        activeSadaqahUnsub = bridge.subscribeSadaqahCampaign(activeSadaqahRoom.cloudId, (docData) => {
          if (!docData || !activeSadaqahRoom) return;
          activeSadaqahRoom.count = Math.max(Number(docData.count || 0) + activeSadaqahPending, activeSadaqahRoom.count || 0);
          if (docData.deceasedName) document.getElementById("twsRoomDeceasedName").textContent = docData.deceasedName;
          if (docData.dhikrText) document.getElementById("twsRoomDhikrText").textContent = docData.dhikrText;
          if (docData.niyyah) document.getElementById("twsRoomDuaText").textContent = docData.niyyah;
          if (docData.target) activeSadaqahRoom.target = Number(docData.target);
          renderDhikrRoomUI();
        });
      }
    }
  }

  function checkIncomingSadaqahUrl() {
    const params = new URLSearchParams(window.location.search);
    const cloudId = params.get("sadaqah");
    const encodedData = params.get("sadaqah_d");

    if (encodedData) {
      const p = decodeCompactPayload(encodedData);
      if (p && p.n) {
        openDhikrSadaqahRoom({
          id: "loc_" + encodedData.slice(0, 12),
          kind: "dhikr",
          deceasedName: p.n,
          typeLabel: p.t || "صدقة جارية بالذكر",
          dhikrText: p.d || UMMAH_GOALS[0].dhikr,
          dua: p.u || MEMORIAL_DUAS[0],
          target: Number(p.g || 10000),
          shareUrl: window.location.href
        });
      }
      return;
    }

    if (cloudId) {
      openDhikrSadaqahRoom({
        id: cloudId,
        cloudId: cloudId,
        kind: "dhikr",
        deceasedName: "جاري تحميل بيانات الحملة...",
        typeLabel: "صدقة جارية متزامنة",
        dhikrText: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
        dua: MEMORIAL_DUAS[0],
        target: 10000,
        shareUrl: getPublicShareOrigin() + "/?sadaqah=" + encodeURIComponent(cloudId)
      });
    }
  }

  // ================= 5. بناء الواجهات وحقنها بنظافة في الرئيسية =================
  function mountWorldSuite() {
    const tabHome = document.getElementById("tab-home");
    if (!tabHome) return;
    injectStyles();
    loadLocalPulseState();

    // إزالة أي أثر قديم لبطاقة المراجعة المتباعدة إن وُجدت
    document.getElementById("twsWorldGrid")?.remove();
    document.getElementById("twsSrsModalBg")?.remove();

    // أ) مختارات الخشوع اليومية أعلى الرئيسية
    const homeHero = tabHome.querySelector(".home-hero");
    if (homeHero && !document.getElementById("twsDailyKhashiaWrap")) {
      const khSection = document.createElement("div");
      khSection.id = "twsDailyKhashiaWrap";
      khSection.className = "tws-khashia-wrap hidden";
      khSection.innerHTML =
        '<div class="tws-sec-head">' +
          '<div class="tws-sec-title">' +
            '<span class="tws-ico-orb">' + SVG.wave + '</span>' +
            '<div><h3>مختارات الخشوع اليومية</h3><small>تلاوتان مختارتان من التلاوات الخاشعة تتجددان تلقائياً كل يوم</small></div>' +
          '</div>' +
          '<button type="button" class="tws-mini-btn" id="twsShuffleKhashiaBtn">' + SVG.shuffle + '<span>تبديل التلاوتين</span></button>' +
        '</div>' +
        '<div class="tws-khashia-grid" id="twsDailyKhashiaGrid"></div>';
      homeHero.insertAdjacentElement("beforebegin", khSection);
      document.getElementById("twsShuffleKhashiaBtn")?.addEventListener("click", () => {
        renderDailyKhashiaSpotlight(true);
        notify("تم اختيار تلاوتين خاشعتين جديدتين ✓");
      });
    }

    // ب) بطاقة نبض الأمة والصدقة الجارية الشاملة (بدون أي زحمة)
    const anchorAfter = document.getElementById("homeDailyAyahCard") || document.getElementById("homeQuickHub") || homeHero;
    if (anchorAfter && !document.getElementById("twsUmmahCard")) {
      const goal = getTodayGoal();
      const card = document.createElement("div");
      card.id = "twsUmmahCard";
      card.className = "tws-ummah-card";
      card.innerHTML = [
        '<div class="tws-sec-head">',
        '  <div class="tws-sec-title">',
        '    <span class="tws-ico-orb">' + SVG.globe + '</span>',
        '    <div><h3>نبض الأمة اليومي</h3><small>هدف ذِكر عالمي مشترك بين المسلمين بلا أسماء ولا رياء</small></div>',
        '  </div>',
        '  <span class="badge-soft">' + esc(goal.title) + '</span>',
        '</div>',
        '<div class="tws-pulse-stage">',
        '  <div class="tws-pulse-dhikr">' + esc(goal.dhikr) + '</div>',
        '  <div class="tws-pulse-virtue">' + esc(goal.virtue) + '</div>',
        '  <div class="tws-pulse-counter-row">',
        '    <span class="tws-pulse-big" id="twsPulseGlobalNum">0</span>',
        '    <span class="tws-pulse-target">/ ' + goal.target.toLocaleString("ar-EG") + '</span>',
        '  </div>',
        '  <div class="tws-prog-track"><div class="tws-prog-fill" id="twsPulseFill"></div></div>',
        '  <button type="button" class="tws-pulse-tap-btn" id="twsPulseTapBtn">' + SVG.sparkles + '<span>أضف ذِكرك لعداد الأمة (+1)</span></button>',
        '  <div class="tws-pulse-foot">',
        '    <span id="twsPulseMineTxt">مساهمتك الخفية اليوم: 0</span>',
        '    <span id="twsPulsePctTxt">0% من الهدف</span>',
        '  </div>',
        '</div>',
        '<div class="tws-memorial-strip">',
        '  <div><strong>صدقة جارية عن متوفى (ذكر • صلاة على النبي • قرآن)</strong><span>أنشئ رابطاً فورياً باسم المرحوم لتشارك العائلة في الذكر أو الختمة</span></div>',
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<a class="tws-mini-btn active" href="./sadaqah.html" target="_blank" rel="noopener" style="text-decoration:none;">' + SVG.heart + '<span>بوابة الصدقة الجارية ↗</span></a>' +
            '<button type="button" class="tws-mini-btn" id="twsOpenMemorialBtn">إنشاء سريع</button>' +
          '</div>',
        '</div>',
        '<div class="tws-recent-campaigns" id="twsRecentSadaqahBox"></div>'
      ].join("\n");
      anchorAfter.insertAdjacentElement("afterend", card);
    }

    // ج) نافذة إنشاء حملة الصدقة الجارية (متعددة الأنواع + مضمونة 100%)
    if (!document.getElementById("twsMemorialModalBg")) {
      document.body.insertAdjacentHTML("beforeend", [
        '<div class="tws-modal-bg hidden" id="twsMemorialModalBg">',
        '  <div class="tws-modal" role="dialog" aria-label="إنشاء حملة صدقة جارية">',
        '    <div class="tws-modal-hd">',
        '      <h3>إنشاء رابط صدقة جارية عن متوفى</h3>',
        '      <button type="button" class="tws-mini-btn" id="twsCloseMemorialModal">' + SVG.close + '</button>',
        '    </div>',
        '    <div class="tws-form-grid">',
        '      <span style="font-size:0.8rem;font-weight:800;color:var(--gold);">1) اختر نوع الصدقة الجارية:</span>',
        '      <div class="tws-preset-chips" id="twsSadaqahTypeChips">' +
                 SADAQAH_TYPES.map((t) => '<button type="button" class="tws-mini-btn ' + (t.key === selectedSadaqahType ? "active" : "") + '" data-stype="' + t.key + '">' + esc(t.label) + '</button>').join("") +
        '      </div>',
        '      <form id="twsMemorialForm" class="tws-form-grid">',
        '        <input type="text" id="twsDeceasedNameInp" class="tws-inp" placeholder="اسم المرحوم / المرحومة (مثال: أحمد مختار رحمه الله)" required maxlength="70" />',
        '        <div id="twsDhikrFieldsWrap" class="tws-form-grid">',
        '          <input type="text" id="twsCustomDhikrInp" class="tws-inp" value="' + esc(SADAQAH_TYPES[0].dhikr) + '" placeholder="نص الذكر أو الصلاة على النبي..." maxlength="150" />',
        '          <div class="tws-preset-chips" id="twsTargetChips">',
        '            <span style="font-size:0.76rem;color:var(--muted);align-self:center;">الهدف:</span>',
        '            <button type="button" class="tws-mini-btn" data-starget="1000">1,000</button>',
        '            <button type="button" class="tws-mini-btn active" data-starget="10000">10,000</button>',
        '            <button type="button" class="tws-mini-btn" data-starget="50000">50,000</button>',
        '            <button type="button" class="tws-mini-btn" data-starget="100000">100,000</button>',
        '          </div>',
        '        </div>',
        '        <textarea id="twsMemorialDuaInp" class="tws-inp" rows="3" placeholder="الدعاء المرفق...">' + esc(MEMORIAL_DUAS[0]) + '</textarea>',
        '        <div class="tws-preset-chips">',
        '          <button type="button" class="tws-mini-btn" data-mem-dua="0">دعاء للمتوفى</button>',
        '          <button type="button" class="tws-mini-btn" data-mem-dua="1">دعاء للمتوفاة</button>',
        '          <button type="button" class="tws-mini-btn" data-mem-dua="2">لجميع موتى المسلمين</button>',
        '        </div>',
        '        <button type="submit" class="btn-primary" id="twsCreateMemorialSubmitBtn" style="padding:12px;font-size:0.94rem;">إنشاء الرابط وبدء الصدقة الجارية الآن</button>',
        '      </form>',
        '      <div id="twsMemorialResultBox" class="tws-mem-result hidden"></div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("\n"));

      document.getElementById("twsCloseMemorialModal").onclick = () => document.getElementById("twsMemorialModalBg").classList.add("hidden");
      document.getElementById("twsMemorialModalBg").addEventListener("click", (e) => { if (e.target.id === "twsMemorialModalBg") e.currentTarget.classList.add("hidden"); });

      document.querySelectorAll("#twsSadaqahTypeChips [data-stype]").forEach((btn) => {
        btn.onclick = () => {
          selectedSadaqahType = btn.dataset.stype;
          document.querySelectorAll("#twsSadaqahTypeChips [data-stype]").forEach((b) => b.classList.toggle("active", b === btn));
          const def = SADAQAH_TYPES.find((x) => x.key === selectedSadaqahType) || SADAQAH_TYPES[0];
          const isQuran = selectedSadaqahType === "quran";
          document.getElementById("twsDhikrFieldsWrap").classList.toggle("hidden", isQuran);
          const dInp = document.getElementById("twsCustomDhikrInp");
          if (dInp && !isQuran) {
            dInp.value = def.dhikr;
            if (selectedSadaqahType === "custom") dInp.focus();
          }
        };
      });

      document.querySelectorAll("#twsTargetChips [data-starget]").forEach((btn) => {
        btn.onclick = () => {
          selectedSadaqahTarget = Number(btn.dataset.starget) || 10000;
          document.querySelectorAll("#twsTargetChips [data-starget]").forEach((b) => b.classList.toggle("active", b === btn));
        };
      });

      document.querySelectorAll("[data-mem-dua]").forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.memDua);
          if (MEMORIAL_DUAS[idx]) document.getElementById("twsMemorialDuaInp").value = MEMORIAL_DUAS[idx];
        };
      });

      document.getElementById("twsMemorialForm").onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById("twsDeceasedNameInp").value.trim();
        const dua = document.getElementById("twsMemorialDuaInp").value.trim() || MEMORIAL_DUAS[0];
        const def = SADAQAH_TYPES.find((x) => x.key === selectedSadaqahType) || SADAQAH_TYPES[0];
        const dhikrText = (document.getElementById("twsCustomDhikrInp").value.trim() || def.dhikr || UMMAH_GOALS[0].dhikr);
        if (!name) return notify("اكتب اسم المرحوم أو المرحومة أولاً");

        const subBtn = document.getElementById("twsCreateMemorialSubmitBtn");
        subBtn.disabled = true;
        subBtn.textContent = "جاري إنشاء الرابط...";

        const bridge = window.__TILAWAT_UMMAH_BRIDGE__;
        const baseOrigin = getPublicShareOrigin();
        const isQuran = selectedSadaqahType === "quran";
        let cloudId = "";
        let shareUrl = "";
        let campaignObj = null;

        const withTimeout = (p, ms = 4500) => Promise.race([
          p,
          new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))
        ]);

        try {
          if (isQuran && bridge && typeof bridge.createGroupKhatmah === "function") {
            cloudId = await withTimeout(bridge.createGroupKhatmah({
              title: "ختمة صدقة جارية عن روح: " + name,
              niyyah: dua,
              creatorName: "صدقة جارية"
            }));
          } else if (!isQuran && bridge && typeof bridge.createSadaqahCampaign === "function") {
            cloudId = await withTimeout(bridge.createSadaqahCampaign({
              kind: "dhikr",
              deceasedName: name,
              typeLabel: def.titlePrefix,
              dhikrText,
              niyyah: dua,
              target: selectedSadaqahTarget
            }));
          }
        } catch (err) {
          console.warn("Cloud sadaqah fallback to portable link:", err);
          cloudId = "";
        }

        if (isQuran && cloudId) {
          shareUrl = baseOrigin + "/sadaqah?id=" + encodeURIComponent(cloudId);
          campaignObj = { id: cloudId, cloudId, kind: "quran", deceasedName: name, typeLabel: def.titlePrefix, dhikrText: def.dhikr, dua, target: 30, shareUrl };
        } else {
          // للذكر (أو احتياطي مضمون 100% لو تعذر الحفظ السحابي)
          const encoded = encodeCompactPayload({ n: name, t: def.titlePrefix, d: dhikrText, u: dua, g: isQuran ? 10000 : selectedSadaqahTarget });
          shareUrl = cloudId
            ? (baseOrigin + "/sadaqah?id=" + encodeURIComponent(cloudId))
            : (baseOrigin + "/sadaqah?d=" + encoded);
          campaignObj = {
            id: cloudId || ("loc_" + encoded.slice(0, 12)),
            cloudId: cloudId || "",
            kind: "dhikr",
            deceasedName: name,
            typeLabel: def.titlePrefix,
            dhikrText: isQuran ? UMMAH_GOALS[0].dhikr : dhikrText,
            dua,
            target: isQuran ? 10000 : selectedSadaqahTarget,
            count: 0,
            shareUrl
          };
        }

        saveRecentSadaqah(campaignObj);
        renderRecentCampaignsList();

        const waText = "🕊️ *" + campaignObj.typeLabel + " عن روح: " + name + "*\n\n" +
          (campaignObj.kind === "dhikr" ? ("الذكر: «" + campaignObj.dhikrText + "»\n") : "") +
          dua + "\n\nشاركنا الأجر الآن عبر منصة تلاوات:\n" + shareUrl;

        const resBox = document.getElementById("twsMemorialResultBox");
        resBox.innerHTML =
          '<strong style="color:#34d399;">تم إنشاء رابط الصدقة الجارية بنجاح ✓</strong>' +
          '<input type="text" class="tws-inp" value="' + esc(shareUrl) + '" readonly dir="ltr" />' +
          '<div class="tws-form-row">' +
            '<button type="button" class="btn-primary" id="twsMemOpenNowBtn" style="flex:1;padding:10px;">فتح غرفة الصدقة الجارية الآن</button>' +
            '<a class="tws-mini-btn active" href="https://wa.me/?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener" style="text-decoration:none;padding:9px 13px;">' + SVG.share + '<span>واتساب</span></a>' +
          '</div>' +
          '<div class="tws-form-row">' +
            '<button type="button" class="tws-mini-btn" id="twsMemCopyLinkBtn" style="flex:1;">' + SVG.copy + '<span>نسخ الرابط</span></button>' +
            '<button type="button" class="tws-mini-btn" id="twsMemCardPngBtn" style="flex:1;">' + SVG.image + '<span>حفظ بطاقة صورة</span></button>' +
          '</div>';
        resBox.classList.remove("hidden");
        resBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

        document.getElementById("twsMemCopyLinkBtn").onclick = async () => {
          try { await navigator.clipboard.writeText(shareUrl); notify("تم نسخ الرابط بنجاح ✓"); } catch { notify("انسخ الرابط من الخانة."); }
        };
        document.getElementById("twsMemCardPngBtn").onclick = () => exportSadaqahCardPng(campaignObj);
        document.getElementById("twsMemOpenNowBtn").onclick = () => {
          if (campaignObj.cloudId) window.open("./sadaqah.html?id=" + encodeURIComponent(campaignObj.cloudId), "_blank", "noopener");
          else openDhikrSadaqahRoom(campaignObj);
        };

        subBtn.disabled = false;
        subBtn.textContent = "إنشاء الرابط وبدء الصدقة الجارية الآن";
        notify("تم إنشاء رابط الصدقة الجارية بنجاح ✓");
      };
    }

    // د) غرفة الصدقة الجارية التفاعلية (للذكر والصلاة على النبي والاستغفار)
    if (!document.getElementById("twsSadaqahRoomBg")) {
      document.body.insertAdjacentHTML("beforeend", [
        '<div class="tws-modal-bg hidden" id="twsSadaqahRoomBg">',
        '  <div class="tws-modal" role="dialog" aria-label="غرفة الصدقة الجارية">',
        '    <div class="tws-modal-hd">',
        '      <h3 id="twsRoomTypeBadge">صدقة جارية</h3>',
        '      <button type="button" class="tws-mini-btn" id="twsCloseRoomBtn">' + SVG.close + '</button>',
        '    </div>',
        '    <div class="tws-room-hero">',
        '      <span style="font-size:0.78rem;color:var(--muted);">صدقةً جارية عن روح</span>',
        '      <div class="tws-room-name" id="twsRoomDeceasedName">—</div>',
        '      <div class="tws-room-dua" id="twsRoomDuaText">—</div>',
        '    </div>',
        '    <div class="tws-pulse-stage">',
        '      <div class="tws-pulse-dhikr" id="twsRoomDhikrText">—</div>',
        '      <div class="tws-pulse-counter-row"><span class="tws-pulse-big" id="twsRoomCountBig">0</span></div>',
        '      <div class="tws-prog-track"><div class="tws-prog-fill" id="twsRoomFill"></div></div>',
        '      <span style="font-size:0.76rem;color:var(--muted);" id="twsRoomPct">0%</span>',
        '      <div class="tws-quick-tap-grid">',
        '        <button type="button" class="tws-qtap" data-rtap="1">+1</button>',
        '        <button type="button" class="tws-qtap" data-rtap="10">+10</button>',
        '        <button type="button" class="tws-qtap" data-rtap="33">+33</button>',
        '        <button type="button" class="tws-qtap" data-rtap="100">+100</button>',
        '      </div>',
        '      <span style="font-size:0.72rem;color:var(--muted);" id="twsRoomModeHint">—</span>',
        '    </div>',
        '    <div class="tws-form-row">',
        '      <a class="tws-mini-btn active" id="twsRoomWaBtn" href="#" target="_blank" rel="noopener" style="flex:1;text-decoration:none;padding:9px;">' + SVG.share + '<span>مشاركة واتساب</span></a>',
        '      <button type="button" class="tws-mini-btn" id="twsRoomCopyBtn" style="flex:1;padding:9px;">' + SVG.copy + '<span>نسخ الرابط</span></button>',
        '      <button type="button" class="tws-mini-btn" id="twsRoomPngBtn" style="flex:1;padding:9px;">' + SVG.image + '<span>بطاقة صورة</span></button>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("\n"));

      document.getElementById("twsCloseRoomBtn").onclick = () => {
        if (activeSadaqahUnsub) { try { activeSadaqahUnsub(); } catch {} activeSadaqahUnsub = null; }
        document.getElementById("twsSadaqahRoomBg").classList.add("hidden");
      };
      document.getElementById("twsSadaqahRoomBg").addEventListener("click", (e) => {
        if (e.target.id === "twsSadaqahRoomBg") document.getElementById("twsCloseRoomBtn").click();
      });
      document.querySelectorAll("[data-rtap]").forEach((btn) => {
        btn.onclick = () => addToActiveDhikrRoom(Number(btn.dataset.rtap) || 1);
      });
    }

    document.getElementById("twsOpenMemorialBtn")?.addEventListener("click", () => {
      document.getElementById("twsMemorialResultBox")?.classList.add("hidden");
      document.getElementById("twsMemorialModalBg")?.classList.remove("hidden");
    });
    document.getElementById("twsPulseTapBtn")?.addEventListener("click", handleUmmahTap);

    renderUmmahPulseUI();
    renderRecentCampaignsList();
    renderDailyKhashiaSpotlight(false);
    bindUmmahPulseRealtime();
    checkIncomingSadaqahUrl();

    window.addEventListener("tilawat-khashia-ready", () => {
      renderDailyKhashiaSpotlight(false);
      bindUmmahPulseRealtime();
    });
    setTimeout(() => {
      renderDailyKhashiaSpotlight(false);
      bindUmmahPulseRealtime();
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountWorldSuite, 160));
  } else {
    setTimeout(mountWorldSuite, 160);
  }
})();


// ================= v90: مزامنة تحكم المشرف الشامل في «مختارات الخشوع» و«نبض الأمة» =================
(function () {
  if (window.__TILAWAT_WORLD_ADMIN_SYNC_V90__) return;
  window.__TILAWAT_WORLD_ADMIN_SYNC_V90__ = true;

  let adminKhashiaCfg = null;
  let adminPulseCfg = null;
  let lastAdminResetAt = 0;

  function applyAdminKhashiaOverride() {
    const wrap = document.getElementById("twsDailyKhashiaWrap");
    const grid = document.getElementById("twsDailyKhashiaGrid");
    if (!wrap || !grid) return;

    if (adminKhashiaCfg && adminKhashiaCfg.hidden) {
      wrap.classList.add("hidden");
      return;
    }

    const list = Array.isArray(window.__TILAWAT_KHASHIA_LIST__) ? window.__TILAWAT_KHASHIA_LIST__ : [];
    if (!list.length) return;

    if (adminKhashiaCfg && adminKhashiaCfg.mode === "manual") {
      const ids = [adminKhashiaCfg.pick1, adminKhashiaCfg.pick2].filter(Boolean);
      const picked = ids.map((id) => list.find((k) => String(k.id) === String(id))).filter(Boolean);
      if (picked.length > 0) {
        // لو المشرف اختار تلاوة واحدة فقط نكمل الثانية تلقائياً
        if (picked.length === 1 && list.length > 1) {
          const other = list.find((x) => String(x.id) !== String(picked[0].id));
          if (other) picked.push(other);
        }
        wrap.classList.remove("hidden");
        const esc = (s) => String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
        const svgPlay = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
        const svgWave = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v16M8 8v8M16 7v10M4 11v2M20 10v4"/></svg>';
        grid.innerHTML = picked.slice(0, 2).map((k, idx) =>
          '<article class="tws-kh-card" data-tws-admin-kh="' + idx + '">' +
            '<div class="tws-kh-cover">' + (k.coverUrl ? '<img src="' + esc(k.coverUrl) + '" alt="" loading="lazy" />' : svgWave) + '</div>' +
            '<div class="tws-kh-info">' +
              '<span class="tws-kh-badge">مختارة بعناية اليوم</span>' +
              '<strong class="tws-kh-title">' + esc(k.title || "تلاوة خاشعة") + '</strong>' +
              '<span class="tws-kh-sub">' + esc(k.reciter || k.subtitle || "منصة تلاوات") + (k.duration ? (" • " + esc(k.duration)) : "") + '</span>' +
            '</div>' +
            '<button type="button" class="tws-kh-play" aria-label="تشغيل التلاوة">' + svgPlay + '</button>' +
          '</article>'
        ).join("");
        grid.querySelectorAll("[data-tws-admin-kh]").forEach((card) => {
          card.onclick = () => {
            const it = picked[Number(card.dataset.twsAdminKh)];
            if (it && typeof window.__TILAWAT_PLAY_KHASHIA_ITEM__ === "function") window.__TILAWAT_PLAY_KHASHIA_ITEM__(it);
          };
        });
      }
    } else if (adminKhashiaCfg && !adminKhashiaCfg.hidden) {
      wrap.classList.remove("hidden");
    }
  }

  function applyAdminPulseOverride() {
    const card = document.getElementById("twsUmmahCard");
    if (!card || !adminPulseCfg) return;
    card.classList.toggle("hidden", Boolean(adminPulseCfg.hidden));
    if (adminPulseCfg.useCustom) {
      const dhEl = card.querySelector(".tws-pulse-dhikr");
      const viEl = card.querySelector(".tws-pulse-virtue");
      const bdEl = card.querySelector(".badge-soft");
      const tgEl = card.querySelector(".tws-pulse-target");
      if (dhEl && adminPulseCfg.dhikr) dhEl.textContent = adminPulseCfg.dhikr;
      if (viEl && adminPulseCfg.virtue) viEl.textContent = adminPulseCfg.virtue;
      if (bdEl && adminPulseCfg.title) bdEl.textContent = adminPulseCfg.title;
      const targetNum = Math.max(100, Number(adminPulseCfg.target) || 100000);
      if (tgEl) tgEl.textContent = "/ " + targetNum.toLocaleString("ar-EG");
      window.__TILAWAT_CUSTOM_PULSE_TARGET__ = targetNum;
    } else {
      window.__TILAWAT_CUSTOM_PULSE_TARGET__ = null;
    }
  }

  function startAdminOverridesSync() {
    const bridge = window.__TILAWAT_ADMIN_SUPER_BRIDGE__;
    if (!bridge) return;
    if (typeof bridge.subscribeDailyKhashiaConfig === "function") {
      bridge.subscribeDailyKhashiaConfig((cfg) => {
        adminKhashiaCfg = cfg || { mode: "auto", pick1: "", pick2: "", hidden: false };
        applyAdminKhashiaOverride();
      });
    }
    if (typeof bridge.subscribeUmmahPulseConfig === "function") {
      bridge.subscribeUmmahPulseConfig((cfg) => {
        adminPulseCfg = cfg || { useCustom: false, hidden: false };
        applyAdminPulseOverride();
      });
    }
    if (typeof bridge.subscribeUmmahPulse === "function") {
      const d = new Date();
      const tKey = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      bridge.subscribeUmmahPulse(tKey, (data) => {
        if (!data || typeof data.count !== "number") return;
        const resetAt = Number(data.adminResetAt || 0);
        if (resetAt > lastAdminResetAt) {
          lastAdminResetAt = resetAt;
          const bigEl = document.getElementById("twsPulseGlobalNum");
          const fillEl = document.getElementById("twsPulseFill");
          const pctEl = document.getElementById("twsPulsePctTxt");
          const tgt = Number(window.__TILAWAT_CUSTOM_PULSE_TARGET__ || data.target || 100000);
          const pct = Math.min(100, (data.count / tgt) * 100);
          if (bigEl) bigEl.textContent = data.count.toLocaleString("ar-EG");
          if (fillEl) fillEl.style.width = pct.toFixed(2) + "%";
          if (pctEl) pctEl.textContent = pct.toFixed(1) + "% من الهدف";
        }
      });
    }
  }

  window.addEventListener("tilawat-khashia-ready", () => {
    setTimeout(applyAdminKhashiaOverride, 120);
  });
  setTimeout(startAdminOverridesSync, 900);
  setTimeout(() => { applyAdminKhashiaOverride(); applyAdminPulseOverride(); }, 1800);
})();
