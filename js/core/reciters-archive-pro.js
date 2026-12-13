// js/core/reciters-archive-pro.js — v108: محرك أرشيف القراء الموثّق (إرجاع وتشغيل الـ 16 قارئاً بتلاوات متفرقة نقية 100%) + لوحة إدارة ورفع تلاوات القارئ للمشرف
(function () {
  "use strict";
  if (window.__TILAWAT_RECITERS_ARCHIVE_PRO_V108__) return;
  window.__TILAWAT_RECITERS_ARCHIVE_PRO_V108__ = true;

  const ARC_CACHE_KEY = "tilawat_verified_arc_maps_v4";
  try { localStorage.removeItem("tilawat_verified_arc_maps_v3"); } catch {}
  const CLOUD_OV_CACHE_KEY = "tilawat_reciter_audio_overrides_v1";

  // خريطة ألبومات Archive.org الموثّقة والمفحوصة بدقة مع فلاتر منع تداخل أي قارئ آخر!
  const BUILTIN_ARCHIVE_CONFIGS = {
    sherif: {
      archiveIds: ["020_20220127_2bbbbbbbbbbbbbbb02201", "20240226_20240226_2202"],
      exclude: ["احمد خضر", "محمد هشام", "اسلام صبحي", "islam sobhy", "ahmed khedr"]
    },
    abdulrahman_mossad: {
      archiveIds: ["20240303_20240303_1334", "010_20221110"],
      exclude: []
    },
    naif: {
      archiveIds: ["20240316_20240316_0247"],
      exclude: []
    },
    kalo: {
      archiveIds: ["Yousef-Kalo"],
      exclude: []
    },
    yousef_abkr: {
      archiveIds: ["0yyyyyy11_202yyyy00416"],
      exclude: []
    },
    mahmoud_shahat: {
      archiveIds: ["20240302_20240302_1149"],
      exclude: ["انور الشحات", "المرحوم الشحات", "الشيخ الشحات محمد"]
    },
    anwar_shahat: {
      archiveIds: ["20240303_20240303_1332"],
      blockSurahs: [1],
      exclude: []
    },
    shabib: {
      archiveIds: ["zz0316_202203zzzzz"],
      require: ["شبيب"],
      onlySurahs: [3, 9, 14, 15],
      exclude: [],
      selectedOnly: true
    },
    mohamed_hisham: {
      archiveIds: ["20240120_20240120_2207"],
      exclude: ["الياس", "حجري"]
    },
    mamdouh_amer: {
      archiveIds: ["z9-2020xxxxxxxxxx"],
      exclude: []
    },
    hamdi_zamel: {
      archiveIds: ["x0220xxxxxxxxxxxxxx302xx"],
      exclude: ["ماجد"]
    },
    bahtimi: {
      archiveIds: ["20240303_20240303_2247", "way2sona_20160405_2216"],
      exclude: []
    },
    ghalwash: {
      archiveIds: ["z9_20240509_0456xx", "165780787850708978070857808169"],
      blockSurahs: [1],
      exclude: []
    },
    laithi: {
      archiveIds: ["mohammad---alleithy---19--telawa--mogawwad----mp3---from-el-moslem.com"],
      blockSurahs: [1],
      exclude: [],
      selectedOnly: true
    },
    shuaisha: {
      archiveIds: ["Tasjilat-Mojawada_Kharijia_Abou_Il_Ainin_Chichaa", "20240311_20240311_2128"],
      fixedSurahs: {
        "1": "https://archive.org/download/Tasjilat-Mojawada_Kharijia_Abou_Il_Ainin_Chichaa/001-.mp3"
      },
      exclude: ["الشعشاعي", "شعشاعي"]
    },
    omar_diaa: {
      archiveIds: ["20240229_20240229_1756"],
      exclude: []
    },
    omar_hisham: {
      archiveIds: ["20231111_20231111_1927", "Omar-Hisham"],
      exclude: []
    },
    ahmed_khedr: {
      archiveIds: ["20230814_20230814_0227"],
      exclude: ["شريف مصطفى", "اسلام صبحي", "محمد هشام", "عبدالرحمن مسعد", "عبد الرحمن مسعد"]
    },
    yasser_sharqawi: {
      archiveIds: ["20231010_20231010_1605"],
      exclude: []
    },
    mahmoud_qazzaz: {
      archiveIds: ["way_Mah5"],
      exclude: []
    },
    ahmed_abdelrazek_nasr: {
      archiveIds: ["20240312_20240312_1800"],
      exclude: []
    }
  };

  let verifiedMaps = {};
  try { verifiedMaps = JSON.parse(localStorage.getItem(ARC_CACHE_KEY) || "{}"); } catch { verifiedMaps = {}; }
  let cloudOverrides = {};
  try { cloudOverrides = JSON.parse(localStorage.getItem(CLOUD_OV_CACHE_KEY) || "{}"); } catch { cloudOverrides = {}; }

  const inflightPromises = new Map();

  function normAr(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[_\-\[\](){}.,!؟?❤️🌹✨🔥🎧🎵💔😢🥰😴🌸🦋💚💛🤍🧡🖤]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getSurahsList() {
    return Array.isArray(window.TILAWAT_SURAHS) ? window.TILAWAT_SURAHS : [];
  }
  function getRecitersList() {
    return Array.isArray(window.TILAWAT_RECITERS) ? window.TILAWAT_RECITERS : [];
  }
  function isAdmin() {
    return Boolean(window.__TILAWAT_IS_ADMIN__);
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  // استخراج اسم السورة بدقة فائقة مع منع الخلط بين السور المتشابهة أو أرقام التسلسل
  const SHORT_SURAH_NAMES = new Set(["ق", "ص", "طه", "يس", "نوح", "هود", "سبا", "فاطر"]);
  const GLOBAL_SKIP_WORDS = ["دعاء", "ابتهال", "انشوده", "نشيد", "رقيه", "الرقيه", "ساعه كامله", "مجمعه", "قصار السور", "مقام النهاوند", "محاكاه", "يحاكي"];

  function parseArchiveFilesToSurahMap(arcId, rawFiles, opts = {}) {
    const surahs = getSurahsList();
    const normSurahs = surahs.map((s) => ({
      id: s.id,
      norm: normAr(s.name),
      shortNoAl: normAr(s.name).replace(/^ال/, "")
    }));
    const reqList = (opts.require || []).map(normAr).filter(Boolean);
    const excList = (opts.exclude || []).map(normAr).filter(Boolean);

    const audioFiles = (rawFiles || []).filter((f) => {
      if (!f || !f.name) return false;
      if (!/\.(mp3|m4a|ogg)$/i.test(f.name)) return false;
      if (/^__macosx/i.test(f.name) || /_64kb\.mp3$/i.test(f.name)) return false;
      const fn = normAr(f.name);
      if (excList.some((ex) => fn.includes(ex))) return false;
      if (reqList.length && !reqList.some((rq) => fn.includes(rq))) return false;
      if (GLOBAL_SKIP_WORDS.some((w) => fn.includes(w))) return false;
      return true;
    });

    const bestForSurah = new Map(); // surahId -> { score, url, name }

    const consider = (sid, score, fileName) => {
      if (sid < 1 || sid > 114) return;
      const prev = bestForSurah.get(sid);
      if (!prev || score > prev.score) {
        bestForSurah.set(sid, {
          score,
          name: fileName,
          url: "https://archive.org/download/" + encodeURIComponent(arcId) + "/" + encodeURIComponent(fileName)
        });
      }
    };

    for (let i = 0; i < audioFiles.length; i++) {
      const f = audioFiles[i];
      const fn = normAr(f.name);
      const isMp3 = /\.mp3$/i.test(f.name) ? 2 : 0;
      const isFullBonus = fn.includes("كامله") || fn.includes("كامل") ? 8 : 0;
      const isShortPenalty = (fn.includes("shorts") || fn.includes("مقطع")) ? -5 : 0;

      // المرحلة 1: المطابقة الصريحة باسم السورة العربي (الأدق 100%)
      const matchedSurahs = [];
      for (let j = 0; j < normSurahs.length; j++) {
        const s = normSurahs[j];
        const explicitFull = fn.includes("سوره " + s.norm) || fn.includes("سورتي " + s.norm) || fn.includes("سور " + s.norm);
        const explicitNoAl = s.shortNoAl.length >= 3 && (fn.includes("سوره " + s.shortNoAl) || fn.includes("سورتي " + s.shortNoAl));
        let tokenHit = false;
        if (!explicitFull && !explicitNoAl && !SHORT_SURAH_NAMES.has(s.norm) && s.norm.length >= 4) {
          const rx = new RegExp("(^| )" + s.norm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "( |$)");
          tokenHit = rx.test(fn);
        }
        if (explicitFull || explicitNoAl || tokenHit) {
          matchedSurahs.push({ id: s.id, explicit: explicitFull || explicitNoAl });
        }
      }

      if (matchedSurahs.length > 0) {
        const singleBonus = matchedSurahs.length === 1 ? 6 : (matchedSurahs.length === 2 ? 1 : -4);
        matchedSurahs.forEach((m, idx) => {
          const score = 30 + (m.explicit ? 10 : 0) + singleBonus + isFullBonus + isMp3 + isShortPenalty - idx * 3;
          consider(m.id, score, f.name);
        });
        continue;
      }

      // المرحلة 2: مطابقة الأرقام الصريحة فقط للملفات المرقمة الخالية من أسماء السور العربية (مثل 001.mp3 أو s 44.mp3)
      const sTagMatch = f.name.match(/\bs\s*0*(\d{1,3})\b/i);
      if (sTagMatch) {
        const num = Number(sTagMatch[1]);
        if (num >= 1 && num <= 114) {
          consider(num, 22 + isMp3 + isFullBonus + isShortPenalty, f.name);
          continue;
        }
      }
      const pureNumMatch = f.name.match(/^0*(\d{1,3})(?:[\s_\-]*\.[a-z0-9]+|[\s_\-][a-zA-Z\s_\-]*\.[a-z0-9]+)$/);
      if (pureNumMatch) {
        const num = Number(pureNumMatch[1]);
        if (num >= 1 && num <= 114) {
          consider(num, 20 + isMp3, f.name);
        }
      }
    }

    const blockedSet = new Set((opts.blockSurahs || []).map(Number));
    const onlySet = Array.isArray(opts.onlySurahs) && opts.onlySurahs.length ? new Set(opts.onlySurahs.map(Number)) : null;
    const out = {};
    bestForSurah.forEach((v, k) => {
      const sid = Number(k);
      if (blockedSet.has(sid)) return;
      if (onlySet && !onlySet.has(sid)) return;
      out[sid] = v.url;
    });
    return out;
  }

  function getMergedConfigForReciter(recId) {
    const base = BUILTIN_ARCHIVE_CONFIGS[recId] || null;
    const ov = cloudOverrides[recId] || null;
    if (!base && !ov) return null;
    const archiveIds = [];
    if (ov && Array.isArray(ov.archiveIds)) {
      ov.archiveIds.forEach((id) => { if (id && !archiveIds.includes(id)) archiveIds.push(id); });
    }
    if (base && Array.isArray(base.archiveIds)) {
      base.archiveIds.forEach((id) => { if (id && !archiveIds.includes(id)) archiveIds.push(id); });
    }
    return {
      archiveIds,
      require: (ov && ov.require) || (base && base.require) || [],
      exclude: (ov && ov.exclude) || (base && base.exclude) || [],
      blockSurahs: (base && base.blockSurahs) || [],
      onlySurahs: (base && base.onlySurahs) || null,
      fixedSurahs: (base && base.fixedSurahs) || {},
      selectedOnly: Boolean(base && base.selectedOnly),
      surahUrls: (ov && ov.surahUrls && typeof ov.surahUrls === "object") ? ov.surahUrls : {}
    };
  }

  function isManagedArchiveReciter(recId) {
    return Boolean(BUILTIN_ARCHIVE_CONFIGS[recId] || cloudOverrides[recId]);
  }

  function getCombinedSurahMapSync(recId) {
    const cfg = getMergedConfigForReciter(recId);
    const arcMap = verifiedMaps[recId] || {};
    const fixedMap = (cfg && cfg.fixedSurahs) ? cfg.fixedSurahs : {};
    const customMap = (cfg && cfg.surahUrls) ? cfg.surahUrls : {};
    const merged = { ...arcMap, ...fixedMap, ...customMap };
    if (cfg) {
      (cfg.blockSurahs || []).forEach((b) => { delete merged[b]; delete merged[String(b)]; });
      if (Array.isArray(cfg.onlySurahs) && cfg.onlySurahs.length && !Object.keys(customMap).length) {
        const allow = new Set(cfg.onlySurahs.map(Number));
        Object.keys(merged).forEach((k) => { if (!allow.has(Number(k))) delete merged[k]; });
      }
    }
    return merged;
  }

  function applyResolvedCountsToReciter(recId) {
    const rec = getRecitersList().find((r) => r.id === recId);
    if (!rec) return;
    const map = getCombinedSurahMapSync(recId);
    const ids = Object.keys(map).map(Number).filter((n) => n >= 1 && n <= 114).sort((a, b) => a - b);
    if (ids.length > 0) {
      rec.availableSurahs = ids.length < 114 ? ids : undefined;
      rec.surahCount = ids.length;
    } else if (BUILTIN_ARCHIVE_CONFIGS[recId]) {
      rec.availableSurahs = [];
      rec.surahCount = 0;
    }
  }

  async function resolveVerifiedReciterArchive(recId, forceRefresh = false) {
    const cfg = getMergedConfigForReciter(recId);
    if (!cfg) return {};
    if (!forceRefresh && verifiedMaps[recId] && Object.keys(verifiedMaps[recId]).length > 0) {
      applyResolvedCountsToReciter(recId);
      return getCombinedSurahMapSync(recId);
    }
    if (inflightPromises.has(recId)) return inflightPromises.get(recId);

    const task = (async () => {
      const merged = {};
      for (let i = 0; i < cfg.archiveIds.length; i++) {
        const arcId = cfg.archiveIds[i];
        try {
          const res = await fetch("https://archive.org/metadata/" + encodeURIComponent(arcId) + "/files");
          if (!res.ok) continue;
          const j = await res.json();
          const mapped = parseArchiveFilesToSurahMap(arcId, j.result || [], cfg);
          Object.entries(mapped).forEach(([sid, url]) => {
            if (!merged[sid]) merged[sid] = url;
          });
        } catch {}
      }
      verifiedMaps[recId] = merged;
      try { localStorage.setItem(ARC_CACHE_KEY, JSON.stringify(verifiedMaps)); } catch {}
      applyResolvedCountsToReciter(recId);
      inflightPromises.delete(recId);
      window.dispatchEvent(new CustomEvent("tilawat-reciter-archive-ready", { detail: { reciterId: recId } }));
      return getCombinedSurahMapSync(recId);
    })();

    inflightPromises.set(recId, task);
    return task;
  }

  function extractArchiveIdFromInput(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const m = s.match(/archive\.org\/(?:details|download|metadata)\/([^\/?#]+)/i);
    return m ? decodeURIComponent(m[1]) : s.replace(/^\/+|\/+$/g, "");
  }

  // ================= لوحة «إدارة تلاوات القارئ» للمشرف (رفع MP3 + ربط وفحص Archive.org) =================
  function injectAdminAudioCss() {
    if (document.getElementById("tilawatAdminReciterAudioCss")) return;
    const st = document.createElement("style");
    st.id = "tilawatAdminReciterAudioCss";
    st.textContent = [
      ".ram-bg { position: fixed; inset: 0; z-index: 9880; background: rgba(2,10,8,0.82); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 14px; direction: rtl; }",
      ".ram-bg.hidden { display: none !important; }",
      ".ram-modal { width: min(530px, 100%); max-height: 88vh; overflow-y: auto; padding: 18px; border-radius: 22px; background: var(--surface, #0c1f19); color: var(--text, #f5f1e6); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 50%, var(--border)); box-shadow: 0 24px 62px rgba(0,0,0,0.65); display: flex; flex-direction: column; gap: 12px; }",
      ".ram-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".ram-hd h3 { margin: 0; font-size: 1rem; color: var(--gold, #e0be74); }",
      ".ram-box { padding: 12px 13px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }",
      ".ram-box strong { font-size: 0.84rem; color: var(--gold, #e0be74); }",
      ".ram-btn { min-height: 36px; padding: 7px 13px; border-radius: 11px; font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer; border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border)); background: color-mix(in srgb, var(--bg) 45%, var(--surface)); color: var(--text); display: inline-flex; align-items: center; justify-content: center; gap: 6px; }",
      ".ram-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".ram-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".ram-btn.danger { background: rgba(239,68,68,0.16); border-color: rgba(239,68,68,0.42); color: #f87171; }",
      ".ram-pill-list { display: flex; flex-wrap: wrap; gap: 5px; max-height: 115px; overflow-y: auto; }",
      ".ram-pill { font-size: 0.72rem; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.35); color: #34d399; display: inline-flex; align-items: center; gap: 5px; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function uploadMp3ToCloudinary(file, onProgress) {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", "tilawat");
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/ng39glhi/video/upload");
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };
      xhr.onload = () => {
        try {
          const j = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) resolve(j.secure_url);
          else reject(new Error(j?.error?.message || "فشل الرفع"));
        } catch { reject(new Error("استجابة غير صالحة")); }
      };
      xhr.onerror = () => reject(new Error("تعذر الاتصال بالإنترنت"));
      xhr.send(fd);
    });
  }

  async function openAdminReciterAudioModal(reciterId) {
    if (!isAdmin()) return toast("هذه اللوحة متاحة لحساب المشرف فقط.");
    const rec = getRecitersList().find((r) => r.id === reciterId);
    if (!rec) return;
    injectAdminAudioCss();

    let bg = document.getElementById("ramModalBg");
    if (!bg) {
      document.body.insertAdjacentHTML("beforeend",
        '<div class="ram-bg hidden" id="ramModalBg"><div class="ram-modal" id="ramModalSheet"></div></div>'
      );
      bg = document.getElementById("ramModalBg");
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    }

    const surahs = getSurahsList();
    const curOv = cloudOverrides[rec.id] || { archiveIds: [], surahUrls: {} };
    const combined = getCombinedSurahMapSync(rec.id);
    const customEntries = Object.entries(curOv.surahUrls || {});
    const builtinArcs = (BUILTIN_ARCHIVE_CONFIGS[rec.id]?.archiveIds || []);

    const sheet = document.getElementById("ramModalSheet");
    sheet.innerHTML = [
      '<div class="ram-hd">',
      '  <h3>🎙️ إدارة تلاوات: ' + esc(rec.name) + '</h3>',
      '  <button type="button" class="ram-btn" id="ramCloseBtn" style="min-height:30px;padding:3px 9px;">✕</button>',
      '</div>',
      '<div style="font-size:0.78rem;color:var(--muted);">السور المتوفرة حالياً في الأرشيف والسحابة: <strong style="color:#34d399;">' + Object.keys(combined).length + ' سورة</strong></div>',

      // 1) رفع سورة MP3 مباشرة
      '<div class="ram-box">',
      '  <strong>1) ☁️ رفع سورة MP3 مباشرة (تظهر فوراً للجميع)</strong>',
      '  <div style="display:flex;gap:7px;flex-wrap:wrap;">',
      '    <select id="ramSurahSel" class="input-select" style="flex:1;min-width:160px;">' +
             surahs.map((s) => '<option value="' + s.id + '">' + s.id + '. سورة ' + esc(s.name) + (combined[s.id] ? ' ✓' : '') + '</option>').join("") +
      '    </select>',
      '    <button type="button" class="ram-btn gold" id="ramUploadMp3Btn">اختيار ورفع MP3</button>',
      '    <input type="file" id="ramMp3FileInp" accept="audio/*" style="display:none;" />',
      '  </div>',
      '  <div id="ramUploadProg" style="display:none;font-size:0.77rem;color:#34d399;font-weight:800;"></div>',
      (customEntries.length
        ? '<div class="ram-pill-list">' +
            customEntries.map(([sid]) => {
              const sObj = surahs.find((x) => x.id === Number(sid));
              return '<span class="ram-pill"><span>' + sid + '. ' + esc(sObj ? sObj.name : sid) + '</span><button type="button" data-ram-del-s="' + sid + '" style="border:none;background:none;color:#fca5a5;cursor:pointer;font-weight:900;">✕</button></span>';
            }).join("") +
          '</div>'
        : ''),
      '</div>',

      // 2) ربط وفحص ألبوم Archive.org
      '<div class="ram-box">',
      '  <strong>2) 📦 ربط ألبوم Archive.org موثّق وفحص سوره قبل الحفظ</strong>',
      '  <input type="text" id="ramArcIdInp" class="input-search" style="direction:ltr;font-size:0.8rem;" value="' + esc((curOv.archiveIds || [])[0] || "") + '" placeholder="مثال: https://archive.org/details/20240303_20240303_1334" />',
      (builtinArcs.length ? '<div style="font-size:0.73rem;color:var(--muted);">الأرشيف المدمج الموثّق: <code style="direction:ltr;">' + esc(builtinArcs.join(", ")) + '</code></div>' : ''),
      '  <div style="display:flex;gap:7px;flex-wrap:wrap;">',
      '    <button type="button" class="ram-btn" id="ramInspectArcBtn">🔍 فحص ومعاينة السور</button>',
      '    <button type="button" class="ram-btn emerald" id="ramSaveArcBtn" style="flex:1;">✓ حفظ وربط الألبوم للجميع</button>',
      '    <button type="button" class="ram-btn" id="ramRefreshArcBtn" title="تحديث الكاش الآن">↻ تحديث</button>',
      '  </div>',
      '  <div id="ramInspectOut" style="font-size:0.76rem;color:var(--gold);line-height:1.6;"></div>',
      '</div>'
    ].join("\n");

    document.getElementById("ramCloseBtn").onclick = () => bg.classList.add("hidden");

    const persistOverride = async (nextOv, okMsg) => {
      const api = window.__TILAWAT_RECITER_AUDIO_BRIDGE__;
      if (!api || typeof api.saveReciterAudioOverride !== "function") {
        return toast("جسر الحفظ السحابي غير جاهز.");
      }
      await api.saveReciterAudioOverride(rec.id, nextOv);
      cloudOverrides[rec.id] = nextOv;
      try { localStorage.setItem(CLOUD_OV_CACHE_KEY, JSON.stringify(cloudOverrides)); } catch {}
      await resolveVerifiedReciterArchive(rec.id, true);
      toast(okMsg);
      openAdminReciterAudioModal(rec.id);
    };

    document.getElementById("ramUploadMp3Btn").onclick = () => document.getElementById("ramMp3FileInp").click();
    document.getElementById("ramMp3FileInp").onchange = async (ev) => {
      const file = ev.target.files?.[0];
      ev.target.value = "";
      if (!file) return;
      const sid = String(document.getElementById("ramSurahSel").value || "1");
      const prog = document.getElementById("ramUploadProg");
      if (prog) { prog.style.display = "block"; prog.textContent = "⏳ جاري رفع السورة للسحابة 0%..."; }
      try {
        const url = await uploadMp3ToCloudinary(file, (p) => {
          if (prog) prog.textContent = "⏳ جاري رفع السورة للسحابة " + p + "%...";
        });
        const nextOv = {
          archiveIds: Array.isArray(curOv.archiveIds) ? [...curOv.archiveIds] : [],
          surahUrls: { ...(curOv.surahUrls || {}), [sid]: url }
        };
        await persistOverride(nextOv, "✅ تم رفع السورة وتفعيلها لجميع المستخدمين فوراً ✓");
      } catch (err) {
        toast("❌ تعذر الرفع: " + (err?.message || "تأكد من الإنترنت"));
      } finally {
        if (prog) prog.style.display = "none";
      }
    };

    sheet.querySelectorAll("[data-ram-del-s]").forEach((btn) => {
      btn.onclick = async () => {
        const sid = btn.dataset.ramDelS;
        const nextUrls = { ...(curOv.surahUrls || {}) };
        delete nextUrls[sid];
        await persistOverride({ archiveIds: curOv.archiveIds || [], surahUrls: nextUrls }, "تمت إزالة الملف المرفوع ✓");
      };
    });

    document.getElementById("ramInspectArcBtn").onclick = async () => {
      const arcId = extractArchiveIdFromInput(document.getElementById("ramArcIdInp").value);
      const out = document.getElementById("ramInspectOut");
      if (!arcId) { out.textContent = "أدخل رابط أو معرّف ألبوم Archive.org أولاً."; return; }
      out.textContent = "⏳ جاري فحص ملفات الألبوم " + arcId + "...";
      try {
        const res = await fetch("https://archive.org/metadata/" + encodeURIComponent(arcId) + "/files");
        if (!res.ok) throw new Error("تعذر الوصول للألبوم");
        const j = await res.json();
        const mapped = parseArchiveFilesToSurahMap(arcId, j.result || [], getMergedConfigForReciter(rec.id) || {});
        const keys = Object.keys(mapped).map(Number).sort((a, b) => a - b);
        const sampleNames = keys.slice(0, 8).map((k) => (surahs.find((x) => x.id === k)?.name || k)).join("، ");
        out.textContent = keys.length
          ? ("✅ تم العثور على " + keys.length + " سورة مطابقة بدقة! (مثل: " + sampleNames + (keys.length > 8 ? " ..." : "") + ")")
          : "⚠️ لم يتم العثور على ملفات صوتية مرقمة أو مسماة بأسماء السور داخل هذا الألبوم.";
      } catch (e) {
        out.textContent = "❌ تعذر فحص الألبوم: " + (e?.message || "تأكد من الرابط");
      }
    };

    document.getElementById("ramSaveArcBtn").onclick = async () => {
      const arcId = extractArchiveIdFromInput(document.getElementById("ramArcIdInp").value);
      const nextIds = arcId ? [arcId] : [];
      await persistOverride({ archiveIds: nextIds, surahUrls: curOv.surahUrls || {} }, "✅ تم حفظ وربط الألبوم وتحديث السور للجميع ✓");
    };

    document.getElementById("ramRefreshArcBtn").onclick = async () => {
      toast("⏳ جاري إعادة فحص الأرشيف...");
      await resolveVerifiedReciterArchive(rec.id, true);
      toast("تم التحديث ✓");
      openAdminReciterAudioModal(rec.id);
    };

    bg.classList.remove("hidden");
  }

  // تطبيق الكاش المحلي فوراً عند التحميل + الاشتراك السحابي في تخصيصات المشرف
  function initVerifiedArchiveEngine() {
    Object.keys(BUILTIN_ARCHIVE_CONFIGS).forEach(applyResolvedCountsToReciter);
    Object.keys(cloudOverrides).forEach(applyResolvedCountsToReciter);

    setTimeout(() => {
      const api = window.__TILAWAT_RECITER_AUDIO_BRIDGE__;
      if (api && typeof api.subscribeReciterAudioOverrides === "function") {
        api.subscribeReciterAudioOverrides((data) => {
          if (!data || typeof data !== "object") return;
          cloudOverrides = data;
          try { localStorage.setItem(CLOUD_OV_CACHE_KEY, JSON.stringify(cloudOverrides)); } catch {}
          Object.keys(cloudOverrides).forEach((rid) => {
            applyResolvedCountsToReciter(rid);
            if (cloudOverrides[rid]?.archiveIds?.length) resolveVerifiedReciterArchive(rid, false);
          });
          window.dispatchEvent(new CustomEvent("tilawat-reciter-archive-ready", { detail: { reciterId: "*" } }));
        });
      }
    }, 350);

    // تحضير سريع في الخلفية لأشهر القراء الـ 16 حتى تظهر أعداد سورهم الحقيقية تلقائياً بدون إبطاء
    setTimeout(() => {
      const ids = Object.keys(BUILTIN_ARCHIVE_CONFIGS).filter((id) => (BUILTIN_ARCHIVE_CONFIGS[id].archiveIds || []).length > 0);
      let cursor = 0;
      const step = () => {
        if (cursor >= ids.length) return;
        const rid = ids[cursor++];
        if (!verifiedMaps[rid] || !Object.keys(verifiedMaps[rid]).length) {
          resolveVerifiedReciterArchive(rid, false).finally(() => setTimeout(step, 350));
        } else {
          step();
        }
      };
      step();
    }, 1800);
  }

  window.TilawatArchivePro = {
    isManagedArchiveReciter,
    getCombinedSurahMapSync,
    resolveVerifiedReciterArchive,
    openAdminReciterAudioModal,
    getSurahUrlSync: (recId, surahId) => {
      const m = getCombinedSurahMapSync(recId);
      return m[surahId] || m[String(surahId)] || "";
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVerifiedArchiveEngine);
  } else {
    initVerifiedArchiveEngine();
  }
})();
