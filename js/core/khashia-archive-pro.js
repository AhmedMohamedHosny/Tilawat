// js/core/khashia-archive-pro.js — v153: موسوعة التلاوات الخاشعة الحية من Archive.org (24 قارئاً • آلاف التلاوات الخاشعة النقية بدون أناشيد • كاش ذكي فائق السرعة)
(function () {
  "use strict";
  if (window.__TILAWAT_KHASHIA_ARCHIVE_V153__) return;
  window.__TILAWAT_KHASHIA_ARCHIVE_V153__ = true;

  const CACHE_KEY = "tilawat_khashia_archive_cache_v1";
  const CACHE_TTL_MS = 14 * 24 * 3600 * 1000; // 14 يوماً

  // ألبومات Archive.org الموثّقة للتلاوات الخاشعة لكل قارئ (MP3 مباشر)
  const KHASHIA_ARCHIVE_MAP = {
    minsh: {
      label: "روائع التلاوات الخاشعة والحفلات • المنشاوي",
      archiveIds: ["mo7ammad-seddeeq-alminshawy----reeding-quran-____telawat--khashe3ah---7aflat-m"],
      maxItems: 180,
      exclude: []
    },
    ahmed_abdelrazek_nasr: {
      label: "تلاوات خاشعة من مسجد النور والقيام • أحمد عبد الرازق نصر",
      archiveIds: ["20240312_20240312_1800"],
      maxItems: 140,
      exclude: []
    },
    yasser: {
      label: "تلاوات خاشعة ومؤثرة • ياسر الدوسري",
      archiveIds: ["Way2sona_20161117"],
      maxItems: 140,
      exclude: []
    },
    basit: {
      label: "روائع التلاوات الخاشعة HD • عبد الباسط عبد الصمد",
      archiveIds: ["way2sona_20160129_2216"],
      maxItems: 150,
      exclude: []
    },
    husr: {
      label: "تلاوات خاشعة ومجودة نادرة • الحصري",
      archiveIds: ["alhosary--reeding-quran-____telawat--khashe3ah---7aflat-mogawwadah"],
      maxItems: 150,
      exclude: []
    },
    mustafa: {
      label: "المصحف الخاشع وتلاوات قناة المجد • مصطفى إسماعيل",
      archiveIds: ["z202203zzzzzzzzzzz02"],
      maxItems: 100,
      exclude: []
    },
    bna: {
      label: "روائع التلاوات الخاشعة المجودة • محمود علي البنا",
      archiveIds: ["rabieaaa2018_yahoo_0171243672457"],
      maxItems: 100,
      exclude: []
    },
    qtm: {
      label: "تلاوات خاشعة من التراويح والتهجد • ناصر القطامي",
      archiveIds: [
        "05627965780578057800758708",
        "naser--alqatami-------2014-----1435-----mp3-----128---kb----mushaf---quran----"
      ],
      maxItems: 140,
      exclude: []
    },
    jleel: {
      label: "تلاوات خاشعة تهز القلوب • خالد الجليل",
      archiveIds: ["way2sona_20161117_1444", "way2sona_20160123_1453"],
      maxItems: 140,
      exclude: []
    },
    islam: {
      label: "تلاوات هادئة وخاشعة • إسلام صبحي",
      archiveIds: ["islam-sobhi-___2023__mp3"],
      maxItems: 150,
      exclude: ["انشودة", "انشوده", "نشيد", "ابتهال", "تكبيرات", "مناجاة", "يااله العالمين", "وفاض القلب", "الى عرفات"]
    },
    afs: {
      label: "تلاوات خاشعة ومميزة • مشاري العفاسي",
      archiveIds: ["way_1446"],
      maxItems: 120,
      exclude: ["انشودة", "انشوده", "نشيد", "أذكار", "اذكار"]
    },
    luhaidan: {
      label: "تلاوات خاشعة من صلاة التراويح • محمد اللحيدان",
      archiveIds: ["mohammad----allohaidan---2014-----1435-----mp3-----128---kb----mushaf---quran-"],
      maxItems: 120,
      exclude: []
    },
    abdulrahman_mossad: {
      label: "تلاوات هادئة مريحة للقلب • عبد الرحمن مسعد",
      archiveIds: ["20240303_20240303_1334", "010_20221110"],
      maxItems: 120,
      exclude: []
    },
    sherif: {
      label: "تلاوات خاشعة شجية • شريف مصطفى",
      archiveIds: ["020_20220127_2bbbbbbbbbbbbbbb02201", "20240226_20240226_2202"],
      maxItems: 120,
      exclude: ["احمد خضر", "محمد هشام", "اسلام صبحي", "islam sobhy", "ahmed khedr"]
    },
    mahmoud_shahat: {
      label: "تلاوات خاشعة محفلية • محمود الشحات أنور",
      archiveIds: ["20240302_20240302_1149"],
      maxItems: 100,
      exclude: ["انور الشحات", "المرحوم الشحات", "الشيخ الشحات محمد"]
    },
    anwar_shahat: {
      label: "تلاوات خاشعة ومؤثرة • أنور الشحات أنور",
      archiveIds: ["20240303_20240303_1332"],
      maxItems: 100,
      exclude: []
    },
    hamdi_zamel: {
      label: "تلاوات مصرية نادرة خاشعة • حمدي الزامل",
      archiveIds: ["x0220xxxxxxxxxxxxxx302xx"],
      maxItems: 100,
      exclude: ["ماجد"]
    },
    bahtimi: {
      label: "تلاوات خاشعة عريقة • كامل يوسف البهتيمي",
      archiveIds: ["20240303_20240303_2247", "way2sona_20160405_2216"],
      maxItems: 100,
      exclude: []
    },
    shuaisha: {
      label: "تسجيلات خارجية خاشعة • أبو العينين شعيشع",
      archiveIds: ["Tasjilat-Mojawada_Kharijia_Abou_Il_Ainin_Chichaa", "20240311_20240311_2128"],
      maxItems: 100,
      exclude: ["الشعشاعي", "شعشاعي"]
    },
    ghalwash: {
      label: "تلاوات خاشعة مجودة • راغب مصطفى غلوش",
      archiveIds: ["z9_20240509_0456xx"],
      maxItems: 100,
      exclude: []
    },
    laithi: {
      label: "تلاوات مجودة خاشعة • محمد الليثي",
      archiveIds: ["mohammad---alleithy---19--telawa--mogawwad----mp3---from-el-moslem.com"],
      maxItems: 80,
      exclude: []
    },
    mamdouh_amer: {
      label: "تلاوات مصرية شجية خاشعة • ممدوح عامر",
      archiveIds: ["z9-2020xxxxxxxxxx"],
      maxItems: 100,
      exclude: []
    },
    naif: {
      label: "تلاوات هادئة خاشعة • نايف الفيصل",
      archiveIds: ["20240316_20240316_0247"],
      maxItems: 100,
      exclude: []
    },
    mohamed_hisham: {
      label: "تلاوات شبابية ندية • محمد هشام",
      archiveIds: ["20240120_20240120_2207"],
      maxItems: 100,
      exclude: ["الياس", "حجري"]
    }
  };

  // ترتيب الظهور السريع في شريط التلاوات الخاشعة
  const FEATURED_ORDER = [
    "minsh", "ahmed_abdelrazek_nasr", "basit", "husr", "mustafa", "bna",
    "yasser", "qtm", "jleel", "islam", "afs", "luhaidan",
    "abdulrahman_mossad", "sherif", "mahmoud_shahat", "anwar_shahat",
    "hamdi_zamel", "bahtimi", "shuaisha", "ghalwash", "laithi", "mamdouh_amer", "naif", "mohamed_hisham"
  ];

  const GLOBAL_SKIP_RX = /(?:^__macosx|_64kb\.mp3$|\.ogg$|\.flac$|\.zip$|\.xml$|\.sqlite$|\.jpg$|\.png$|انشودة|انشوده|أنشودة|نشيد|ابتهال|ابتهالات|تكبيرات|مناجاة|أذان|اذان|رقيه|رقية|محاضرة|خطبة|موسيقى|مقدمة قناة)/i;

  let cacheStore = {};
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
    if (raw && typeof raw === "object") cacheStore = raw;
  } catch {}

  const inflight = new Map();

  function persistCache() {
    try {
      // الاحتفاظ بأحدث 14 قارئاً في localStorage لتفادي امتلاء الذاكرة
      const keys = Object.keys(cacheStore);
      if (keys.length > 14) {
        keys.sort((a, b) => (cacheStore[b]?.ts || 0) - (cacheStore[a]?.ts || 0));
        const trimmed = {};
        keys.slice(0, 14).forEach((k) => { trimmed[k] = cacheStore[k]; });
        cacheStore = trimmed;
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheStore));
    } catch {}
  }

  function normAr(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");
  }

  function cleanTrackTitle(rawName, fallbackReciterName) {
    let s = String(rawName || "");
    // إزالة المسار والامتداد
    s = s.split("/").pop() || s;
    s = s.replace(/\.(mp3|m4a)$/i, "");
    // تنظيف أرقام التسلسل والرموز الغريبة
    s = s
      .replace(/^(?:\d{1,4}[\s._-]+){1,3}/, "")
      .replace(/[_]+/g, " ")
      .replace(/\s*-\s*صوتي\s*mp3/gi, "")
      .replace(/\s*mp3\s*$/i, "")
      .replace(/\bwooooow\b/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (!s || s.length < 2) return "تلاوة خاشعة — " + (fallbackReciterName || "تلاوات");
    return s.slice(0, 110);
  }

  function fmtDur(lenRaw) {
    if (!lenRaw) return "";
    const str = String(lenRaw).trim();
    if (str.includes(":")) return str;
    const sec = Math.floor(Number(str) || 0);
    if (sec <= 0) return "";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h > 0
      ? (h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0"))
      : (m + ":" + String(s).padStart(2, "0"));
  }

  function buildItemsFromFiles(reciter, cfg, arcId, files) {
    const excNorm = (cfg.exclude || []).map(normAr).filter(Boolean);
    const out = [];
    const seenTitle = new Set();

    for (let i = 0; i < (files || []).length; i++) {
      const f = files[i];
      if (!f || !f.name) continue;
      if (!/\.(mp3|m4a)$/i.test(f.name)) continue;
      if (GLOBAL_SKIP_RX.test(f.name)) continue;
      // تجاهل الملفات المشتقة (VBR derivative) إذا كان الأصل موجوداً أو قصيرة جداً (< 25 ثانية)
      if (f.source === "derivative" && !/\.mp3$/i.test(f.name)) continue;
      const lenSec = Number(f.length || 0);
      if (lenSec > 0 && lenSec < 25) continue;

      const fnNorm = normAr(f.name);
      if (excNorm.some((ex) => fnNorm.includes(ex))) continue;

      const title = cleanTrackTitle(f.title || f.name, reciter?.short || reciter?.name);
      const tKey = normAr(title).slice(0, 48);
      if (seenTitle.has(tKey)) continue;
      seenTitle.add(tKey);

      const durStr = fmtDur(f.length);
      const encodedPath = f.name.split("/").map(encodeURIComponent).join("/");
      const audioUrl = "https://archive.org/download/" + encodeURIComponent(arcId) + "/" + encodedPath;
      out.push({
        id: "arc_" + reciter.id + "_" + arcId.slice(0, 8) + "_" + out.length,
        reciterId: reciter.id,
        reciter: reciter.name,
        title,
        subtitle: (durStr ? ("⏱️ " + durStr + " • ") : "") + (cfg.label || ("أرشيف " + reciter.short)),
        audioUrl,
        coverUrl: reciter.avatar || "./assets/icon-192.png",
        fromArchive: true
      });
      if (out.length >= (cfg.maxItems || 120)) break;
    }
    return out;
  }

  function hasArchive(reciterId) {
    return Boolean(reciterId && KHASHIA_ARCHIVE_MAP[reciterId]);
  }

  function getSync(reciter) {
    if (!reciter || !reciter.id) return [];
    const entry = cacheStore[reciter.id];
    if (!entry || !Array.isArray(entry.items)) return [];
    const fallbackCover = reciter.avatar || "./assets/icon-192.png";
    return entry.items.map((it) => ({
      ...it,
      coverUrl: it.coverUrl && it.coverUrl !== "./assets/icon-192.png" ? it.coverUrl : fallbackCover
    }));
  }

  function isLoading(reciterId) {
    return inflight.has(reciterId);
  }

  async function ensureLoaded(reciter, forceRefresh = false) {
    if (!reciter || !reciter.id) return [];
    const cfg = KHASHIA_ARCHIVE_MAP[reciter.id];
    if (!cfg) return [];

    const cached = cacheStore[reciter.id];
    if (!forceRefresh && cached && Array.isArray(cached.items) && cached.items.length > 0 && (Date.now() - (cached.ts || 0)) < CACHE_TTL_MS) {
      return getSync(reciter);
    }
    if (inflight.has(reciter.id)) return inflight.get(reciter.id);

    const task = (async () => {
      const merged = [];
      const seenUrls = new Set();
      for (let i = 0; i < cfg.archiveIds.length; i++) {
        const arcId = cfg.archiveIds[i];
        try {
          const ctrl = new AbortController();
          const tm = setTimeout(() => ctrl.abort(), 14000);
          const res = await fetch("https://archive.org/metadata/" + encodeURIComponent(arcId) + "/files", { signal: ctrl.signal });
          clearTimeout(tm);
          if (!res.ok) continue;
          const j = await res.json();
          const built = buildItemsFromFiles(reciter, cfg, arcId, j.result || []);
          for (let k = 0; k < built.length; k++) {
            if (!seenUrls.has(built[k].audioUrl) && merged.length < (cfg.maxItems || 140)) {
              seenUrls.add(built[k].audioUrl);
              merged.push(built[k]);
            }
          }
        } catch {}
      }
      if (merged.length > 0) {
        cacheStore[reciter.id] = { ts: Date.now(), items: merged };
        persistCache();
      }
      inflight.delete(reciter.id);
      window.dispatchEvent(new CustomEvent("tilawat-khashia-archive-ready", { detail: { reciterId: reciter.id, count: merged.length } }));
      return getSync(reciter);
    })();

    inflight.set(reciter.id, task);
    return task;
  }

  window.TilawatKhashiaArchive = {
    hasArchive,
    getSync,
    isLoading,
    ensureLoaded,
    getSupportedReciterIds: () => FEATURED_ORDER.slice(),
    getLabel: (id) => KHASHIA_ARCHIVE_MAP[id]?.label || ""
  };
})();
