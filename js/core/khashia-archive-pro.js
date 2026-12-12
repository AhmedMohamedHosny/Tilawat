// js/core/khashia-archive-pro.js — v154: موسوعة التلاوات الخاشعة الذكية (≤ 15 دقيقة فقط • تحميل مسبق تلقائي في الخلفية لجميع القراء الـ 24 • تنظيف العناوين الإنجليزية • تغذية مختارات الخشوع اليومية)
(function () {
  "use strict";
  if (window.__TILAWAT_KHASHIA_ARCHIVE_V154__) return;
  window.__TILAWAT_KHASHIA_ARCHIVE_V154__ = true;
  window.__TILAWAT_KHASHIA_ARCHIVE_V153__ = true;

  const CACHE_KEY = "tilawat_khashia_archive_cache_v2";
  try { localStorage.removeItem("tilawat_khashia_archive_cache_v1"); } catch {}

  const CACHE_TTL_MS = 14 * 24 * 3600 * 1000; // 14 يوماً
  const MIN_DURATION_SEC = 25;
  const MAX_DURATION_SEC = 900; // الحد الأقصى الصارم: 15 دقيقة (900 ثانية)
  const MAX_UNKNOWN_SIZE_BYTES = 22 * 1024 * 1024; // لو المدة غير مسجلة في الميتاداتا نستبعد الملفات الضخمة (>22MB)

  const KHASHIA_ARCHIVE_MAP = {
    minsh: {
      label: "روائع التلاوات الخاشعة • المنشاوي",
      archiveIds: ["mo7ammad-seddeeq-alminshawy----reeding-quran-____telawat--khashe3ah---7aflat-m"],
      maxItems: 80,
      exclude: []
    },
    ahmed_abdelrazek_nasr: {
      label: "تلاوات خاشعة من مسجد النور • أحمد عبد الرازق نصر",
      archiveIds: ["20240312_20240312_1800"],
      maxItems: 80,
      exclude: []
    },
    yasser: {
      label: "تلاوات خاشعة ومؤثرة • ياسر الدوسري",
      archiveIds: ["Way2sona_20161117"],
      maxItems: 80,
      exclude: []
    },
    basit: {
      label: "روائع التلاوات الخاشعة HD • عبد الباسط عبد الصمد",
      archiveIds: ["way2sona_20160129_2216"],
      maxItems: 80,
      exclude: []
    },
    husr: {
      label: "تلاوات خاشعة نادرة • الحصري",
      archiveIds: ["alhosary--reeding-quran-____telawat--khashe3ah---7aflat-mogawwadah"],
      maxItems: 80,
      exclude: []
    },
    mustafa: {
      label: "المصحف الخاشع • مصطفى إسماعيل",
      archiveIds: ["z202203zzzzzzzzzzz02"],
      maxItems: 70,
      exclude: []
    },
    bna: {
      label: "روائع التلاوات الخاشعة • محمود علي البنا",
      archiveIds: ["rabieaaa2018_yahoo_0171243672457"],
      maxItems: 70,
      exclude: []
    },
    qtm: {
      label: "تلاوات خاشعة من التراويح • ناصر القطامي",
      archiveIds: [
        "05627965780578057800758708",
        "naser--alqatami-------2014-----1435-----mp3-----128---kb----mushaf---quran----"
      ],
      maxItems: 80,
      exclude: []
    },
    jleel: {
      label: "تلاوات خاشعة تهز القلوب • خالد الجليل",
      archiveIds: ["way2sona_20161117_1444", "way2sona_20160123_1453"],
      maxItems: 80,
      exclude: []
    },
    islam: {
      label: "تلاوات هادئة وخاشعة • إسلام صبحي",
      archiveIds: ["islam-sobhi-___2023__mp3"],
      maxItems: 85,
      exclude: ["انشودة", "انشوده", "نشيد", "ابتهال", "تكبيرات", "مناجاة", "يااله العالمين", "وفاض القلب", "الى عرفات"]
    },
    afs: {
      label: "تلاوات خاشعة ومميزة • مشاري العفاسي",
      archiveIds: ["way_1446"],
      maxItems: 75,
      exclude: ["انشودة", "انشوده", "نشيد", "أذكار", "اذكار"]
    },
    luhaidan: {
      label: "تلاوات خاشعة من صلاة التراويح • محمد اللحيدان",
      archiveIds: ["mohammad----allohaidan---2014-----1435-----mp3-----128---kb----mushaf---quran-"],
      maxItems: 75,
      exclude: []
    },
    abdulrahman_mossad: {
      label: "تلاوات هادئة مريحة للقلب • عبد الرحمن مسعد",
      archiveIds: ["20240303_20240303_1334", "010_20221110"],
      maxItems: 75,
      exclude: []
    },
    sherif: {
      label: "تلاوات خاشعة شجية • شريف مصطفى",
      archiveIds: ["020_20220127_2bbbbbbbbbbbbbbb02201", "20240226_20240226_2202"],
      maxItems: 75,
      exclude: ["احمد خضر", "محمد هشام", "اسلام صبحي", "islam sobhy", "ahmed khedr"]
    },
    mahmoud_shahat: {
      label: "تلاوات خاشعة محفلية • محمود الشحات أنور",
      archiveIds: ["20240302_20240302_1149"],
      maxItems: 65,
      exclude: ["انور الشحات", "المرحوم الشحات", "الشيخ الشحات محمد"]
    },
    anwar_shahat: {
      label: "تلاوات خاشعة ومؤثرة • أنور الشحات أنور",
      archiveIds: ["20240303_20240303_1332"],
      maxItems: 65,
      exclude: []
    },
    hamdi_zamel: {
      label: "تلاوات مصرية نادرة خاشعة • حمدي الزامل",
      archiveIds: ["x0220xxxxxxxxxxxxxx302xx"],
      maxItems: 65,
      exclude: ["ماجد"]
    },
    bahtimi: {
      label: "تلاوات خاشعة عريقة • كامل يوسف البهتيمي",
      archiveIds: ["20240303_20240303_2247", "way2sona_20160405_2216"],
      maxItems: 65,
      exclude: []
    },
    shuaisha: {
      label: "تسجيلات خارجية خاشعة • أبو العينين شعيشع",
      archiveIds: ["Tasjilat-Mojawada_Kharijia_Abou_Il_Ainin_Chichaa", "20240311_20240311_2128"],
      maxItems: 65,
      exclude: ["الشعشاعي", "شعشاعي"]
    },
    ghalwash: {
      label: "تلاوات خاشعة مجودة • راغب مصطفى غلوش",
      archiveIds: ["z9_20240509_0456xx"],
      maxItems: 65,
      exclude: []
    },
    laithi: {
      label: "تلاوات مجودة خاشعة • محمد الليثي",
      archiveIds: ["mohammad---alleithy---19--telawa--mogawwad----mp3---from-el-moslem.com"],
      maxItems: 60,
      exclude: []
    },
    mamdouh_amer: {
      label: "تلاوات مصرية شجية خاشعة • ممدوح عامر",
      archiveIds: ["z9-2020xxxxxxxxxx"],
      maxItems: 65,
      exclude: []
    },
    naif: {
      label: "تلاوات هادئة خاشعة • نايف الفيصل",
      archiveIds: ["20240316_20240316_0247"],
      maxItems: 65,
      exclude: []
    },
    mohamed_hisham: {
      label: "تلاوات شبابية ندية • محمد هشام",
      archiveIds: ["20240120_20240120_2207"],
      maxItems: 65,
      exclude: ["الياس", "حجري"]
    },
    omar_diaa: {
      label: "تلاوات شبابية خاشعة • عمر بن ضياء الدين",
      archiveIds: ["20240229_20240229_1756"],
      maxItems: 70,
      exclude: []
    },
    omar_hisham: {
      label: "تلاوات هادئة ومريحة للقلب • عمر هشام العربي",
      archiveIds: ["20231111_20231111_1927", "Omar-Hisham"],
      maxItems: 80,
      exclude: []
    },
    ahmed_khedr: {
      label: "تلاوات شبابية ندية • أحمد خضر",
      archiveIds: ["20230814_20230814_0227"],
      maxItems: 70,
      exclude: ["شريف مصطفى", "اسلام صبحي", "محمد هشام", "عبدالرحمن مسعد", "عبد الرحمن مسعد"]
    },
    yasser_sharqawi: {
      label: "تلاوات مصرية خاشعة • ياسر الشرقاوي",
      archiveIds: ["20231010_20231010_1605"],
      maxItems: 70,
      exclude: []
    },
    mahmoud_qazzaz: {
      label: "تلاوات مصرية شجية • محمود القزاز",
      archiveIds: ["way_Mah5"],
      maxItems: 70,
      exclude: []
    }
  };

  const FEATURED_ORDER = [
    "minsh", "ahmed_abdelrazek_nasr", "basit", "husr", "mustafa", "bna",
    "yasser", "qtm", "jleel", "islam", "afs", "luhaidan",
    "abdulrahman_mossad", "sherif", "mahmoud_shahat", "anwar_shahat",
    "omar_diaa", "omar_hisham", "ahmed_khedr", "yasser_sharqawi", "mahmoud_qazzaz",
    "hamdi_zamel", "bahtimi", "shuaisha", "ghalwash", "laithi", "mamdouh_amer", "naif", "mohamed_hisham"
  ];

  const GLOBAL_SKIP_RX = /(?:^__macosx|_64kb\.mp3$|\.ogg$|\.flac$|\.zip$|\.xml$|\.sqlite$|\.jpg$|\.png$|انشودة|انشوده|أنشودة|نشيد|ابتهال|ابتهالات|تكبيرات|مناجاة|أذان|اذان|رقيه|رقية|محاضرة|خطبة|موسيقى|مقدمة قناة|ساعة كاملة|ساعتين|المصحف كامل|ختمة كاملة)/i;

  // تخزين مضغوط في localStorage ليستوعب الـ 24 قارئاً بالكامل بلا حذف:
  // cacheStore[recId] = { ts, rows: [[title, arcIdx, rawPath, durSec], ...] }
  let cacheStore = {};
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
    if (raw && typeof raw === "object") cacheStore = raw;
  } catch {}

  const inflight = new Map();
  let preloadStarted = false;

  function persistCache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheStore));
    } catch {
      // لو امتلأت المساحة على متصفح ضيق، نُقلّص عدد التلاوات المخزّنة لكل قارئ بدل حذف قراء
      try {
        Object.keys(cacheStore).forEach((k) => {
          if (Array.isArray(cacheStore[k]?.rows) && cacheStore[k].rows.length > 35) {
            cacheStore[k].rows = cacheStore[k].rows.slice(0, 35);
          }
        });
        localStorage.setItem(CACHE_KEY, JSON.stringify(cacheStore));
      } catch {}
    }
  }

  function normAr(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");
  }

  function parseDurationSec(raw) {
    if (raw === undefined || raw === null || raw === "") return 0;
    const s = String(raw).trim();
    if (s.includes(":")) {
      const parts = s.split(":").map((x) => Number(x) || 0);
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      return 0;
    }
    const n = Number(s);
    return isFinite(n) && n > 0 ? Math.round(n) : 0;
  }

  function fmtDur(sec) {
    const n = Math.floor(Number(sec) || 0);
    if (n <= 0) return "";
    const m = Math.floor(n / 60);
    const s = n % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function cleanTrackTitle(rawName, reciterObj, seqNum) {
    let s = String(rawName || "");
    s = s.split("/").pop() || s;
    s = s.replace(/\.(mp3|m4a)$/i, "");
    s = s
      .replace(/^(?:\d{1,4}[\s._-]+){1,3}/, "")
      .replace(/[_]+/g, " ")
      .replace(/\s*-\s*صوتي\s*mp3/gi, "")
      .replace(/\s*mp3\s*$/i, "")
      .replace(/\bwooooow\b/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();

    // لو العنوان باللاتيني فقط (مثل al7osary (1) أو minsh_12) نحوله لعنوان عربي أنيق!
    const hasArabic = /[\u0600-\u06FF]{2,}/.test(s);
    if (!hasArabic) {
      const numMatch = s.match(/\((\d+)\)|(\d+)/);
      const dispNum = numMatch ? (numMatch[1] || numMatch[2]) : String(seqNum);
      return "تلاوة خاشعة مختارة (" + dispNum + ") • " + (reciterObj?.short || reciterObj?.name || "");
    }
    return s.slice(0, 105);
  }

  function buildCompactRows(reciter, cfg, arcIdx, files) {
    const excNorm = (cfg.exclude || []).map(normAr).filter(Boolean);
    const out = [];
    const seenTitle = new Set();

    for (let i = 0; i < (files || []).length; i++) {
      const f = files[i];
      if (!f || !f.name) continue;
      if (!/\.(mp3|m4a)$/i.test(f.name)) continue;
      if (GLOBAL_SKIP_RX.test(f.name)) continue;
      if (f.source === "derivative" && !/\.mp3$/i.test(f.name)) continue;

      const durSec = parseDurationSec(f.length);
      // الفلتر الصارم للمدة: بين 25 ثانية و 15 دقيقة (900 ثانية) كحد أقصى!
      if (durSec > 0 && (durSec < MIN_DURATION_SEC || durSec > MAX_DURATION_SEC)) continue;
      if (durSec === 0) {
        const fSize = Number(f.size || 0);
        if (fSize > MAX_UNKNOWN_SIZE_BYTES) continue;
      }

      const fnNorm = normAr(f.name);
      if (excNorm.some((ex) => fnNorm.includes(ex))) continue;

      const title = cleanTrackTitle(f.title || f.name, reciter, out.length + 1);
      const tKey = normAr(title).slice(0, 48);
      if (seenTitle.has(tKey)) continue;
      seenTitle.add(tKey);

      out.push([title, arcIdx, f.name, durSec]);
      if (out.length >= (cfg.maxItems || 80)) break;
    }
    return out;
  }

  function hydrateRows(reciter, cfg, rows) {
    if (!reciter || !cfg || !Array.isArray(rows)) return [];
    const fallbackCover = reciter.avatar || "./assets/icon-192.png";
    const items = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!Array.isArray(r) || r.length < 3) continue;
      const [title, arcIdx, rawPath, durSec] = r;
      if (durSec > MAX_DURATION_SEC) continue;
      const arcId = cfg.archiveIds[arcIdx] || cfg.archiveIds[0];
      if (!arcId) continue;
      const encodedPath = String(rawPath).split("/").map(encodeURIComponent).join("/");
      const audioUrl = "https://archive.org/download/" + encodeURIComponent(arcId) + "/" + encodedPath;
      const durStr = fmtDur(durSec);
      items.push({
        id: "arc_" + reciter.id + "_" + arcIdx + "_" + i,
        reciterId: reciter.id,
        reciter: reciter.name,
        title,
        duration: durStr,
        durationSec: Number(durSec) || 0,
        subtitle: (durStr ? ("⏱️ " + durStr + " • ") : "") + (cfg.label || ("أرشيف " + reciter.short)),
        audioUrl,
        coverUrl: fallbackCover,
        fromArchive: true
      });
    }
    return items;
  }

  function hasArchive(reciterId) {
    return Boolean(reciterId && KHASHIA_ARCHIVE_MAP[reciterId]);
  }

  function getSync(reciter) {
    if (!reciter || !reciter.id) return [];
    const cfg = KHASHIA_ARCHIVE_MAP[reciter.id];
    const entry = cacheStore[reciter.id];
    if (!cfg || !entry || !Array.isArray(entry.rows)) return [];
    return hydrateRows(reciter, cfg, entry.rows);
  }

  function getAllLoadedItems(recitersList) {
    const recs = Array.isArray(recitersList) ? recitersList : [];
    const recMap = new Map(recs.map((r) => [r.id, r]));
    const all = [];
    for (let i = 0; i < FEATURED_ORDER.length; i++) {
      const rid = FEATURED_ORDER[i];
      const rec = recMap.get(rid);
      if (!rec) continue;
      const items = getSync(rec);
      for (let k = 0; k < items.length; k++) all.push(items[k]);
    }
    return all;
  }

  function isLoading(reciterId) {
    return inflight.has(reciterId);
  }

  async function ensureLoaded(reciter, forceRefresh = false, silentBatch = false) {
    if (!reciter || !reciter.id) return [];
    const cfg = KHASHIA_ARCHIVE_MAP[reciter.id];
    if (!cfg) return [];

    const cached = cacheStore[reciter.id];
    if (!forceRefresh && cached && Array.isArray(cached.rows) && cached.rows.length > 0 && (Date.now() - (cached.ts || 0)) < CACHE_TTL_MS) {
      return getSync(reciter);
    }
    if (inflight.has(reciter.id)) return inflight.get(reciter.id);

    const task = (async () => {
      const mergedRows = [];
      const seenPaths = new Set();
      for (let i = 0; i < cfg.archiveIds.length; i++) {
        const arcId = cfg.archiveIds[i];
        try {
          const ctrl = new AbortController();
          const tm = setTimeout(() => ctrl.abort(), 14000);
          const res = await fetch("https://archive.org/metadata/" + encodeURIComponent(arcId) + "/files", { signal: ctrl.signal });
          clearTimeout(tm);
          if (!res.ok) continue;
          const j = await res.json();
          const built = buildCompactRows(reciter, cfg, i, j.result || []);
          for (let k = 0; k < built.length; k++) {
            const pKey = i + ":" + built[k][2];
            if (!seenPaths.has(pKey) && mergedRows.length < (cfg.maxItems || 80)) {
              seenPaths.add(pKey);
              mergedRows.push(built[k]);
            }
          }
        } catch {}
      }
      // ترتيب تفضيلي: المقاطع القصيرة والمتوسطة (1 إلى 8 دقائق) أولاً ثم حتى 15 دقيقة!
      mergedRows.sort((a, b) => {
        const da = Number(a[3]) || 300;
        const db = Number(b[3]) || 300;
        const sa = (da >= 60 && da <= 480) ? 0 : 1;
        const sb = (db >= 60 && db <= 480) ? 0 : 1;
        if (sa !== sb) return sa - sb;
        return da - db;
      });

      if (mergedRows.length > 0) {
        cacheStore[reciter.id] = { ts: Date.now(), rows: mergedRows };
        persistCache();
      }
      inflight.delete(reciter.id);
      if (!silentBatch) {
        window.dispatchEvent(new CustomEvent("tilawat-khashia-archive-ready", { detail: { reciterId: reciter.id, count: mergedRows.length } }));
      }
      return getSync(reciter);
    })();

    inflight.set(reciter.id, task);
    return task;
  }

  // تحميل تلقائي ذكي لجميع القراء الـ 24 في الخلفية بدفعات خفيفة (4 قراء معاً) دون الحاجة للدخول على كل قارئ!
  async function preloadAllInBackground(recitersList) {
    if (preloadStarted) return;
    preloadStarted = true;
    const recs = Array.isArray(recitersList) ? recitersList : [];
    const recMap = new Map(recs.map((r) => [r.id, r]));
    const queue = FEATURED_ORDER
      .map((id) => recMap.get(id))
      .filter((r) => {
        if (!r) return false;
        const c = cacheStore[r.id];
        return !(c && Array.isArray(c.rows) && c.rows.length > 0 && (Date.now() - (c.ts || 0)) < CACHE_TTL_MS);
      });

    if (!queue.length) {
      window.dispatchEvent(new CustomEvent("tilawat-khashia-archive-ready", { detail: { reciterId: "*", count: 1 } }));
      return;
    }

    const BATCH_SIZE = 4;
    for (let i = 0; i < queue.length; i += BATCH_SIZE) {
      const batch = queue.slice(i, i + BATCH_SIZE);
      await Promise.all(batch.map((r) => ensureLoaded(r, false, true).catch(() => [])));
      window.dispatchEvent(new CustomEvent("tilawat-khashia-archive-ready", { detail: { reciterId: "*", batchIndex: i } }));
      await new Promise((res) => setTimeout(res, 220));
    }
  }

  window.TilawatKhashiaArchive = {
    hasArchive,
    getSync,
    getAllLoadedItems,
    isLoading,
    ensureLoaded,
    preloadAllInBackground,
    getSupportedReciterIds: () => FEATURED_ORDER.slice(),
    getLabel: (id) => KHASHIA_ARCHIVE_MAP[id]?.label || "",
    maxDurationSec: MAX_DURATION_SEC
  };
})();
