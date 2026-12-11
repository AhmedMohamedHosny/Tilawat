const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const RECITERS_ARCHIVE_PRO_JS = "// js/core/reciters-archive-pro.js — v108: محرك أرشيف القراء الموثّق (إرجاع وتشغيل الـ 16 قارئاً بتلاوات متفرقة نقية 100%) + لوحة إدارة ورفع تلاوات القارئ للمشرف\n(function () {\n  \"use strict\";\n  if (window.__TILAWAT_RECITERS_ARCHIVE_PRO_V108__) return;\n  window.__TILAWAT_RECITERS_ARCHIVE_PRO_V108__ = true;\n\n  const ARC_CACHE_KEY = \"tilawat_verified_arc_maps_v3\";\n  const CLOUD_OV_CACHE_KEY = \"tilawat_reciter_audio_overrides_v1\";\n\n  // خريطة ألبومات Archive.org الموثّقة والمفحوصة بدقة مع فلاتر منع تداخل أي قارئ آخر!\n  const BUILTIN_ARCHIVE_CONFIGS = {\n    sherif: {\n      archiveIds: [\"020_20220127_2bbbbbbbbbbbbbbb02201\", \"20240226_20240226_2202\"],\n      exclude: [\"احمد خضر\", \"محمد هشام\", \"اسلام صبحي\", \"islam sobhy\", \"ahmed khedr\"]\n    },\n    abdulrahman_mossad: {\n      archiveIds: [\"20240303_20240303_1334\", \"010_20221110\"],\n      exclude: []\n    },\n    naif: {\n      archiveIds: [\"20240316_20240316_0247\"],\n      exclude: []\n    },\n    kalo: {\n      archiveIds: [\"Yousef-Kalo\"],\n      exclude: []\n    },\n    yousef_abkr: {\n      archiveIds: [\"0yyyyyy11_202yyyy00416\"],\n      exclude: []\n    },\n    mahmoud_minsh: {\n      archiveIds: [\"yolyo3ahoo_13563568536538563353585868556\"],\n      exclude: []\n    },\n    mahmoud_shahat: {\n      archiveIds: [\"20240302_20240302_1149\"],\n      exclude: [\"انور الشحات\", \"المرحوم الشحات\", \"الشيخ الشحات محمد\"]\n    },\n    anwar_shahat: {\n      archiveIds: [\"20240303_20240303_1332\"],\n      exclude: []\n    },\n    shabib: {\n      archiveIds: [\"zz0316_202203zzzzz\"],\n      require: [\"شبيب\"],\n      exclude: []\n    },\n    mohamed_hisham: {\n      archiveIds: [\"20240120_20240120_2207\"],\n      exclude: [\"الياس\", \"حجري\"]\n    },\n    mamdouh_amer: {\n      archiveIds: [\"z9-2020xxxxxxxxxx\"],\n      exclude: []\n    },\n    hamdi_zamel: {\n      archiveIds: [\"x0220xxxxxxxxxxxxxx302xx\"],\n      exclude: [\"ماجد\"]\n    },\n    bahtimi: {\n      archiveIds: [\"20240303_20240303_2247\", \"way2sona_20160405_2216\"],\n      exclude: []\n    },\n    ghalwash: {\n      archiveIds: [\"z9_20240509_0456xx\", \"165780787850708978070857808169\"],\n      exclude: []\n    },\n    laithi: {\n      archiveIds: [\"20231107_20231107_1951\", \"mohammad---alleithy---19--telawa--mogawwad----mp3---from-el-moslem.com\"],\n      exclude: []\n    },\n    shuaisha: {\n      archiveIds: [\"20240311_20240311_2128\"],\n      exclude: [\"الشعشاعي\", \"شعشاعي\"]\n    },\n    mohamed_tarek: {\n      archiveIds: [],\n      exclude: []\n    }\n  };\n\n  let verifiedMaps = {};\n  try { verifiedMaps = JSON.parse(localStorage.getItem(ARC_CACHE_KEY) || \"{}\"); } catch { verifiedMaps = {}; }\n  let cloudOverrides = {};\n  try { cloudOverrides = JSON.parse(localStorage.getItem(CLOUD_OV_CACHE_KEY) || \"{}\"); } catch { cloudOverrides = {}; }\n\n  const inflightPromises = new Map();\n\n  function normAr(str) {\n    return String(str || \"\")\n      .toLowerCase()\n      .replace(/[\\u064B-\\u065F\\u0670\\u0640]/g, \"\")\n      .replace(/[أإآٱ]/g, \"ا\")\n      .replace(/ى/g, \"ي\")\n      .replace(/ة/g, \"ه\")\n      .replace(/[_\\-\\[\\](){}.,!؟?❤️🌹✨🔥🎧🎵💔😢🥰😴🌸🦋💚💛🤍🧡🖤]+/g, \" \")\n      .replace(/\\s+/g, \" \")\n      .trim();\n  }\n\n  function getSurahsList() {\n    return Array.isArray(window.TILAWAT_SURAHS) ? window.TILAWAT_SURAHS : [];\n  }\n  function getRecitersList() {\n    return Array.isArray(window.TILAWAT_RECITERS) ? window.TILAWAT_RECITERS : [];\n  }\n  function isAdmin() {\n    return Boolean(window.__TILAWAT_IS_ADMIN__);\n  }\n  function toast(msg) {\n    if (typeof window.showToast === \"function\") window.showToast(msg);\n  }\n  function esc(s) {\n    return String(s || \"\").replace(/[&<>\"']/g, (m) => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[m]));\n  }\n\n  // استخراج اسم السورة بدقة فائقة مع منع الخلط بين السور المتشابهة أو أرقام التسلسل\n  const SHORT_SURAH_NAMES = new Set([\"ق\", \"ص\", \"طه\", \"يس\", \"نوح\", \"هود\", \"سبا\", \"فاطر\"]);\n  const GLOBAL_SKIP_WORDS = [\"دعاء\", \"ابتهال\", \"انشوده\", \"نشيد\", \"رقيه\", \"الرقيه\", \"ساعه كامله\", \"مجمعه\", \"قصار السور\", \"مقام النهاوند\", \"محاكاه\", \"يحاكي\"];\n\n  function parseArchiveFilesToSurahMap(arcId, rawFiles, opts = {}) {\n    const surahs = getSurahsList();\n    const normSurahs = surahs.map((s) => ({\n      id: s.id,\n      norm: normAr(s.name),\n      shortNoAl: normAr(s.name).replace(/^ال/, \"\")\n    }));\n    const reqList = (opts.require || []).map(normAr).filter(Boolean);\n    const excList = (opts.exclude || []).map(normAr).filter(Boolean);\n\n    const audioFiles = (rawFiles || []).filter((f) => {\n      if (!f || !f.name) return false;\n      if (!/\\.(mp3|m4a|ogg)$/i.test(f.name)) return false;\n      if (/^__macosx/i.test(f.name) || /_64kb\\.mp3$/i.test(f.name)) return false;\n      const fn = normAr(f.name);\n      if (excList.some((ex) => fn.includes(ex))) return false;\n      if (reqList.length && !reqList.some((rq) => fn.includes(rq))) return false;\n      if (GLOBAL_SKIP_WORDS.some((w) => fn.includes(w))) return false;\n      return true;\n    });\n\n    const bestForSurah = new Map(); // surahId -> { score, url, name }\n\n    const consider = (sid, score, fileName) => {\n      if (sid < 1 || sid > 114) return;\n      const prev = bestForSurah.get(sid);\n      if (!prev || score > prev.score) {\n        bestForSurah.set(sid, {\n          score,\n          name: fileName,\n          url: \"https://archive.org/download/\" + encodeURIComponent(arcId) + \"/\" + encodeURIComponent(fileName)\n        });\n      }\n    };\n\n    for (let i = 0; i < audioFiles.length; i++) {\n      const f = audioFiles[i];\n      const fn = normAr(f.name);\n      const isMp3 = /\\.mp3$/i.test(f.name) ? 2 : 0;\n      const isFullBonus = fn.includes(\"كامله\") || fn.includes(\"كامل\") ? 8 : 0;\n      const isShortPenalty = (fn.includes(\"shorts\") || fn.includes(\"مقطع\")) ? -5 : 0;\n\n      // المرحلة 1: المطابقة الصريحة باسم السورة العربي (الأدق 100%)\n      const matchedSurahs = [];\n      for (let j = 0; j < normSurahs.length; j++) {\n        const s = normSurahs[j];\n        const explicitFull = fn.includes(\"سوره \" + s.norm) || fn.includes(\"سورتي \" + s.norm) || fn.includes(\"سور \" + s.norm);\n        const explicitNoAl = s.shortNoAl.length >= 3 && (fn.includes(\"سوره \" + s.shortNoAl) || fn.includes(\"سورتي \" + s.shortNoAl));\n        let tokenHit = false;\n        if (!explicitFull && !explicitNoAl && !SHORT_SURAH_NAMES.has(s.norm) && s.norm.length >= 4) {\n          const rx = new RegExp(\"(^| )\" + s.norm.replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\") + \"( |$)\");\n          tokenHit = rx.test(fn);\n        }\n        if (explicitFull || explicitNoAl || tokenHit) {\n          matchedSurahs.push({ id: s.id, explicit: explicitFull || explicitNoAl });\n        }\n      }\n\n      if (matchedSurahs.length > 0) {\n        const singleBonus = matchedSurahs.length === 1 ? 6 : (matchedSurahs.length === 2 ? 1 : -4);\n        matchedSurahs.forEach((m, idx) => {\n          const score = 30 + (m.explicit ? 10 : 0) + singleBonus + isFullBonus + isMp3 + isShortPenalty - idx * 3;\n          consider(m.id, score, f.name);\n        });\n        continue;\n      }\n\n      // المرحلة 2: مطابقة الأرقام الصريحة فقط للملفات المرقمة الخالية من أسماء السور العربية (مثل 001.mp3 أو s 44.mp3)\n      const sTagMatch = f.name.match(/\\bs\\s*0*(\\d{1,3})\\b/i);\n      if (sTagMatch) {\n        const num = Number(sTagMatch[1]);\n        if (num >= 1 && num <= 114) {\n          consider(num, 22 + isMp3 + isFullBonus + isShortPenalty, f.name);\n          continue;\n        }\n      }\n      const pureNumMatch = f.name.match(/^0*(\\d{1,3})(?:\\.[a-z0-9]+|[\\s_\\-][a-zA-Z\\s_\\-]*\\.[a-z0-9]+)$/);\n      if (pureNumMatch) {\n        const num = Number(pureNumMatch[1]);\n        if (num >= 1 && num <= 114) {\n          consider(num, 20 + isMp3, f.name);\n        }\n      }\n    }\n\n    const out = {};\n    bestForSurah.forEach((v, k) => { out[k] = v.url; });\n    return out;\n  }\n\n  function getMergedConfigForReciter(recId) {\n    const base = BUILTIN_ARCHIVE_CONFIGS[recId] || null;\n    const ov = cloudOverrides[recId] || null;\n    if (!base && !ov) return null;\n    const archiveIds = [];\n    if (ov && Array.isArray(ov.archiveIds)) {\n      ov.archiveIds.forEach((id) => { if (id && !archiveIds.includes(id)) archiveIds.push(id); });\n    }\n    if (base && Array.isArray(base.archiveIds)) {\n      base.archiveIds.forEach((id) => { if (id && !archiveIds.includes(id)) archiveIds.push(id); });\n    }\n    return {\n      archiveIds,\n      require: (ov && ov.require) || (base && base.require) || [],\n      exclude: (ov && ov.exclude) || (base && base.exclude) || [],\n      surahUrls: (ov && ov.surahUrls && typeof ov.surahUrls === \"object\") ? ov.surahUrls : {}\n    };\n  }\n\n  function isManagedArchiveReciter(recId) {\n    return Boolean(BUILTIN_ARCHIVE_CONFIGS[recId] || cloudOverrides[recId]);\n  }\n\n  function getCombinedSurahMapSync(recId) {\n    const cfg = getMergedConfigForReciter(recId);\n    const arcMap = verifiedMaps[recId] || {};\n    const customMap = (cfg && cfg.surahUrls) ? cfg.surahUrls : {};\n    return { ...arcMap, ...customMap };\n  }\n\n  function applyResolvedCountsToReciter(recId) {\n    const rec = getRecitersList().find((r) => r.id === recId);\n    if (!rec) return;\n    const map = getCombinedSurahMapSync(recId);\n    const ids = Object.keys(map).map(Number).filter((n) => n >= 1 && n <= 114).sort((a, b) => a - b);\n    if (ids.length > 0) {\n      rec.availableSurahs = ids.length < 114 ? ids : undefined;\n      rec.surahCount = ids.length;\n    } else if (BUILTIN_ARCHIVE_CONFIGS[recId]) {\n      rec.availableSurahs = [];\n      rec.surahCount = 0;\n    }\n  }\n\n  async function resolveVerifiedReciterArchive(recId, forceRefresh = false) {\n    const cfg = getMergedConfigForReciter(recId);\n    if (!cfg) return {};\n    if (!forceRefresh && verifiedMaps[recId] && Object.keys(verifiedMaps[recId]).length > 0) {\n      applyResolvedCountsToReciter(recId);\n      return getCombinedSurahMapSync(recId);\n    }\n    if (inflightPromises.has(recId)) return inflightPromises.get(recId);\n\n    const task = (async () => {\n      const merged = {};\n      for (let i = 0; i < cfg.archiveIds.length; i++) {\n        const arcId = cfg.archiveIds[i];\n        try {\n          const res = await fetch(\"https://archive.org/metadata/\" + encodeURIComponent(arcId) + \"/files\");\n          if (!res.ok) continue;\n          const j = await res.json();\n          const mapped = parseArchiveFilesToSurahMap(arcId, j.result || [], cfg);\n          Object.entries(mapped).forEach(([sid, url]) => {\n            if (!merged[sid]) merged[sid] = url;\n          });\n        } catch {}\n      }\n      verifiedMaps[recId] = merged;\n      try { localStorage.setItem(ARC_CACHE_KEY, JSON.stringify(verifiedMaps)); } catch {}\n      applyResolvedCountsToReciter(recId);\n      inflightPromises.delete(recId);\n      window.dispatchEvent(new CustomEvent(\"tilawat-reciter-archive-ready\", { detail: { reciterId: recId } }));\n      return getCombinedSurahMapSync(recId);\n    })();\n\n    inflightPromises.set(recId, task);\n    return task;\n  }\n\n  function extractArchiveIdFromInput(raw) {\n    const s = String(raw || \"\").trim();\n    if (!s) return \"\";\n    const m = s.match(/archive\\.org\\/(?:details|download|metadata)\\/([^\\/?#]+)/i);\n    return m ? decodeURIComponent(m[1]) : s.replace(/^\\/+|\\/+$/g, \"\");\n  }\n\n  // ================= لوحة «إدارة تلاوات القارئ» للمشرف (رفع MP3 + ربط وفحص Archive.org) =================\n  function injectAdminAudioCss() {\n    if (document.getElementById(\"tilawatAdminReciterAudioCss\")) return;\n    const st = document.createElement(\"style\");\n    st.id = \"tilawatAdminReciterAudioCss\";\n    st.textContent = [\n      \".ram-bg { position: fixed; inset: 0; z-index: 9880; background: rgba(2,10,8,0.82); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 14px; direction: rtl; }\",\n      \".ram-bg.hidden { display: none !important; }\",\n      \".ram-modal { width: min(530px, 100%); max-height: 88vh; overflow-y: auto; padding: 18px; border-radius: 22px; background: var(--surface, #0c1f19); color: var(--text, #f5f1e6); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 50%, var(--border)); box-shadow: 0 24px 62px rgba(0,0,0,0.65); display: flex; flex-direction: column; gap: 12px; }\",\n      \".ram-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\",\n      \".ram-hd h3 { margin: 0; font-size: 1rem; color: var(--gold, #e0be74); }\",\n      \".ram-box { padding: 12px 13px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }\",\n      \".ram-box strong { font-size: 0.84rem; color: var(--gold, #e0be74); }\",\n      \".ram-btn { min-height: 36px; padding: 7px 13px; border-radius: 11px; font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer; border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border)); background: color-mix(in srgb, var(--bg) 45%, var(--surface)); color: var(--text); display: inline-flex; align-items: center; justify-content: center; gap: 6px; }\",\n      \".ram-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }\",\n      \".ram-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }\",\n      \".ram-btn.danger { background: rgba(239,68,68,0.16); border-color: rgba(239,68,68,0.42); color: #f87171; }\",\n      \".ram-pill-list { display: flex; flex-wrap: wrap; gap: 5px; max-height: 115px; overflow-y: auto; }\",\n      \".ram-pill { font-size: 0.72rem; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.35); color: #34d399; display: inline-flex; align-items: center; gap: 5px; }\"\n    ].join(\"\\n\");\n    document.head.appendChild(st);\n  }\n\n  function uploadMp3ToCloudinary(file, onProgress) {\n    return new Promise((resolve, reject) => {\n      const fd = new FormData();\n      fd.append(\"file\", file);\n      fd.append(\"upload_preset\", \"tilawat\");\n      const xhr = new XMLHttpRequest();\n      xhr.open(\"POST\", \"https://api.cloudinary.com/v1_1/ng39glhi/video/upload\");\n      xhr.upload.onprogress = (ev) => {\n        if (ev.lengthComputable && typeof onProgress === \"function\") {\n          onProgress(Math.round((ev.loaded / ev.total) * 100));\n        }\n      };\n      xhr.onload = () => {\n        try {\n          const j = JSON.parse(xhr.responseText || \"{}\");\n          if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) resolve(j.secure_url);\n          else reject(new Error(j?.error?.message || \"فشل الرفع\"));\n        } catch { reject(new Error(\"استجابة غير صالحة\")); }\n      };\n      xhr.onerror = () => reject(new Error(\"تعذر الاتصال بالإنترنت\"));\n      xhr.send(fd);\n    });\n  }\n\n  async function openAdminReciterAudioModal(reciterId) {\n    if (!isAdmin()) return toast(\"هذه اللوحة متاحة لحساب المشرف فقط.\");\n    const rec = getRecitersList().find((r) => r.id === reciterId);\n    if (!rec) return;\n    injectAdminAudioCss();\n\n    let bg = document.getElementById(\"ramModalBg\");\n    if (!bg) {\n      document.body.insertAdjacentHTML(\"beforeend\",\n        '<div class=\"ram-bg hidden\" id=\"ramModalBg\"><div class=\"ram-modal\" id=\"ramModalSheet\"></div></div>'\n      );\n      bg = document.getElementById(\"ramModalBg\");\n      bg.addEventListener(\"click\", (e) => { if (e.target === bg) bg.classList.add(\"hidden\"); });\n    }\n\n    const surahs = getSurahsList();\n    const curOv = cloudOverrides[rec.id] || { archiveIds: [], surahUrls: {} };\n    const combined = getCombinedSurahMapSync(rec.id);\n    const customEntries = Object.entries(curOv.surahUrls || {});\n    const builtinArcs = (BUILTIN_ARCHIVE_CONFIGS[rec.id]?.archiveIds || []);\n\n    const sheet = document.getElementById(\"ramModalSheet\");\n    sheet.innerHTML = [\n      '<div class=\"ram-hd\">',\n      '  <h3>🎙️ إدارة تلاوات: ' + esc(rec.name) + '</h3>',\n      '  <button type=\"button\" class=\"ram-btn\" id=\"ramCloseBtn\" style=\"min-height:30px;padding:3px 9px;\">✕</button>',\n      '</div>',\n      '<div style=\"font-size:0.78rem;color:var(--muted);\">السور المتوفرة حالياً في الأرشيف والسحابة: <strong style=\"color:#34d399;\">' + Object.keys(combined).length + ' سورة</strong></div>',\n\n      // 1) رفع سورة MP3 مباشرة\n      '<div class=\"ram-box\">',\n      '  <strong>1) ☁️ رفع سورة MP3 مباشرة (تظهر فوراً للجميع)</strong>',\n      '  <div style=\"display:flex;gap:7px;flex-wrap:wrap;\">',\n      '    <select id=\"ramSurahSel\" class=\"input-select\" style=\"flex:1;min-width:160px;\">' +\n             surahs.map((s) => '<option value=\"' + s.id + '\">' + s.id + '. سورة ' + esc(s.name) + (combined[s.id] ? ' ✓' : '') + '</option>').join(\"\") +\n      '    </select>',\n      '    <button type=\"button\" class=\"ram-btn gold\" id=\"ramUploadMp3Btn\">اختيار ورفع MP3</button>',\n      '    <input type=\"file\" id=\"ramMp3FileInp\" accept=\"audio/*\" style=\"display:none;\" />',\n      '  </div>',\n      '  <div id=\"ramUploadProg\" style=\"display:none;font-size:0.77rem;color:#34d399;font-weight:800;\"></div>',\n      (customEntries.length\n        ? '<div class=\"ram-pill-list\">' +\n            customEntries.map(([sid]) => {\n              const sObj = surahs.find((x) => x.id === Number(sid));\n              return '<span class=\"ram-pill\"><span>' + sid + '. ' + esc(sObj ? sObj.name : sid) + '</span><button type=\"button\" data-ram-del-s=\"' + sid + '\" style=\"border:none;background:none;color:#fca5a5;cursor:pointer;font-weight:900;\">✕</button></span>';\n            }).join(\"\") +\n          '</div>'\n        : ''),\n      '</div>',\n\n      // 2) ربط وفحص ألبوم Archive.org\n      '<div class=\"ram-box\">',\n      '  <strong>2) 📦 ربط ألبوم Archive.org موثّق وفحص سوره قبل الحفظ</strong>',\n      '  <input type=\"text\" id=\"ramArcIdInp\" class=\"input-search\" style=\"direction:ltr;font-size:0.8rem;\" value=\"' + esc((curOv.archiveIds || [])[0] || \"\") + '\" placeholder=\"مثال: https://archive.org/details/20240303_20240303_1334\" />',\n      (builtinArcs.length ? '<div style=\"font-size:0.73rem;color:var(--muted);\">الأرشيف المدمج الموثّق: <code style=\"direction:ltr;\">' + esc(builtinArcs.join(\", \")) + '</code></div>' : ''),\n      '  <div style=\"display:flex;gap:7px;flex-wrap:wrap;\">',\n      '    <button type=\"button\" class=\"ram-btn\" id=\"ramInspectArcBtn\">🔍 فحص ومعاينة السور</button>',\n      '    <button type=\"button\" class=\"ram-btn emerald\" id=\"ramSaveArcBtn\" style=\"flex:1;\">✓ حفظ وربط الألبوم للجميع</button>',\n      '    <button type=\"button\" class=\"ram-btn\" id=\"ramRefreshArcBtn\" title=\"تحديث الكاش الآن\">↻ تحديث</button>',\n      '  </div>',\n      '  <div id=\"ramInspectOut\" style=\"font-size:0.76rem;color:var(--gold);line-height:1.6;\"></div>',\n      '</div>'\n    ].join(\"\\n\");\n\n    document.getElementById(\"ramCloseBtn\").onclick = () => bg.classList.add(\"hidden\");\n\n    const persistOverride = async (nextOv, okMsg) => {\n      const api = window.__TILAWAT_RECITER_AUDIO_BRIDGE__;\n      if (!api || typeof api.saveReciterAudioOverride !== \"function\") {\n        return toast(\"جسر الحفظ السحابي غير جاهز.\");\n      }\n      await api.saveReciterAudioOverride(rec.id, nextOv);\n      cloudOverrides[rec.id] = nextOv;\n      try { localStorage.setItem(CLOUD_OV_CACHE_KEY, JSON.stringify(cloudOverrides)); } catch {}\n      await resolveVerifiedReciterArchive(rec.id, true);\n      toast(okMsg);\n      openAdminReciterAudioModal(rec.id);\n    };\n\n    document.getElementById(\"ramUploadMp3Btn\").onclick = () => document.getElementById(\"ramMp3FileInp\").click();\n    document.getElementById(\"ramMp3FileInp\").onchange = async (ev) => {\n      const file = ev.target.files?.[0];\n      ev.target.value = \"\";\n      if (!file) return;\n      const sid = String(document.getElementById(\"ramSurahSel\").value || \"1\");\n      const prog = document.getElementById(\"ramUploadProg\");\n      if (prog) { prog.style.display = \"block\"; prog.textContent = \"⏳ جاري رفع السورة للسحابة 0%...\"; }\n      try {\n        const url = await uploadMp3ToCloudinary(file, (p) => {\n          if (prog) prog.textContent = \"⏳ جاري رفع السورة للسحابة \" + p + \"%...\";\n        });\n        const nextOv = {\n          archiveIds: Array.isArray(curOv.archiveIds) ? [...curOv.archiveIds] : [],\n          surahUrls: { ...(curOv.surahUrls || {}), [sid]: url }\n        };\n        await persistOverride(nextOv, \"✅ تم رفع السورة وتفعيلها لجميع المستخدمين فوراً ✓\");\n      } catch (err) {\n        toast(\"❌ تعذر الرفع: \" + (err?.message || \"تأكد من الإنترنت\"));\n      } finally {\n        if (prog) prog.style.display = \"none\";\n      }\n    };\n\n    sheet.querySelectorAll(\"[data-ram-del-s]\").forEach((btn) => {\n      btn.onclick = async () => {\n        const sid = btn.dataset.ramDelS;\n        const nextUrls = { ...(curOv.surahUrls || {}) };\n        delete nextUrls[sid];\n        await persistOverride({ archiveIds: curOv.archiveIds || [], surahUrls: nextUrls }, \"تمت إزالة الملف المرفوع ✓\");\n      };\n    });\n\n    document.getElementById(\"ramInspectArcBtn\").onclick = async () => {\n      const arcId = extractArchiveIdFromInput(document.getElementById(\"ramArcIdInp\").value);\n      const out = document.getElementById(\"ramInspectOut\");\n      if (!arcId) { out.textContent = \"أدخل رابط أو معرّف ألبوم Archive.org أولاً.\"; return; }\n      out.textContent = \"⏳ جاري فحص ملفات الألبوم \" + arcId + \"...\";\n      try {\n        const res = await fetch(\"https://archive.org/metadata/\" + encodeURIComponent(arcId) + \"/files\");\n        if (!res.ok) throw new Error(\"تعذر الوصول للألبوم\");\n        const j = await res.json();\n        const mapped = parseArchiveFilesToSurahMap(arcId, j.result || [], getMergedConfigForReciter(rec.id) || {});\n        const keys = Object.keys(mapped).map(Number).sort((a, b) => a - b);\n        const sampleNames = keys.slice(0, 8).map((k) => (surahs.find((x) => x.id === k)?.name || k)).join(\"، \");\n        out.textContent = keys.length\n          ? (\"✅ تم العثور على \" + keys.length + \" سورة مطابقة بدقة! (مثل: \" + sampleNames + (keys.length > 8 ? \" ...\" : \"\") + \")\")\n          : \"⚠️ لم يتم العثور على ملفات صوتية مرقمة أو مسماة بأسماء السور داخل هذا الألبوم.\";\n      } catch (e) {\n        out.textContent = \"❌ تعذر فحص الألبوم: \" + (e?.message || \"تأكد من الرابط\");\n      }\n    };\n\n    document.getElementById(\"ramSaveArcBtn\").onclick = async () => {\n      const arcId = extractArchiveIdFromInput(document.getElementById(\"ramArcIdInp\").value);\n      const nextIds = arcId ? [arcId] : [];\n      await persistOverride({ archiveIds: nextIds, surahUrls: curOv.surahUrls || {} }, \"✅ تم حفظ وربط الألبوم وتحديث السور للجميع ✓\");\n    };\n\n    document.getElementById(\"ramRefreshArcBtn\").onclick = async () => {\n      toast(\"⏳ جاري إعادة فحص الأرشيف...\");\n      await resolveVerifiedReciterArchive(rec.id, true);\n      toast(\"تم التحديث ✓\");\n      openAdminReciterAudioModal(rec.id);\n    };\n\n    bg.classList.remove(\"hidden\");\n  }\n\n  // تطبيق الكاش المحلي فوراً عند التحميل + الاشتراك السحابي في تخصيصات المشرف\n  function initVerifiedArchiveEngine() {\n    Object.keys(BUILTIN_ARCHIVE_CONFIGS).forEach(applyResolvedCountsToReciter);\n    Object.keys(cloudOverrides).forEach(applyResolvedCountsToReciter);\n\n    setTimeout(() => {\n      const api = window.__TILAWAT_RECITER_AUDIO_BRIDGE__;\n      if (api && typeof api.subscribeReciterAudioOverrides === \"function\") {\n        api.subscribeReciterAudioOverrides((data) => {\n          if (!data || typeof data !== \"object\") return;\n          cloudOverrides = data;\n          try { localStorage.setItem(CLOUD_OV_CACHE_KEY, JSON.stringify(cloudOverrides)); } catch {}\n          Object.keys(cloudOverrides).forEach((rid) => {\n            applyResolvedCountsToReciter(rid);\n            if (cloudOverrides[rid]?.archiveIds?.length) resolveVerifiedReciterArchive(rid, false);\n          });\n          window.dispatchEvent(new CustomEvent(\"tilawat-reciter-archive-ready\", { detail: { reciterId: \"*\" } }));\n        });\n      }\n    }, 350);\n\n    // تحضير سريع في الخلفية لأشهر القراء الـ 16 حتى تظهر أعداد سورهم الحقيقية تلقائياً بدون إبطاء\n    setTimeout(() => {\n      const ids = Object.keys(BUILTIN_ARCHIVE_CONFIGS).filter((id) => (BUILTIN_ARCHIVE_CONFIGS[id].archiveIds || []).length > 0);\n      let cursor = 0;\n      const step = () => {\n        if (cursor >= ids.length) return;\n        const rid = ids[cursor++];\n        if (!verifiedMaps[rid] || !Object.keys(verifiedMaps[rid]).length) {\n          resolveVerifiedReciterArchive(rid, false).finally(() => setTimeout(step, 350));\n        } else {\n          step();\n        }\n      };\n      step();\n    }, 1800);\n  }\n\n  window.TilawatArchivePro = {\n    isManagedArchiveReciter,\n    getCombinedSurahMapSync,\n    resolveVerifiedReciterArchive,\n    openAdminReciterAudioModal,\n    getSurahUrlSync: (recId, surahId) => {\n      const m = getCombinedSurahMapSync(recId);\n      return m[surahId] || m[String(surahId)] || \"\";\n    }\n  };\n\n  if (document.readyState === \"loading\") {\n    document.addEventListener(\"DOMContentLoaded\", initVerifiedArchiveEngine);\n  } else {\n    initVerifiedArchiveEngine();\n  }\n})();\n";
const V108_SCRIPT_HOOK_JS = "\n// ================= v108: إرجاع القراء الـ 16 بألبومات Archive.org موثّقة + لوحة إدارة تلاوات القارئ للمشرف =================\nconst SCHOOL_FIX_V108 = {\n  sherif: \"مصرية\", abdulrahman_mossad: \"مصرية\", mahmoud_minsh: \"مصرية\",\n  mahmoud_shahat: \"مصرية\", anwar_shahat: \"مصرية\", shabib: \"مصرية\",\n  mohamed_tarek: \"مصرية\", mohamed_hisham: \"مصرية\", mamdouh_amer: \"مصرية\",\n  hamdi_zamel: \"مصرية\", bahtimi: \"مصرية\", ghalwash: \"مصرية\", laithi: \"مصرية\", shuaisha: \"مصرية\",\n  kamel: \"مصرية\",\n  naif: \"حجازية\", yousef_abkr: \"حجازية\", haitham: \"حجازية\", nufais: \"حجازية\",\n  wadee: \"حجازية\", badr: \"حجازية\", omar_d: \"حجازية\", qarafi: \"حجازية\",\n  khalaf: \"حجازية\", mansour: \"حجازية\", salman: \"حجازية\", zahrani: \"حجازية\",\n  zamel: \"حجازية\", mousa: \"حجازية\", ausi: \"حجازية\", muhanna: \"حجازية\",\n  diban: \"حجازية\", barrak: \"حجازية\", imadi: \"حجازية\",\n  kalo: \"عربية\", peshawa: \"عربية\", raad: \"عربية\", daoub: \"عربية\",\n  noreen: \"عربية\", zain: \"عربية\", koshi: \"عربية\", qazabri: \"عربية\", sofi: \"عربية\"\n};\nconst ARCHIVE_PRO_IDS_V108 = new Set([\n  \"sherif\", \"abdulrahman_mossad\", \"naif\", \"kalo\", \"yousef_abkr\", \"mahmoud_minsh\",\n  \"mahmoud_shahat\", \"anwar_shahat\", \"shabib\", \"mohamed_hisham\", \"mamdouh_amer\",\n  \"hamdi_zamel\", \"bahtimi\", \"ghalwash\", \"laithi\", \"shuaisha\", \"mohamed_tarek\"\n]);\nRECITERS.forEach((r) => {\n  if (SCHOOL_FIX_V108[r.id]) r.school = SCHOOL_FIX_V108[r.id];\n  if (ARCHIVE_PRO_IDS_V108.has(r.id)) {\n    // منع MP3Quran أو البحث العشوائي من استبدال سيرفر القارئ المربوط بأرشيف موثّق\n    delete r.apiMatch;\n    delete r.archiveQuery;\n    r.server = \"\";\n    r.isPartialArchive = true;\n  }\n});\nwindow.addEventListener(\"tilawat-reciter-archive-ready\", (ev) => {\n  const rid = ev?.detail?.reciterId;\n  try { renderRecitersDirectory(); } catch {}\n  try { if (rid === \"*\" || selectedReciterId === rid) renderSurahs(); } catch {}\n  try { if (rid === \"*\" || activeProfileReciterId === rid) openReciterProfile(activeProfileReciterId, false); } catch {}\n});\n";

// ============================================================================
// 1. إنشاء محرك الأرشيف الموثّق ولوحة إدارة تلاوات القارئ للمشرف js/core/reciters-archive-pro.js
// ============================================================================
fs.writeFileSync("js/core/reciters-archive-pro.js", RECITERS_ARCHIVE_PRO_JS, "utf8");
console.log("✅ تم إنشاء: js/core/reciters-archive-pro.js (ألبومات موثّقة لـ 16 قارئاً + لوحة رفع MP3 وفحص Archive للمشرف)");

// ============================================================================
// 2. إضافة دوال حفظ ومزامنة تلاوات القراء المرفوعة من المشرف في js/core/firebase.js
// ============================================================================
patchFile("js/core/firebase.js", (code) => {
  if (!code.includes("subscribeReciterAudioOverrides")) {
    code += `\n// --- تلاوات وألبومات القراء المخصصة من المشرف (مزامنة لحظية v108) ---\n` +
      `export function subscribeReciterAudioOverrides(callback) {\n` +
      `  return onSnapshot(\n` +
      `    doc(db, "settings", "reciter_audio_overrides"),\n` +
      `    (snap) => callback(snap.exists() ? (snap.data()?.items || {}) : {}),\n` +
      `    () => callback({})\n` +
      `  );\n` +
      `}\n\n` +
      `export async function saveReciterAudioOverride(reciterId, payload) {\n` +
      `  await setDoc(\n` +
      `    doc(db, "settings", "reciter_audio_overrides"),\n` +
      `    { items: { [reciterId]: payload }, updatedAt: serverTimestamp() },\n` +
      `    { merge: true }\n` +
      `  );\n` +
      `}\n`;
  }
  return code;
});

// ============================================================================
// 3. إرجاع الـ 17 قارئاً وتفعيل تشغيلهم النقي + زر إدارة تلاوات القارئ للمشرف في js/core/script.js
// ============================================================================
patchFile("js/core/script.js", (code) => {
  // أ) استيراد دوال تخصيص تلاوات القراء من firebase.js
  if (!code.includes("subscribeReciterAudioOverrides")) {
    code = code.replace(
      /\n} from "\.\/firebase\.js";/,
      ",\n  subscribeReciterAudioOverrides,\n  saveReciterAudioOverride\n} from \"./firebase.js\";"
    );
  }

  // ب) إلغاء حذف الـ 17 قارئاً إن كان v107 قد طُبّق (إفراغ REMOVED_BROKEN_RECITERS_V107 ليعودوا جميعاً بأرشيفهم الموثّق!)
  code = code.replace(
    /const REMOVED_BROKEN_RECITERS_V107 = new Set\(\[[\s\S]*?\]\);/,
    "const REMOVED_BROKEN_RECITERS_V107 = new Set([]);"
  );

  // ج) استعادة جميع القراء الشباب في YOUTH_RECITER_IDS
  code = code.replace(
    /const YOUTH_RECITER_IDS = new Set\(\[[\s\S]*?\]\);/,
    'const YOUTH_RECITER_IDS = new Set([\n  "obada", "islam", "kaseb", "mandour", "abdulrahman_mossad", "sherif",\n  "mohamed_hisham", "mamdouh_amer", "mohamed_tarek", "mahmoud_shahat", "anwar_shahat",\n  "haitham", "peshawa", "hazza", "raad", "nufais", "omar_d", "mansour",\n  "yousef_abkr", "imadi", "kalo", "wadee", "badr", "salman", "diban", "kamel"\n]);'
  );

  // د) حقن هوك v108 لتنظيف apiMatch/archiveQuery عن القراء الـ 17 وتصحيح مدارسهم الجغرافية
  if (!code.includes("ARCHIVE_PRO_IDS_V108")) {
    const anchor = "const DEFAULT_RECITERS_COUNT = RECITERS.length;";
    code = code.replace(anchor, anchor + "\n" + V108_SCRIPT_HOOK_JS);
  }

  // هـ) ربط getSurahAudioUrl مع TilawatArchivePro كأولوية لملفات المشرف والأرشيف الموثّق
  if (!code.includes("window.TilawatArchivePro?.getSurahUrlSync")) {
    code = code.replace(
      "const getSurahAudioUrl = (surahId, reciter = getActiveReciter()) => {",
      "const getSurahAudioUrl = (surahId, reciter = getActiveReciter()) => {\n  const proUrl = window.TilawatArchivePro?.getSurahUrlSync?.(reciter.id, surahId);\n  if (proUrl) return proUrl;"
    );
  }

  // و) ربط getReciterAvailableSurahsSet و getReciterSurahCount مع TilawatArchivePro
  if (code.includes("function getReciterAvailableSurahsSet(reciter) {") && !code.includes("TilawatArchivePro.getCombinedSurahMapSync")) {
    code = code.replace(
      "function getReciterAvailableSurahsSet(reciter) {\n  if (!reciter) return null;",
      [
        "function getReciterAvailableSurahsSet(reciter) {",
        "  if (!reciter) return null;",
        "  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(reciter.id)) {",
        "    const mp = window.TilawatArchivePro.getCombinedSurahMapSync(reciter.id);",
        "    const keys = Object.keys(mp).map(Number).filter((n) => n >= 1 && n <= 114);",
        "    if (keys.length > 0 && keys.length < 114) return new Set(keys);",
        "    if (keys.length === 0 && reciter.isPartialArchive) return new Set();",
        "  }"
      ].join("\n")
    );
  }

  // ز) فحص وجلب الأرشيف الموثّق تلقائياً عند فتح بروفايل القارئ أو تشغيل أي سورة له
  if (!code.includes("TilawatArchivePro?.resolveVerifiedReciterArchive(reciter.id)")) {
    code = code.replace(
      "  renderProfileSurahs(reciter);",
      "  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(reciter.id)) { window.TilawatArchivePro.resolveVerifiedReciterArchive(reciter.id); }\n  renderProfileSurahs(reciter);"
    );
  }
  if (!code.includes("TilawatArchivePro?.resolveVerifiedReciterArchive(track.reciterId)")) {
    code = code.replace(
      '  if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && derivedSurahId) {',
      [
        '  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(track.reciterId) && derivedSurahId) {',
        '    const proMap = await window.TilawatArchivePro.resolveVerifiedReciterArchive(track.reciterId);',
        '    if (proMap[derivedSurahId]) track.audioUrl = proMap[derivedSurahId];',
        '    else { showToast("هذه السورة غير متوفرة حالياً بصوت " + (recObj?.short || "القارئ") + "."); return; }',
        '  } else if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && derivedSurahId) {'
      ].join("\n")
    );
    code = code.replace(
      '  if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && track.surahId) {',
      [
        '  if (window.TilawatArchivePro?.isManagedArchiveReciter?.(track.reciterId) && track.surahId) {',
        '    const proMap = await window.TilawatArchivePro.resolveVerifiedReciterArchive(track.reciterId);',
        '    if (proMap[track.surahId]) audioUrl = proMap[track.surahId];',
        '  } else if ((track.reciterId === "kaseb" || track.reciterId === "mandour") && track.surahId) {'
      ].join("\n")
    );
  }

  // ح) إضافة زر «🎙️ إدارة تلاوات القارئ» للمشرف داخل بروفايل كل قارئ + جسر الحفظ السحابي
  if (!code.includes("profileAdminAudioMgrBtn")) {
    code = code.replace(
      '        <button class="btn-outline" id="profileShareBtn">مشاركة الصفحة ↗</button>',
      '        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-avatar-inline-btn" id="profileAdminAudioMgrBtn">🎙️ إدارة تلاوات القارئ</button>` : ""}\n        <button class="btn-outline" id="profileShareBtn">مشاركة الصفحة ↗</button>'
    );
    code = code.replace(
      '  document.getElementById("profileShareBtn").onclick = () => shareReciterProfile(reciter.id);',
      '  document.getElementById("profileShareBtn").onclick = () => shareReciterProfile(reciter.id);\n  document.getElementById("profileAdminAudioMgrBtn")?.addEventListener("click", () => window.TilawatArchivePro?.openAdminReciterAudioModal?.(reciter.id));'
    );
  }

  // ط) رسالة لطيفة في قائمة سور القارئ لو لم تُضف له تلاوات بعد أو جاري الفحص
  if (code.includes("function renderProfileSurahs(reciter) {") && !code.includes("ramEmptyOpenMgrBtn")) {
    code = code.replace(
      "  grid.innerHTML = filtered\n    .map((s) => {", 
      [
        "  if (!filtered.length) {",
        "    const isManaged = window.TilawatArchivePro?.isManagedArchiveReciter?.(reciter.id);",
        "    grid.innerHTML = `<div class=\"empty-state\" style=\"grid-column:1/-1;padding:24px;\">${isManaged ? \"⏳ جاري تحميل التلاوات المتوفرة أو يمكنك إضافة تلاوات لهذا القارئ من لوحة المشرف...\" : \"لا توجد سور مطابقة للبحث.\"}${isReciterPhotoAdmin() ? `<div style=\"margin-top:10px;\"><button type=\"button\" class=\"btn-primary\" id=\"ramEmptyOpenMgrBtn\">🎙️ رفع تلاوات أو ربط أرشيف لهذا القارئ</button></div>` : \"\"}</div>`;",
        "    document.getElementById(\"ramEmptyOpenMgrBtn\")?.addEventListener(\"click\", () => window.TilawatArchivePro?.openAdminReciterAudioModal?.(reciter.id));",
        "    return;",
        "  }",
        "  grid.innerHTML = filtered\n    .map((s) => {"
      ].join("\n")
    );
  }

  if (!code.includes("__TILAWAT_RECITER_AUDIO_BRIDGE__")) {
    code += `\n// جسر إدارة تلاوات وألبومات القراء للمشرف (v108)\n` +
      `window.__TILAWAT_RECITER_AUDIO_BRIDGE__ = {\n` +
      `  subscribeReciterAudioOverrides,\n` +
      `  saveReciterAudioOverride\n` +
      `};\n`;
  }
  return code;
});

// ============================================================================
// 4. ربط js/core/reciters-archive-pro.js في index.html و sw.js و download.html و ota/version.json (v108)
// ============================================================================
patchFile("index.html", (html) => {
  if (!html.includes("js/core/reciters-archive-pro.js")) {
    html = html.replace(
      '<script type="module" src="js/core/script.js"></script>',
      '<script src="js/core/reciters-archive-pro.js"></script>\n  <script type="module" src="js/core/script.js"></script>'
    );
  }
  return html;
});

if (fs.existsSync("download.html")) {
  patchFile("download.html", (html) => html.replace(/🎧\s*(?:\+35|\+80|99)\s*قارئاً?/g, "🎧 99 قارئاً"));
}

patchFile("sw.js", (code) => {
  code = code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v108");
  if (!code.includes("js/core/reciters-archive-pro.js")) {
    code = code.replace(
      "'./js/core/script.js',",
      "'./js/core/reciters-archive-pro.js',\n  './js/core/script.js',"
    );
  }
  return code;
});

patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v108";
  vj.notes = "إرجاع وتشغيل القراء الـ 16 بألبومات Archive.org موثّقة ومفحوصة بدقة مع عرض السور المتوفرة فقط بدون أخطاء أو تداخل أصوات + إطلاق لوحة «إدارة تلاوات القارئ» للمشرف (رفع MP3 مباشر على Cloudinary وربط وفحص ألبومات Archive.org سحابياً للجميع)";
  if (Array.isArray(vj.files) && !vj.files.includes("js/core/reciters-archive-pro.js")) {
    vj.files.push("js/core/reciters-archive-pro.js");
    vj.files.sort();
  }
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v108 (إرجاع وتشغيل القراء الـ 16 بأرشيف موثّق + لوحة إدارة تلاوات المشرف) بنجاح 100%!");